#!/usr/bin/env python3
"""06_integridad_archivos.py — Monitor de integridad de archivos (FIM) con SHA-256.

Uso:
    python 06_integridad_archivos.py base  CARPETA            # guarda la "foto" (línea base) en linea_base.json
    python 06_integridad_archivos.py revisar CARPETA          # compara y reporta archivos nuevos, borrados y modificados
    python 06_integridad_archivos.py demo                     # crea una carpeta de prueba, la altera y muestra el resultado

Qué enseña: la integridad (la "I" de la tríada CIA). Herramientas profesionales como AIDE, Tripwire, Wazuh u
osquery hacen esto mismo a escala para detectar web shells, binarios reemplazados o configuraciones alteradas.
"""
import hashlib
import json
import sys
import tempfile
from pathlib import Path

BASE = Path("linea_base.json")


def huella(ruta: Path) -> str:
    h = hashlib.sha256()
    with ruta.open("rb") as f:
        for bloque in iter(lambda: f.read(65536), b""):
            h.update(bloque)
    return h.hexdigest()


def foto(carpeta: Path) -> dict[str, str]:
    return {str(p.relative_to(carpeta)): huella(p) for p in sorted(carpeta.rglob("*")) if p.is_file()}


def comparar(antes: dict, ahora: dict) -> int:
    nuevos = sorted(set(ahora) - set(antes))
    borrados = sorted(set(antes) - set(ahora))
    cambiados = sorted(k for k in set(antes) & set(ahora) if antes[k] != ahora[k])
    for k in nuevos:
        print(f"➕ NUEVO       {k}")
    for k in borrados:
        print(f"➖ BORRADO     {k}")
    for k in cambiados:
        print(f"✏️  MODIFICADO  {k}  ({antes[k][:12]}… → {ahora[k][:12]}…)")
    total = len(nuevos) + len(borrados) + len(cambiados)
    print("Sin cambios." if not total else f"\n{total} cambio(s) detectado(s).")
    return total


def demo() -> None:
    with tempfile.TemporaryDirectory() as d:
        web = Path(d)
        (web / "index.html").write_text("<h1>Hola</h1>")
        (web / "config.php").write_text("<?php $db='prod'; ?>")
        antes = foto(web)
        print("Línea base guardada. Simulando un ataque: se altera config.php y aparece una web shell…\n")
        (web / "config.php").write_text("<?php $db='prod'; /* alterado */ ?>")
        (web / "imagen.php").write_text("<?php /* archivo sospechoso */ ?>")
        comparar(antes, foto(web))


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] == "demo":
        demo()
    elif sys.argv[1] == "base":
        BASE.write_text(json.dumps(foto(Path(sys.argv[2])), indent=1))
        print(f"Línea base de {sys.argv[2]} guardada en {BASE}")
    elif sys.argv[1] == "revisar":
        sys.exit(1 if comparar(json.loads(BASE.read_text()), foto(Path(sys.argv[2]))) else 0)
