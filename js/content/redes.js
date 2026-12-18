/* Sección: Redes, IP y protocolos */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, diagram, lab, tl } = CA.H;
  CA.section({
    id: 'redes', icon: '🌐', title: 'Redes, IP y protocolos', short: 'Redes y TCP/IP', group: 'Fundamentos', color: '#22d3ee',
    desc: 'Cómo viaja un dato por internet: modelo OSI, direcciones IP, subredes, puertos, DNS, HTTP/TLS, Wi-Fi, VPN y los ataques de red más importantes.',
    labs: ['subredes', 'puertos', 'headers'],
    lessons: [
      {
        id: 'r-modelos', lvl: 1, era: 'medio', t: 'Qué es una red y el modelo OSI/TCP-IP',
        html: `<p>Una <b>red</b> son dispositivos que intercambian datos siguiendo <b>protocolos</b> (reglas acordadas). Para no mezclar problemas, la comunicación se divide en <b>capas</b>: cada una resuelve una cosa y le pasa el trabajo a la siguiente.</p>
        ${table(['Capa OSI', 'TCP/IP', 'Qué hace', 'Ejemplos', 'Ataques típicos', 'Equipo'], [
          ['7 Aplicación', 'Aplicación', 'Lo que usa el programa', 'HTTP, DNS, SMTP, SSH', 'Inyección SQL, XSS, phishing', 'WAF, proxy'],
          ['6 Presentación', 'Aplicación', 'Formato y cifrado', 'TLS, JSON, JPEG', 'Degradar el cifrado', '—'],
          ['5 Sesión', 'Aplicación', 'Mantener conversaciones', 'Sesiones, cookies', 'Secuestro de sesión', '—'],
          ['4 Transporte', 'Transporte', 'Puertos, fiabilidad', 'TCP, UDP, QUIC', 'Escaneo de puertos, SYN flood', 'Firewall'],
          ['3 Red', 'Internet', 'Direcciones IP y rutas', 'IPv4, IPv6, ICMP', 'Suplantación de IP, secuestro BGP', 'Router'],
          ['2 Enlace', 'Acceso a red', 'Direcciones MAC dentro de la red local', 'Ethernet, Wi-Fi, ARP', 'ARP spoofing, VLAN hopping', 'Switch'],
          ['1 Física', 'Acceso a red', 'Señales: cobre, fibra, radio', 'Cables, ondas', 'Interferencia, intervención física', 'Cable, antena'],
        ])}
        ${diagram(`  Tu navegador                                         Servidor web
  [HTTP  "GET /"]  ──┐                              ┌── [HTTP]
  [TCP  puerto 443]  │  encapsulación  ──►  desencapsulación │ [TCP]
  [IP  192.168.1.20 → 93.184.215.14]                │ [IP]
  [Ethernet  MAC propia → MAC del router]  ═══ cables, Wi-Fi, routers ═══►`, 'Cada capa añade su "sobre" (cabecera) al dato: eso se llama encapsulación.')}
        ${cards([
          ['LAN', 'Red local: tu casa, una oficina.'], ['WAN', 'Red amplia que une LAN; internet es la WAN más grande.'],
          ['Switch', 'Conecta equipos de la misma LAN usando direcciones MAC.'], ['Router', 'Une redes distintas y decide rutas usando direcciones IP.'],
          ['Punto de acceso', 'Conecta dispositivos inalámbricos a la red.'], ['Firewall', `Filtra tráfico según reglas. Ver ${x('firewall', 'Firewall')}.`],
        ])}
        ${box('tip', 'Truco para recordar las capas (de la 1 a la 7)', '<p>"<b>F</b>ísica, <b>E</b>nlace, <b>R</b>ed, <b>T</b>ransporte, <b>S</b>esión, <b>P</b>resentación, <b>A</b>plicación". En la práctica los profesionales hablan de "capa 2" (switches, MAC), "capa 3" (IP, routers), "capa 4" (puertos) y "capa 7" (aplicación).</p>')}`,
        q: { p: 'Un firewall que bloquea por número de puerto trabaja principalmente en la capa…', o: ['1', '2', '4 (transporte)', '7'], a: 2, e: 'Los puertos pertenecen a TCP/UDP, la capa de transporte. Un WAF, en cambio, mira el contenido HTTP (capa 7).' },
      },
      {
        id: 'r-ip', lvl: 1, era: 'medio', t: 'Direcciones IP, MAC, NAT e IPv6',
        html: `<p>Una <b>dirección IP</b> identifica un dispositivo en una red. Una <b>MAC</b> identifica la tarjeta de red físicamente, dentro de la red local.</p>
        <h3>IPv4</h3>
        <p>32 bits escritos en 4 números de 0 a 255: <code>192.168.1.20</code>. Hay unos 4 300 millones de direcciones, que se agotaron en 2011 a nivel mundial.</p>
        ${table(['Rango', 'Tipo', 'Para qué'], [
          ['10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16', 'Privadas (RFC 1918)', 'Redes internas; no se enrutan en internet'],
          ['127.0.0.0/8', 'Loopback', 'Tu propia máquina (127.0.0.1 = localhost)'],
          ['169.254.0.0/16', 'Enlace local (APIPA)', 'Cuando no hay DHCP: señal de un problema'],
          ['100.64.0.0/10', 'CGNAT', 'Tu proveedor comparte una IP pública entre muchos clientes'],
          ['El resto (casi)', 'Públicas', 'Visibles en internet'],
        ])}
        <h3>NAT: por qué tu casa tiene una sola IP pública</h3>
        <p>El router traduce las IP privadas de tus dispositivos a su única IP pública. Efecto de seguridad colateral: desde internet no se puede iniciar una conexión hacia tus equipos (salvo que abras puertos o uses UPnP, que muchos dispositivos IoT abren solos).</p>
        <h3>IPv6</h3>
        <p>128 bits en hexadecimal: <code>2001:db8::1</code>. Hay tantas direcciones que cada dispositivo puede tener una pública. <b>Ojo de seguridad</b>: sin NAT, el firewall IPv6 del router es la única barrera, y muchas redes tienen IPv6 activo sin que nadie lo vigile.</p>
        <h3>MAC y ARP</h3>
        <p>La MAC tiene 48 bits (<code>a4:83:e7:12:34:56</code>); los primeros 24 identifican al fabricante. <b>ARP</b> pregunta en la red local "¿quién tiene la IP 192.168.1.1?" y la respuesta no se verifica, lo que permite el ARP spoofing (lección 9).</p>
        <h3>Comandos para ver tu red</h3>
        ${cmds([
          ['ip a', 'Linux: interfaces y direcciones IP'], ['ip route', 'Linux: tabla de rutas (la "default" es tu puerta de enlace)'],
          ['ip neigh', 'Linux: tabla ARP (IP ↔ MAC vecinas)'], ['ipconfig /all', 'Windows: IP, MAC, DNS, DHCP'],
          ['arp -a', 'Windows/macOS: tabla ARP'], ['curl ifconfig.me', 'Tu IP pública vista desde internet'],
        ])}
        ${box('cruce', 'Cruce', `<p>DHCP es el servicio que te asigna la IP automáticamente; lo configurarás en ${x('servidores', 'Servidores')}. Los rangos privados se usan para diseñar VPC en la nube en ${x('infraestructura', 'Infraestructura')}.</p>`)}`,
        q: { p: '¿Cuál de estas direcciones es privada (no enrutable en internet)?', o: ['8.8.8.8', '172.20.5.4', '1.1.1.1', '93.184.215.14'], a: 1, e: '172.16.0.0/12 abarca de 172.16.0.0 a 172.31.255.255, así que 172.20.5.4 es privada.' },
      },
      {
        id: 'r-subredes', lvl: 2, t: 'Subredes y CIDR sin miedo',
        html: `<p>Una dirección IP tiene dos partes: <b>red</b> (qué red es) y <b>host</b> (qué equipo dentro de esa red). La notación <b>CIDR</b> <code>/24</code> dice cuántos bits son de red.</p>
        ${diagram(`192.168.10.77/24
binario: 11000000.10101000.00001010.01001101
máscara: 11111111.11111111.11111111.00000000   (/24 = 24 unos = 255.255.255.0)
         └──────────── red ─────────┘└ host ┘
Red:        192.168.10.0      (host todo en 0)
Broadcast:  192.168.10.255    (host todo en 1)
Hosts:      192.168.10.1 – 192.168.10.254  → 2^8 − 2 = 254`)}
        ${table(['CIDR', 'Máscara', 'Direcciones', 'Hosts usables', 'Uso típico'], [
          ['/32', '255.255.255.255', '1', '1 (un host)', 'Regla de firewall para una sola IP'],
          ['/30', '255.255.255.252', '4', '2', 'Enlace punto a punto entre routers'],
          ['/28', '255.255.255.240', '16', '14', 'Subred pequeña (DMZ)'],
          ['/24', '255.255.255.0', '256', '254', 'Red de oficina o casa'],
          ['/16', '255.255.0.0', '65 536', '65 534', 'VPC en la nube'],
          ['/8', '255.0.0.0', '16,7 millones', '…', 'Red 10.0.0.0/8 completa'],
        ])}
        <p><b>Fórmula</b>: direcciones = 2<sup>(32 − prefijo)</sup>; hosts usables = esa cifra − 2 (en la nube, AWS reserva 5 por subred).</p>
        ${box('reto', 'Ejercicio mental', '<p>Te dan 10.0.0.0/24 y necesitas 4 subredes iguales. Pides 2 bits más: /26 → 64 direcciones cada una: 10.0.0.0/26, 10.0.0.64/26, 10.0.0.128/26, 10.0.0.192/26. Compruébalo en el laboratorio.</p>')}
        ${lab('subredes', 'Calculadora de subredes con binario')}
        ${code('python', `import ipaddress
red = ipaddress.ip_network("10.0.0.0/24")
for sub in red.subnets(new_prefix=26):
    print(sub, "hosts:", sub.num_addresses - 2, "broadcast:", sub.broadcast_address)
print(ipaddress.ip_address("10.0.0.77") in ipaddress.ip_network("10.0.0.64/26"))  # True`, 'Python: subredes con la biblioteca estándar')}
        ${box('cruce', 'Por qué le importa a seguridad', `<p>La <b>segmentación</b> (separar la red en subredes con reglas entre ellas) es una de las defensas más eficaces contra el movimiento lateral del ransomware. Se diseña aquí y se aplica en ${x('firewall', 'Firewall')} y ${x('arquitectura', 'Arquitectura')}.</p>`)}`,
        q: { p: '¿Cuántos hosts usables tiene una red /27?', o: ['32', '30', '62', '14'], a: 1, e: '2^(32−27) = 32 direcciones, menos red y broadcast = 30 hosts.' },
      },
      {
        id: 'r-puertos', lvl: 1, t: 'TCP, UDP y los puertos que debes saber de memoria',
        html: `<p>La IP lleva el paquete al equipo; el <b>puerto</b> (0–65535) lo lleva al programa correcto dentro del equipo.</p>
        ${table(['', 'TCP', 'UDP'], [
          ['Conexión', 'Sí: saludo de 3 pasos', 'No: "dispara y olvida"'], ['Fiabilidad', 'Reenvía lo perdido, ordena', 'No garantiza'],
          ['Velocidad', 'Más lento', 'Más rápido'], ['Usos', 'Web, correo, SSH, bases de datos', 'DNS, voz, video, juegos, VPN WireGuard, QUIC/HTTP3'],
        ])}
        ${diagram(`Cliente                    Servidor
   │ ── SYN (seq=x) ─────────►  │   "¿hablamos?"
   │ ◄── SYN-ACK (seq=y,ack=x+1) │   "sí"
   │ ── ACK (ack=y+1) ────────►  │   "listo"  → conexión ESTABLISHED
   …datos…
   │ ── FIN ──► / ◄── ACK / FIN ──► …  cierre`, 'Saludo de tres pasos de TCP')}
        ${table(['Puerto', 'Servicio', 'Nota de seguridad'], [
          ['20/21', 'FTP', 'Sin cifrar: usar SFTP (sobre SSH)'], ['22', 'SSH', 'El más atacado por fuerza bruta: usar llaves, no contraseñas'],
          ['23', 'Telnet', 'Sin cifrar; aún aparece en IoT viejo (lo explotó Mirai)'], ['25 / 587 / 465', 'SMTP / envío / SMTPS', 'Relays abiertos = spam'],
          ['53', 'DNS (UDP y TCP)', 'Amplificación DDoS, túneles DNS'], ['80 / 443', 'HTTP / HTTPS', 'La web; 443 también para QUIC (UDP)'],
          ['110 / 143 / 993', 'POP3 / IMAP / IMAPS', 'Usar las variantes cifradas'], ['135, 139, 445', 'RPC, NetBIOS, SMB (Windows)', 'Nunca expuestos a internet: WannaCry usó 445'],
          ['389 / 636', 'LDAP / LDAPS', 'Directorio activo'], ['1433 / 3306 / 5432', 'SQL Server / MySQL / PostgreSQL', 'Bases de datos: jamás públicas'],
          ['3389', 'RDP (escritorio remoto)', 'Puerta de entrada número uno del ransomware'], ['5900', 'VNC', 'A menudo sin contraseña'],
          ['6379 / 27017 / 9200', 'Redis / MongoDB / Elasticsearch', 'Miles de filtraciones por quedar abiertas sin autenticación'],
          ['1883 / 8883', 'MQTT / MQTT con TLS', `IoT, ver ${x('iot', 'IoT')}`], ['51820 (UDP)', 'WireGuard', 'VPN moderna'],
        ])}
        ${lab('puertos', 'Entrenador de puertos y servicios')}
        ${code('bash', `ss -tulpn          # Linux: qué puertos escuchan y qué proceso los abrió
sudo lsof -i :22   # quién usa el puerto 22
netstat -ano       # Windows (o: Get-NetTCPConnection -State Listen)`, 'Ver puertos abiertos en tu propio equipo')}`,
        q: { p: '¿Qué puerto conviene NUNCA exponer a internet porque es la vía de entrada más común del ransomware?', o: ['443', '3389 (RDP)', '53', '123'], a: 1, e: 'RDP expuesto con contraseñas débiles o sin MFA es una de las principales vías iniciales de ransomware. Se accede por VPN o una pasarela con MFA.' },
      },
      {
        id: 'r-dns', lvl: 2, t: 'DNS a fondo: la guía telefónica de internet',
        html: `<p>DNS traduce <code>ejemplo.com</code> a una IP. Es tan básico que, si falla, "se cae internet", y tan confiado que es objetivo constante.</p>
        ${diagram(`Tú → resolver (ISP, 1.1.1.1, 8.8.8.8)
       │ ¿www.ejemplo.com?
       ├─► Servidor raíz (.)         → "pregunta a los de .com"
       ├─► Servidor TLD (.com)       → "pregunta a ns1.ejemplo.com"
       └─► Servidor autoritativo     → "www.ejemplo.com = 93.184.215.14 (TTL 3600)"
   El resolver guarda la respuesta en caché durante el TTL.`, 'Resolución recursiva')}
        ${table(['Registro', 'Para qué', 'Ejemplo'], [
          ['A / AAAA', 'Nombre → IPv4 / IPv6', 'www → 93.184.215.14'], ['CNAME', 'Alias de otro nombre', 'blog → miapp.hosting.com'],
          ['MX', 'Servidores de correo', '10 mail.ejemplo.com'], ['TXT', 'Texto libre: SPF, DKIM, DMARC, verificaciones', 'v=spf1 include:_spf.google.com -all'],
          ['NS', 'Servidores autoritativos', 'ns1.proveedor.com'], ['PTR', 'IP → nombre (inverso)', '14.215.184.93.in-addr.arpa'],
          ['CAA', 'Qué autoridades pueden emitir certificados', '0 issue "letsencrypt.org"'], ['SOA', 'Datos de la zona', 'serial, tiempos de refresco'],
        ])}
        ${code('bash', `dig ejemplo.com A +short            # IP
dig ejemplo.com MX                  # correo
dig _dmarc.ejemplo.com TXT +short   # política DMARC
dig +trace ejemplo.com              # ver toda la cadena raíz → TLD → autoritativo
nslookup -type=TXT ejemplo.com      # Windows
Resolve-DnsName ejemplo.com -Type MX  # PowerShell`, 'Consultas DNS')}
        ${box('ataque', 'Ataques a DNS (qué son, no cómo hacerlos)', ul([
          '<b>Envenenamiento de caché</b>: meter respuestas falsas en un resolver. En 2008 Dan Kaminsky mostró que era mucho más fácil de lo pensado; todo internet parcheó de forma coordinada (aleatorizar el puerto de origen).',
          '<b>Secuestro de dominio</b>: robar la cuenta del registrador y cambiar los NS.',
          '<b>Subdomain takeover</b>: un CNAME apunta a un servicio en la nube que ya se borró; alguien lo reclama y controla tu subdominio.',
          '<b>Túnel DNS</b>: sacar datos o controlar malware escondiendo información en consultas DNS.',
          '<b>Amplificación</b>: una consulta pequeña con IP falsificada genera una respuesta grande hacia la víctima (DDoS).',
        ]))}
        ${box('defensa', 'Defensas', ul(['<b>DNSSEC</b>: firma las respuestas para detectar falsificaciones.', '<b>DoH / DoT</b> (DNS sobre HTTPS/TLS): cifra las consultas para que no se espíen en tránsito.', '<b>Filtrado DNS</b> (Quad9, NextDNS, Pi-hole, servicios corporativos): bloquear dominios maliciosos conocidos.', 'Registrar y vigilar consultas DNS: es una de las mejores fuentes para detectar malware en un SOC.', 'Bloqueo de registrador (registry lock) y MFA en la cuenta del dominio.']))}
        ${box('cruce', 'Cruce', `<p>DNS es la mina de oro del ${x('osint', 'OSINT')} (subdominios, correo, proveedores) y la base del correo seguro (SPF/DKIM/DMARC) que se configura en ${x('servidores', 'Servidores')}.</p>`)}`,
        q: { p: '¿Qué registro DNS indica qué servidores reciben el correo de un dominio?', o: ['A', 'MX', 'CNAME', 'PTR'], a: 1, e: 'MX (Mail eXchanger) lista los servidores de correo con su prioridad.' },
      },
      {
        id: 'r-http-tls', lvl: 2, era: 'ahora', t: 'HTTP, HTTPS y TLS 1.3',
        html: `<p>HTTP es un protocolo de texto: el cliente pide, el servidor responde. HTTPS es HTTP dentro de un túnel <b>TLS</b> que da tres garantías: <b>confidencialidad</b> (cifrado), <b>integridad</b> (nadie lo altera) y <b>autenticidad</b> (hablas con el servidor real, gracias al certificado).</p>
        ${code('text', `GET /login HTTP/1.1
Host: banco.ejemplo
User-Agent: Mozilla/5.0
Cookie: session=abc123

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Strict-Transport-Security: max-age=31536000; includeSubDomains
Set-Cookie: session=xyz; Secure; HttpOnly; SameSite=Lax`, 'Una petición y su respuesta')}
        ${table(['Código', 'Significado'], [['2xx', 'Éxito (200 OK, 201 Created, 204 sin contenido)'], ['3xx', 'Redirección (301 permanente, 302 temporal, 304 no modificado)'], ['4xx', 'Error del cliente (400, 401 sin autenticar, 403 prohibido, 404 no existe, 429 demasiadas peticiones)'], ['5xx', 'Error del servidor (500, 502 Bad Gateway, 503 no disponible)']])}
        <h3>El saludo TLS 1.3, simplificado</h3>
        ${ul(['El cliente envía los algoritmos que soporta y su parte del intercambio de llaves (X25519 o, desde 2024, el híbrido post-cuántico X25519MLKEM768).', 'El servidor responde con su parte, su <b>certificado</b> y una firma que demuestra que tiene la llave privada.', 'Ambos derivan la misma llave simétrica (AES-GCM o ChaCha20) sin haberla enviado nunca. Todo en <b>un solo viaje de ida y vuelta</b>.', 'El navegador verifica la cadena del certificado hasta una autoridad raíz de confianza y que el nombre coincida.'])}
        ${code('bash', `curl -I https://ejemplo.com                        # solo cabeceras
curl -v https://ejemplo.com 2>&1 | grep -E "SSL|TLS|subject|issuer"
openssl s_client -connect ejemplo.com:443 -servername ejemplo.com </dev/null | openssl x509 -noout -subject -issuer -dates
nmap --script ssl-enum-ciphers -p 443 tu-servidor-propio.lan    # auditar TUS servidores`, 'Inspeccionar HTTPS')}
        ${table(['Versión', 'Estado hoy'], [['SSL 2.0 / 3.0', 'Prohibidas (POODLE, 2014)'], ['TLS 1.0 / 1.1', 'Obsoletas desde 2021 (RFC 8996)'], ['TLS 1.2', 'Aceptable con buenos cifrados'], ['TLS 1.3', 'Recomendada (2018)']])}
        ${box('cruce', 'Cruce', `<p>Las cabeceras de seguridad (HSTS, CSP…) se configuran en ${x('servidores', 'Servidores')} y puedes evaluarlas en el ${CA.H.x('lab/headers', 'analizador de cabeceras')}. Los certificados y la criptografía post-cuántica: ${x('cuantica', 'Cuántica')}.</p>`)}`,
        q: { p: '¿Qué aporta el certificado en HTTPS?', o: ['Velocidad', 'Demostrar que hablas con el servidor legítimo de ese dominio', 'Comprimir los datos', 'Ocultar tu IP'], a: 1, e: 'El certificado, firmado por una autoridad de confianza, vincula el nombre de dominio con una llave pública; el servidor prueba que tiene la llave privada.' },
      },
      {
        id: 'r-diagnostico', lvl: 2, t: 'Caja de herramientas: ping, traceroute, ss, nmap, tcpdump y Wireshark',
        html: `<p>Estas herramientas las usan por igual administradores, defensores y atacantes. Úsalas <b>solo en tu red o con autorización</b>.</p>
        ${cmds([
          ['ping -c 4 1.1.1.1', '¿Hay conectividad? Mide latencia (ICMP)'], ['traceroute 1.1.1.1 / tracert', 'Por qué routers pasa el paquete'],
          ['mtr 1.1.1.1', 'ping + traceroute en vivo: dónde se pierde la conexión'], ['ss -tunap', 'Conexiones y puertos de tu equipo'],
          ['curl -v http://localhost:8080', 'Probar un servicio web'], ['nc -zv 192.168.1.10 22', 'Probar si un puerto acepta conexión (netcat)'],
          ['nmap -sn 192.168.1.0/24', 'Descubrir equipos vivos en TU red'], ['nmap -sV -p 1-1000 192.168.1.10', 'Puertos y versiones de servicios en tu equipo de laboratorio'],
          ['sudo tcpdump -i eth0 port 53 -n', 'Capturar tráfico DNS'], ['sudo tcpdump -w captura.pcap', 'Guardar para abrir con Wireshark'],
        ])}
        <h3>Nmap: el mapa de la red</h3>
        <p>Creado por Gordon Lyon (Fyodor) en 1997. Envía paquetes y deduce por las respuestas qué puertos están <b>abiertos</b>, <b>cerrados</b> o <b>filtrados</b> (un firewall los bloquea), qué versión de servicio corre y a veces qué sistema operativo. Los defensores lo usan para inventariar y auditar; es la forma de ver tu red "como la ve un atacante".</p>
        <h3>Wireshark: filtros de visualización útiles</h3>
        ${cmds([['ip.addr == 192.168.1.20', 'Todo lo de una IP'], ['tcp.flags.syn == 1 && tcp.flags.ack == 0', 'Intentos de conexión (útil para ver escaneos)'], ['dns', 'Consultas DNS'], ['http.request', 'Peticiones HTTP sin cifrar'], ['tls.handshake.type == 1', 'Client Hello: ver SNI (a qué sitio se conecta)'], ['tcp.analysis.retransmission', 'Problemas de red']])}
        ${box('defensa', 'Cómo se ve un escaneo desde el lado defensor', '<p>Muchos SYN desde una misma IP hacia muchos puertos en segundos, sin completar la conexión. Un IDS como Suricata o Zeek lo detecta; un firewall puede limitarlo. En el <a href="#/lab/logs">laboratorio de logs</a> practicas a reconocer patrones así.</p>')}
        ${box('reto', 'Práctica segura', '<p>Instala una máquina virtual (VirtualBox) con Ubuntu Server y otra con Kali o Parrot en una red "solo anfitrión". Escanea la de Ubuntu, captura con Wireshark al mismo tiempo y relaciona cada línea de Nmap con los paquetes que ves.</p>')}`,
        q: { p: 'En Nmap, ¿qué suele significar un puerto "filtrado"?', o: ['Que el servicio está caído', 'Que un firewall está bloqueando o descartando los paquetes', 'Que está abierto', 'Que usa UDP'], a: 1, e: 'Filtrado = no llega respuesta clara (o llega un ICMP de prohibido); normalmente hay un firewall en medio.' },
      },
      {
        id: 'r-wifi-vpn', lvl: 3, era: 'ahora', t: 'Wi-Fi, VLAN, VPN y BGP: redes de verdad',
        html: `<h3>Wi-Fi</h3>
        ${table(['Seguridad', 'Estado'], [['WEP (1997)', 'Roto en minutos; prohibido'], ['WPA (2003)', 'Obsoleto'], ['WPA2-PSK (2004)', 'Aceptable con contraseña larga; vulnerable a ataques de diccionario sin conexión y a KRACK (2017) si no está parcheado'], ['WPA2/WPA3-Enterprise (802.1X)', 'Cada usuario con su credencial o certificado; estándar en empresas'], ['WPA3-SAE (2018)', 'Recomendado: resiste ataques de diccionario sin conexión']])}
        <h3>VLAN</h3><p>Dividen un switch físico en varias redes lógicas (por ejemplo: empleados, invitados, cámaras, servidores). Con reglas de firewall entre VLAN, una cámara IoT infectada no puede ver tus servidores.</p>
        <h3>VPN</h3>
        ${cards([['IPsec', 'Clásico entre sedes (site-to-site); complejo.'], ['OpenVPN', 'Sobre TLS; muy usado desde 2001.'], ['WireGuard (2020 en el kernel Linux)', 'Unas 4 000 líneas de código, criptografía moderna fija, muy rápido. Base de Tailscale y otras.'], ['ZTNA', 'Sustituto moderno de la VPN: acceso por aplicación verificando identidad y dispositivo en cada conexión (Zero Trust).']])}
        ${code('ini', `# /etc/wireguard/wg0.conf  (servidor de laboratorio)
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <llave_privada_servidor>

[Peer]
PublicKey = <llave_publica_cliente>
AllowedIPs = 10.8.0.2/32`, 'WireGuard: una VPN completa en 8 líneas')}
        ${code('bash', `wg genkey | tee privada.key | wg pubkey > publica.key
sudo wg-quick up wg0 && sudo wg show`, 'Generar llaves y levantar el túnel')}
        <h3>BGP: el protocolo que une internet (y su fragilidad)</h3>
        <p>Internet son unas 75 000 redes autónomas (AS) que se anuncian entre sí qué direcciones alcanzan mediante <b>BGP</b>. BGP confía en lo que le dicen.</p>
        ${tl([['2008', 'Pakistán "secuestra" YouTube', 'Para bloquear YouTube en su país, Pakistan Telecom anunció una ruta más específica que se propagó al mundo y dejó YouTube caído globalmente unas dos horas.'], ['2018', 'Robo de criptomonedas vía BGP + DNS', 'Se desviaron las IP del DNS de Amazon Route 53 para redirigir usuarios de MyEtherWallet a un sitio falso.'], ['2021', 'Caída de Facebook (4 de octubre)', 'Un cambio de configuración retiró sus rutas BGP; sus DNS desaparecieron de internet ~6 horas. No fue un ataque, pero mostró lo crítico de BGP.']])}
        ${box('defensa', 'Defensa: RPKI', '<p>RPKI firma qué AS puede anunciar qué prefijos; los routers descartan anuncios inválidos. En 2025 más de la mitad de las rutas de internet ya están cubiertas por RPKI.</p>')}`,
        q: { p: '¿Qué tecnología protege contra anuncios BGP falsos?', o: ['WPA3', 'RPKI', 'VLAN', 'NAT'], a: 1, e: 'RPKI (Resource Public Key Infrastructure) permite validar criptográficamente que un AS está autorizado a anunciar un prefijo.' },
      },
      {
        id: 'r-ataques', lvl: 3, t: 'Ataques de red y cómo se detectan',
        html: `<p>Explicación conceptual de los ataques de red que debes reconocer, con su defensa. Saber <b>qué</b> pasa es suficiente para detectarlo y prevenirlo.</p>
        ${table(['Ataque', 'Qué ocurre', 'Señales', 'Defensa'], [
          ['ARP spoofing / MITM', 'Un equipo de la red local responde ARP falsos y se pone "en medio" del tráfico', 'La MAC del router cambia en <code>ip neigh</code>; MAC duplicadas', 'Dynamic ARP Inspection, 802.1X, cifrado de extremo a extremo (TLS, VPN)'],
          ['DHCP falso', 'Un servidor DHCP no autorizado entrega puerta de enlace o DNS del atacante', 'Clientes con DNS raros', 'DHCP snooping en el switch'],
          ['Punto de acceso falso (evil twin)', 'Una red Wi-Fi con el mismo nombre que la legítima', 'Dos BSSID con el mismo SSID', 'WPA3/802.1X con validación de certificado, WIDS'],
          ['Escaneo de puertos', 'Reconocimiento previo', 'Muchos SYN a muchos puertos', 'IDS, limitar exposición, reglas de firewall'],
          ['DDoS volumétrico', 'Saturar el ancho de banda con tráfico de botnets o amplificación', 'Picos de tráfico UDP/ICMP', 'Mitigación en la nube (anycast, scrubbing): Cloudflare, Akamai, AWS Shield'],
          ['DDoS de aplicación (capa 7)', 'Muchas peticiones HTTP "legítimas"', 'Picos en URLs costosas', 'WAF, límites de tasa, desafíos'],
          ['Sniffing', 'Leer tráfico sin cifrar', '—', 'Cifrar todo: HTTPS, SSH, VPN'],
          ['Túnel DNS / exfiltración', 'Datos escondidos en tráfico permitido', 'Consultas largas y aleatorias a un mismo dominio', 'Análisis de DNS, proxy, DLP'],
        ])}
        ${box('noticia', 'Récords de DDoS', '<p>El ataque de Mirai contra el proveedor DNS Dyn (21 de octubre de 2016) dejó sin acceso a Twitter, Netflix, Reddit y GitHub en buena parte de EE. UU., usando cámaras y routers domésticos. Desde entonces los récords no paran: en 2023 la falla "HTTP/2 Rapid Reset" permitió ataques de cientos de millones de peticiones por segundo, y en 2025 Cloudflare reportó ataques volumétricos por encima de 20 terabits por segundo provenientes de botnets de dispositivos IoT.</p>')}
        ${box('defensa', 'Herramientas de detección de red', ul(['<b>Suricata</b> y <b>Snort</b>: IDS/IPS por firmas.', '<b>Zeek</b>: genera registros ricos de cada conexión (conn.log, dns.log, http.log).', '<b>NetFlow/IPFIX</b>: quién habló con quién, cuánto y cuándo.', '<b>NDR</b> comerciales con aprendizaje automático (Darktrace, Vectra, ExtraHop).']))}
        ${box('cruce', 'Cruces', `<p>Mirai se estudia en ${x('iot', 'IoT')}; la mitigación de DDoS en ${x('infraestructura', 'Infraestructura')}; la detección con IA en ${x('ia', 'IA aplicada')}.</p>`)}`,
        q: { p: '¿Cuál es la defensa más general contra el espionaje del tráfico (sniffing) en una red que no controlas?', o: ['Cambiar la MAC', 'Cifrar el tráfico (HTTPS, SSH, VPN)', 'Usar IPv4', 'Apagar el firewall'], a: 1, e: 'Si el tráfico va cifrado de extremo a extremo, aunque alguien lo capture no puede leerlo ni alterarlo sin que se note.' },
      },
    ],
  });
})();
