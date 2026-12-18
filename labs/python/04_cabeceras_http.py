#!/usr/bin/env python3
"""04_cabeceras_http.py — Evalúa las cabeceras de seguridad HTTP y el certificado TLS de un sitio.

Uso:
    python 04_cabeceras_http.py https://tu-sitio.com
    python 04_cabeceras_http.py http://localhost:8000

Solo hace UNA petición normal (como un navegador). Úsalo con tus sitios o los de tu organización.
Sin dependencias externas: urllib, ssl y socket de la biblioteca estándar.
"""
import socket
import ssl
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from urllib.parse import urlparse


def contexto_tls() -> ssl.SSLContext:
    """Usa los certificados raíz del sistema; si Python no los encuentra, intenta con certifi (pip install certifi)."""
    try:
        import certifi  # type: ignore
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


REGLAS = [
    ("strict-transport-security", "HSTS: obliga a usar HTTPS", lambda v: "max-age=" in v and int(v.split("max-age=")[1].split(";")[0]) >= 15552000),
    ("content-security-policy", "CSP: limita scripts (mitiga XSS)", lambda v: "default-src" in v or "script-src" in v),
    ("x-content-type-options", "Evita 'sniffing' de tipos", lambda v: v.lower() == "nosniff"),
    ("referrer-policy", "Controla la información del Referer", lambda v: True),
    ("permissions-policy", "Limita cámara, micrófono, geolocalización…", lambda v: True),
]
FILTRAN = ["server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version"]


def certificado(host: str, puerto: int = 443) -> None:
    ctx = contexto_tls()
    with socket.create_connection((host, puerto), timeout=10) as s, ctx.wrap_socket(s, server_hostname=host) as t:
        c = t.getpeercert()
        vence = datetime.fromtimestamp(ssl.cert_time_to_seconds(c["notAfter"]), tz=timezone.utc)
        dias = (vence - datetime.now(timezone.utc)).days
        emisor = dict(x[0] for x in c["issuer"]).get("organizationName", "?")
        print(f"TLS: {t.version()} · cifrado {t.cipher()[0]}")
        print(f"Certificado emitido por {emisor}; vence en {dias} días ({vence:%Y-%m-%d})" + ("  ⚠️ renueva pronto" if dias < 15 else ""))


def main() -> None:
    url = sys.argv[1] if len(sys.argv) > 1 else "https://example.com"
    req = urllib.request.Request(url, headers={"User-Agent": "ciberatlas-cabeceras/1.0"})
    try:
        r = urllib.request.urlopen(req, timeout=15, context=contexto_tls())
    except urllib.error.URLError as e:
        raise SystemExit(f"No se pudo conectar: {e.reason}\nSi es un error de certificado en Windows/macOS:  pip install certifi")
    with r:
        h = {k.lower(): v for k, v in r.headers.items()}
        print(f"{url} → HTTP {r.status}\n")
    puntos = 0
    for nombre, desc, ok in REGLAS:
        v = h.get(nombre)
        try:
            bien = v is not None and ok(v)
        except (ValueError, IndexError):
            bien = False
        puntos += bien
        print(f"{'✅' if bien else ('⚠️' if v else '❌')} {nombre:28} {desc}" + (f"\n      valor: {v[:90]}" if v else ""))
    for c in h.get("set-cookie", "").split("\n") if h.get("set-cookie") else []:
        faltan = [f for f in ("secure", "httponly", "samesite") if f not in c.lower()]
        print(f"{'✅' if not faltan else '⚠️'} cookie {c.split('=')[0]}: " + ("ok" if not faltan else "le falta " + ", ".join(faltan)))
    for f in FILTRAN:
        if f in h:
            print(f"ℹ️  {f}: {h[f]}  (revela tecnología/versión; considera ocultarlo)")
    print(f"\nPuntuación: {puntos}/{len(REGLAS)}")
    p = urlparse(url)
    if p.scheme == "https":
        print()
        certificado(p.hostname, p.port or 443)


if __name__ == "__main__":
    main()
