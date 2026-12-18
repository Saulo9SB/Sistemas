/* Sección: Firewall */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, lab, tl } = CA.H;
  CA.section({
    id: 'firewall', icon: '🧱', title: 'Firewall y seguridad perimetral', short: 'Firewall', group: 'Sistemas', color: '#f87171',
    desc: 'Desde el filtro de paquetes hasta el NGFW, WAF y la microsegmentación. Cómo pensar reglas, iptables/nftables, UFW, firewalld, Windows y nube.',
    labs: ['firewall'],
    lessons: [
      {
        id: 'fw-intro', lvl: 1, era: 'antes', t: 'Qué es un firewall y cómo evolucionó',
        html: `<p>Un <b>firewall</b> ("cortafuegos") decide qué tráfico pasa entre dos zonas según reglas. El nombre viene de la pared que separa el motor del habitáculo en un auto.</p>
        ${tl([
          ['1988', 'Filtro de paquetes (DEC)', 'Mira cada paquete aislado: IP origen/destino, puerto, protocolo. Rápido pero "tonto".'],
          ['1989–1990', 'Pasarelas de circuito y de aplicación (AT&amp;T Bell Labs)', 'Proxies que entienden el protocolo.'],
          ['1994', 'Inspección con estado (Check Point FireWall-1)', 'Recuerda las conexiones: si tú iniciaste la conexión, deja volver la respuesta automáticamente.'],
          ['2001', 'iptables en Linux 2.4', 'Firewall con estado en el kernel Linux. En 2014 llega su sucesor, nftables.'],
          ['2007', 'NGFW (Palo Alto Networks)', 'Firewall de nueva generación: identifica aplicaciones y usuarios, no solo puertos; incluye IPS y filtrado de URL.'],
          ['2010s', 'WAF y firewalls en la nube', 'Security groups de AWS, NSG de Azure, firewalls como servicio (FWaaS) y SASE.'],
          ['Hoy', 'Microsegmentación y Zero Trust', 'Reglas entre cada carga de trabajo, basadas en identidad; el perímetro ya no es una sola pared.'],
        ])}
        ${table(['Tipo', 'Dónde vive', 'Ejemplos'], [['De red / perimetral', 'Entre tu red e internet', 'Fortinet FortiGate, Palo Alto, Cisco, pfSense/OPNsense'], ['De host', 'En cada equipo', 'nftables/UFW/firewalld, Windows Defender Firewall'], ['WAF', 'Delante de aplicaciones web', 'ModSecurity + OWASP CRS, Cloudflare, AWS WAF'], ['En la nube', 'Alrededor de recursos virtuales', 'Security Groups, NSG, Cloud Armor'], ['De contenedores', 'Entre pods', 'Kubernetes NetworkPolicy, Cilium']])}
        ${box('tip', 'Idea clave', '<p>Un firewall reduce la <b>superficie de ataque</b>: lo que no se puede alcanzar, no se puede atacar. Pero no protege lo que sí dejas pasar (una aplicación web vulnerable en el 443 sigue siendo vulnerable).</p>')}`,
        q: { p: '¿Qué aportó la inspección "con estado" (stateful)?', o: ['Cifrar el tráfico', 'Recordar conexiones para permitir automáticamente las respuestas', 'Bloquear virus', 'Acelerar internet'], a: 1, e: 'El firewall mantiene una tabla de conexiones; las respuestas a conexiones iniciadas desde dentro se permiten sin regla explícita.' },
      },
      {
        id: 'fw-reglas', lvl: 1, t: 'Cómo se piensan las reglas',
        html: `${ol(['<b>Denegar por defecto</b> (default deny): todo lo que no está explícitamente permitido, se bloquea.', '<b>Las reglas se evalúan en orden</b>: la primera que coincide decide. Las específicas van arriba, las generales abajo.', '<b>Permitir conexiones establecidas</b> (estado ESTABLISHED, RELATED).', '<b>Mínimo necesario</b>: origen, destino, puerto y protocolo concretos. Nada de "any/any".', '<b>Controlar también la salida</b> (egress): un servidor rara vez necesita conectarse a cualquier sitio de internet.', '<b>Registrar</b> lo que se bloquea y lo que se permite en reglas críticas.', '<b>Documentar</b>: cada regla con dueño, motivo y fecha de revisión.'])}
        ${diagram(`             INTERNET
                │
         [Firewall externo]
        ┌───────┴─────────┐
      DMZ                 │  ← servidores públicos (web, correo, proxy)
   10.0.10.0/24           │
        └───────┬─────────┘
         [Firewall interno]
        ┌───────┼───────────────┐
   Usuarios   Servidores     IoT/cámaras
 10.0.20.0/24 10.0.30.0/24   10.0.40.0/24   ← cada zona con reglas entre sí`, 'Arquitectura clásica con DMZ y zonas')}
        ${table(['#', 'Origen', 'Destino', 'Puerto', 'Acción', 'Motivo'], [
          ['1', 'any', 'DMZ web 10.0.10.5', 'TCP 443', 'Permitir', 'Sitio público'],
          ['2', 'DMZ web', 'BD 10.0.30.8', 'TCP 5432', 'Permitir', 'La web consulta la base de datos'],
          ['3', 'Admins 10.0.20.0/28', 'Servidores', 'TCP 22', 'Permitir', 'Administración'],
          ['4', 'IoT 10.0.40.0/24', 'Usuarios/Servidores', 'any', 'Denegar + registrar', 'Aislar IoT'],
          ['5', 'any', 'any', 'any', 'Denegar', 'Regla final por defecto'],
        ])}
        ${lab('firewall', 'Simulador de firewall: escribe reglas y lanza paquetes')}
        ${box('cruce', 'Cruce', `<p>Las zonas salen del diseño de subredes de ${x('redes', 'Redes')} y del diseño de ${x('arquitectura', 'Arquitectura')}.</p>`)}`,
        q: { p: 'Si la regla 1 permite "any → servidor puerto 22" y la regla 2 deniega "IP 1.2.3.4 → servidor 22", ¿qué pasa con 1.2.3.4?', o: ['Se bloquea', 'Se permite, porque la primera regla que coincide decide', 'Depende del día', 'El firewall falla'], a: 1, e: 'El orden importa: la regla específica debe ir antes que la general.' },
      },
      {
        id: 'fw-nft', lvl: 2, t: 'iptables y nftables: el firewall del kernel Linux',
        html: `<p>El kernel Linux filtra paquetes con <b>Netfilter</b>. Se configura con <b>iptables</b> (clásico, todavía muy presente) o <b>nftables</b> (el moderno, por defecto en Debian, RHEL y Ubuntu actuales). UFW y firewalld son capas "amigables" encima.</p>
        ${diagram(`Paquete entrante → PREROUTING → ¿es para mí? ─sí→ INPUT → proceso local
                                       └─no→ FORWARD → POSTROUTING → sale (router)
Proceso local → OUTPUT → POSTROUTING → sale`, 'Recorrido de un paquete por las cadenas')}
        ${code('text', `#!/usr/sbin/nft -f
# /etc/nftables.conf — servidor web con SSH restringido
flush ruleset

table inet filtro {
  set admins { type ipv4_addr; flags interval; elements = { 203.0.113.0/24 } }

  chain input {
    type filter hook input priority 0; policy drop;     # denegar por defecto
    ct state established,related accept                 # respuestas a lo que ya existe
    ct state invalid drop
    iif "lo" accept                                     # loopback
    ip protocol icmp icmp type echo-request limit rate 5/second accept
    ip6 nexthdr icmpv6 accept                           # IPv6 necesita ICMPv6
    tcp dport 22 ip saddr @admins ct state new limit rate 10/minute accept
    tcp dport { 80, 443 } accept
    log prefix "nft-drop: " limit rate 5/minute counter drop
  }
  chain forward { type filter hook forward priority 0; policy drop; }
  chain output  { type filter hook output priority 0; policy accept; }
}`, 'nftables completo y comentado')}
        ${code('bash', `sudo nft -c -f /etc/nftables.conf     # validar sintaxis
sudo nft -f /etc/nftables.conf        # aplicar
sudo nft list ruleset                 # ver reglas
sudo systemctl enable nftables        # persistir al arranque
journalctl -k | grep nft-drop         # ver lo bloqueado`, 'Aplicar y verificar')}
        ${code('bash', `sudo iptables -L -n -v --line-numbers
sudo iptables -P INPUT DROP
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT
sudo iptables -A INPUT -p tcp -s 203.0.113.0/24 --dport 22 -j ACCEPT
sudo iptables-save > /etc/iptables/rules.v4     # paquete iptables-persistent`, 'El equivalente en iptables (lo verás en documentación antigua y en Docker)')}
        ${box('warn', 'No te quedes fuera', '<p>En un servidor remoto, aplica las reglas con un "seguro": <code>sudo nft -f reglas.conf; sleep 60; sudo nft flush ruleset</code> en una sesión <code>screen</code>/<code>tmux</code>; si pierdes conexión, en un minuto se borran. Si todo va bien, cancelas. Ojo también: <b>Docker</b> escribe sus propias reglas y puede publicar puertos saltándose UFW.</p>')}`,
        q: { p: 'En nftables, ¿qué hace "policy drop" en la cadena input?', o: ['Permite todo', 'Descarta todo lo que no coincida con una regla de aceptación', 'Borra las reglas', 'Registra todo'], a: 1, e: 'Es la política por defecto: denegar lo no permitido explícitamente.' },
      },
      {
        id: 'fw-otros', lvl: 2, era: 'ahora', t: 'UFW, firewalld, Windows y la nube',
        html: `<h3>UFW (Ubuntu)</h3>
        ${cmds([['sudo ufw default deny incoming', 'Denegar entrante'], ['sudo ufw allow 443/tcp', 'Permitir HTTPS'], ['sudo ufw allow from 10.0.0.0/24 to any port 22', 'SSH solo desde la red interna'], ['sudo ufw limit ssh', 'Limitar conexiones repetidas'], ['sudo ufw status numbered · sudo ufw delete 3', 'Ver y borrar reglas'], ['sudo ufw logging on', 'Registrar']])}
        <h3>firewalld (RHEL, Rocky, Fedora)</h3>
        ${cmds([['firewall-cmd --get-active-zones', 'Zonas activas (public, internal, trusted…)'], ['sudo firewall-cmd --permanent --add-service=https', 'Permitir servicio'], ['sudo firewall-cmd --permanent --add-rich-rule=\'rule family=ipv4 source address=10.0.0.0/24 service name=ssh accept\'', 'Regla detallada'], ['sudo firewall-cmd --reload', 'Aplicar'], ['firewall-cmd --list-all', 'Ver la configuración']])}
        <h3>Windows Defender Firewall (PowerShell)</h3>
        ${code('powershell', `Get-NetFirewallProfile | Select Name, Enabled, DefaultInboundAction
Set-NetFirewallProfile -All -Enabled True -DefaultInboundAction Block
New-NetFirewallRule -DisplayName "RDP solo desde admin" -Direction Inbound -Protocol TCP -LocalPort 3389 -RemoteAddress 10.0.20.0/28 -Action Allow
New-NetFirewallRule -DisplayName "Bloquear SMB entrante" -Direction Inbound -Protocol TCP -LocalPort 445 -Action Block
Get-NetFirewallRule -Enabled True -Direction Inbound | Select DisplayName, Action | Sort DisplayName
# Registro de paquetes descartados
Set-NetFirewallProfile -All -LogBlocked True -LogFileName "%systemroot%\\system32\\LogFiles\\Firewall\\pfirewall.log"`, 'Administrar el firewall de Windows')}
        <h3>Firewalls en la nube</h3>
        ${table(['Proveedor', 'A nivel de instancia (con estado)', 'A nivel de subred', 'Gestionado / perimetral'], [['AWS', 'Security Groups', 'Network ACL (sin estado)', 'AWS Network Firewall, WAF, Shield'], ['Azure', 'NSG', 'NSG en subred', 'Azure Firewall, Front Door WAF'], ['Google Cloud', 'Reglas de firewall de VPC', 'Políticas jerárquicas', 'Cloud NGFW, Cloud Armor']])}
        ${code('hcl', `resource "aws_security_group" "web" {
  name   = "web"
  vpc_id = aws_vpc.main.id
  ingress {
    description = "HTTPS publico"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    description = "Solo hacia la base de datos"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.30.0/24"]
  }
}`, 'Security Group como código (Terraform)')}
        ${box('cruce', 'Cruce', `<p>Definir firewalls como código y revisarlos automáticamente (con herramientas como Checkov o tfsec) es práctica de ${x('devops', 'DevSecOps')}.</p>`)}`,
        q: { p: 'En AWS, ¿qué elemento funciona como firewall con estado alrededor de cada instancia?', o: ['Network ACL', 'Security Group', 'Route 53', 'S3'], a: 1, e: 'Los Security Groups son con estado; las NACL son sin estado y actúan por subred.' },
      },
      {
        id: 'fw-ngfw', lvl: 3, era: 'ahora', t: 'NGFW, IDS/IPS, WAF y por qué los dispositivos de borde son el blanco favorito',
        html: `${cards([['NGFW', 'Identifica la aplicación (no solo el puerto), el usuario (vía AD/Entra) y aplica IPS, antivirus, filtrado de URL y DNS.'], ['IDS / IPS', 'Detecta (IDS) o bloquea (IPS) patrones de ataque conocidos o anómalos. Suricata y Snort son los motores abiertos más usados.'], ['WAF', 'Entiende HTTP: bloquea inyecciones, XSS, bots, abusos de API. Reglas OWASP CRS.'], ['Inspección TLS', 'El firewall descifra y vuelve a cifrar para ver dentro del tráfico. Potente, pero delicado: privacidad, rendimiento y riesgo si se implementa mal.'], ['SASE / SSE', 'Firewall, proxy, ZTNA y CASB entregados desde la nube cerca del usuario remoto.'], ['Microsegmentación', 'Reglas entre cada servidor o carga, a menudo basadas en etiquetas e identidad (Illumio, Guardicore, Cilium, NSX).']])}
        ${code('text', `# Regla de Suricata (detección): alerta ante muchos intentos de conexión SSH
alert tcp any any -> $HOME_NET 22 (msg:"Posible fuerza bruta SSH"; flow:to_server; flags:S; \\
  detection_filter:track by_src, count 20, seconds 60; classtype:attempted-admin; sid:1000001; rev:1;)`, 'Así se ve una firma de IDS')}
        ${box('noticia', 'La paradoja: el firewall como puerta de entrada', '<p>Desde 2023 los informes de Mandiant, Verizon DBIR y CISA coinciden: la explotación de <b>dispositivos de borde</b> (firewalls, VPN SSL, pasarelas) es una de las principales vías de acceso inicial. Casos destacados: <b>Citrix Bleed</b> (CVE-2023-4966, robo de sesiones, usado contra Boeing y bancos), las cadenas de fallas de <b>Ivanti Connect Secure</b> (2024), <b>PAN-OS GlobalProtect</b> (CVE-2024-3400) y fallas repetidas en <b>Fortinet</b> FortiOS/FortiGate. Son equipos expuestos a internet, con privilegios altos, sin EDR y que muchas organizaciones parchean tarde.</p>')}
        ${box('defensa', 'Cómo proteger el propio firewall', ul(['Suscribirse a los avisos del fabricante y al catálogo <b>KEV</b> de CISA; parchear dispositivos de borde en horas o días, no semanas.', 'Interfaz de administración <b>nunca</b> expuesta a internet.', 'MFA para la VPN y para la administración.', 'Enviar sus registros al SIEM y vigilar cambios de configuración.', 'Plan para reemplazar equipos fuera de soporte (EoL).', 'Considerar ZTNA para reducir la VPN expuesta.']))}`,
        q: { p: '¿Por qué los firewalls y VPN se han vuelto objetivos tan frecuentes?', o: ['Porque son baratos', 'Porque están expuestos a internet, tienen privilegios altos y a menudo se parchean tarde', 'Porque no tienen sistema operativo', 'Porque son de software libre'], a: 1, e: 'Comprometer el borde da acceso directo a la red interna, a menudo sin que ningún EDR lo vea.' },
      },
      {
        id: 'fw-egress', lvl: 3, t: 'Filtrado de salida, DNS y detección con los registros del firewall',
        html: `<p>Casi todo malware necesita <b>comunicarse hacia fuera</b>: con su servidor de comando y control (C2) o para sacar datos. Por eso el filtrado de salida es de los controles más infravalorados.</p>
        ${table(['Control', 'Qué logra'], [['Servidores sin salida directa a internet', 'Solo vía proxy con lista de permitidos (repositorios de parches, APIs necesarias)'], ['Forzar DNS interno', 'Bloquear el 53/853 hacia afuera salvo desde tus resolvers; filtrar dominios maliciosos y recién registrados'], ['Bloquear protocolos innecesarios', 'SMB, RDP, Telnet, Tor hacia internet'], ['Inspección de destinos', 'Alertar por conexiones a países o ASN inesperados, o a servicios de almacenamiento no aprobados (exfiltración)']])}
        ${code('bash', `# ¿Qué IP internas fueron más bloqueadas al intentar salir? (registro de nftables)
journalctl -k --since today | grep "nft-drop" | grep -oE "SRC=[0-9.]+" | sort | uniq -c | sort -rn | head
# Conexiones salientes persistentes desde un servidor (posible "beaconing")
ss -tnp state established '( dport != :443 and dport != :80 )'`, 'Pistas en los registros')}
        ${box('ia', 'Beaconing', '<p>El malware suele "llamar a casa" a intervalos regulares (por ejemplo, cada 60 s ± 10 %). Esa regularidad estadística se detecta en registros de firewall o proxy aunque el tráfico vaya cifrado. Herramientas como RITA (Active Countermeasures) y modelos de aprendizaje automático buscan exactamente eso. Lo verás en ' + CA.H.x('ia', 'IA aplicada') + '.</p>')}`,
        q: { p: '¿Qué ventaja tiene restringir el tráfico de salida de los servidores?', o: ['Ninguna', 'Dificulta que el malware contacte a su servidor de control o saque datos', 'Acelera el disco', 'Evita actualizaciones'], a: 1, e: 'Sin salida libre, un malware instalado no puede recibir órdenes ni exfiltrar fácilmente, y sus intentos quedan registrados.' },
      },
    ],
  });
})();
