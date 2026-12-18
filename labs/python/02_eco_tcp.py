#!/usr/bin/env python3
"""02_eco_tcp.py — Servidor y cliente TCP mínimos para entender sockets (solo en tu equipo).

Uso (dos terminales):
    python 02_eco_tcp.py servidor            # escucha en 127.0.0.1:9000
    python 02_eco_tcp.py cliente "hola"      # se conecta, envía y muestra la respuesta
    python 02_eco_tcp.py demo                # hace ambas cosas en un solo proceso

Qué enseña: el saludo TCP lo hace el sistema operativo; tú solo ves connect/accept/send/recv.
Mientras corre, observa la conexión con:  ss -tnp | grep 9000   (Linux)  o  netstat -ano | findstr 9000  (Windows)
"""
import socket
import sys
import threading

HOST, PUERTO = "127.0.0.1", 9000   # loopback: nada sale de tu máquina


def servidor(una_vez: bool = False, listo: threading.Event | None = None) -> None:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind((HOST, PUERTO))
        s.listen()
        print(f"[servidor] escuchando en {HOST}:{PUERTO}")
        if listo:
            listo.set()
        while True:
            conn, addr = s.accept()                     # aquí ya terminó el saludo SYN/SYN-ACK/ACK
            with conn:
                datos = conn.recv(1024)
                print(f"[servidor] {addr[0]}:{addr[1]} envió {datos!r}")
                conn.sendall(b"ECO: " + datos.upper())
            if una_vez:
                return


def cliente(mensaje: str) -> None:
    with socket.create_connection((HOST, PUERTO), timeout=5) as c:
        print(f"[cliente] conectado desde el puerto efímero {c.getsockname()[1]}")
        c.sendall(mensaje.encode())
        print(f"[cliente] respuesta: {c.recv(1024).decode()}")


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "demo"
    if modo == "servidor":
        servidor()
    elif modo == "cliente":
        cliente(" ".join(sys.argv[2:]) or "hola")
    else:
        listo = threading.Event()
        threading.Thread(target=servidor, args=(True, listo), daemon=True).start()
        listo.wait(5)
        cliente("hola desde la demo")
