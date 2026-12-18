#!/usr/bin/env python3
"""01_log_ssh.py — Detecta fuerza bruta y accesos sospechosos en un registro de SSH.

Uso:
    python 01_log_ssh.py                       # usa datos/auth_ejemplo.log (sintético)
    python 01_log_ssh.py /var/log/auth.log     # tu propio servidor (requiere permisos)
    python 01_log_ssh.py datos/auth_ejemplo.log --umbral 20 --json informe.json

Qué enseña: expresiones regulares, diccionarios, Counter, argparse y cómo pensar como analista:
la señal más grave no es "muchos fallos", sino "muchos fallos y luego un éxito desde la misma IP".
"""
import argparse
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

FALLO = re.compile(r"Failed password for (?:invalid user )?(?P<user>\S+) from (?P<ip>[\d.]+)")
EXITO = re.compile(r"Accepted (?P<metodo>\w+) for (?P<user>\S+) from (?P<ip>[\d.]+)")
SUDO = re.compile(r"sudo:\s+(?P<user>\S+) : .*COMMAND=(?P<cmd>.+)$")


def analizar(ruta: Path, umbral: int) -> dict:
    fallos_ip, usuarios_ip = Counter(), defaultdict(set)
    exitos, sudos = [], []
    for linea in ruta.read_text(encoding="utf-8", errors="replace").splitlines():
        if m := FALLO.search(linea):
            fallos_ip[m["ip"]] += 1
            usuarios_ip[m["ip"]].add(m["user"])
        elif m := EXITO.search(linea):
            exitos.append({"ip": m["ip"], "usuario": m["user"], "metodo": m["metodo"], "linea": linea[:15]})
        elif m := SUDO.search(linea):
            sudos.append({"usuario": m["user"], "comando": m["cmd"].strip()})

    fuerza_bruta = {ip: n for ip, n in fallos_ip.items() if n >= umbral}
    alertas = []
    for e in exitos:
        if e["ip"] in fuerza_bruta:
            alertas.append(f"CRÍTICO: acceso EXITOSO de '{e['usuario']}' ({e['metodo']}) desde {e['ip']}, "
                           f"que antes falló {fuerza_bruta[e['ip']]} veces. Posible cuenta comprometida.")
        elif e["metodo"] == "password":
            alertas.append(f"AVISO: acceso con contraseña (no llave) de '{e['usuario']}' desde {e['ip']}.")
    for s in sudos:
        if re.search(r"(curl|wget).*\|?\s*(sh|bash)|/tmp/|base64 -d", s["comando"]):
            alertas.append(f"CRÍTICO: '{s['usuario']}' ejecutó con sudo un comando de descarga/ejecución: {s['comando']}")

    return {
        "fuerza_bruta": [{"ip": ip, "fallos": n, "usuarios_probados": sorted(usuarios_ip[ip])}
                         for ip, n in sorted(fuerza_bruta.items(), key=lambda x: -x[1])],
        "accesos_exitosos": exitos,
        "alertas": alertas,
    }


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("log", nargs="?", default=Path(__file__).parent / "datos" / "auth_ejemplo.log", type=Path)
    p.add_argument("--umbral", type=int, default=10, help="fallos para considerar fuerza bruta (10)")
    p.add_argument("--json", type=Path, help="guardar el informe en JSON")
    a = p.parse_args()

    r = analizar(a.log, a.umbral)
    print(f"== Fuerza bruta (≥ {a.umbral} fallos) ==")
    for f in r["fuerza_bruta"]:
        print(f"  {f['ip']:16} {f['fallos']:4} fallos · usuarios: {', '.join(f['usuarios_probados'])}")
    print(f"\n== Accesos exitosos: {len(r['accesos_exitosos'])} ==")
    for ip, n in Counter(e["ip"] for e in r["accesos_exitosos"]).most_common():
        print(f"  {ip:16} {n}")
    print("\n== Alertas ==")
    for al in r["alertas"] or ["(ninguna)"]:
        print("  " + al)
    if a.json:
        a.json.write_text(json.dumps(r, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"\nInforme guardado en {a.json}")


if __name__ == "__main__":
    main()
