/* Sección: Servidores */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, lab, tl } = CA.H;
  CA.section({
    id: 'servidores', icon: '🖥️', title: 'Servidores', group: 'Sistemas', color: '#60a5fa',
    desc: 'Qué es un servidor y qué tipos hay: web, proxy, bases de datos, correo, directorio activo, virtualización. Configuración segura, OWASP Top 10 y disponibilidad.',
    labs: ['headers'],
    lessons: [
      {
        id: 'sv-intro', lvl: 1, era: 'medio', t: 'Qué es un servidor y qué formas toma hoy',
        html: `<p>Un <b>servidor</b> es un programa (y por extensión el equipo donde corre) que <b>espera peticiones y responde</b>. Tu navegador es el cliente; el servidor web le entrega la página.</p>
        ${table(['Forma', 'Qué es', 'Ejemplo', 'Quién parchea el sistema operativo'], [
          ['Físico (bare metal)', 'Un equipo dedicado en un rack', 'Dell PowerEdge, HPE ProLiant', 'Tú'],
          ['Máquina virtual', 'Un servidor simulado sobre un hipervisor', 'VMware, Proxmox, EC2', 'Tú (el hipervisor, quien lo administre)'],
          ['Contenedor', 'Proceso aislado que comparte el kernel', 'Docker, Kubernetes', 'Tú (la imagen)'],
          ['Plataforma (PaaS)', 'Subes tu código; ellos gestionan el resto', 'Heroku, App Service, Cloud Run', 'El proveedor'],
          ['Sin servidor (serverless)', 'Funciones que se ejecutan por evento', 'AWS Lambda, Cloudflare Workers', 'El proveedor'],
        ])}
        ${cards([
          ['Web', 'Entrega páginas y APIs: nginx, Apache, IIS, Caddy.'], ['Proxy / balanceador', 'Intermediario que reparte carga y protege: HAProxy, nginx, Envoy.'],
          ['Base de datos', 'Guarda datos estructurados: PostgreSQL, MySQL, SQL Server, MongoDB, Redis.'], ['DNS', 'Resuelve nombres: BIND, Unbound, Windows DNS.'],
          ['DHCP', 'Asigna IP automáticamente: Kea, dnsmasq, Windows DHCP.'], ['Correo', 'Envía y recibe: Postfix, Exchange; o en la nube: Microsoft 365, Google Workspace.'],
          ['Archivos', 'Comparte carpetas: Samba/SMB, NFS, NAS (Synology, TrueNAS).'], ['Directorio', 'Usuarios y permisos centralizados: Active Directory, Entra ID, FreeIPA.'],
        ])}
        ${box('tip', 'Modelo de responsabilidad compartida', `<p>Cuanto más "arriba" subes (de físico a serverless), menos parcheas tú, pero <b>siempre</b> eres responsable de tus datos, tus credenciales y tu configuración. La mayoría de filtraciones en la nube no son fallas del proveedor, sino configuraciones del cliente. Ver ${x('infraestructura', 'Infraestructura')}.</p>`)}`,
        q: { p: 'En un servicio serverless como AWS Lambda, ¿de qué sigues siendo responsable?', o: ['Del hardware', 'Del sistema operativo', 'De tu código, tus datos, permisos y configuración', 'De nada'], a: 2, e: 'El proveedor gestiona la infraestructura, pero los permisos (IAM), los secretos y el código son tuyos.' },
      },
      {
        id: 'sv-web', lvl: 1, era: 'ahora', t: 'Servidor web con nginx y HTTPS gratis',
        html: `<p><b>nginx</b> (2004, Igor Sysoev) y <b>Apache</b> (1995) sirven la mayor parte de la web; <b>Caddy</b> configura HTTPS automáticamente; <b>IIS</b> es el de Windows. Let's Encrypt (2015) hizo los certificados gratuitos y automáticos: hoy más del 90 % de las páginas que se cargan en Chrome usan HTTPS.</p>
        ${code('bash', `sudo apt install nginx certbot python3-certbot-nginx
sudo systemctl enable --now nginx
sudo certbot --nginx -d midominio.com -d www.midominio.com   # obtiene e instala el certificado
sudo certbot renew --dry-run                                  # la renovación es automática (timer)`, 'Instalar y obtener certificado')}
        ${code('nginx', `# /etc/nginx/sites-available/midominio
server {
    listen 80;
    server_name midominio.com www.midominio.com;
    return 301 https://$host$request_uri;          # todo a HTTPS
}
server {
    listen 443 ssl;
    http2 on;
    server_name midominio.com www.midominio.com;
    ssl_certificate     /etc/letsencrypt/live/midominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/midominio.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/midominio;
    index index.html;
    server_tokens off;                              # no revelar la versión

    # Cabeceras de seguridad
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    location ~ /\\.(git|env) { deny all; }          # nunca servir .git ni .env
    location / { try_files $uri $uri/ =404; }
}`, 'Configuración segura de nginx')}
        ${code('bash', `sudo ln -s /etc/nginx/sites-available/midominio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx`, 'Activar')}
        ${table(['Cabecera', 'Protege contra'], [['Strict-Transport-Security (HSTS)', 'Degradar a HTTP y robar cookies en redes públicas'], ['Content-Security-Policy (CSP)', 'XSS: solo se ejecutan scripts de orígenes permitidos'], ['X-Content-Type-Options: nosniff', 'Que el navegador interprete un archivo como otro tipo'], ['frame-ancestors / X-Frame-Options', 'Clickjacking (meter tu página en un iframe invisible)'], ['Referrer-Policy', 'Filtrar URLs con datos a terceros'], ['Cookies Secure; HttpOnly; SameSite', 'Robo de sesión por JavaScript y CSRF']])}
        ${lab('headers', 'Analiza cabeceras de seguridad')}
        ${box('ataque', 'Filtraciones por archivos olvidados', '<p>Carpetas <code>.git</code> expuestas (permiten reconstruir todo el código), archivos <code>.env</code> con contraseñas de bases de datos, copias <code>backup.zip</code> en la raíz web y listados de directorios abiertos están detrás de miles de filtraciones. Los buscadores y escáneres automáticos los encuentran en horas.</p>')}`,
        q: { p: '¿Qué cabecera ayuda a mitigar XSS limitando de dónde se pueden cargar scripts?', o: ['HSTS', 'Content-Security-Policy', 'Server', 'Referrer-Policy'], a: 1, e: 'CSP define orígenes permitidos para scripts, estilos, imágenes, etc.' },
      },
      {
        id: 'sv-proxy', lvl: 2, t: 'Proxy inverso, balanceo de carga, caché y CDN',
        html: `${diagram(`Internet ─► [CDN / WAF] ─► [Balanceador / proxy inverso :443] ─┬─► app1 :8000
                                         (TLS termina aquí)           ├─► app2 :8000
                                                                      └─► app3 :8000 ─► [BD privada]`, 'Arquitectura web típica')}
        <p>Un <b>proxy inverso</b> recibe las peticiones en nombre de los servidores de aplicación: termina TLS, reparte carga, guarda caché, filtra ataques y oculta la red interna. Las apps solo escuchan en la red privada.</p>
        ${code('nginx', `upstream api {
    least_conn;                       # al servidor con menos conexiones
    server 10.0.1.11:8000 max_fails=3 fail_timeout=30s;
    server 10.0.1.12:8000 max_fails=3 fail_timeout=30s;
}
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;   # límite de tasa
server {
    listen 443 ssl;
    server_name api.midominio.com;
    location /login {
        limit_req zone=login burst=5 nodelay;                   # frena fuerza bruta
        proxy_pass http://api;
    }
    location / {
        proxy_pass http://api;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`, 'nginx como balanceador con límite de tasa')}
        ${table(['Algoritmo', 'Idea'], [['Round robin', 'Uno tras otro'], ['Least connections', 'Al menos ocupado'], ['IP hash', 'Mismo cliente → mismo servidor (sesiones)'], ['Ponderado', 'Más tráfico a servidores más potentes']])}
        ${cards([['CDN', 'Red de servidores en todo el mundo que guarda copias del contenido cerca del usuario (Cloudflare, Akamai, Fastly, CloudFront). También absorbe DDoS.'], ['WAF', 'Firewall de aplicación web: inspecciona HTTP y bloquea patrones de inyección, bots y abusos (ModSecurity + OWASP CRS, Cloudflare, AWS WAF).'], ['API Gateway', 'Proxy especializado en APIs: autenticación, cuotas, versiones (Kong, Apigee, AWS API Gateway).'], ['Service mesh', 'Proxies junto a cada microservicio con mTLS automático (Istio, Linkerd).']])}
        ${box('noticia', 'Lección de disponibilidad', '<p>Cuando un proveedor central falla, cae media internet: la falla de configuración de Fastly (junio de 2021), la de Cloudflare (noviembre de 2025, por un archivo de configuración que creció más de lo esperado) y la caída de AWS us-east-1 (octubre de 2025, por un problema de DNS interno de DynamoDB) dejaron fuera de servicio miles de sitios. Diseñar con redundancia entre regiones o proveedores es parte de la seguridad (la "A" de disponibilidad en la tríada CIA).</p>')}`,
        q: { p: '¿Dónde suele "terminar" TLS en una arquitectura con proxy inverso?', o: ['En la base de datos', 'En el proxy inverso o balanceador', 'En el navegador', 'En el DNS'], a: 1, e: 'El proxy descifra, inspecciona y reenvía; dentro de la red puede volver a cifrarse (mTLS) si se requiere Zero Trust.' },
      },
      {
        id: 'sv-bd', lvl: 2, t: 'Servidores de bases de datos y la inyección SQL',
        html: `${table(['Tipo', 'Ejemplos', 'Cuándo'], [['Relacional (SQL)', 'PostgreSQL, MySQL/MariaDB, SQL Server, Oracle', 'Datos estructurados con relaciones y transacciones (bancos, inventarios)'], ['Documentos', 'MongoDB, Couchbase', 'Datos flexibles tipo JSON'], ['Clave-valor / caché', 'Redis, Valkey, Memcached', 'Sesiones, colas, caché'], ['Búsqueda', 'Elasticsearch, OpenSearch', 'Búsqueda de texto, logs (SIEM)'], ['Series de tiempo', 'InfluxDB, Prometheus, TimescaleDB', 'Métricas, IoT'], ['Grafos', 'Neo4j', 'Relaciones complejas (fraude, BloodHound para AD)'], ['Vectoriales', 'pgvector, Qdrant, Milvus', 'Búsqueda semántica para IA (RAG)']])}
        <h3>La inyección SQL, explicada sin recetas</h3>
        <p>Ocurre cuando una aplicación <b>pega</b> lo que escribe el usuario dentro de una consulta SQL. Si el texto incluye caracteres con significado para SQL, deja de ser un dato y pasa a ser parte de la instrucción (otra vez la idea de von Neumann: datos que se vuelven código). Lleva más de 25 años en las listas de riesgos.</p>
        ${code('python', `import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE usuarios (nombre TEXT, rol TEXT)")
con.execute("INSERT INTO usuarios VALUES ('ana','admin'), ('luis','user')")

nombre = input("Usuario: ")

# MAL: el dato se mezcla con la instrucción
# con.execute(f"SELECT rol FROM usuarios WHERE nombre = '{nombre}'")

# BIEN: consulta parametrizada; el motor trata 'nombre' siempre como dato
fila = con.execute("SELECT rol FROM usuarios WHERE nombre = ?", (nombre,)).fetchone()
print(fila)`, 'La defensa: consultas parametrizadas')}
        ${box('defensa', 'Asegurar un servidor de base de datos', ul(['<b>Nunca</b> expuesto a internet: escucha en la red privada (<code>listen_addresses</code> / <code>bind-address</code>).', 'Un usuario por aplicación, con permisos mínimos (no usar el superusuario).', 'Consultas parametrizadas u ORM en el código.', 'TLS entre la app y la base de datos.', 'Cifrado en reposo y copias cifradas.', 'Auditoría de consultas y alertas por volúmenes anómalos (exfiltración).']))}
        ${box('noticia', 'Bases de datos abiertas: filtraciones sin "hackeo"', '<p>Desde 2017 se repiten olas de borrado y extorsión contra MongoDB, Elasticsearch y Redis expuestos a internet sin contraseña: un script borra los datos y deja una nota de rescate. Buscadores como Shodan o Censys indexan estos servicios; investigadores encuentran cada mes bases con millones de registros personales expuestos por error de configuración.</p>')}`,
        q: { p: '¿Cuál es la defensa principal contra la inyección SQL en el código?', o: ['Ocultar los errores', 'Consultas parametrizadas', 'Cambiar el puerto', 'Usar HTTPS'], a: 1, e: 'Con parámetros, el motor de base de datos nunca interpreta la entrada del usuario como parte de la instrucción.' },
      },
      {
        id: 'sv-correo', lvl: 2, t: 'Servidores de correo: SPF, DKIM y DMARC',
        html: `<p>El correo sigue siendo la puerta de entrada número uno de los ataques (phishing y fraude BEC). Como SMTP no verifica remitentes, se añadieron tres registros DNS:</p>
        ${table(['Mecanismo', 'Pregunta que responde', 'Registro de ejemplo'], [
          ['SPF', '¿Este servidor está autorizado a enviar correo por mi dominio?', '<code>v=spf1 include:_spf.google.com -all</code>'],
          ['DKIM', '¿El mensaje está firmado por mi dominio y no fue alterado?', '<code>selector1._domainkey  TXT  "v=DKIM1; k=rsa; p=MIIB…"</code>'],
          ['DMARC', '¿Qué hacer si falla SPF/DKIM y a quién informar?', '<code>_dmarc  TXT  "v=DMARC1; p=reject; rua=mailto:dmarc@midominio.com"</code>'],
          ['MTA-STS / TLS-RPT', '¿Obligo a cifrar el transporte entre servidores?', 'Política en https://mta-sts.midominio.com'],
          ['BIMI', 'Mostrar el logo verificado de la marca', 'Requiere DMARC en quarantine/reject'],
        ])}
        ${box('noticia', 'Ya es obligatorio', '<p>Desde febrero de 2024 Google y Yahoo exigen SPF, DKIM y DMARC a quien envíe más de 5 000 correos diarios a sus usuarios; Microsoft aplicó requisitos similares para Outlook.com en 2025. Una empresa sin DMARC en <code>p=reject</code> permite que cualquiera envíe correos "desde" su dominio.</p>')}
        ${code('bash', `dig +short TXT midominio.com | grep spf
dig +short TXT _dmarc.midominio.com
dig +short TXT selector1._domainkey.midominio.com`, 'Comprobar un dominio (el tuyo)')}
        ${box('ataque', 'BEC: el fraude que más dinero cuesta', '<p>En el <i>Business Email Compromise</i> el atacante suplanta (o compromete) el correo de un directivo o proveedor y pide un pago "urgente" o un cambio de cuenta bancaria. No necesita malware. Según el IC3 del FBI, causa pérdidas de miles de millones de dólares al año, más que el ransomware. Defensa: DMARC, MFA resistente a phishing y, sobre todo, <b>verificar por otro canal</b> cualquier cambio de datos bancarios.</p>')}
        ${box('cruce', 'Cruce', `<p>La ingeniería social y el phishing se estudian en ${x('ciberseguridad', 'Ciberseguridad')}; las cabeceras de un correo sospechoso se analizan con técnicas de ${x('osint', 'OSINT')}.</p>`)}`,
        q: { p: '¿Qué registro le dice a los receptores que rechacen correos que fallen la autenticación?', o: ['SPF', 'DMARC con p=reject', 'MX', 'PTR'], a: 1, e: 'DMARC une SPF y DKIM y define la política: none (solo informar), quarantine (spam) o reject (rechazar).' },
      },
      {
        id: 'sv-ad', lvl: 2, t: 'Active Directory y servidores Windows: el objetivo n.º 1',
        html: `<p><b>Active Directory</b> (AD, 2000) centraliza usuarios, equipos y permisos en la mayoría de las empresas del mundo. Quien controla AD controla la organización: por eso casi todo ataque de ransomware busca llegar a un <b>controlador de dominio</b>.</p>
        ${cards([['Dominio / bosque', 'Unidad administrativa (empresa.local) y conjunto de dominios.'], ['Controlador de dominio (DC)', 'Servidor que guarda la base de AD (NTDS.dit) y autentica.'], ['Kerberos', 'Protocolo de autenticación por "tickets"; el servicio KRBTGT firma esos tickets.'], ['LDAP', 'Protocolo para consultar el directorio.'], ['GPO', 'Directivas de grupo: configuración aplicada a miles de equipos.'], ['Entra ID (antes Azure AD)', 'Identidad en la nube de Microsoft; muchas empresas usan ambos (híbrido).']])}
        ${box('ataque', 'Cómo avanza un atacante en AD (conceptual)', ul(['<b>Robo de credenciales</b> en memoria de equipos donde inició sesión un administrador.', '<b>Kerberoasting</b>: pedir tickets de cuentas de servicio y descifrar sus contraseñas fuera de línea si son débiles.', '<b>Movimiento lateral</b> con credenciales válidas por SMB, RDP o WinRM.', '<b>Abuso de relaciones de permisos</b> mal configuradas (herramientas de mapeo de grafos como BloodHound las muestran; los defensores la usan para corregirlas).', '<b>DCSync / Golden Ticket</b>: con privilegios de dominio, extraer los hashes o falsificar tickets: control total y persistente.']))}
        ${box('defensa', 'Defensas que más reducen el riesgo', ul(['<b>Modelo de niveles (tiering)</b>: las cuentas de administrador de dominio solo inician sesión en DC, nunca en estaciones de trabajo.', '<b>LAPS</b> (Windows LAPS integrado desde 2023): contraseña de administrador local única y rotada por equipo.', 'Grupo <b>Protected Users</b>, Credential Guard, desactivar NTLM donde se pueda.', 'Contraseñas largas (más de 25 caracteres) o cuentas gMSA para cuentas de servicio.', 'Auditar AD con PingCastle, Purple Knight o BloodHound Community.', 'Rotar dos veces la contraseña de KRBTGT tras un compromiso.', 'Monitorizar eventos clave: 4624/4625 (inicios de sesión), 4769 (tickets de servicio), 4728/4732 (cambios en grupos privilegiados).']))}
        ${code('powershell', `Get-ADUser -Filter * -Properties LastLogonDate, PasswordLastSet | Sort LastLogonDate | Select -First 20 Name, LastLogonDate, PasswordLastSet
Get-ADGroupMember "Domain Admins" -Recursive | Select Name    # ¿quiénes son admin de dominio? (deberían ser muy pocos)
Search-ADAccount -PasswordNeverExpires -UsersOnly | Select Name
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20   # inicios fallidos`, 'Auditoría básica con PowerShell')}
        ${box('cruce', 'Cruce', `<p>El grupo de ransomware y su cadena completa de ataque están en ${x('ciberseguridad', 'Ciberseguridad')}; el diseño de identidad Zero Trust en ${x('arquitectura', 'Arquitectura')}.</p>`)}`,
        q: { p: '¿Qué medida evita que un administrador de dominio deje sus credenciales en equipos de usuarios?', o: ['Cambiar el fondo de pantalla', 'El modelo de niveles (tiering) de administración', 'Usar Telnet', 'Abrir el puerto 445'], a: 1, e: 'Si las cuentas de máximo privilegio solo inician sesión en servidores de su nivel, robar una estación de trabajo no da acceso a ellas.' },
      },
      {
        id: 'sv-virtual', lvl: 3, t: 'Virtualización: hipervisores y el ransomware contra ESXi',
        html: `${table(['Tipo', 'Cómo funciona', 'Ejemplos'], [['Hipervisor tipo 1 (bare metal)', 'Corre directo sobre el hardware', 'VMware ESXi, Microsoft Hyper-V, Proxmox VE (KVM), Xen, Nutanix AHV'], ['Hipervisor tipo 2 (alojado)', 'Corre como programa sobre otro sistema', 'VirtualBox, VMware Workstation, Parallels'], ['KVM', 'El kernel Linux convertido en hipervisor', 'Base de la mayoría de nubes públicas'], ['Contenedores', 'Aislamiento con namespaces y cgroups del mismo kernel', 'Docker, Podman, containerd']])}
        ${diagram(`Máquina virtual                     Contenedor
┌──────┐┌──────┐                  ┌─────┐┌─────┐┌─────┐
│ App  ││ App  │                  │ App ││ App ││ App │
│ SO   ││ SO   │  ← SO completo   └─────┘└─────┘└─────┘
└──────┘└──────┘                  Motor de contenedores
  Hipervisor                        SO anfitrión (un kernel)
  Hardware                          Hardware
Aislamiento fuerte, más pesado      Ligero y rápido, aislamiento menor`)}
        ${box('noticia', 'Ransomware contra hipervisores', '<p>Desde 2021 los grandes grupos de ransomware desarrollaron versiones para Linux/ESXi: cifrar un solo hipervisor apaga decenas de servidores a la vez. En 2023 la campaña "ESXiArgs" afectó a miles de servidores ESXi sin parchear y expuestos a internet. Además, en 2024 se descubrió que pertenecer a un grupo de AD llamado "ESX Admins" daba control total de ESXi unidos al dominio (CVE-2024-37085), algo que varios grupos explotaron.</p>')}
        ${box('defensa', 'Proteger la capa de virtualización', ul(['La interfaz de administración (vCenter, ESXi, Proxmox) <b>nunca</b> en internet; en una red de administración separada.', 'Parches del hipervisor con prioridad.', 'No unir los hipervisores al dominio de producción o separar su identidad.', 'Copias de seguridad <b>inmutables</b> y fuera del dominio (si el atacante tiene AD, borra los respaldos).', 'Desactivar SSH en ESXi si no se usa; modo bloqueo (lockdown).']))}
        ${box('cruce', 'Cruce', `<p>Contenedores y Kubernetes en profundidad: ${x('devops', 'DevOps')}. Diseño de centros de datos y nube: ${x('infraestructura', 'Infraestructura')}.</p>`)}`,
        q: { p: '¿Por qué los grupos de ransomware atacan hipervisores como ESXi?', o: ['Porque son baratos', 'Porque cifrar un hipervisor detiene muchas máquinas virtuales a la vez', 'Porque no tienen datos', 'Por diversión'], a: 1, e: 'Un solo hipervisor puede alojar decenas de servidores críticos: máximo impacto con mínimo esfuerzo.' },
      },
      {
        id: 'sv-owasp', lvl: 3, era: 'ahora', t: 'OWASP Top 10: los riesgos de las aplicaciones web',
        html: `<p>OWASP (Open Worldwide Application Security Project) publica la lista de referencia de riesgos de aplicaciones web. La edición <b>2025</b> es:</p>
        ${table(['#', 'Riesgo', 'En simple', 'Defensa clave'], [
          ['A01', 'Control de acceso roto', 'Un usuario ve o modifica lo que no debería (cambiar un id en la URL y ver la factura de otro: IDOR)', 'Verificar permisos en el servidor en cada petición; denegar por defecto'],
          ['A02', 'Configuración de seguridad incorrecta', 'Valores por defecto, paneles expuestos, errores detallados, buckets públicos', 'Endurecimiento automatizado, revisiones de configuración'],
          ['A03', 'Fallas en la cadena de suministro de software', 'Dependencias vulnerables o maliciosas, CI/CD comprometido', 'SBOM, escaneo, firmas, fijar versiones'],
          ['A04', 'Fallas criptográficas', 'Datos sin cifrar, algoritmos débiles, llaves en el código', 'TLS, cifrado en reposo, gestor de secretos, hash de contraseñas con Argon2/bcrypt'],
          ['A05', 'Inyección', 'SQL, comandos del sistema, XSS: datos que se ejecutan', 'Parametrizar, escapar la salida, CSP'],
          ['A06', 'Diseño inseguro', 'El fallo está en la lógica, no en el código', 'Modelado de amenazas desde el diseño'],
          ['A07', 'Fallas de autenticación', 'Contraseñas débiles, sin MFA, sesiones que no expiran', 'MFA o passkeys, límites de intentos, sesiones seguras'],
          ['A08', 'Fallas de integridad de software o datos', 'Actualizaciones sin firmar, deserialización insegura', 'Firmas y verificación'],
          ['A09', 'Fallas de registro y alertas', 'Nadie se entera del ataque', 'Registrar eventos de seguridad y alertar'],
          ['A10', 'Manejo incorrecto de condiciones excepcionales', 'Errores que dejan el sistema en estado inseguro o revelan información', 'Fallar de forma segura ("fail closed"), manejo de errores consistente'],
        ])}
        ${box('info', 'Otros Top 10 de OWASP que conviene conocer', ul(['<b>API Security Top 10</b> (2023): BOLA (autorización a nivel de objeto) es el riesgo n.º 1 de las API.', '<b>Top 10 para aplicaciones con LLM</b> (2025): inyección de instrucciones, divulgación de información sensible, agencia excesiva…', '<b>Mobile Top 10</b> y <b>Kubernetes Top 10</b>.']))}
        ${box('reto', 'Practica legalmente', `<p>Instala <b>OWASP Juice Shop</b> (una tienda deliberadamente vulnerable) en tu equipo: <code>docker run --rm -p 3000:3000 bkimminich/juice-shop</code> y abre <code>http://localhost:3000</code>. Tiene más de 100 retos con marcador. También: DVWA, WebGoat y la ${a('https://portswigger.net/web-security', 'Web Security Academy de PortSwigger')} (gratuita, la mejor teoría de seguridad web).</p>`)}`,
        q: { p: 'Cambiar el número de factura en la URL y ver la de otro cliente es un ejemplo de…', o: ['Inyección SQL', 'Control de acceso roto (IDOR)', 'XSS', 'DDoS'], a: 1, e: 'El servidor no verifica que el objeto pedido pertenezca al usuario: es el riesgo A01.' },
      },
      {
        id: 'sv-disponibilidad', lvl: 3, t: 'Monitoreo, copias de seguridad y continuidad',
        html: `<p>La seguridad también es que el servicio <b>siga funcionando</b> y que puedas <b>recuperarte</b>. Cuando el ransomware cifra todo, la diferencia entre pagar o no es tener copias que el atacante no pudo tocar.</p>
        ${box('defensa', 'Regla 3-2-1-1-0 de copias de seguridad', ul(['<b>3</b> copias de los datos.', 'En <b>2</b> medios distintos.', '<b>1</b> fuera del sitio (otra región, otra nube).', '<b>1</b> inmutable o desconectada (object lock, cinta, cuenta separada).', '<b>0</b> errores al probar la restauración: una copia que nunca se restauró no es una copia.']))}
        ${table(['Concepto', 'Significado'], [['RPO', 'Cuántos datos puedes perder (cada cuánto respaldas)'], ['RTO', 'En cuánto tiempo debes volver a funcionar'], ['SLA / SLO', 'Compromiso de disponibilidad (99,9 % ≈ 8,7 h caído al año; 99,99 % ≈ 52 min)'], ['Alta disponibilidad', 'Redundancia para que la falla de un componente no se note'], ['DRP / BCP', 'Planes de recuperación ante desastres y de continuidad del negocio']])}
        <h3>Observabilidad: métricas, registros y trazas</h3>
        ${cards([['Prometheus + Grafana', 'Métricas y tableros; alertas con Alertmanager.'], ['Loki / ELK / OpenSearch', 'Centralizar y buscar registros.'], ['OpenTelemetry', 'Estándar para instrumentar trazas, métricas y registros.'], ['Uptime Kuma / Zabbix', 'Monitoreo de disponibilidad y de infraestructura.']])}
        ${code('bash', `# Restic: copias cifradas, deduplicadas y verificables
restic -r s3:s3.amazonaws.com/mi-bucket-backup init
restic -r s3:s3.amazonaws.com/mi-bucket-backup backup /etc /var/www /srv
restic -r s3:s3.amazonaws.com/mi-bucket-backup check
restic -r s3:s3.amazonaws.com/mi-bucket-backup restore latest --target /tmp/prueba-restauracion`, 'Copias cifradas con restic')}
        ${box('cruce', 'Cruce', `<p>El diseño multi-región y la infraestructura como código para reconstruir rápido están en ${x('infraestructura', 'Infraestructura')} y ${x('devops', 'DevOps')}.</p>`)}`,
        q: { p: '¿Qué característica de una copia de seguridad la protege de un ransomware que obtuvo privilegios de administrador?', o: ['Que esté en el mismo servidor', 'Que sea inmutable o esté desconectada', 'Que sea grande', 'Que esté comprimida'], a: 1, e: 'Si nadie (ni un admin comprometido) puede borrarla o cifrarla durante su periodo de retención, sobrevive al ataque.' },
      },
    ],
  });
})();
