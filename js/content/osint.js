/* Sección: OSINT */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'osint', icon: '🔎', title: 'OSINT: inteligencia de fuentes abiertas', short: 'OSINT', group: 'Seguridad', color: '#2dd4bf',
    desc: 'Metodología, ética y ley; búsqueda avanzada, dominios, certificados, DNS, Shodan, imágenes y geolocalización, huella digital propia, automatización con Python y casos reales de investigación.',
    lessons: [
      {
        id: 'os-intro', lvl: 1, t: 'Qué es OSINT, para qué sirve y sus límites',
        html: `<p><b>OSINT</b> (Open Source Intelligence) es obtener información útil a partir de fuentes <b>públicas y legales</b>: buscadores, redes sociales, registros públicos, DNS, certificados, imágenes satelitales, archivos web. Lo usan periodistas, policías, analistas de amenazas, equipos de seguridad que miden su propia exposición, y también atacantes para preparar engaños.</p>
        ${diagram(`Planificación ─► Recolección ─► Procesamiento ─► Análisis ─► Difusión ─┐
 (¿qué pregunta     (fuentes)      (ordenar,        (verificar,     (informe)  │
  respondo?)                       deduplicar)      contrastar)               │
       ▲──────────────────────── retroalimentación ◄─────────────────────────┘`, 'Ciclo de inteligencia')}
        ${table(['Uso', 'Ejemplo'], [['Defensa corporativa', 'Descubrir qué servidores, credenciales filtradas y datos de empleados expone tu empresa'], ['Inteligencia de amenazas', 'Seguir la infraestructura y los anuncios de grupos criminales'], ['Periodismo de investigación', 'Verificar videos de conflictos, rastrear empresas fantasma'], ['Due diligence', 'Investigar a un socio o proveedor antes de firmar'], ['Búsqueda de personas desaparecidas', 'Competencias como las de Trace Labs ayudan a las autoridades']])}
        ${box('warn', 'Ética y ley: las reglas del oficio', ul(['Público no significa que puedas hacer cualquier cosa con ello: las leyes de protección de datos (GDPR, la ley mexicana de 2025) siguen aplicando.', 'No acceder a cuentas ajenas, no adivinar contraseñas, no saltarse controles de acceso: eso deja de ser OSINT y es delito.', 'No acosar, no exponer datos personales (doxing).', 'Investigar personas solo con un propósito legítimo y proporcional.', 'Documenta tus fuentes, fechas y capturas: la información desaparece.']))}
        ${box('tip', 'OPSEC del investigador', '<p>Cuando investigas, también dejas huella: algunos sitios ven tu IP, LinkedIn avisa de quién vio un perfil. Los profesionales usan una máquina virtual dedicada, un navegador separado y, cuando corresponde, VPN. Pero lo primero es la regla de oro: <b>pasivo antes que activo</b> (consultar fuentes que no tocan al objetivo).</p>')}`,
        q: { p: '¿Qué acción deja de ser OSINT y pasa a ser ilegal?', o: ['Consultar un WHOIS', 'Buscar en Google', 'Intentar adivinar la contraseña de una cuenta', 'Ver un perfil público'], a: 2, e: 'OSINT se limita a información accesible públicamente; saltarse autenticación es acceso no autorizado.' },
      },
      {
        id: 'os-busqueda', lvl: 1, t: 'Búsqueda avanzada y archivos de la web',
        html: `${table(['Operador', 'Qué hace', 'Ejemplo (aplícalo a tu propio dominio)'], [['<code>site:</code>', 'Solo un sitio', '<code>site:midominio.com</code>'], ['<code>filetype:</code> / <code>ext:</code>', 'Tipo de archivo', '<code>site:midominio.com filetype:pdf</code>'], ['<code>intitle:</code> / <code>inurl:</code>', 'Palabra en el título o URL', '<code>site:midominio.com inurl:admin</code>'], ['<code>"frase exacta"</code>', 'Coincidencia literal', '<code>"midominio.com" "confidencial"</code>'], ['<code>-</code>', 'Excluir', '<code>site:midominio.com -www</code> (otros subdominios)'], ['<code>OR</code>', 'Alternativas', '<code>"Ana Pérez" (CTO OR CIO)</code>'], ['<code>before:</code> / <code>after:</code>', 'Rango de fechas', '<code>after:2025-01-01</code>']])}
        ${box('defensa', 'Uso defensivo', '<p>Los atacantes usan estas búsquedas ("Google dorks") para encontrar documentos internos, paneles de administración o archivos de configuración indexados por error. Haz tú esas búsquedas sobre tu dominio con regularidad. La base pública de búsquedas útiles es la <i>Google Hacking Database</i> de Exploit-DB.</p>')}
        ${cards([['Wayback Machine', 'web.archive.org: versiones antiguas de páginas; también archive.today.'], ['Buscadores alternativos', 'Bing, DuckDuckGo, Yandex (fuerte en búsqueda inversa de rostros y lugares), Baidu.'], ['Buscadores de código', 'GitHub search, grep.app, Sourcegraph: secretos o nombres internos publicados.'], ['Registros públicos', 'Registros mercantiles, boletines oficiales, licitaciones (en México: Compranet, SIGER, DOF).']])}
        ${code('bash', `# Lista de URLs históricas de un dominio que te pertenece (API CDX de Wayback)
curl -s "https://web.archive.org/cdx/search/cdx?url=midominio.com/*&output=text&fl=original&collapse=urlkey" | head -50`, 'Consultar el archivo de la web')}`,
        q: { p: '¿Qué operador limita los resultados a un sitio concreto?', o: ['filetype:', 'site:', 'intitle:', 'OR'], a: 1, e: 'site: restringe la búsqueda a un dominio o subdominio.' },
      },
      {
        id: 'os-tecnico', lvl: 2, era: 'ahora', t: 'OSINT técnico: dominios, certificados, DNS y dispositivos expuestos',
        html: `<p>Para una empresa, el primer paso es conocer su <b>superficie de ataque externa</b>: dominios, subdominios, IPs y servicios expuestos. Esto se llama <b>EASM</b> (External Attack Surface Management).</p>
        ${table(['Fuente', 'Qué revela', 'Cómo'], [['WHOIS / RDAP', 'Registrador, fechas, a veces contacto', '<code>whois midominio.com</code>, rdap.org'], ['Transparencia de certificados', 'Todos los certificados TLS emitidos: revela subdominios, incluso internos', 'crt.sh, Censys'], ['DNS', 'Servidores de correo, proveedores (TXT de verificación de Google, Microsoft, Atlassian…)', '<code>dig</code>, DNSDumpster'], ['ASN y rangos IP', 'Qué bloques de IP pertenecen a una organización', 'bgp.he.net, RIPEstat'], ['Shodan / Censys', 'Servicios y versiones expuestos en esas IPs', 'shodan.io, search.censys.io'], ['Repositorios de código', 'Secretos, nombres de servidores internos', 'GitHub search'], ['Filtraciones', 'Correos corporativos en brechas', 'Have I Been Pwned (con verificación de dominio)']])}
        ${code('bash', `# Subdominios vistos en certificados (Certificate Transparency)
curl -s "https://crt.sh/?q=%25.midominio.com&output=json" | jq -r '.[].name_value' | sort -u
# Enumeración pasiva con herramientas abiertas
subfinder -d midominio.com -silent
amass enum -passive -d midominio.com
theHarvester -d midominio.com -b crtsh,duckduckgo
# ¿Qué responde cada subdominio? (HTTP, título, tecnología)
subfinder -d midominio.com -silent | httpx -title -tech-detect -status-code`, 'Inventario de TU dominio')}
        ${box('noticia', 'Transparencia de certificados', '<p>Desde 2018 los navegadores exigen que todo certificado público se registre en logs públicos de Certificate Transparency. Fue una defensa contra autoridades que emitían certificados fraudulentos (caso DigiNotar, 2011), pero tiene un efecto secundario: cualquiera puede ver los nombres de tus subdominios. Si un subdominio es sensible, no expongas su nombre en un certificado público (usa un comodín o una CA interna).</p>')}`,
        q: { p: '¿Por qué crt.sh es útil para descubrir subdominios?', o: ['Porque escanea puertos', 'Porque los certificados TLS públicos se registran en logs abiertos con sus nombres de dominio', 'Porque hackea DNS', 'Porque es un antivirus'], a: 1, e: 'Certificate Transparency obliga a publicar cada certificado; sus nombres revelan subdominios.' },
      },
      {
        id: 'os-imagenes', lvl: 2, era: 'ahora', t: 'Imágenes, video y geolocalización',
        html: `${ol(['<b>Metadatos (EXIF)</b>: cámara, fecha y a veces coordenadas GPS. Las redes sociales grandes los eliminan al subir, pero archivos enviados por correo o publicados en webs pequeñas a menudo los conservan.', '<b>Búsqueda inversa</b>: Google Lens, Bing Visual Search, Yandex, TinEye. Sirve para encontrar el origen de una foto o detectar que es antigua y está sacada de contexto.', '<b>Geolocalización</b>: identificar el lugar por pistas (señales, arquitectura, vegetación, sombras, montañas) y confirmarlo con Google Earth, Street View, Mapillary y mapas satelitales.', '<b>Cronolocalización</b>: estimar la hora por la longitud y dirección de las sombras (SunCalc).', '<b>Verificación de video</b>: extraer fotogramas clave (InVID-WeVerify) y buscarlos uno por uno.'])}
        ${code('bash', `exiftool foto.jpg                         # todos los metadatos
exiftool -gpslatitude -gpslongitude -n foto.jpg
exiftool -all= -overwrite_original foto.jpg   # ELIMINAR metadatos antes de publicar una foto tuya
ffmpeg -i video.mp4 -vf "select='gt(scene,0.3)'" -vsync vfr frame_%03d.jpg   # fotogramas de cambios de escena`, 'Metadatos y fotogramas')}
        ${box('hito', 'Bellingcat y el vuelo MH17', '<p>El colectivo Bellingcat, fundado por Eliot Higgins en 2014, reconstruyó con fotos y videos publicados en redes sociales la ruta del sistema de misiles Buk que derribó el vuelo MH17 sobre Ucrania en 2014. Sus hallazgos coincidieron con los del equipo internacional de investigación, y un tribunal neerlandés condenó en 2022 a tres personas. Es el ejemplo de referencia de lo que puede lograr el OSINT riguroso.</p>')}
        ${box('ia', 'Deepfakes y verificación', `<p>La IA generativa permite fabricar fotos, voces y videos creíbles. La verificación combina: buscar el origen, revisar inconsistencias (manos, texto, reflejos, sombras), metadatos y credenciales de contenido (estándar <b>C2PA</b>, que firman cámaras y herramientas como las de Adobe, Google y OpenAI). Ver ${x('ia', 'IA aplicada')}.</p>`)}`,
        q: { p: 'Antes de publicar una foto tomada con tu teléfono, ¿qué conviene hacer?', o: ['Nada', 'Eliminar los metadatos EXIF, que pueden incluir tu ubicación', 'Comprimirla', 'Girarla'], a: 1, e: 'Las coordenadas GPS en el EXIF pueden revelar tu casa o tu rutina.' },
      },
      {
        id: 'os-huella', lvl: 2, t: 'Tu huella digital: auditarte y reducirla',
        html: `<p>El mejor ejercicio de OSINT para empezar es investigarte a ti mismo (o a tu empresa con autorización). Lo que encuentres es lo que encontraría alguien que prepare un engaño contra ti.</p>
        ${table(['Revisa', 'Dónde', 'Acción'], [['Tu correo en filtraciones', a('https://haveibeenpwned.com', 'Have I Been Pwned'), 'Cambia contraseñas reutilizadas; activa MFA'], ['Tu nombre, usuario y teléfono', 'Buscadores, redes, búsqueda de usuarios en múltiples sitios', 'Cerrar cuentas viejas, privatizar'], ['Fotos', 'Búsqueda inversa de tu foto de perfil', 'Usar fotos distintas por plataforma'], ['Datos de contacto en sitios de "brokers"', 'Directorios de personas', 'Solicitar eliminación (derechos ARCO en México)'], ['Metadatos en documentos publicados', 'PDF y Office en webs', 'Limpiar antes de publicar']])}
        ${code('bash', `# ¿Este usuario existe en otras plataformas? (Sherlock / Maigret, para TU usuario)
pipx install sherlock-project
sherlock mi_usuario --print-found`, 'Buscar tu propio nombre de usuario')}
        ${box('defensa', 'Para empresas', ul(['Programa de concienciación: lo que publican los empleados (organigramas, tecnologías en ofertas de empleo, fotos de credenciales) alimenta el spear phishing.', 'Monitoreo de dominios parecidos (typosquatting) con dnstwist para detectar campañas de phishing contra tu marca.', 'Monitoreo de credenciales corporativas en filtraciones e infostealers.']))}
        ${code('bash', `pipx install dnstwist
dnstwist --registered midominio.com    # dominios parecidos que ya están registrados (posible phishing)`, 'Detectar dominios suplantadores')}`,
        q: { p: '¿Para qué sirve dnstwist en defensa?', o: ['Para cambiar tu DNS', 'Para detectar dominios parecidos al tuyo que podrían usarse en phishing', 'Para acelerar internet', 'Para cifrar correos'], a: 1, e: 'Genera variaciones (errores de tecleo, homoglifos) y comprueba cuáles están registradas.' },
      },
      {
        id: 'os-auto', lvl: 3, era: 'ahora', t: 'Automatizar OSINT con Python y frameworks',
        html: `${table(['Herramienta', 'Para qué'], [['SpiderFoot', 'Más de 200 módulos que encadenan fuentes automáticamente; interfaz web'], ['Maltego', 'Grafos de relaciones entre entidades (personas, dominios, IPs, empresas)'], ['recon-ng', 'Framework modular en consola'], ['Amass / subfinder / httpx', 'Superficie de ataque externa'], ['OSINT Framework', 'osintframework.com: árbol de recursos por categoría'], ['MISP / OpenCTI', 'Gestionar y compartir inteligencia de amenazas']])}
        ${code('python', `#!/usr/bin/env python3
"""inventario_dominio.py — subdominios por Certificate Transparency + resolución DNS.
Uso: python inventario_dominio.py midominio.com   (solo dominios propios o autorizados)"""
import json, socket, sys, urllib.request

def subdominios_ct(dominio: str) -> set[str]:
    url = f"https://crt.sh/?q=%25.{dominio}&output=json"
    req = urllib.request.Request(url, headers={"User-Agent": "inventario-osint/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        datos = json.load(r)
    nombres = set()
    for cert in datos:
        for n in cert["name_value"].split("\\n"):
            n = n.strip().lower().lstrip("*.")
            if n.endswith(dominio):
                nombres.add(n)
    return nombres

def resolver(nombre: str) -> list[str]:
    try:
        return sorted({info[4][0] for info in socket.getaddrinfo(nombre, None)})
    except socket.gaierror:
        return []

if __name__ == "__main__":
    dominio = sys.argv[1]
    for sub in sorted(subdominios_ct(dominio)):
        ips = resolver(sub)
        estado = ", ".join(ips) if ips else "(no resuelve: ¿registro DNS huérfano?)"
        print(f"{sub:45} {estado}")`, 'Script: inventario de subdominios (pasivo)')}
        ${box('tip', 'Inteligencia de amenazas (CTI) con OSINT', ul(['Feeds abiertos: abuse.ch (URLhaus, MalwareBazaar, ThreatFox), AlienVault OTX, CISA y CERT nacionales.', 'Informes de proveedores (Mandiant, Microsoft, CrowdStrike, Cisco Talos, Kaspersky GReAT, ESET) con IoC y TTP.', 'Lo que importa no es acumular IoC, sino convertirlos en detecciones y decisiones.']))}
        ${box('cruce', 'Cruce', `<p>Más Python aplicado a redes y seguridad en ${x('python', 'Python')}; seguimiento de foros y mercados criminales, en ${x('darkweb', 'Red profunda y oscura')}.</p>`)}`,
        q: { p: '¿Por qué el script se considera "pasivo"?', o: ['Porque es lento', 'Porque consulta fuentes públicas (logs de certificados, DNS) sin escanear ni atacar al objetivo', 'Porque no imprime nada', 'Porque usa Python'], a: 1, e: 'No envía tráfico de sondeo a los servidores del objetivo más allá de una resolución DNS normal.' },
      },
    ],
  });
})();
