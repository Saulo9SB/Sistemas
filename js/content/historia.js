/* Sección: Historia de la programación y de la computación (con hilo de ciberseguridad) */
(function () {
  const { code, box, table, tl, cards, x, a, ul } = CA.H;
  CA.section({
    id: 'historia', icon: '🕰️', title: 'Historia de la programación', short: 'Historia', group: 'Fundamentos', color: '#a78bfa',
    desc: 'De la máquina analítica a los agentes de IA: cómo nacieron los lenguajes, Unix, internet, el software libre y, en paralelo, los ataques y las defensas.',
    intro: box('info', 'Por qué empezar por la historia', '<p>Casi todos los problemas de seguridad de hoy tienen raíz en una decisión de diseño de hace décadas: internet se diseñó para gente que confiaba entre sí, C deja al programador manejar la memoria a mano y el correo electrónico no verifica quién lo envía. Entender de dónde viene cada pieza explica por qué se rompe.</p>'),
    lessons: [
      {
        id: 'h-cimientos', lvl: 1, era: 'antes', t: 'Los cimientos: de Ada Lovelace a von Neumann',
        html: `<p>La computación moderna se apoya en cuatro ideas que siguen vigentes en tu teléfono: <b>un programa es una lista de instrucciones</b>, <b>los datos y las instrucciones viven en la misma memoria</b>, <b>todo se representa en binario</b> y <b>una máquina universal puede simular a cualquier otra</b>.</p>
        ${tl([
          ['1843', 'Ada Lovelace publica la "Nota G"', 'Describe un algoritmo para la Máquina Analítica de Charles Babbage que calcula números de Bernoulli. Se considera el primer programa publicado. Ya intuía que una máquina podía manipular símbolos, no solo números.'],
          ['1936', 'Alan Turing define la máquina de Turing', 'Un modelo matemático de "lo que se puede calcular". También demuestra que hay problemas que ninguna máquina puede resolver (el problema de la parada). Esto tiene consecuencia directa en seguridad: <b>no existe un antivirus perfecto</b>, porque decidir si un programa arbitrario es malicioso es, en general, indecidible.'],
          ['1945', 'Arquitectura de von Neumann', 'CPU + memoria única para datos e instrucciones + entrada/salida. Es la base de casi todos los equipos actuales. Mezclar datos e instrucciones en la misma memoria es justo lo que permite, décadas después, los ataques de inyección de código.'],
          ['1947', 'El transistor (Bell Labs)', 'Sustituye a los tubos de vacío y abre la puerta a los circuitos integrados (1958) y a la Ley de Moore (1965).'],
          ['1947', 'El "primer bug" documentado', 'El equipo de Grace Hopper en la Harvard Mark II pega en la bitácora una polilla atrapada en un relé: "First actual case of bug being found". La palabra ya se usaba, pero la anécdota la hizo famosa.'],
          ['1952', 'Grace Hopper crea el primer compilador (A-0)', 'La idea de traducir un lenguaje cercano al humano a código máquina. De ahí nacerá COBOL (1959), que todavía procesa gran parte de las transacciones bancarias del mundo.'],
        ])}
        ${box('cruce', 'Cruce con ciberseguridad', `<p>La idea de von Neumann (datos = instrucciones) explica ataques que verás en ${x('ciberseguridad', 'Ciberseguridad')}: inyección SQL, ejecución remota de código y desbordamientos de búfer. La defensa moderna intenta <b>separar de nuevo</b> datos y código: memoria no ejecutable (NX/DEP), consultas parametrizadas y políticas CSP en la web.</p>`)}
        ${box('tip', 'Conceptos para llevarte', ul(['<b>Bit</b>: 0 o 1. <b>Byte</b>: 8 bits (256 valores).', '<b>Algoritmo</b>: receta finita y precisa.', '<b>Compilador</b>: traduce todo el programa antes de ejecutarlo (C, Go, Rust). <b>Intérprete</b>: lo traduce mientras lo ejecuta (Python, Bash).', '<b>Indecidibilidad</b>: por qué la seguridad siempre combina varias capas y nunca confía en una sola herramienta.']))}`,
        q: { p: '¿Qué idea de la arquitectura de von Neumann explica, décadas después, los ataques de inyección de código?', o: ['Usar binario', 'Guardar datos e instrucciones en la misma memoria', 'Usar transistores', 'Tener entrada y salida'], a: 1, e: 'Si los datos pueden terminar interpretados como instrucciones, un atacante puede "colar" código como si fuera un dato. Por eso hoy se marca la memoria de datos como no ejecutable.' },
      },
      {
        id: 'h-lenguajes', lvl: 1, era: 'antes', t: 'El árbol genealógico de los lenguajes',
        html: `<p>No necesitas aprender lenguajes viejos, pero sí entender <b>de quién heredan</b> los actuales, porque heredan también sus fortalezas y sus fallas.</p>
        ${table(['Año', 'Lenguaje', 'Aporte', 'Herederos vivos hoy'], [
          ['1957', 'FORTRAN', 'Primer lenguaje de alto nivel de uso masivo (cálculo científico).', 'Sigue en supercómputo; inspiró a Julia y NumPy'],
          ['1959', 'COBOL', 'Lenguaje de negocios, legible "como inglés".', 'Mainframes bancarios y de gobierno'],
          ['1958', 'LISP', 'Funciones como datos, recolector de basura.', 'Clojure; ideas en Python y JavaScript'],
          ['1972', '<b>C</b>', 'Creado por Dennis Ritchie para reescribir Unix. Rápido y cercano al hardware; memoria manual.', 'Linux, Windows, bases de datos, routers, IoT'],
          ['1985', 'C++', 'Objetos sobre C.', 'Navegadores, videojuegos, motores'],
          ['1991', '<b>Python</b>', 'Guido van Rossum. Legible, "baterías incluidas".', 'Lenguaje n.º 1 en seguridad, datos e IA'],
          ['1995', 'Java / JavaScript / PHP', 'Máquina virtual; scripts en el navegador; web dinámica.', 'Android, banca, toda la web, WordPress'],
          ['2000', 'C#', 'Plataforma .NET de Microsoft.', 'Empresas, Unity, herramientas de Windows'],
          ['2009', '<b>Go</b>', 'Google. Concurrencia sencilla, binarios estáticos.', 'Docker, Kubernetes, Terraform, muchas herramientas de seguridad'],
          ['2012', 'TypeScript', 'JavaScript con tipos.', 'Frontend y backend modernos'],
          ['2015', '<b>Rust</b>', 'Mozilla. Seguridad de memoria sin recolector de basura.', 'Partes del kernel Linux, Windows, Android, Chrome'],
        ])}
        <h3>Paradigmas en una línea</h3>
        ${cards([
          ['Imperativo', 'Dices paso a paso qué hacer (C, Bash).'],
          ['Orientado a objetos', 'Modelas "cosas" con datos y comportamiento (Java, C#).'],
          ['Funcional', 'Funciones puras, sin estado mutable (Haskell; estilo en JS y Python).'],
          ['Declarativo', 'Dices <i>qué</i> quieres, no cómo (SQL, HTML, Terraform, YAML de Kubernetes).'],
        ])}
        ${box('cruce', 'Cruce', `<p>Terraform y Kubernetes son <b>declarativos</b>: describes el estado deseado de la infraestructura. Lo verás en ${x('infraestructura', 'Infraestructura')} y ${x('devops', 'DevOps')}. SQL también: por eso la inyección SQL consiste en alterar esa "declaración".</p>`)}`,
        q: { p: '¿Para qué se creó originalmente el lenguaje C?', o: ['Para la web', 'Para reescribir el sistema operativo Unix', 'Para inteligencia artificial', 'Para bancos'], a: 1, e: 'Dennis Ritchie lo creó en Bell Labs (1972) para que Unix fuera portable. Por eso C está en el corazón de Linux y de casi todo sistema operativo.' },
      },
      {
        id: 'h-unix-internet', lvl: 1, era: 'medio', t: 'Unix, internet y la web: la base de todo lo que usas',
        html: `<p>Tres inventos de los años 70 a 90 definen la tecnología actual. Los tres se diseñaron <b>en ambientes académicos de confianza</b>, sin pensar en atacantes.</p>
        ${tl([
          ['1969', 'Unix (Ken Thompson y Dennis Ritchie, Bell Labs)', 'Filosofía: programas pequeños que hacen una cosa bien y se combinan con tuberías (<code>|</code>). "Todo es un archivo". Linux, macOS, Android e iOS descienden de esas ideas.'],
          ['1969', 'ARPANET', 'Primera red de conmutación de paquetes. El primer mensaje (UCLA → Stanford) fue "LO": intentaban escribir LOGIN y el sistema se cayó.'],
          ['1974', 'Vint Cerf y Bob Kahn publican TCP/IP', 'El 1 de enero de 1983 ARPANET cambia a TCP/IP: es el "cumpleaños" de internet.'],
          ['1983', 'DNS (Paul Mockapetris)', 'Nombres en lugar de números IP. Sin autenticación de origen: de ahí, años después, el envenenamiento de caché DNS y la creación de DNSSEC.'],
          ['1989–1991', 'World Wide Web (Tim Berners-Lee, CERN)', 'HTML, HTTP y URL. El primer sitio sigue en línea: info.cern.ch.'],
          ['1991', 'Linux (Linus Torvalds)', 'Un kernel libre que, con las herramientas GNU, forma un sistema operativo completo. Hoy corre en casi todos los servidores de internet, en los 500 supercomputadores más rápidos y en Android.'],
          ['1994–1995', 'SSL (Netscape)', 'Primer intento de cifrar la web. Evolucionó en TLS (1999). Hoy se usa TLS 1.3 (2018); SSL y TLS 1.0/1.1 están prohibidos por inseguros.'],
          ['1998', 'Google; 2004 Facebook; 2007 iPhone', 'La web se vuelve el lugar donde vive la información personal: nace la economía de los datos.'],
        ])}
        ${box('ataque', 'La confianza como falla de diseño', '<p>El correo (SMTP, 1982) permite poner cualquier remitente. Por eso existe el phishing con remitentes falsos y por eso, décadas después, se añadieron SPF, DKIM y DMARC. Lo mismo con DNS (DNSSEC) y HTTP (HTTPS). Mucha seguridad moderna es "añadir autenticación a protocolos que nacieron sin ella".</p>')}
        ${box('cruce', 'Cruce', `<p>Todo esto se estudia en detalle en ${x('redes', 'Redes y TCP/IP')} y ${x('linux', 'Linux')}.</p>`)}`,
        q: { p: '¿Por qué tantos protocolos clásicos (SMTP, DNS, HTTP) necesitaron "parches" de seguridad?', o: ['Porque eran lentos', 'Porque se diseñaron sin autenticación, para entornos de confianza', 'Porque usaban binario', 'Porque eran de pago'], a: 1, e: 'Se diseñaron para redes académicas donde todos se conocían. SPF/DKIM/DMARC, DNSSEC y HTTPS añadieron después la autenticación que faltaba.' },
      },
      {
        id: 'h-historia-seguridad', lvl: 2, era: 'medio', t: 'Historia de la ciberseguridad en 6 eras',
        html: `<p>Cada era de la tecnología trajo su tipo de ataque y su tipo de defensa. Este mapa te ayuda a ubicar cualquier noticia.</p>
        ${table(['Era', 'Atacantes típicos', 'Ataque emblemático', 'Defensa que nació'], [
          ['1960–1980 · Phreaking', 'Curiosos, "phreakers" telefónicos', 'Tonos de 2600 Hz para controlar centrales telefónicas', 'Señalización fuera de banda en la red telefónica'],
          ['1971–1990 · Primeros gusanos', 'Investigadores y estudiantes', 'Creeper (1971, experimento); gusano Morris (1988)', 'Nace el CERT/CC (1988) y la respuesta coordinada a incidentes'],
          ['1990–2003 · Virus masivos', 'Autores que buscaban fama', 'Melissa (1999), ILOVEYOU (2000), Code Red (2001), SQL Slammer (2003)', 'Antivirus por firmas, Windows Update, firewalls personales'],
          ['2004–2012 · Crimen organizado y Estados', 'Bandas de fraude, primeras APT', 'Botnets, robo de tarjetas (TJX 2007), Stuxnet (2010)', 'PCI DSS, IDS/IPS, SIEM, gestión de parches'],
          ['2013–2019 · Megafiltraciones y ransomware', 'Grupos de ransomware, agencias de inteligencia', 'Target (2013), Yahoo, Equifax (2017), WannaCry y NotPetya (2017)', 'EDR, MFA, copias inmutables, bug bounty'],
          ['2020–hoy · Cadena de suministro, nube e IA', 'Ransomware como servicio, Estados, "insiders" falsos', 'SolarWinds (2020), Log4Shell (2021), MOVEit (2023), xz (2024), Bybit (2025)', 'Zero Trust, SBOM, passkeys, detección con IA, criptografía post-cuántica'],
        ])}
        ${box('hito', 'Hito: el gusano Morris (2 de noviembre de 1988)', '<p>Robert Tappan Morris, estudiante de Cornell, liberó un programa para medir el tamaño de internet. Un error en su lógica de reinfección hizo que se copiara sin control y dejó inutilizadas unas 6 000 máquinas, cerca del 10 % de internet de entonces. Aprovechaba fallas en <code>sendmail</code>, <code>fingerd</code> y contraseñas débiles. Consecuencias: Morris fue la primera persona condenada bajo la ley de fraude informático de EE. UU. (CFAA), y DARPA financió el primer equipo de respuesta, el <b>CERT Coordination Center</b> en Carnegie Mellon.</p>')}
        ${box('cruce', 'Para profundizar', '<p>La <a href="#/linea">línea de tiempo de hackeos</a> tiene fichas detalladas de cada caso, con su lección para defensores.</p>')}`,
        q: { p: '¿Qué institución nació como consecuencia directa del gusano Morris?', o: ['La NSA', 'El CERT Coordination Center', 'Microsoft', 'La OTAN'], a: 1, e: 'DARPA financió el CERT/CC en Carnegie Mellon (diciembre de 1988) para coordinar la respuesta a incidentes. Hoy existen CERT/CSIRT nacionales en casi todos los países.' },
      },
      {
        id: 'h-lenguajes-hoy', lvl: 2, era: 'ahora', t: 'Qué lenguaje se usa para qué en tecnología y seguridad (hoy)',
        html: `<p>Un profesional de seguridad no necesita dominar todos, pero sí <b>leer</b> varios. Este es el mapa práctico actual:</p>
        ${table(['Lenguaje', 'Dónde lo verás', 'Uso en seguridad', 'Prioridad para ti'], [
          ['<b>Bash</b> / PowerShell', 'Administración de Linux / Windows', 'Automatizar, analizar logs, respuesta a incidentes; PowerShell es muy usado por atacantes y defensores en Windows', '⭐⭐⭐ Primero'],
          ['<b>Python</b>', 'Scripts, datos, IA, herramientas', 'Escáneres, análisis de malware, OSINT, automatización del SOC, prototipos de detección', '⭐⭐⭐ Primero'],
          ['<b>SQL</b>', 'Bases de datos, SIEM', 'Consultas de búsqueda de amenazas (KQL, SPL y similares se parecen), entender inyección SQL', '⭐⭐⭐'],
          ['JavaScript / TypeScript', 'Toda la web, Node.js', 'Seguridad web (XSS, CSRF), revisar extensiones y paquetes npm', '⭐⭐'],
          ['Go', 'Nube, contenedores, herramientas modernas', 'Muchas herramientas de seguridad se escriben en Go (nuclei, subfinder, Trivy); también malware moderno', '⭐⭐'],
          ['C / C++', 'Sistemas operativos, firmware, IoT', 'Explotación de memoria, análisis de vulnerabilidades, ingeniería inversa', '⭐⭐ (para nivel experto)'],
          ['Rust', 'Software nuevo que debe ser seguro', 'Reemplazo seguro de C; herramientas de seguridad y kernels', '⭐ (a futuro)'],
          ['Ensamblador x86-64 / ARM', 'Bajo nivel', 'Ingeniería inversa de malware, análisis de exploits', '⭐ (especialistas)'],
          ['YAML / HCL', 'Kubernetes, CI/CD, Terraform', 'Auditar configuraciones de infraestructura como código', '⭐⭐'],
        ])}
        ${box('tip', 'Recomendación de ruta', `<p>1) Bash en ${x('linux', 'Linux')} → 2) ${x('python', 'Python para redes y seguridad')} → 3) SQL → 4) JavaScript para entender la web → 5) Go o C según te especialices en nube o en bajo nivel.</p>`)}`,
        q: { p: 'Si solo puedes empezar con dos lenguajes para ciberseguridad, ¿cuáles conviene elegir?', o: ['COBOL y FORTRAN', 'Bash/PowerShell y Python', 'Rust y Haskell', 'Ensamblador y LISP'], a: 1, e: 'La administración de sistemas (Bash/PowerShell) y Python cubren la mayor parte del trabajo diario: automatizar, analizar y construir herramientas.' },
      },
      {
        id: 'h-memoria', lvl: 3, era: 'ahora', t: 'La deuda histórica: seguridad de memoria',
        html: `<p>Durante 50 años la mayoría de las vulnerabilidades graves se debieron a una sola familia de errores: <b>manejo incorrecto de memoria</b> en C y C++. Entender esto es entender gran parte de los parches que instalas cada mes.</p>
        ${cards([
          ['Desbordamiento de búfer', 'Se escriben más datos de los que caben en un espacio de memoria y se pisa lo que está al lado (por ejemplo, la dirección de retorno de una función).'],
          ['Uso después de liberar (use-after-free)', 'El programa sigue usando memoria que ya devolvió; otro dato puede ocupar ese lugar.'],
          ['Lectura fuera de límites', 'Se lee más allá de lo permitido y se filtran secretos (así funcionó Heartbleed en 2014).'],
          ['Confusión de tipos', 'Se interpreta un objeto como si fuera de otro tipo.'],
        ])}
        <h3>Los datos que cambiaron la industria</h3>
        ${ul([
          'Microsoft informó en 2019 que alrededor del <b>70 %</b> de las vulnerabilidades que corrige cada año son de seguridad de memoria. Chromium reportó una cifra similar para sus fallas graves.',
          'Google publicó en 2024 que en Android las vulnerabilidades de memoria bajaron de <b>76 % (2019) a 24 % (2024)</b>, principalmente porque el código nuevo se escribe en lenguajes con memoria segura (Rust, Kotlin, Java).',
          'CISA, la NSA y agencias de varios países publicaron en 2023 la guía <i>The Case for Memory Safe Roadmaps</i>, y la Casa Blanca (ONCD) pidió en 2024 migrar a lenguajes con memoria segura.',
          'Linux acepta código en Rust desde la versión 6.1 (2022); Windows y Android también incorporan componentes en Rust.',
        ])}
        <h3>Defensas que el sistema operativo añadió (las verás en cualquier informe)</h3>
        ${table(['Defensa', 'Idea'], [
          ['NX / DEP', 'Marcar la memoria de datos como no ejecutable.'],
          ['ASLR', 'Colocar programas y bibliotecas en direcciones aleatorias en cada arranque.'],
          ['Stack canaries', 'Un valor "centinela" que, si cambia, delata un desbordamiento antes de usar la dirección de retorno.'],
          ['CFI / CET / PAC', 'Verificar que los saltos del programa vayan a destinos legítimos (Intel CET, ARM PAC y BTI).'],
          ['Sandboxing', 'Aislar procesos (pestañas del navegador, apps móviles) para que una falla no comprometa todo.'],
          ['MTE / CHERI', 'Hardware que etiqueta la memoria para detectar accesos ilegales (ARM MTE ya está en algunos teléfonos).'],
        ])}
        ${code('bash', `# Ver qué protecciones tiene un binario en Linux (paquete checksec / pwntools)
checksec --file=/usr/bin/ssh
# Ver si ASLR está activo (2 = completo)
cat /proc/sys/kernel/randomize_va_space`, 'Comprobar protecciones en Linux')}
        ${box('cruce', 'Cruce', `<p>En ${x('devops', 'DevSecOps')} verás cómo los análisis estáticos (SAST) y los "fuzzers" encuentran estos errores antes de publicar el software.</p>`)}`,
        q: { p: '¿Qué hizo bajar las vulnerabilidades de memoria en Android de 76 % a 24 %?', o: ['Más antivirus', 'Escribir el código nuevo en lenguajes con memoria segura', 'Prohibir las apps', 'Usar más C'], a: 1, e: 'Google no reescribió todo: bastó con que el código nuevo fuera en Rust/Kotlin/Java, porque la mayoría de los fallos están en código reciente.' },
      },
      {
        id: 'h-opensource', lvl: 2, era: 'medio', t: 'Software libre, open source y la cadena de suministro',
        html: `<p>Más del 90 % de las aplicaciones modernas incluyen componentes de código abierto. Esa es su gran fuerza (todos pueden revisar el código) y su gran riesgo (todos dependen de proyectos mantenidos por pocas personas).</p>
        ${tl([
          ['1983', 'Richard Stallman lanza el proyecto GNU', 'Software libre: libertad de usar, estudiar, modificar y compartir. Licencia GPL (1989).'],
          ['1998', 'Nace el término "open source"', 'Enfoque más empresarial. Licencias permisivas (MIT, Apache 2.0, BSD).'],
          ['2008', 'GitHub', 'El código abierto se vuelve social. Hoy alberga más de 100 millones de desarrolladores.'],
          ['2014', 'Heartbleed (OpenSSL)', 'Una lectura fuera de límites permitía extraer memoria de servidores HTTPS, incluidas claves privadas. OpenSSL, usado por dos tercios de la web, tenía un solo desarrollador de tiempo completo y recibía unos 2 000 dólares al año en donaciones. Se creó la Core Infrastructure Initiative, luego la <b>OpenSSF</b> (2020).'],
          ['2016', 'left-pad (npm)', 'Un desarrollador retiró un paquete de 11 líneas y rompió miles de proyectos: la fragilidad de las dependencias.'],
          ['2021', 'Log4Shell', 'Una función de la biblioteca de registros Log4j permitía ejecución remota de código. Estaba en millones de sistemas sin que sus dueños lo supieran.'],
          ['2024', 'Puerta trasera en xz Utils', 'Un actor que se hizo llamar "Jia Tan" pasó unos dos años ganándose la confianza del mantenedor de xz y logró meter una puerta trasera que afectaba a SSH. Andres Freund, ingeniero de Microsoft, la descubrió al notar que SSH tardaba medio segundo más de lo normal. Se detuvo antes de llegar a las versiones estables de las grandes distribuciones.'],
          ['2025', 'Gusanos en npm (Shai-Hulud)', 'Paquetes comprometidos que robaban tokens de desarrolladores y se republicaban solos en otros paquetes. Aceleró la adopción de publicación con "trusted publishing" y firmas.'],
        ])}
        ${box('defensa', 'Cómo se defiende hoy la cadena de suministro', ul(['<b>SBOM</b> (lista de materiales de software, formatos SPDX y CycloneDX): saber qué componentes tienes.', '<b>Firmas y procedencia</b>: Sigstore/cosign y el marco SLSA.', '<b>Escaneo de dependencias</b>: Dependabot, OSV-Scanner, Trivy, Grype.', '<b>Fijar versiones</b> (lockfiles) y revisar cambios de mantenedores.', '<b>OpenSSF Scorecard</b> para evaluar la salud de un proyecto.']))}
        ${box('cruce', 'Cruce', `<p>Esto se aplica en la práctica en ${x('devops', 'DevSecOps')}. La puerta trasera de xz es además un caso de <b>ingeniería social</b> de largo plazo, igual que las de ${x('ciberseguridad', 'Ciberseguridad')}.</p>`)}`,
        q: { p: '¿Cómo se descubrió la puerta trasera de xz en 2024?', o: ['Un antivirus la detectó', 'Un ingeniero notó que SSH tardaba medio segundo más', 'El atacante la confesó', 'Una auditoría oficial'], a: 1, e: 'Andres Freund investigó una lentitud mínima en SSH. Es un recordatorio de que la observación cuidadosa del comportamiento normal es una herramienta de detección poderosa.' },
      },
      {
        id: 'h-nube-ia', lvl: 3, era: 'ahora', t: 'De la virtualización a los agentes de IA (1999–2026)',
        html: `<p>Los últimos 25 años cambiaron <b>dónde</b> corre el software (de tu sala de servidores a la nube) y <b>quién</b> lo escribe (cada vez más, con asistencia de IA).</p>
        ${tl([
          ['1999', 'VMware lleva la virtualización a x86', 'Varias máquinas virtuales en un solo servidor físico.'],
          ['2006', 'Amazon Web Services (S3 y EC2)', 'Nace la nube pública: infraestructura como servicio pagada por uso.'],
          ['2008–2010', 'Azure, Google App Engine; nace "DevOps" (2009)', 'Desarrollo y operaciones se unen para publicar más rápido.'],
          ['2013', 'Docker', 'Contenedores fáciles: empaquetar una app con todo lo que necesita.'],
          ['2014', 'Kubernetes (Google)', 'Orquestar miles de contenedores. Hoy es el estándar.'],
          ['2017', 'Transformers ("Attention Is All You Need")', 'La arquitectura detrás de los modelos de lenguaje actuales.'],
          ['2020', 'Pandemia: trabajo remoto masivo', 'VPN, nube y Zero Trust se vuelven urgentes; se dispara el ransomware.'],
          ['2022', 'ChatGPT', 'La IA generativa llega al público general.'],
          ['2023–2024', 'IA en el desarrollo y en la seguridad', 'Asistentes de código, copilotos para el SOC; también phishing y deepfakes más creíbles (fraude de 25 millones de dólares a Arup con videollamada falsa, 2024).'],
          ['2025–2026', 'Agentes de IA', 'Modelos que usan herramientas, ejecutan código y encadenan tareas. Aparecen nuevas superficies de ataque: inyección de instrucciones (prompt injection), servidores MCP maliciosos y robo de credenciales de agentes. Al mismo tiempo, la IA ayuda a encontrar vulnerabilidades a escala.'],
        ])}
        ${box('cruce', 'Cruces', `<p>Nube e infraestructura: ${x('infraestructura', 'Infraestructura')}. Contenedores y CI/CD: ${x('devops', 'DevOps')}. Cómo se construyen sistemas de IA (lectura de labios, reconocimiento de escritura, detección de intrusos): ${x('ia', 'IA aplicada')}. El siguiente gran cambio criptográfico: ${x('cuantica', 'Cuántica')}.</p>`)}
        ${box('tip', 'La idea clave', '<p>Cada salto de abstracción (máquina virtual → contenedor → función sin servidor → agente) <b>no elimina</b> los problemas de abajo; solo los esconde. Un experto entiende todas las capas.</p>')}`,
        q: { p: '¿Qué nueva superficie de ataque aparece con los agentes de IA que usan herramientas?', o: ['El desbordamiento de búfer', 'La inyección de instrucciones (prompt injection)', 'El phreaking', 'El gusano Morris'], a: 1, e: 'Un agente que lee contenido externo (web, correos, documentos) puede recibir instrucciones ocultas en ese contenido. Por eso se separa lo que dice el usuario de lo que el agente "lee".' },
      },
    ],
  });
})();
