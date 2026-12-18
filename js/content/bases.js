/* Sección: Bases de la computación (capítulo de entrada: cubre lo que se da por sabido) */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, lab, fig } = CA.H;
  const D = CA.D;

  const figPC = D.svg(640, 270, 'Arquitectura de una computadora', () =>
    D.box(230, 20, 180, 70, 'CPU\n(unidad de control + ALU)', 'c') +
    D.box(20, 150, 150, 60, 'Memoria RAM\nrápida y volátil', 'a') +
    D.box(245, 150, 150, 60, 'Almacenamiento\nSSD / disco', 'y') +
    D.box(470, 150, 150, 60, 'Entrada / salida\nteclado, red, pantalla', 'v') +
    `<line x1="20" y1="240" x2="620" y2="240" class="bus"/>` + D.txt(320, 258, 'Bus: los "cables" por los que viajan datos y direcciones', 'muted small') +
    D.arrow(320, 92, 320, 146, 'lee / escribe', '', 0) + D.arrow(280, 92, 110, 146, 'instrucciones y datos', '', 0) + D.arrow(360, 92, 540, 146, 'órdenes', '', 0) +
    [95, 320, 545].map((cx) => `<line x1="${cx}" y1="210" x2="${cx}" y2="240" class="bus thin"/>`).join(''));

  const figBits = D.svg(620, 170, 'Valor posicional en binario', () => {
    let o = ''; const v = [128, 64, 32, 16, 8, 4, 2, 1], b = [1, 0, 1, 1, 0, 0, 1, 0];
    v.forEach((n, i) => { o += D.txt(50 + i * 70, 24, String(n), 'muted') + D.box(22 + i * 70, 40, 56, 50, String(b[i]), b[i] ? 'a' : '') + D.txt(50 + i * 70, 108, `2^${7 - i}`, 'muted small'); });
    return o + D.txt(310, 145, '10110010 = 128 + 32 + 16 + 2 = 178 (decimal) = B2 (hexadecimal)', 'big');
  });

  const figSO = D.stack('Capas de software sobre el hardware', [
    ['Aplicaciones: navegador, juegos, editor', 'v', 'Modo usuario (anillo 3): sin acceso directo al hardware'],
    ['Bibliotecas y servicios del sistema', 'c', 'APIs: lo que los programas piden al sistema'],
    ['Núcleo (kernel): procesos, memoria, archivos, red', 'a', 'Modo núcleo (anillo 0): control total'],
    ['Controladores (drivers)', 'y', 'Traducen órdenes para cada dispositivo'],
    ['Hardware: CPU, RAM, disco, red', '', 'Firmware/UEFI arranca todo lo anterior'],
  ], { w: 360, side: 330 });

  const figProg = D.flow('De código fuente a programa en ejecución', [['Código fuente\n(texto)', 'c'], ['Compilador o\nintérprete', 'v'], ['Ejecutable o\nbytecode', 'y'], ['Sistema\noperativo', 'a'], ['CPU ejecuta\ninstrucciones', 'r']], { labels: ['se traduce', 'genera', 'carga en RAM', 'agenda'] });

  const figNet = D.flow('El viaje de una petición por internet', [['Tu equipo', 'c'], ['Router de\ncasa (NAT)', 'a'], ['Proveedor\n(ISP)', 'y'], ['IXP / backbone\ncables submarinos', 'v'], ['Centro de datos\nservidor', 'r']], { labels: ['Wi-Fi', 'fibra/cable', 'BGP', 'CDN'], gap: 50 });

  CA.section({
    id: 'bases', icon: '🧩', title: 'Bases de la computación', short: 'Bases', group: 'Fundamentos', color: '#a78bfa',
    desc: 'Lo que casi todos los cursos dan por sabido: cómo funciona una computadora, bits y bytes, el sistema operativo, qué es un programa, cómo viaja internet, la terminal y tu laboratorio en casa.',
    labs: ['bases', 'chmod'],
    lessons: [
      {
        id: 'b-computadora', lvl: 1, era: 'medio', t: 'Cómo funciona una computadora por dentro',
        html: `<p>Toda computadora, desde un reloj inteligente hasta un servidor de la nube, sigue la misma idea que describió John von Neumann en 1945: un <b>procesador</b> que ejecuta <b>instrucciones</b> guardadas en <b>memoria</b>, junto con los <b>datos</b> sobre los que trabaja.</p>
        ${fig(figPC, 'Los cuatro bloques de toda computadora y el bus que los une.')}
        ${cards([
          ['CPU (procesador)', 'Ejecuta miles de millones de instrucciones simples por segundo: sumar, comparar, mover datos, saltar a otra instrucción. Tiene <b>núcleos</b> (varias CPU en un chip) y <b>caché</b> (memoria ultrarrápida y pequeña).'],
          ['RAM', 'Memoria de trabajo: rápida pero <b>volátil</b> (se borra al apagar). Aquí viven los programas abiertos. Por eso un análisis forense intenta capturar la RAM antes de apagar un equipo comprometido.'],
          ['Almacenamiento', 'SSD o disco: lento comparado con la RAM, pero <b>persistente</b>. Guarda el sistema operativo, tus archivos y, también, el malware que quiere sobrevivir a un reinicio.'],
          ['Entrada/salida', 'Todo lo que conecta con el exterior: teclado, pantalla, red, USB. Cada uno es una puerta por la que pueden entrar datos… y ataques.'],
        ])}
        <h3>El ciclo que nunca se detiene</h3>
        ${ol(['<b>Buscar</b> (fetch): la CPU lee la siguiente instrucción de la memoria.', '<b>Decodificar</b>: entiende qué operación es.', '<b>Ejecutar</b>: la hace (sumar, copiar, comparar…).', '<b>Guardar</b> el resultado y pasar a la siguiente. Un procesador de 3 GHz repite esto unos 3 000 millones de veces por segundo, por núcleo.'])}
        ${box('cruce', 'Por qué esto importa en seguridad', `<p>Si un atacante logra que la CPU trate <b>datos</b> como si fueran <b>instrucciones</b>, toma el control: esa es la raíz de los desbordamientos de búfer (${x('l/h-memoria', 'seguridad de memoria')}). Y si la CPU "adivina" instrucciones para ir más rápido, puede filtrar secretos: así funcionaron <b>Spectre y Meltdown</b> (2018). La RAM volátil explica por qué ciertos malware "sin archivo" desaparecen al reiniciar.</p>`)}
        ${table(['Componente', 'Velocidad aproximada de acceso', 'Si fuera tiempo humano…'], [['Registro de CPU', '~0,3 ns', '1 segundo'], ['Caché L1', '~1 ns', '3 segundos'], ['RAM', '~100 ns', '5 minutos'], ['SSD NVMe', '~20 µs', '18 horas'], ['Disco duro', '~5 ms', '6 meses'], ['Petición a otro continente', '~150 ms', '15 años']])}
        ${box('tip', 'Pruébalo', '<p>En Windows abre el Administrador de tareas (Ctrl+Shift+Esc) → Rendimiento. En Linux: <code>lscpu</code>, <code>free -h</code> y <code>lsblk</code>. Verás núcleos, caché, RAM y discos reales de tu equipo.</p>')}`,
        q: { p: '¿Qué componente pierde su contenido al apagar el equipo?', o: ['El SSD', 'La RAM', 'El disco duro', 'El firmware UEFI'], a: 1, e: 'La RAM es volátil. Por eso en un incidente se captura la memoria antes de apagar: ahí pueden estar llaves, procesos maliciosos y conexiones activas.' },
      },
      {
        id: 'b-binario', lvl: 1, era: 'antes', t: 'Bits, bytes, binario, hexadecimal y texto',
        html: `<p>Una computadora solo distingue dos estados eléctricos: <b>apagado (0)</b> y <b>encendido (1)</b>. Cada 0 o 1 es un <b>bit</b>. Con 8 bits formamos un <b>byte</b>, que puede representar 2<sup>8</sup> = 256 valores (de 0 a 255). Todo lo demás —números, letras, fotos, direcciones IP, contraseñas cifradas— son bytes interpretados de cierta forma.</p>
        ${fig(figBits, 'Cada posición vale el doble que la de su derecha. Se suman las posiciones con 1.')}
        <h3>Hexadecimal: binario para humanos</h3>
        <p>Leer 32 unos y ceros es agotador. El <b>hexadecimal</b> (base 16) usa los símbolos 0–9 y A–F, y cada símbolo equivale exactamente a <b>4 bits</b>. Por eso un byte siempre son dos dígitos hex: <code>11111111</code> = <code>FF</code> = 255. Lo verás en direcciones MAC (<code>52:54:00:12:34:56</code>), colores web (<code>#22C55E</code>), hashes (<code>e3b0c442…</code>) e IPv6.</p>
        ${table(['Decimal', 'Binario', 'Hex'], [['0', '0000', '0'], ['5', '0101', '5'], ['9', '1001', '9'], ['10', '1010', 'A'], ['12', '1100', 'C'], ['15', '1111', 'F'], ['255', '1111 1111', 'FF']])}
        <h3>Texto: ASCII y UTF-8</h3>
        <p>Para guardar letras se acordó una tabla: en <b>ASCII</b> (1963) la "A" es 65 (<code>0x41</code>) y la "a" es 97 (<code>0x61</code>). ASCII solo cubre inglés; hoy se usa <b>Unicode</b> con la codificación <b>UTF-8</b>, que usa de 1 a 4 bytes por carácter: la "ñ" ocupa 2 bytes y un emoji, 4.</p>
        ${table(['Unidad', 'Equivale a', 'Ojo con'], [['Kilobyte (kB)', '1 000 bytes', 'KiB = 1 024 bytes (lo que muestra Windows como "KB")'], ['Megabyte (MB)', '1 000 000 bytes', 'Un disco de "1 TB" se ve como ~931 GiB'], ['Mbps', 'Megabits por segundo', '100 Mbps ≈ 12,5 MB/s: bits ≠ bytes']])}
        ${box('cruce', 'Dónde lo vas a usar', `<p>Las ${x('l/r-subredes', 'subredes')} son operaciones con bits; los permisos de Linux ${x('l/lx-permisos', '(755, 644)')} son octales; los ${x('l/cs-cripto', 'hashes y llaves')} se escriben en hex; <b>Base64</b> convierte bytes en texto (y no es cifrado). Muchos ataques se esconden codificando datos para que un filtro no los reconozca.</p>`)}
        ${lab('bases', 'Abrir el conversor de bases')}`,
        q: { p: '¿Cuántos bits representa un dígito hexadecimal?', o: ['2', '4', '8', '16'], a: 1, e: 'Cada dígito hex son 4 bits (un "nibble"); por eso un byte (8 bits) se escribe con dos dígitos hex, de 00 a FF.' },
      },
      {
        id: 'b-so', lvl: 1, era: 'medio', t: 'El sistema operativo: el gerente del hardware',
        html: `<p>El <b>sistema operativo</b> (Windows, macOS, Linux, Android, iOS) reparte el hardware entre todos los programas para que no se pisen. Su corazón es el <b>núcleo</b> o <b>kernel</b>.</p>
        ${fig(figSO, 'Cada capa solo habla con la de abajo a través de interfaces controladas.')}
        ${cards([
          ['Procesos', 'Cada programa en ejecución es un proceso con su propio espacio de memoria. El kernel decide cuál usa la CPU en cada milisegundo.'],
          ['Memoria virtual', 'Cada proceso cree que tiene toda la memoria para él. El kernel traduce esas direcciones y evita que un proceso lea la memoria de otro.'],
          ['Archivos', 'Organiza el disco en carpetas y archivos, con dueños y permisos.'],
          ['Usuarios y privilegios', 'Separa lo que puede hacer un usuario normal de lo que puede hacer el administrador (root en Linux, Administrador/SYSTEM en Windows).'],
        ])}
        ${box('info', 'Modo usuario y modo núcleo', '<p>La CPU tiene "anillos" de privilegio. Las aplicaciones corren en modo usuario y, para leer un archivo o abrir una conexión, hacen una <b>llamada al sistema</b> (syscall). Solo el kernel corre en modo núcleo. Un fallo en un controlador o en el kernel es especialmente grave: lo que corre ahí lo controla todo.</p>')}
        ${table(['Sistema', 'Kernel', 'Dónde domina'], [['Windows', 'NT (híbrido)', 'Escritorios de oficina, Active Directory'], ['macOS / iOS', 'XNU (Mach + BSD)', 'Equipos Apple, móviles'], ['Linux', 'Linux (monolítico modular)', 'Servidores, nube, contenedores, Android, IoT'], ['Android', 'Linux modificado', '~70 % de los teléfonos del mundo']])}
        ${box('cruce', 'Lecciones reales', `<p>La caída de CrowdStrike en 2024 fue un controlador defectuoso que corría en modo núcleo: un error ahí tumbó 8,5 millones de equipos Windows (${x('l/do-sre', 'ver la lección')}). Escalar privilegios —pasar de usuario a administrador— es la meta de casi todo atacante que ya entró; por eso el ${x('l/lx-permisos', 'mínimo privilegio')} es la defensa base.</p>`)}`,
        q: { p: '¿Qué hace una aplicación normal cuando necesita leer un archivo del disco?', o: ['Accede directamente al disco', 'Hace una llamada al sistema y el kernel lo lee por ella', 'Pide permiso al router', 'Copia el disco a la RAM'], a: 1, e: 'Las aplicaciones no tocan el hardware: piden al kernel mediante llamadas al sistema, y el kernel comprueba permisos antes de hacerlo.' },
      },
      {
        id: 'b-programas', lvl: 1, era: 'medio', t: 'Qué es un programa y por qué un bug se vuelve vulnerabilidad',
        html: `<p>Un <b>programa</b> es una lista de instrucciones escrita por personas en un <b>lenguaje de programación</b> (código fuente) y traducida a instrucciones que la CPU entiende.</p>
        ${fig(figProg, 'Del texto que escribe una persona a las instrucciones que ejecuta la CPU.')}
        ${table(['Forma', 'Cómo funciona', 'Ejemplos'], [['Compilado', 'Se traduce todo antes a código máquina: rápido, pero hay que compilar para cada plataforma.', 'C, C++, Rust, Go'], ['Interpretado', 'Un intérprete lee y ejecuta el código mientras corre.', 'Python, JavaScript, Bash, PowerShell'], ['Bytecode + máquina virtual', 'Se compila a un formato intermedio que ejecuta una VM.', 'Java, C#, Kotlin']])}
        <h3>Bibliotecas y dependencias</h3>
        <p>Casi nadie escribe todo desde cero: los programas usan <b>bibliotecas</b> de otros. Una aplicación web moderna puede depender de cientos o miles de paquetes. Eso acelera el trabajo y, a la vez, crea la <b>cadena de suministro de software</b>: si una dependencia se compromete, se comprometen todos los que la usan (${x('l/h-opensource', 'xz Utils, Log4Shell')}).</p>
        <h3>De error a vulnerabilidad</h3>
        <p>Un <b>bug</b> es un comportamiento no previsto. Se vuelve <b>vulnerabilidad</b> cuando alguien puede aprovecharlo para hacer algo que no debería: leer datos ajenos, ejecutar su propio código o tumbar el servicio. La mayoría nace de confiar en datos de entrada sin validarlos.</p>
        ${table(['Error de programación', 'Qué permite', 'Lección'], [['No validar la entrada del usuario', 'Inyección SQL, XSS', x('l/sv-owasp', 'OWASP Top 10')], ['Escribir más allá de un búfer (C/C++)', 'Ejecución de código', x('l/h-memoria', 'Seguridad de memoria')], ['No comprobar permisos en cada petición', 'Ver datos de otros usuarios (IDOR)', x('l/ar-api', 'APIs seguras')], ['Guardar secretos en el código', 'Robo de llaves', x('l/do-git', 'Git y secretos')]])}
        ${box('defensa', 'Cómo se escribe software más seguro', ul(['Validar toda entrada y usar consultas parametrizadas.', 'Preferir lenguajes con seguridad de memoria (Rust, Go, Java, C#, Python) en código nuevo.', 'Revisar dependencias y fijar versiones (SBOM).', 'Pruebas automáticas y análisis estático en cada cambio (DevSecOps).']))}`,
        q: { p: '¿Cuándo un bug se convierte en vulnerabilidad?', o: ['Cuando el programa es muy grande', 'Cuando alguien puede aprovecharlo para hacer algo no autorizado', 'Cuando está escrito en Python', 'Cuando no tiene comentarios'], a: 1, e: 'No todo error es explotable. Es vulnerabilidad cuando permite romper confidencialidad, integridad o disponibilidad.' },
      },
      {
        id: 'b-internet', lvl: 1, era: 'ahora', t: 'Internet en 10 minutos: del teléfono al servidor',
        html: `<p>Cuando abres una página pasan decenas de cosas en menos de un segundo. Esta es la versión corta; la sección ${x('redes', 'Redes')} la explica a fondo.</p>
        ${fig(figNet, 'Tu petición salta por varias redes independientes hasta llegar al servidor.')}
        ${ol([
          '<b>Nombre → número.</b> Escribes <code>example.com</code>; tu equipo pregunta al <b>DNS</b> qué dirección IP le corresponde.',
          '<b>Red local.</b> Tu equipo envía los datos al router de tu casa por Wi-Fi o cable. El router usa <b>NAT</b>: muchos equipos comparten una IP pública.',
          '<b>Proveedor (ISP).</b> El router lo manda a tu proveedor de internet por fibra, cable o red móvil.',
          '<b>Entre redes.</b> Internet son ~75 000 redes independientes (sistemas autónomos) que se anuncian rutas con <b>BGP</b> y se interconectan en puntos de intercambio (IXP). Entre continentes, el 99 % del tráfico viaja por <b>cables submarinos</b> de fibra.',
          '<b>Cifrado.</b> Antes de mandar nada, tu navegador y el servidor negocian <b>TLS</b>: por eso ves el candado y nadie en el camino puede leer ni alterar el contenido.',
          '<b>Servidor.</b> En un centro de datos (a menudo detrás de una <b>CDN</b> cercana a ti) un servidor web responde con la página.',
        ])}
        ${table(['Pieza', 'Analogía', 'Si falla o la atacan'], [['DNS', 'Guía telefónica', 'Te mandan a un sitio falso o nada carga'], ['IP', 'Dirección postal', 'Suplantación, rastreo de ubicación aproximada'], ['Puerto', 'Número de departamento', 'Servicios expuestos de más'], ['TLS', 'Sobre sellado', 'Sin él, Wi-Fi públicas pueden leer todo'], ['BGP', 'Mapa de carreteras entre países', 'Secuestros de rutas que desvían tráfico']])}
        ${box('noticia', 'Internet es físico', '<p>Hay más de 500 cables submarinos activos. Cortes accidentales (anclas de barcos) o deliberados han dejado países enteros con internet lento; por eso se consideran infraestructura crítica.</p>')}`,
        q: { p: '¿Qué protocolo convierte un nombre como example.com en una dirección IP?', o: ['TLS', 'DNS', 'BGP', 'NAT'], a: 1, e: 'El DNS es la guía telefónica de internet: traduce nombres a direcciones IP.' },
      },
      {
        id: 'b-terminal', lvl: 1, era: 'medio', t: 'La terminal sin miedo: Windows y Linux lado a lado',
        html: `<p>La <b>terminal</b> (o consola) es una ventana donde escribes órdenes en vez de hacer clic. El programa que las interpreta es la <b>shell</b>: <b>Bash</b> o <b>Zsh</b> en Linux y macOS, <b>PowerShell</b> en Windows. Se usa porque es rápida, repetible y automatizable: lo que escribes una vez lo puedes guardar como script.</p>
        <h3>Cómo leer una orden</h3>
        ${code('text', `alumno@equipo:~/proyectos$  ls  -l  /etc
└──── prompt ────────────┘  │   │    └─ argumento: sobre qué actúa
                            │   └─ opción: cómo lo hace (-l = detalle)
                            └─ comando: qué hacer`, 'anatomía de un comando')}
        ${table(['Quiero…', 'Linux / macOS (Bash)', 'Windows (PowerShell)'], [
          ['Ver dónde estoy', '<code>pwd</code>', '<code>Get-Location</code> (o <code>pwd</code>)'],
          ['Listar archivos', '<code>ls -la</code>', '<code>Get-ChildItem -Force</code> (o <code>ls</code>)'],
          ['Entrar a una carpeta', '<code>cd Documentos</code>', '<code>cd Documentos</code>'],
          ['Ver un archivo', '<code>cat notas.txt</code>', '<code>Get-Content notas.txt</code>'],
          ['Buscar texto', '<code>grep error app.log</code>', '<code>Select-String error app.log</code>'],
          ['Ver procesos', '<code>ps aux</code>', '<code>Get-Process</code>'],
          ['Ver mi IP', '<code>ip a</code>', '<code>ipconfig</code>'],
          ['Probar conexión', '<code>ping -c 4 1.1.1.1</code>', '<code>Test-Connection 1.1.1.1</code>'],
          ['Ayuda', '<code>man ls</code> o <code>ls --help</code>', '<code>Get-Help Get-ChildItem</code>'],
        ])}
        ${cards([['Rutas absolutas', 'Empiezan desde la raíz: <code>/home/ana/notas.txt</code> o <code>C:\\Users\\Ana\\notas.txt</code>.'], ['Rutas relativas', 'Desde donde estás: <code>docs/notas.txt</code>, <code>..</code> es la carpeta de arriba y <code>.</code> la actual.'], ['Tab', 'Autocompleta nombres. Úsalo siempre: evita errores de escritura.'], ['Flecha ↑', 'Recupera órdenes anteriores.']])}
        ${box('warn', 'Antes de pegar un comando de internet', '<p>Lee qué hace. Desconfía de órdenes que descargan y ejecutan algo de una vez (<code>curl … | sh</code>, <code>iwr … | iex</code>) o que piden permisos de administrador sin motivo. Existe una estafa llamada <b>ClickFix</b> que convence a la víctima de pegar un comando malicioso en su propia terminal.</p>')}
        ${lab('terminal', 'Practicar en la terminal Linux con retos')}`,
        q: { p: 'En "ls -l /etc", ¿qué es "-l"?', o: ['El comando', 'Una opción que cambia cómo actúa el comando', 'El usuario', 'La ruta'], a: 1, e: 'ls es el comando, -l una opción (formato largo) y /etc el argumento sobre el que actúa.' },
      },
      {
        id: 'b-higiene', lvl: 1, era: 'ahora', t: 'Higiene digital: las 10 defensas que detienen casi todo',
        html: `<p>La mayoría de los incidentes que afectan a personas y pequeñas empresas no usan técnicas sofisticadas: aprovechan contraseñas repetidas, software sin actualizar y engaños. Estas diez medidas cubren la mayor parte del riesgo.</p>
        ${table(['#', 'Medida', 'Contra qué protege'], [
          ['1', 'Actualizar sistema, navegador y apps automáticamente', 'Vulnerabilidades ya conocidas (la mayoría de los ataques)'],
          ['2', 'Gestor de contraseñas y una contraseña distinta por sitio', 'Relleno de credenciales tras filtraciones'],
          ['3', 'MFA en correo, banco y redes; mejor aún, <b>passkeys</b>', 'Robo de contraseña y phishing'],
          ['4', 'Copias de seguridad 3-2-1 (3 copias, 2 medios, 1 fuera de casa o desconectada)', 'Ransomware, robo o falla del disco'],
          ['5', 'Desconfiar de la urgencia: verificar por otro canal', 'Phishing, fraude del CEO, deepfakes de voz'],
          ['6', 'Instalar apps solo de tiendas oficiales y revisar permisos', 'Malware móvil y espionaje'],
          ['7', 'Cifrado de disco (BitLocker, FileVault) y bloqueo de pantalla', 'Robo o pérdida del equipo'],
          ['8', 'Router con firmware actualizado y contraseña cambiada', 'Botnets como Mirai'],
          ['9', 'Revisar dónde estás conectado (sesiones abiertas) y quitar lo que no reconozcas', 'Accesos persistentes de un atacante'],
          ['10', 'Pensar antes de publicar (ubicación, rutinas, documentos)', 'OSINT malicioso, ingeniería social'],
        ])}
        ${box('cruce', 'Para profundizar', `<p>${x('l/cs-auth', 'Contraseñas, MFA y passkeys')} · ${x('l/cs-social', 'Ingeniería social y phishing')} · ${x('l/os-huella', 'Tu huella digital')} · ${x('l/dw-privacidad', 'Privacidad para personas comunes')}.</p>`)}
        ${lab('phishing', 'Entrenar el ojo: ¿es phishing?')}`,
        q: { p: '¿Qué significa la regla de copias 3-2-1?', o: ['3 contraseñas, 2 correos, 1 teléfono', '3 copias, en 2 tipos de medio, 1 fuera del lugar o desconectada', '3 discos en RAID', 'Respaldar cada 3 días, 2 veces, 1 mes'], a: 1, e: 'Tres copias de los datos, en dos medios distintos y una fuera del sitio o sin conexión: así el ransomware no puede cifrarlas todas.' },
      },
      {
        id: 'b-laboratorio', lvl: 2, era: 'ahora', t: 'Tu laboratorio en casa: máquinas virtuales y redes aisladas',
        html: `<p>Para practicar seguridad sin riesgo (ni para ti ni para otros) se usa un <b>laboratorio aislado</b>: máquinas virtuales (VM) dentro de tu computadora que puedes romper, restaurar y volver a romper.</p>
        ${table(['Herramienta', 'Para qué', 'Notas'], [
          ['VirtualBox', 'VM gratuitas en Windows, Linux y macOS (Intel)', 'Fácil para empezar'],
          ['VMware Workstation Pro / Fusion', 'VM con muy buen rendimiento', 'Gratis para uso personal desde 2024'],
          ['Hyper-V', 'Hipervisor incluido en Windows Pro', 'Compatible con WSL2'],
          ['WSL2', 'Linux dentro de Windows', 'Ideal para practicar comandos'],
          ['UTM', 'VM en Mac con Apple Silicon', 'Usa imágenes ARM'],
          ['Docker', 'Contenedores ligeros', 'Para servicios, no reemplaza una VM aislada'],
        ])}
        ${H_lab()}
        <h3>Reglas de oro</h3>
        ${ol(['<b>Instantáneas (snapshots)</b> antes de cada práctica: vuelves al estado limpio en segundos.', '<b>Red “solo anfitrión” o interna</b> para máquinas vulnerables a propósito: que nunca queden expuestas a internet.', 'Nada de datos personales ni cuentas reales dentro del laboratorio.', 'Las máquinas vulnerables (Metasploitable, DVWA, Juice Shop) se usan <b>solo</b> en esa red aislada.', 'Practica también la defensa: registros, firewall, copias.'])}
        ${box('tip', 'Ruta sugerida', `<p>1) WSL2 o una VM Ubuntu para los ${x('linux', 'comandos de Linux')}. 2) Una segunda VM y una red interna para ${x('redes', 'redes')} y ${x('firewall', 'firewall')}. 3) OWASP Juice Shop en Docker para ${x('l/sv-owasp', 'seguridad web')}. 4) Plataformas legales en línea: TryHackMe, Hack The Box, OverTheWire, picoCTF (ver <a href="#/recursos">Recursos</a>).</p>`)}`,
        q: { p: '¿Qué tipo de red debe usar una máquina intencionalmente vulnerable en tu laboratorio?', o: ['Puente (bridge) a tu red de casa', 'Solo anfitrión o interna, aislada de internet', 'Pública con IP fija', 'Da igual'], a: 1, e: 'Una máquina vulnerable expuesta puede ser tomada por cualquiera. Debe vivir en una red aislada.' },
      },
    ],
  });

  // Diagrama de red del laboratorio (se inserta con un marcador para no romper el template)
  function H_lab() {
    return fig(D.svg(620, 200, 'Red de laboratorio aislada', () =>
      D.box(10, 70, 140, 60, 'Tu equipo\n(anfitrión)', 'c') +
      D.box(220, 20, 170, 160, '', 'dash') + D.txt(305, 36, 'Red interna aislada', 'muted small') +
      D.box(240, 55, 130, 44, 'VM atacante\nKali / Parrot', 'v') + D.box(240, 120, 130, 44, 'VM vulnerable\nJuice Shop', 'r') +
      D.box(460, 70, 150, 60, 'Internet', 'y') +
      D.arrow(152, 100, 236, 100, 'hipervisor', '', -10) +
      `<line x1="392" y1="100" x2="456" y2="100" class="cut"/>` + D.txt(424, 82, 'sin salida', 'bad small')), 'Las máquinas de práctica viven en una red interna: no se ven desde internet ni desde tu red de casa.');
  }

  // Términos nuevos del glosario
  CA.glossary.push(
    ['Bit', 'La unidad mínima de información: 0 o 1.', 'bases'],
    ['Byte', 'Grupo de 8 bits; puede representar 256 valores (0–255).', 'bases'],
    ['Hexadecimal', 'Sistema en base 16 (0–9 y A–F); cada dígito equivale a 4 bits.', 'bases'],
    ['ASCII', 'Tabla de 1963 que asigna números a letras inglesas y símbolos (A = 65).', 'bases'],
    ['UTF-8', 'Codificación de Unicode que usa de 1 a 4 bytes por carácter; el estándar de la web.', 'bases'],
    ['CPU', 'Procesador: ejecuta las instrucciones de los programas.', 'bases'],
    ['RAM', 'Memoria de trabajo rápida y volátil: se borra al apagar.', 'bases'],
    ['Llamada al sistema', 'Petición de un programa al kernel para usar un recurso (syscall).', 'bases'],
    ['Proceso', 'Programa en ejecución con su propio espacio de memoria.', 'bases'],
    ['Controlador (driver)', 'Software que permite al sistema operativo manejar un dispositivo.', 'bases'],
    ['Compilador', 'Programa que traduce código fuente a código máquina antes de ejecutarlo.', 'bases'],
    ['Intérprete', 'Programa que ejecuta código fuente línea a línea mientras corre.', 'bases'],
    ['Dependencia', 'Biblioteca de terceros que un programa necesita para funcionar.', 'bases'],
    ['Shell', 'Programa que interpreta las órdenes que escribes en la terminal (Bash, Zsh, PowerShell).', 'bases'],
    ['Máquina virtual (VM)', 'Computadora simulada por software dentro de otra.', 'bases'],
    ['Snapshot', 'Instantánea del estado de una máquina virtual para volver a él.', 'bases'],
    ['UEFI', 'Firmware moderno que arranca la computadora; sucesor de la BIOS.', 'bases'],
    ['Base64', 'Forma de escribir bytes como texto; es codificación, no cifrado.', 'bases'],
    ['Cable submarino', 'Fibra óptica tendida en el fondo del mar que transporta casi todo el tráfico intercontinental.', 'bases'],
    ['Copia 3-2-1', 'Regla de respaldo: 3 copias, 2 medios, 1 fuera del sitio o desconectada.', 'bases'],
    ['ClickFix', 'Estafa que convence a la víctima de pegar un comando malicioso en su propia terminal.', 'bases'],
    ['Spectre / Meltdown', 'Fallos de 2018 en procesadores que permitían leer memoria ajena aprovechando la ejecución especulativa.', 'bases'],
  );
})();
