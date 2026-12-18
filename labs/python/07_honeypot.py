#!/usr/bin/env python3
"""07_honeypot.py — Honeypot de baja interacción: un "falso SSH" que solo registra quién toca la puerta.

Uso:
    python 07_honeypot.py                    # escucha en 127.0.0.1:2222 (solo tu equipo)
    python 07_honeypot.py --host 0.0.0.0     # en una VM de laboratorio de tu red (no lo expongas a internet sin saber lo que haces)
    # Prueba desde otra terminal:  ssh -p 2222 prueba@127.0.0.1   ·   o:  python 03_escaner_puertos.py 127.0.0.1 --puertos 2222 --banner

Qué enseña: un honeypot no ofrece ningún servicio real, así que CUALQUIER conexión es sospechosa por definición
(señal de muy alta calidad para un SOC). Registra en JSON Lines, el formato que ingieren los SIEM.
No ejecuta nada de lo que recibe: solo envía un banner falso, lee unos bytes y cierra.
"""
import argparse
import asyncio
import json
from datetime import datetime, timezone

BANNER = b"SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13\r\n"


async def atender(reader: asyncio.StreamReader, writer: asyncio.StreamWriter, archivo: str) -> None:
    ip, puerto = writer.get_extra_info("peername")[:2]
    writer.write(BANNER)
    await writer.drain()
    try:
        datos = await asyncio.wait_for(reader.read(256), timeout=5)
    except asyncio.TimeoutError:
        datos = b""
    evento = {
        "ts": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "evento": "honeypot.conexion",
        "ip_origen": ip,
        "puerto_origen": puerto,
        "primeros_bytes": datos[:80].decode("latin-1"),
    }
    print(json.dumps(evento, ensure_ascii=False))
    with open(archivo, "a", encoding="utf-8") as f:
        f.write(json.dumps(evento, ensure_ascii=False) + "\n")
    writer.close()


async def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--puerto", type=int, default=2222)
    p.add_argument("--log", default="honeypot.jsonl")
    a = p.parse_args()
    srv = await asyncio.start_server(lambda r, w: atender(r, w, a.log), a.host, a.puerto)
    print(f"Honeypot escuchando en {a.host}:{a.puerto} → eventos en {a.log} (Ctrl+C para salir)")
    async with srv:
        await srv.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nDetenido.")
