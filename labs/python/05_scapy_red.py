#!/usr/bin/env python3
"""05_scapy_red.py — Laboratorio de paquetes con Scapy: construir, capturar y vigilar ARP.

Requisitos:  pip install scapy   ·  En Windows: instalar Npcap (https://npcap.com) · ejecutar como administrador/sudo.

Uso:
    python 05_scapy_red.py paquete            # construye y muestra un paquete capa por capa (no envía nada)
    sudo python 05_scapy_red.py dns           # muestra tus propias consultas DNS en vivo (20 paquetes)
    sudo python 05_scapy_red.py arpwatch      # DEFENSA: avisa si la MAC de una IP cambia (posible ARP spoofing)
    python 05_scapy_red.py pcap captura.pcap  # resume un archivo de Wireshark/tcpdump: top de IPs y puertos

Solo captura el tráfico de TU equipo y TU red.
"""
import sys
from collections import Counter

try:
    from scapy.all import ARP, DNS, DNSQR, IP, TCP, UDP, Ether, rdpcap, sniff  # type: ignore
except ImportError:
    raise SystemExit("Instala Scapy primero:  pip install scapy")


def paquete() -> None:
    p = Ether() / IP(dst="192.0.2.10", ttl=64) / TCP(dport=443, flags="S")
    print("Así se apilan las capas (encapsulación):\n")
    p.show()
    print("\nBytes en hexadecimal (lo que viaja por el cable):")
    print(bytes(p).hex(" "))


def dns() -> None:
    def ver(p):
        if p.haslayer(DNSQR) and p[DNS].qr == 0:
            print(f"{p[IP].src:15} pregunta por {p[DNSQR].qname.decode(errors='replace')}")
    print("Capturando consultas DNS (abre páginas en el navegador)…")
    sniff(filter="udp port 53", prn=ver, count=20, store=False)


def arpwatch() -> None:
    tabla: dict[str, str] = {}

    def ver(p):
        if p.haslayer(ARP) and p[ARP].op == 2:      # respuesta ARP ("is-at")
            ip, mac = p[ARP].psrc, p[ARP].hwsrc
            if ip in tabla and tabla[ip] != mac:
                print(f"⚠️  ALERTA: {ip} cambió de {tabla[ip]} a {mac}. Posible ARP spoofing (o cambio legítimo de equipo).")
            elif ip not in tabla:
                print(f"aprendido: {ip} → {mac}")
            tabla[ip] = mac
    print("Vigilando respuestas ARP (Ctrl+C para salir)…")
    sniff(filter="arp", prn=ver, store=False)


def pcap(ruta: str) -> None:
    pkts = rdpcap(ruta)
    ips, puertos = Counter(), Counter()
    for p in pkts:
        if p.haslayer(IP):
            ips[(p[IP].src, p[IP].dst)] += 1
            if p.haslayer(TCP):
                puertos[f"tcp/{p[TCP].dport}"] += 1
            elif p.haslayer(UDP):
                puertos[f"udp/{p[UDP].dport}"] += 1
    print(f"{len(pkts)} paquetes\n\nConversaciones principales:")
    for (s, d), n in ips.most_common(10):
        print(f"  {s:15} → {d:15} {n}")
    print("\nPuertos de destino más usados:")
    for k, n in puertos.most_common(10):
        print(f"  {k:10} {n}")


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "paquete"
    {"paquete": paquete, "dns": dns, "arpwatch": arpwatch}.get(modo, lambda: pcap(sys.argv[2]))()
