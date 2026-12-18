#!/usr/bin/env python3
"""03_escaner_puertos.py — Escáner de puertos TCP concurrente (asyncio) para TU laboratorio.

Uso:
    python 03_escaner_puertos.py 127.0.0.1
    python 03_escaner_puertos.py 192.168.56.10 --puertos 1-1024 --concurrencia 200
    python 03_escaner_puertos.py 127.0.0.1 --banner

Por seguridad, solo acepta direcciones privadas, de loopback o de enlace local (tu red de laboratorio).
Escanear equipos ajenos sin autorización escrita es ilegal en la mayoría de países.

Qué enseña: un "connect scan" completa el saludo TCP; si conecta, el puerto está abierto; si el SO
responde RST, está cerrado; si no responde nada a tiempo, probablemente un firewall lo filtra.
Nota para Windows: el sistema reintenta varias veces antes de declarar "cerrado", así que con --timeout 1
los puertos cerrados pueden aparecer como "filtrados". Usa --timeout 3 para distinguirlos.
"""
import argparse
import asyncio
import ipaddress
import time

COMUNES = {21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "dns", 80: "http", 110: "pop3", 135: "msrpc",
           139: "netbios", 143: "imap", 443: "https", 445: "smb", 993: "imaps", 1433: "mssql", 1883: "mqtt",
           3000: "dev-web", 3306: "mysql", 3389: "rdp", 5432: "postgresql", 5900: "vnc", 6379: "redis",
           8000: "http-alt", 8080: "http-proxy", 8443: "https-alt", 9000: "lab-eco", 9200: "elasticsearch",
           27017: "mongodb"}


def rango(texto: str) -> list[int]:
    puertos = set()
    for parte in texto.split(","):
        if "-" in parte:
            a, b = map(int, parte.split("-"))
            puertos.update(range(a, b + 1))
        else:
            puertos.add(int(parte))
    return sorted(p for p in puertos if 0 < p < 65536)


async def probar(host: str, puerto: int, timeout: float, banner: bool, sem: asyncio.Semaphore):
    async with sem:
        try:
            r, w = await asyncio.wait_for(asyncio.open_connection(host, puerto), timeout)
        except asyncio.TimeoutError:
            return puerto, "filtrado", ""
        except (ConnectionRefusedError, OSError):
            return puerto, "cerrado", ""
        texto = ""
        if banner:
            try:
                texto = (await asyncio.wait_for(r.read(120), 1.5)).decode(errors="replace").strip()
            except asyncio.TimeoutError:
                texto = ""
        w.close()
        try:
            await w.wait_closed()
        except OSError:
            pass
        return puerto, "abierto", texto


async def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("host")
    p.add_argument("--puertos", default=",".join(map(str, COMUNES)))
    p.add_argument("--concurrencia", type=int, default=100)
    p.add_argument("--timeout", type=float, default=1.0)
    p.add_argument("--banner", action="store_true", help="leer el saludo del servicio (SSH, FTP, SMTP…)")
    p.add_argument("--mostrar-cerrados", action="store_true")
    a = p.parse_args()

    ip = ipaddress.ip_address(a.host)
    if not (ip.is_private or ip.is_loopback or ip.is_link_local):
        raise SystemExit("Este laboratorio solo escanea direcciones privadas o de loopback (tu laboratorio).")

    puertos = rango(a.puertos)
    sem = asyncio.Semaphore(a.concurrencia)
    t0 = time.perf_counter()
    res = await asyncio.gather(*(probar(a.host, x, a.timeout, a.banner, sem) for x in puertos))
    print(f"Escaneo de {a.host}: {len(puertos)} puertos en {time.perf_counter() - t0:.1f} s\n")
    print(f"{'PUERTO':>7}  {'ESTADO':9} {'SERVICIO':14} BANNER")
    for puerto, estado, texto in res:
        if estado == "abierto" or a.mostrar_cerrados:
            print(f"{puerto:>7}  {estado:9} {COMUNES.get(puerto, '?'):14} {texto[:60]}")
    abiertos = sum(1 for _, e, _ in res if e == "abierto")
    filtrados = sum(1 for _, e, _ in res if e == "filtrado")
    print(f"\nAbiertos: {abiertos} · filtrados: {filtrados} · cerrados: {len(res) - abiertos - filtrados}")


if __name__ == "__main__":
    asyncio.run(main())
