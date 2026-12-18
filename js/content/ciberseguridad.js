/* Sección: Ciberseguridad (núcleo) */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, lab, tl } = CA.H;
  CA.section({
    id: 'ciberseguridad', icon: '🛡️', title: 'Ciberseguridad: ataque, defensa y oficio', short: 'Ciberseguridad', group: 'Seguridad', color: '#22c55e',
    desc: 'Fundamentos, contraseñas y MFA, ingeniería social, malware, cómo operan los atacantes (Kill Chain y MITRE ATT&CK), herramientas del oficio, vulnerabilidades, SOC, respuesta a incidentes, pentesting y criptografía.',
    labs: ['cripto', 'logs', 'phishing', 'regex'],
    lessons: [
      {
        id: 'cs-fund', lvl: 1, t: 'Fundamentos: tríada CIA, riesgo y vocabulario',
        html: `${cards([['Confidencialidad', 'Solo quien debe ve la información (cifrado, permisos).'], ['Integridad', 'La información no se altera sin que se note (hashes, firmas).'], ['Disponibilidad', 'Está accesible cuando se necesita (redundancia, copias, anti-DDoS).']])}
        <p>A la tríada CIA se suman <b>autenticidad</b> (es quien dice ser), <b>no repudio</b> (no puede negar lo que hizo) y <b>privacidad</b>.</p>
        <p><b>Riesgo</b> ≈ probabilidad de que una <b>amenaza</b> explote una <b>vulnerabilidad</b> × <b>impacto</b>. La seguridad no busca riesgo cero, sino reducirlo a un nivel aceptable con un costo razonable.</p>
        ${table(['Término', 'Significado'], [
          ['Activo', 'Lo que vale la pena proteger: datos, sistemas, reputación, personas'], ['Amenaza', 'Lo que puede causar daño: un grupo criminal, un empleado descontento, un incendio'],
          ['Vulnerabilidad', 'Una debilidad: un bug, una mala configuración, una persona sin capacitación'], ['Exploit', 'Código o técnica que aprovecha una vulnerabilidad'],
          ['Zero-day (día cero)', 'Vulnerabilidad desconocida para el fabricante, sin parche disponible'], ['CVE', 'Identificador público de una vulnerabilidad (CVE-2021-44228 = Log4Shell)'],
          ['CVSS', 'Puntuación de severidad de 0 a 10'], ['IoC', 'Indicador de compromiso: hash, IP, dominio asociados a un ataque'],
          ['TTP', 'Tácticas, técnicas y procedimientos: el "modo de operar" de un atacante'], ['Superficie de ataque', 'Todo lo que un atacante puede intentar tocar'],
        ])}
        ${table(['Actor', 'Motivación', 'Ejemplo'], [['Ciberdelincuentes', 'Dinero', 'Grupos de ransomware, fraude, robo de tarjetas'], ['Estados (APT)', 'Espionaje, sabotaje, dinero', 'Grupos vinculados a Rusia, China, Corea del Norte, Irán'], ['Hacktivistas', 'Ideología', 'DDoS y filtraciones con motivos políticos'], ['Insiders', 'Venganza, dinero, error', 'Empleados o contratistas; también "trabajadores remotos" falsos'], ['Script kiddies', 'Curiosidad, fama', 'Usan herramientas ajenas sin entenderlas']])}`,
        q: { p: 'Un DDoS que tumba una tienda en línea ataca principalmente…', o: ['La confidencialidad', 'La integridad', 'La disponibilidad', 'El no repudio'], a: 2, e: 'El objetivo de un DDoS es que el servicio no esté disponible.' },
      },
      {
        id: 'cs-auth', lvl: 1, era: 'ahora', t: 'Contraseñas, MFA y passkeys',
        html: `<p>Las credenciales robadas o débiles son, año tras año, la causa más frecuente de brechas según el Verizon DBIR.</p>
        <h3>Cómo se guardan bien las contraseñas</h3>
        <p>Un sistema serio nunca guarda tu contraseña: guarda un <b>hash</b> lento con <b>sal</b> única (Argon2id, bcrypt, scrypt). Si roban la base de datos, los atacantes tienen que probar contraseñas candidatas una por una; por eso las contraseñas largas y únicas resisten y las comunes caen.</p>
        ${code('python', `# pip install argon2-cffi
from argon2 import PasswordHasher
ph = PasswordHasher()                 # Argon2id con parámetros seguros por defecto
h = ph.hash("correcto caballo batería grapa")
print(h)                              # $argon2id$v=19$m=65536,t=3,p=4$<sal>$<hash>
print(ph.verify(h, "correcto caballo batería grapa"))   # True`, 'Guardar contraseñas correctamente')}
        ${table(['Factor', 'Ejemplo', 'Resiste phishing'], [['Algo que sabes', 'Contraseña, PIN', '❌'], ['SMS / llamada', 'Código por mensaje', '❌ (SIM swapping, phishing en tiempo real)'], ['App TOTP', 'Google Authenticator, Authy', '❌ (se puede engañar al usuario para que lo teclee)'], ['Notificación push', 'Aprobar en el teléfono', '⚠️ (fatiga de MFA); mejor con número a teclear'], ['FIDO2 / passkeys', 'Llave física (YubiKey), passkey en el teléfono o laptop', '✅ La firma está ligada al dominio real: en un sitio falso no funciona']])}
        ${box('noticia', 'Uber (2022): fatiga de MFA', '<p>Un atacante con la contraseña de un contratista envió decenas de notificaciones push y luego le escribió por WhatsApp haciéndose pasar por soporte de TI para que aceptara una. Dentro, encontró credenciales de administración en scripts. Por eso se recomienda MFA con <b>coincidencia de números</b> o, mejor, passkeys.</p>')}
        ${box('defensa', 'Recomendaciones actuales (NIST SP 800-63B)', ul(['Longitud por encima de complejidad: frases de 15+ caracteres.', 'Sin caducidad forzada periódica (solo cambiar si hay indicio de compromiso).', 'Comparar con listas de contraseñas filtradas (Have I Been Pwned).', 'Gestor de contraseñas (Bitwarden, 1Password, KeePassXC) con una contraseña única por sitio.', '<b>Passkeys</b> donde estén disponibles: Google, Microsoft, Apple, bancos y muchas más ya las soportan.']))}
        ${lab('cripto', 'Laboratorio: hashes, entropía y fuerza de contraseñas')}`,
        q: { p: '¿Qué tipo de MFA resiste el phishing porque está ligado criptográficamente al dominio real?', o: ['SMS', 'TOTP', 'FIDO2 / passkeys', 'Preguntas secretas'], a: 2, e: 'El navegador solo entrega la firma al dominio para el que se registró la passkey; un sitio falso no la obtiene.' },
      },
      {
        id: 'cs-social', lvl: 1, era: 'ahora', t: 'Ingeniería social y phishing',
        html: `<p>La ingeniería social ataca a las personas en lugar de a las máquinas: urgencia, autoridad, miedo, curiosidad o ayuda. Es el inicio de una gran parte de los incidentes.</p>
        ${table(['Variante', 'Canal', 'Ejemplo'], [['Phishing masivo', 'Correo', '"Su paquete no pudo entregarse"'], ['Spear phishing', 'Correo dirigido', 'Mensaje personalizado con datos reales de la víctima (obtenidos por OSINT)'], ['Whaling', 'Directivos', 'Falsa citación judicial al director financiero'], ['Smishing', 'SMS / WhatsApp', '"Su cuenta bancaria fue bloqueada, entre aquí"'], ['Vishing', 'Llamada (cada vez más con voz clonada por IA)', 'Falso soporte técnico o falso banco'], ['Quishing', 'Código QR', 'QR en un correo o pegado sobre el de un parquímetro'], ['Pretexting', 'Cualquiera', 'Historia inventada para obtener datos'], ['Consent phishing', 'OAuth', 'Una app falsa pide permisos a tu cuenta de Microsoft o Google'], ['"ClickFix" (2024–2025)', 'Web', 'Un falso CAPTCHA o error pide pegar y ejecutar un comando en tu equipo']])}
        ${box('noticia', 'MGM Resorts (2023)', '<p>El grupo conocido como Scattered Spider llamó a la mesa de ayuda haciéndose pasar por un empleado (cuyos datos encontró en LinkedIn) y consiguió que le restablecieran el acceso. Terminó desplegando ransomware: máquinas tragamonedas, llaves de habitaciones y reservas fuera de servicio durante días, con pérdidas estimadas en unos 100 millones de dólares. El mismo grupo atacó en 2025 a minoristas británicos como Marks &amp; Spencer y Co-op con técnicas similares.</p>')}
        ${box('defensa', 'Señales y defensas', ul(['Urgencia o amenaza + petición de credenciales, pagos o códigos = alto.', 'Revisa el dominio real (pasa el cursor sobre el enlace); desconfía de dominios parecidos.', 'Verifica por <b>otro canal</b> conocido, nunca por el número que te dieron.', 'Las mesas de ayuda deben verificar identidad con métodos fuertes antes de restablecer MFA.', 'Nunca pegues comandos que una página te pida ejecutar.', 'Reporta: el botón "reportar phishing" alimenta al equipo de seguridad.']))}
        ${box('cruce', 'Cruce', `<p>Los atacantes preparan estos engaños con ${x('osint', 'OSINT')}; la IA los hace más convincentes (voz y video falsos): ver ${x('ia', 'IA aplicada')}.</p>`)}`,
        q: { p: 'Te llama "el banco" pidiendo un código que llegó a tu teléfono. ¿Qué haces?', o: ['Dárselo si suena profesional', 'Colgar y llamar al número oficial del banco', 'Dar solo la mitad', 'Pedirles que repitan'], a: 1, e: 'Los códigos nunca se comparten. Verifica siempre por un canal que tú inicias.' },
      },
      {
        id: 'cs-malware', lvl: 2, t: 'Malware: tipos y cómo se analiza',
        html: `${table(['Tipo', 'Qué hace', 'Ejemplo histórico o actual'], [
          ['Virus', 'Se adjunta a otros archivos y necesita que los ejecutes', 'Brain (1986), CIH (1998)'], ['Gusano', 'Se propaga solo por la red', 'Morris (1988), WannaCry (2017)'],
          ['Troyano', 'Se disfraza de algo legítimo', 'Emotet (cargador de otros malware, desmantelado en 2021)'], ['RAT', 'Control remoto completo', 'Muchas familias comerciales y de Estado'],
          ['Ransomware', 'Cifra datos y pide rescate; hoy además roba y extorsiona', 'LockBit, BlackCat/ALPHV, Akira, Qilin'], ['Infostealer', 'Roba contraseñas guardadas, cookies y carteras', 'RedLine, Lumma (desarticulado en mayo de 2025)'],
          ['Wiper', 'Destruye datos (suele disfrazarse de ransomware)', 'NotPetya (2017), HermeticWiper (2022)'], ['Rootkit / bootkit', 'Se esconde en el kernel o el arranque', 'BlackLotus (2023, salta Secure Boot)'],
          ['Botnet', 'Red de equipos zombis controlados', 'Mirai (IoT)'], ['Criptominero', 'Usa tu CPU/GPU para minar', 'Común en servidores Linux y clústeres expuestos'],
          ['Spyware comercial', 'Vigila teléfonos de periodistas y activistas', 'Pegasus (NSO Group), usado también en México'],
        ])}
        <h3>Análisis: cómo trabaja un analista (en un entorno aislado)</h3>
        ${ol(['<b>Triage</b>: hash (SHA-256), ¿ya se conoce? (VirusTotal, MalwareBazaar). Tipo real con <code>file</code>.', '<b>Estático</b>: cadenas de texto, importaciones, secciones, firma digital; herramientas: PEStudio, Detect It Easy, FLOSS.', '<b>Dinámico</b>: ejecutarlo en una sandbox aislada y observar procesos, archivos, registro y red (ANY.RUN, Joe Sandbox, CAPE).', '<b>Ingeniería inversa</b>: desensamblar y depurar (Ghidra de la NSA, IDA, x64dbg, Binary Ninja).', '<b>Producir detecciones</b>: reglas YARA, Sigma, IoC y TTP para compartir.'])}
        ${code('text', `rule Ejemplo_Ransom_Nota
{
  meta:
    autor = "CiberAtlas"
    descripcion = "Detecta notas de rescate genéricas (ejemplo didáctico)"
  strings:
    $a = "your files have been encrypted" nocase
    $b = "tus archivos han sido cifrados" nocase
    $c = ".onion" ascii
    $btc = /bc1[a-z0-9]{25,39}/
  condition:
    filesize < 200KB and (1 of ($a, $b)) and ($c or $btc)
}`, 'Una regla YARA (el "grep" de los analistas de malware)')}
        ${box('warn', 'Nunca analices malware en tu equipo personal', '<p>Usa una máquina virtual aislada, sin carpetas compartidas, sin red o con red simulada (INetSim, FakeNet-NG). Para aprender, usa muestras de cursos y retos, no de tu bandeja de entrada.</p>')}`,
        q: { p: '¿Qué distingue a un gusano de un virus?', o: ['El gusano es más pequeño', 'El gusano se propaga solo por la red sin intervención del usuario', 'El virus solo afecta a Linux', 'Ninguna diferencia'], a: 1, e: 'WannaCry, por ejemplo, saltaba de equipo en equipo por SMB sin que nadie hiciera clic.' },
      },
      {
        id: 'cs-atacantes', lvl: 2, era: 'ahora', t: 'Cómo operan los atacantes: Kill Chain y MITRE ATT&CK',
        html: `<p>Para defenderte necesitas entender el <b>proceso</b> de un ataque. Esta lección lo describe a nivel conceptual, como lo hacen los informes de inteligencia de amenazas.</p>
        ${table(['Fase (Lockheed Martin, 2011)', 'Qué busca el atacante', 'Oportunidad del defensor'], [['1 Reconocimiento', 'Información de la víctima: personas, tecnologías, IPs', 'Reducir exposición, vigilar tu huella'], ['2 Armamento', 'Preparar el engaño o exploit', '—'], ['3 Entrega', 'Correo, web, USB, servicio expuesto', 'Filtros de correo y web, parches'], ['4 Explotación', 'Ejecutar código', 'EDR, hardening'], ['5 Instalación', 'Persistencia', 'Control de aplicaciones, monitoreo'], ['6 Comando y control (C2)', 'Canal remoto', 'Filtrado de salida, DNS, detección de beaconing'], ['7 Acciones sobre objetivos', 'Robar, cifrar, sabotear', 'Segmentación, DLP, copias inmutables']])}
        <h3>MITRE ATT&amp;CK: el idioma común</h3>
        <p>Base de conocimiento gratuita (${a('https://attack.mitre.org', 'attack.mitre.org')}) con 14 tácticas (el "por qué") y cientos de técnicas (el "cómo") observadas en ataques reales. Cada técnica tiene un ID (T1566 = Phishing) y sugerencias de detección y mitigación.</p>
        ${table(['Táctica', 'Ejemplo de técnica (ID)'], [['Reconocimiento', 'Recolectar información de la víctima (T1589)'], ['Desarrollo de recursos', 'Adquirir infraestructura (T1583)'], ['Acceso inicial', 'Phishing (T1566), explotar aplicación pública (T1190), cuentas válidas (T1078)'], ['Ejecución', 'Intérprete de comandos: PowerShell, Bash (T1059)'], ['Persistencia', 'Tareas programadas (T1053), crear cuenta (T1136)'], ['Escalada de privilegios', 'Explotar para elevar (T1068)'], ['Evasión de defensas', 'Desactivar herramientas de seguridad (T1562)'], ['Acceso a credenciales', 'Volcado de credenciales del SO (T1003)'], ['Descubrimiento', 'Descubrir cuentas y red (T1087, T1046)'], ['Movimiento lateral', 'Servicios remotos: RDP, SMB (T1021)'], ['Recolección', 'Datos de repositorios de información (T1213)'], ['Comando y control', 'Protocolo de capa de aplicación (T1071)'], ['Exfiltración', 'Hacia almacenamiento en la nube (T1567)'], ['Impacto', 'Cifrar datos para impacto (T1486)']])}
        <h3>La economía del ransomware actual</h3>
        ${cards([['Ransomware como servicio (RaaS)', 'Desarrolladores alquilan su malware y su plataforma a "afiliados" a cambio de un porcentaje del rescate.'], ['Brokers de acceso inicial', 'Venden accesos ya obtenidos (VPN, RDP, cuentas) a otros grupos.'], ['Doble y triple extorsión', 'Cifrar + amenazar con publicar los datos en un sitio de filtraciones + DDoS o contactar a clientes.'], ['"Vivir de la tierra" (LOTL)', 'Usar herramientas legítimas del sistema (PowerShell, WMI, herramientas de acceso remoto) para no levantar alertas.']])}
        ${box('noticia', 'Operaciones policiales recientes', '<p>La operación internacional <b>Cronos</b> (febrero de 2024) tomó la infraestructura de LockBit, el grupo de ransomware más activo, y publicó información de sus afiliados. La <b>Operación Endgame</b> (2024–2025) desarticuló varias redes de "droppers" y cargadores. Estas acciones reducen la actividad, pero los grupos se reorganizan con nuevos nombres.</p>')}
        ${box('cruce', 'Cruce', `<p>Casos reales en la <a href="#/linea">línea de tiempo</a>; técnicas de Active Directory en ${x('servidores', 'Servidores')}; persistencia en Linux en ${x('linux', 'Linux')}.</p>`)}`,
        q: { p: '¿Qué es MITRE ATT&CK?', o: ['Un antivirus', 'Una base de conocimiento de tácticas y técnicas reales de atacantes', 'Un grupo de hackers', 'Una ley'], a: 1, e: 'Es el estándar para describir comportamiento adversario, mapear detecciones y planificar ejercicios.' },
      },
      {
        id: 'cs-herramientas', lvl: 2, era: 'ahora', t: 'Los programas del oficio: qué es cada herramienta',
        html: `<p>Mapa de las herramientas que aparecen en cursos, certificaciones y ofertas de empleo. La mayoría son <b>de doble uso</b>: las usan defensores, auditores y atacantes. Lo que las hace legales es la <b>autorización</b>.</p>
        ${table(['Categoría', 'Herramientas', 'Uso legítimo'], [
          ['Reconocimiento de red', 'Nmap, Masscan, RustScan', 'Inventario y auditoría de tu red'],
          ['Buscadores de dispositivos', 'Shodan, Censys, FOFA, ZoomEye', 'Ver qué expone tu organización a internet'],
          ['OSINT', 'theHarvester, SpiderFoot, Maltego, Amass, subfinder', `Medir tu huella pública (${x('osint', 'OSINT')})`],
          ['Proxy web', 'Burp Suite, OWASP ZAP, Caido', 'Pruebas de seguridad de aplicaciones web'],
          ['Escáneres de vulnerabilidades', 'Nessus, OpenVAS/Greenbone, Qualys, Nuclei', 'Gestión de vulnerabilidades'],
          ['Marcos de explotación', 'Metasploit Framework', 'Verificar que una vulnerabilidad es real en pruebas autorizadas'],
          ['Auditoría de contraseñas', 'Hashcat, John the Ripper', 'Medir la fuerza de contraseñas en auditorías autorizadas'],
          ['Active Directory', 'BloodHound, PingCastle, Purple Knight', 'Encontrar rutas de ataque y corregirlas'],
          ['Tráfico', 'Wireshark, tcpdump, Zeek', 'Diagnóstico y detección'],
          ['IDS/IPS', 'Suricata, Snort', 'Detección de red'],
          ['SIEM', 'Splunk, Microsoft Sentinel, Elastic Security, Google SecOps, Wazuh', 'Centralizar registros y detectar'],
          ['EDR/XDR', 'Microsoft Defender, CrowdStrike Falcon, SentinelOne, Sophos', 'Detección y respuesta en equipos'],
          ['SOAR', 'Shuffle, Tines, Cortex XSOAR', 'Automatizar respuestas'],
          ['Forense', 'Volatility 3, Autopsy, KAPE, Velociraptor, Plaso', 'Investigación de incidentes'],
          ['Ingeniería inversa', 'Ghidra, IDA, x64dbg, Binary Ninja, radare2', 'Análisis de malware y de vulnerabilidades'],
          ['Inteligencia de amenazas', 'MISP, OpenCTI, VirusTotal', 'Compartir y enriquecer IoC'],
          ['Emulación de adversarios', 'MITRE Caldera, Atomic Red Team', 'Probar que tus detecciones funcionan'],
          ['Distribuciones', 'Kali Linux, Parrot, REMnux (malware), SIFT (forense), Security Onion (SOC)', 'Todo integrado'],
        ])}
        ${box('ataque', 'Herramientas legítimas abusadas', '<p>Los grupos criminales usan a menudo programas legítimos: plataformas comerciales de "red team" pirateadas para su canal de comando y control, herramientas de acceso remoto (AnyDesk, ScreenConnect) para mantener acceso, y utilidades de sincronización en la nube (rclone) para sacar datos. Por eso los defensores vigilan <b>comportamientos</b> (quién ejecuta qué, desde dónde y hacia dónde), no solo archivos maliciosos.</p>')}
        ${code('bash', `nmap -sV -sC -oA auditoria 192.168.56.0/24          # inventario de TU laboratorio, guardando resultados
nuclei -u http://localhost:3000 -severity high,critical   # contra TU Juice Shop local
wazuh-agent / velociraptor --help                       # agentes defensivos para tus equipos`, 'Uso en tu laboratorio')}`,
        q: { p: '¿Qué convierte en legal el uso de una herramienta como Nmap o Metasploit?', o: ['Pagar la licencia', 'Tener autorización del dueño del sistema', 'Usarla de noche', 'Usar una VPN'], a: 1, e: 'La misma acción técnica es una auditoría con permiso por escrito y un delito sin él.' },
      },
      {
        id: 'cs-vulns', lvl: 2, era: 'ahora', t: 'Vulnerabilidades: CVE, CVSS, EPSS, KEV y bug bounty',
        html: `${table(['Sistema', 'Qué responde'], [['CVE (MITRE, desde 1999)', '¿Cuál es? Un identificador único'], ['NVD (NIST)', 'Detalles y puntuación'], ['CVSS v4.0 (2023)', '¿Qué tan grave es técnicamente? (0–10)'], ['EPSS (FIRST)', '¿Qué probabilidad hay de que se explote en los próximos 30 días?'], ['KEV (CISA)', '¿Se está explotando ya en el mundo real? (si está aquí, es prioridad máxima)'], ['CWE', '¿Qué tipo de error es? (CWE-79 XSS, CWE-89 SQLi, CWE-787 escritura fuera de límites)']])}
        ${box('tip', 'Priorizar bien', '<p>Cada año se publican más de 40 000 CVE: nadie puede parchear todo de inmediato. Prioriza: <b>1)</b> lo que está en KEV y expuesto a internet, <b>2)</b> EPSS alto, <b>3)</b> CVSS crítico en activos importantes. Una vulnerabilidad 9.8 en un sistema aislado puede esperar más que una 7.5 en tu VPN que ya se está explotando.</p>')}
        ${code('bash', `# ¿Está una CVE en el catálogo KEV de CISA?
curl -s https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json \\
  | jq '.vulnerabilities[] | select(.cveID=="CVE-2021-44228") | {cveID, vendorProject, product, dateAdded}'
# Probabilidad EPSS
curl -s "https://api.first.org/data/v1/epss?cve=CVE-2021-44228" | jq '.data[0]'`, 'Consultar KEV y EPSS (APIs públicas)')}
        <h3>Divulgación responsable y bug bounty</h3>
        ${ul(['Quien encuentra una falla la reporta en privado al fabricante y da un plazo (habitualmente 90 días, el estándar popularizado por Google Project Zero) antes de publicarla.', 'Muchas empresas publican un archivo <code>/.well-known/security.txt</code> con su contacto de seguridad.', 'Plataformas de bug bounty (HackerOne, Bugcrowd, Intigriti, YesWeHack) pagan recompensas a investigadores que reportan dentro de un <b>alcance autorizado</b>. Es la vía legal para practicar contra sistemas reales.', 'En 2025 la financiación del programa CVE de MITRE estuvo a punto de expirar; CISA la extendió y se creó la CVE Foundation, mostrando la fragilidad de infraestructura crítica para toda la industria.'])}`,
        q: { p: '¿Qué catálogo indica que una vulnerabilidad ya se está explotando activamente?', o: ['CWE', 'KEV de CISA', 'ISO 27001', 'OWASP'], a: 1, e: 'El catálogo Known Exploited Vulnerabilities lista CVE con explotación confirmada; es la mejor señal para priorizar.' },
      },
      {
        id: 'cs-soc', lvl: 3, era: 'ahora', t: 'SOC, SIEM e ingeniería de detección',
        html: `<p>Un <b>SOC</b> (Centro de Operaciones de Seguridad) vigila, detecta e investiga. Niveles típicos: <b>N1</b> clasifica alertas, <b>N2</b> investiga, <b>N3</b> caza amenazas y crea detecciones.</p>
        ${diagram(`Fuentes: EDR · firewall · proxy · DNS · AD/Entra · nube (CloudTrail) · correo · apps
     │ (agentes, syslog, APIs)
[SIEM: normaliza, correlaciona, alerta] ──► [SOAR: enriquece y automatiza] ──► Analista ──► Respuesta
     ▲                                                                            │
     └──────────── detecciones nuevas, ajustes de falsos positivos ◄──────────────┘`)}
        ${code('yaml', `title: Ejecución de PowerShell codificado desde una app de Office
id: 7c1e0f4b-1a2b-4c3d-9e8f-000000000001
status: experimental
description: Office lanzando PowerShell con parámetros ofuscados es típico de documentos maliciosos
logsource: { product: windows, category: process_creation }
detection:
  padre:
    ParentImage|endswith: ['\\WINWORD.EXE', '\\EXCEL.EXE', '\\POWERPNT.EXE', '\\OUTLOOK.EXE']
  hijo:
    Image|endswith: ['\\powershell.exe', '\\pwsh.exe']
    CommandLine|contains: [' -enc', ' -EncodedCommand', 'FromBase64String']
  condition: padre and hijo
level: high
tags: [attack.execution, attack.t1059.001]`, 'Regla Sigma: detección independiente del SIEM')}
        ${code('text', `// Microsoft Sentinel / Defender (KQL): inicios de sesión exitosos tras muchos fallos (posible fuerza bruta lograda)
let fallos = SigninLogs | where TimeGenerated > ago(1h) and ResultType != 0
  | summarize nFallos = count() by UserPrincipalName, IPAddress | where nFallos > 20;
SigninLogs | where TimeGenerated > ago(1h) and ResultType == 0
| join kind=inner fallos on UserPrincipalName, IPAddress
| project TimeGenerated, UserPrincipalName, IPAddress, nFallos, Location`, 'Consulta de búsqueda de amenazas (KQL)')}
        ${box('tip', 'Eventos de Windows que todo analista conoce', table(['ID', 'Evento'], [['4624 / 4625', 'Inicio de sesión exitoso / fallido (tipo 3 = red, 10 = RDP)'], ['4688', 'Creación de proceso (activar registro de línea de comandos)'], ['4720 / 4732', 'Cuenta creada / añadida a grupo privilegiado'], ['1102', 'Registro de seguridad borrado'], ['7045', 'Servicio nuevo instalado'], ['Sysmon 1, 3, 11', 'Proceso, conexión de red, archivo creado (Sysmon es gratuito)']]))}
        ${box('cruce', 'Practica', `<p>El ${CA.H.x('lab/logs', 'laboratorio de análisis de logs')} te pone frente a registros reales simulados. Para más: Blue Team Labs Online, LetsDefend, CyberDefenders y Splunk Boss of the SOC (gratuitos o con niveles gratuitos).</p>`)}`,
        q: { p: '¿Qué ventaja tienen las reglas Sigma?', o: ['Son más rápidas', 'Se escriben una vez y se convierten a la consulta de muchos SIEM distintos', 'No necesitan registros', 'Bloquean malware'], a: 1, e: 'Sigma es un formato genérico; herramientas como pySigma lo traducen a Splunk, KQL, Elastic, etc.' },
      },
      {
        id: 'cs-ir', lvl: 3, era: 'ahora', t: 'Respuesta a incidentes: el plan cuando ya pasó',
        html: `<p>El NIST actualizó en 2025 su guía SP 800-61 (revisión 3) para alinearla con el CSF 2.0: la respuesta deja de ser un ciclo aislado y se integra con gobernar, identificar, proteger, detectar, responder y recuperar. Las fases clásicas siguen siendo útiles:</p>
        ${table(['Fase', 'Qué se hace'], [['Preparación', 'Plan escrito, roles, contactos (legal, comunicación, aseguradora, autoridades), herramientas, copias, simulacros (tabletop)'], ['Detección y análisis', 'Confirmar el incidente, alcance, severidad; preservar evidencia; línea de tiempo'], ['Contención', 'Aislar equipos (EDR), deshabilitar cuentas, bloquear IoC; corto y largo plazo'], ['Erradicación', 'Eliminar persistencia, cerrar la vía de entrada, rotar credenciales'], ['Recuperación', 'Restaurar desde copias limpias, vigilar de cerca, volver a operación'], ['Lecciones aprendidas', 'Postmortem, mejoras, detecciones nuevas']])}
        ${box('defensa', 'Primeras horas ante ransomware (resumen de guía #StopRansomware de CISA)', ol(['Aislar los equipos afectados de la red (desconectar cable/Wi-Fi; no apagar si se puede evitar, para preservar memoria).', 'Activar el plan y al equipo: TI, seguridad, dirección, legal, comunicación.', 'Identificar el alcance: qué sistemas, qué cuentas, desde cuándo.', 'Proteger las copias de seguridad: desconectarlas y verificar que estén limpias.', 'Restablecer credenciales privilegiadas (incluida KRBTGT dos veces) desde equipos limpios.', 'Notificar a autoridades (en México: Guardia Nacional / CERT-MX; en EE. UU.: FBI/CISA) y cumplir plazos legales de notificación de brechas.', 'No pagar a ciegas: pagar no garantiza recuperar datos, financia el crimen y puede estar sancionado si el grupo está en listas de sanciones.']))}
        ${box('tip', 'Ejercicio tabletop', '<p>Reúne a tu equipo 90 minutos y plantea: "Lunes 7:00, la mitad de los equipos muestra una nota de rescate y la página web dice que publicarán datos de clientes". ¿Quién decide qué? ¿Dónde están las llaves de BitLocker y las copias? ¿Quién habla con la prensa? Los huecos que aparezcan son tu lista de mejoras.</p>')}`,
        q: { p: 'En la respuesta a ransomware, ¿por qué se recomienda aislar en lugar de apagar los equipos?', o: ['Para ahorrar energía', 'Para detener la propagación conservando la evidencia en memoria', 'Para que el atacante no se entere', 'No hay diferencia'], a: 1, e: 'Apagar borra la memoria (claves, procesos, conexiones) útil para el análisis; desconectar de la red detiene la propagación.' },
      },
      {
        id: 'cs-pentest', lvl: 3, t: 'Pentesting, red team y purple team (y cómo hacer carrera)',
        html: `${table(['Servicio', 'Objetivo', 'Duración'], [['Escaneo de vulnerabilidades', 'Encontrar fallas conocidas de forma automática', 'Horas'], ['Prueba de penetración (pentest)', 'Demostrar el impacto real de fallas en un alcance definido', 'Días a semanas'], ['Red team', 'Emular a un adversario real de punta a punta, sin aviso al equipo defensor, para probar detección y respuesta', 'Semanas a meses'], ['Purple team', 'Atacantes y defensores juntos: técnica por técnica de ATT&amp;CK, ¿la vemos? ¿la bloqueamos?', 'Días'], ['Bug bounty', 'Investigadores externos dentro de un programa con alcance', 'Continuo']])}
        <h3>Lo que hace legal y profesional un pentest</h3>
        ${ul(['<b>Contrato y autorización por escrito</b> del dueño de los sistemas.', '<b>Reglas de enfrentamiento</b>: alcance (IPs, dominios, apps), fechas y horarios, técnicas prohibidas (por ejemplo, DoS), contactos de emergencia.', '<b>Metodología</b> reconocida: PTES, OWASP WSTG (web), OSSTMM, NIST SP 800-115.', '<b>Informe</b>: resumen ejecutivo para dirección, hallazgos con evidencia, riesgo y recomendaciones priorizadas. El informe es el producto: un pentest sin buen informe no sirve.', 'Confidencialidad y manejo seguro de los datos encontrados.'])}
        ${table(['Certificación', 'Enfoque', 'Nivel'], [['CompTIA Security+', 'Fundamentos de seguridad (muy pedida en empleos)', 'Inicial'], ['eJPT (INE)', 'Pentesting práctico inicial', 'Inicial'], ['CompTIA PenTest+ / CySA+', 'Pentest / análisis de SOC', 'Intermedio'], ['Blue Team Level 1 (BTL1)', 'SOC práctico', 'Intermedio'], ['HTB CPTS / CDSA', 'Pentest / SOC muy prácticos (Hack The Box)', 'Intermedio-avanzado'], ['OSCP (OffSec)', 'Pentest práctico de 24 horas; estándar de la industria', 'Avanzado'], ['GIAC (GCIH, GCFA, GPEN…)', 'Especializaciones de SANS', 'Avanzado'], ['CISSP (ISC2)', 'Gestión y arquitectura; requiere 5 años de experiencia', 'Avanzado / gestión']])}
        ${box('cruce', 'Ruta completa', '<p>Consulta la <a href="#/ruta">ruta de aprendizaje</a> y la sección de <a href="#/recursos">recursos y certificaciones</a>.</p>')}`,
        q: { p: '¿Qué distingue a un ejercicio de red team de un pentest tradicional?', o: ['Usa más herramientas', 'Emula a un adversario real de punta a punta para probar la detección y respuesta de la organización', 'Es más barato', 'No tiene alcance'], a: 1, e: 'El pentest busca fallas en un alcance; el red team mide si la organización detecta y responde a un ataque realista.' },
      },
      {
        id: 'cs-cripto', lvl: 3, t: 'Criptografía aplicada: lo que todo profesional debe dominar',
        html: `${table(['Primitiva', 'Para qué', 'Algoritmos recomendados hoy', 'Evitar'], [
          ['Hash', 'Huella de integridad', 'SHA-256, SHA-3, BLAKE3', 'MD5, SHA-1 (colisiones prácticas)'],
          ['Hash de contraseñas', 'Guardar contraseñas', 'Argon2id, scrypt, bcrypt', 'SHA-256 sin sal ni costo'],
          ['Cifrado simétrico', 'Cifrar datos con una llave compartida', 'AES-256-GCM, ChaCha20-Poly1305', 'DES, 3DES, RC4, AES-ECB'],
          ['Intercambio de llaves', 'Acordar una llave en un canal inseguro', 'X25519, ECDHE; híbrido X25519+ML-KEM', 'RSA para intercambio, DH pequeños'],
          ['Firma digital', 'Autenticidad + integridad + no repudio', 'Ed25519, ECDSA P-256, RSA-PSS 3072; ML-DSA (post-cuántica)', 'RSA de 1024 bits'],
          ['MAC', 'Integridad con llave compartida', 'HMAC-SHA256', '—'],
          ['Aleatoriedad', 'Llaves, tokens, sales', '<code>secrets</code> en Python, <code>/dev/urandom</code>, <code>crypto.getRandomValues</code>', '<code>random</code>, <code>Math.random</code>'],
        ])}
        ${code('python', `# pip install cryptography
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import os, hashlib

# 1) Integridad: hash de un archivo
print(hashlib.sha256(b"contenido del archivo").hexdigest())

# 2) Cifrado autenticado (AES-256-GCM)
llave = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)                         # NUNCA repetir un nonce con la misma llave
cifrado = AESGCM(llave).encrypt(nonce, b"datos secretos", b"cabecera-autenticada")
print(AESGCM(llave).decrypt(nonce, cifrado, b"cabecera-autenticada"))

# 3) Firma digital (Ed25519)
priv = Ed25519PrivateKey.generate()
firma = priv.sign(b"contrato v1")
priv.public_key().verify(firma, b"contrato v1")   # lanza excepción si no coincide
print("firma válida")`, 'Las tres operaciones esenciales en Python')}
        ${box('warn', 'Los errores reales no están en los algoritmos', ul(['Inventar tu propio cifrado ("no hagas tu propia cripto").', 'Reutilizar nonces/IV.', 'Llaves en el código fuente o en variables de entorno de CI sin protección.', 'No verificar certificados (<code>verify=False</code>).', 'Usar <code>random</code> en vez de <code>secrets</code> para tokens.']))}
        ${box('cruce', 'Cruce', `<p>La amenaza de las computadoras cuánticas sobre RSA y curvas elípticas, y la migración a ML-KEM/ML-DSA, en ${x('cuantica', 'Cuántica')}. La criptografía de blockchain en ${x('blockchain', 'Blockchain')}.</p>`)}`,
        q: { p: '¿Qué algoritmo es adecuado para guardar contraseñas?', o: ['MD5', 'SHA-256 simple', 'Argon2id', 'Base64'], a: 2, e: 'Argon2id es lento a propósito y usa memoria, lo que encarece probar contraseñas candidatas. Base64 ni siquiera es cifrado.' },
      },
    ],
  });
})();
