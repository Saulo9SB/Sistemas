# Laboratorios de Python · CiberAtlas

Scripts educativos para correr **en tu propio equipo o en tus máquinas virtuales de laboratorio**.
Ninguno ataca sistemas de terceros: el escáner solo acepta IP privadas o de loopback y el resto trabaja con tus archivos o tu tráfico.

## Preparar el entorno

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1        # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt     # solo necesario para 05 (scapy) y 08 (scikit-learn)
```

## Laboratorios

| Script | Qué practicas | Dependencias |
| --- | --- | --- |
| `01_log_ssh.py` | Detectar fuerza bruta y accesos sospechosos en registros de SSH (incluye `datos/auth_ejemplo.log`) | ninguna |
| `02_eco_tcp.py` | Sockets TCP: servidor y cliente en 127.0.0.1 | ninguna |
| `03_escaner_puertos.py` | Escáner de puertos concurrente con asyncio (solo IP privadas/loopback) | ninguna |
| `04_cabeceras_http.py` | Cabeceras de seguridad HTTP y certificado TLS de tu sitio | ninguna (`certifi` opcional) |
| `05_scapy_red.py` | Construir paquetes, ver consultas DNS, vigilar ARP spoofing, resumir un pcap | `scapy` (+ Npcap en Windows) |
| `06_integridad_archivos.py` | Monitor de integridad de archivos con SHA-256 (FIM) | ninguna |
| `07_honeypot.py` | Honeypot de baja interacción que registra conexiones en JSON Lines | ninguna |
| `08_anomalias_ia.py` | Detección de inicios de sesión anómalos con Isolation Forest | `numpy`, `scikit-learn` |

Cada script explica su uso con `python <script> --help` o en su cabecera.

**Aviso legal:** usa estas herramientas solo en sistemas propios o con autorización por escrito.
