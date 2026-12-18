/* =====================================================================
 * papers.js — Biblioteca de papers que cambiaron la tecnología.
 * Cada ficha: qué propone (resumen propio, no copia), por qué importa,
 * nivel de lectura y enlace a la fuente original o a su DOI/arXiv.
 * P(id, año, título original, título en español, autores, categoría,
 *   sección, url, dificultad 1-3, resumen, impacto, lección relacionada)
 * ===================================================================== */
(function () {
  const L = (CA.papers = []);
  const P = (id, y, t, es, a, cat, sec, url, n, res, imp, l) => L.push({ id, y, t, es, a, cat, sec, url, n, res, imp, l });
  const FUN = 'Fundamentos', RED = 'Redes e internet', CRI = 'Criptografía', SEG = 'Seguridad', DIS = 'Sistemas distribuidos y nube', BC = 'Blockchain y dinero digital', IA = 'Inteligencia artificial', QC = 'Computación cuántica', PRI = 'Privacidad y anonimato';
  const doi = (d) => 'https://doi.org/' + d, arx = (d) => 'https://arxiv.org/abs/' + d;

  CA.papersIntro = `
    <p>Un <b>paper</b> (artículo científico o técnico) es el documento donde alguien presenta una idea por primera vez, con sus pruebas. Casi toda la tecnología que usas nació en uno: el bit, TCP/IP, la criptografía de clave pública, Bitcoin, el Transformer que hace funcionar a los asistentes de IA. Leer el original, aunque sea por encima, te da algo que ningún resumen da: <i>por qué</i> se diseñó así.</p>
    ${CA.H.box('tip', 'Cómo leer un paper sin morir en el intento', `<p>Usa el método de las tres pasadas (S. Keshav, <a href="https://doi.org/10.1145/1273445.1273458" target="_blank" rel="noopener noreferrer">"How to Read a Paper" ↗</a>):</p><ol><li><b>Pasada 1 (10 min):</b> título, resumen (<i>abstract</i>), introducción, títulos de secciones y conclusiones. ¿Qué problema resuelve y qué afirma?</li><li><b>Pasada 2 (1 h):</b> figuras, tablas y diagramas; ignora las demostraciones. Anota lo que no entiendas y búscalo en el glosario.</li><li><b>Pasada 3 (varias horas):</b> intenta reconstruir la idea tú mismo. Solo para los papers de tu especialidad.</li></ol><p>Empieza por los marcados como <b>Lectura accesible</b>. Muchos de pago tienen versión gratuita en <a href="https://arxiv.org/" target="_blank" rel="noopener noreferrer">arXiv ↗</a> o en la página de sus autores; búscalos por título en <a href="https://scholar.google.com/" target="_blank" rel="noopener noreferrer">Google Scholar ↗</a> o <a href="https://www.semanticscholar.org/" target="_blank" rel="noopener noreferrer">Semantic Scholar ↗</a>.</p>`)}`;

  // ---------------- Fundamentos de la computación ----------------
  P('turing36', 1936, 'On Computable Numbers, with an Application to the Entscheidungsproblem', 'Sobre los números computables', 'Alan Turing', FUN, 'historia', doi('10.1112/plms/s2-42.1.230'), 3,
    'Define una máquina abstracta (hoy "máquina de Turing") que lee y escribe símbolos en una cinta siguiendo reglas, y demuestra que hay problemas que ninguna máquina puede resolver. Describe además una <b>máquina universal</b> capaz de imitar a cualquier otra leyendo su descripción.',
    'Es el acta de nacimiento de la informática teórica. La máquina universal es la idea de "programa almacenado" que usa toda computadora, y el límite de lo computable explica, por ejemplo, por qué ningún antivirus puede detectar todo el malware posible.', 'b-computadora');
  P('edvac45', 1945, 'First Draft of a Report on the EDVAC', 'Primer borrador de un informe sobre la EDVAC', 'John von Neumann', FUN, 'bases', 'https://en.wikipedia.org/wiki/First_Draft_of_a_Report_on_the_EDVAC', 2,
    'Describe una computadora con unidad de cálculo, unidad de control, memoria que guarda <b>a la vez datos e instrucciones</b>, y entrada/salida. Recogía ideas del equipo de la ENIAC (Eckert y Mauchly), aunque solo llevaba el nombre de von Neumann.',
    'La "arquitectura de von Neumann" sigue dentro de tu teléfono y de cada servidor. Que datos e instrucciones compartan memoria es también la raíz de ataques clásicos: si un atacante logra que sus datos se ejecuten como instrucciones, controla la máquina.', 'b-computadora');
  P('shannon48', 1948, 'A Mathematical Theory of Communication', 'Una teoría matemática de la comunicación', 'Claude Shannon', FUN, 'redes', doi('10.1002/j.1538-7305.1948.tb01338.x'), 2,
    'Mide la información en <b>bits</b>, define la <b>entropía</b> (cuánta incertidumbre hay en un mensaje) y demuestra que todo canal con ruido tiene una capacidad máxima, por debajo de la cual se puede transmitir casi sin errores.',
    'Fundó la teoría de la información. De aquí salen la compresión (ZIP, MP3), la corrección de errores de Wi-Fi y 5G y la medida de la fuerza de una contraseña en "bits de entropía".', 'b-binario');
  P('shannon49', 1949, 'Communication Theory of Secrecy Systems', 'Teoría de la comunicación de los sistemas secretos', 'Claude Shannon', CRI, 'ciberseguridad', doi('10.1002/j.1538-7305.1949.tb00928.x'), 3,
    'Trata la criptografía como ciencia: define el <b>secreto perfecto</b>, demuestra que el cifrado de libreta de un solo uso lo consigue (y que exige una clave tan larga como el mensaje) y propone la <b>confusión</b> y la <b>difusión</b> como cualidades de un buen cifrado.',
    'Convirtió la criptografía de arte en matemática. Confusión y difusión son el principio de diseño de AES y de casi todos los cifrados por bloques modernos.', 'cs-cripto');
  P('hamming50', 1950, 'Error Detecting and Error Correcting Codes', 'Códigos detectores y correctores de errores', 'Richard Hamming', FUN, 'bases', doi('10.1002/j.1538-7305.1950.tb00463.x'), 2,
    'Muestra cómo añadir bits de control a los datos para no solo detectar un error, sino <b>saber qué bit falló y corregirlo</b> automáticamente.',
    'Está en la memoria ECC de los servidores, en los discos, los códigos QR y las comunicaciones espaciales. Sin estos códigos, cada bit cambiado por ruido o radiación corrompería datos sin aviso.', 'b-binario');
  P('turing50', 1950, 'Computing Machinery and Intelligence', 'Maquinaria computacional e inteligencia', 'Alan Turing', IA, 'ia', doi('10.1093/mind/LIX.236.433'), 1,
    'Cambia la pregunta "¿pueden pensar las máquinas?" por un experimento: el <b>juego de la imitación</b> (test de Turing), donde un juez conversa por escrito y debe distinguir a la persona de la máquina. Responde una a una las objeciones a la idea.',
    'Es el texto filosófico fundador de la IA y se lee sin matemáticas. Hoy, con modelos de lenguaje que conversan con fluidez, su pregunta sobre cómo reconocer la inteligencia está más viva que nunca.', 'ia-pipeline');
  P('dartmouth55', 1955, 'A Proposal for the Dartmouth Summer Research Project on Artificial Intelligence', 'Propuesta del proyecto de verano de Dartmouth sobre inteligencia artificial', 'J. McCarthy, M. Minsky, N. Rochester, C. Shannon', IA, 'ia', 'http://jmc.stanford.edu/articles/dartmouth/dartmouth.pdf', 1,
    'Propuesta de un taller de dos meses en 1956 partiendo de la conjetura de que todo aspecto del aprendizaje puede describirse tan bien que una máquina lo simule. Acuña el término <b>"inteligencia artificial"</b>.',
    'Marca el inicio de la IA como disciplina. Su optimismo (creían avanzar mucho en un verano) también enseña por qué la IA vivió "inviernos" cuando las promesas superaron los resultados.', 'ia-pipeline');
  P('rosenblatt58', 1958, 'The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain', 'El perceptrón', 'Frank Rosenblatt', IA, 'ia', doi('10.1037/h0042519'), 2,
    'Presenta una neurona artificial que <b>aprende de ejemplos</b> ajustando pesos: suma entradas ponderadas y decide sí o no. Se construyó en hardware para reconocer formas simples.',
    'Es el antepasado directo de las redes neuronales. Sus límites (Minsky y Papert, 1969, mostraron que una sola capa no resuelve problemas como el XOR) provocaron el primer invierno de la IA.', 'ia-pipeline');
  P('moore65', 1965, 'Cramming More Components onto Integrated Circuits', 'Meter más componentes en los circuitos integrados', 'Gordon Moore', FUN, 'historia', doi('10.1109/JPROC.1998.658762'), 1,
    'Observa que el número de componentes por chip se duplicaba cada año y predice que seguirá así (en 1975 lo corrigió a cada dos años). El enlace es la reimpresión de 1998.',
    'La "ley de Moore" marcó el ritmo de toda la industria durante 50 años. En seguridad explica por qué las contraseñas y claves deben alargarse con el tiempo: lo que hoy tarda siglos en romperse, mañana tarda menos.', 'b-computadora');
  P('dijkstra68', 1968, 'Go To Statement Considered Harmful', 'La sentencia go to se considera dañina', 'Edsger W. Dijkstra', FUN, 'python', doi('10.1145/362929.362947'), 1,
    'Carta de dos páginas que argumenta que los saltos libres (<code>goto</code>) hacen los programas imposibles de razonar, y defiende estructuras claras: secuencia, condición y ciclo.',
    'Impulsó la <b>programación estructurada</b>, base de Python, C y casi todos los lenguajes. Código fácil de leer es código fácil de auditar: muchas vulnerabilidades se esconden en el flujo enredado.', 'b-programas');
  P('codd70', 1970, 'A Relational Model of Data for Large Shared Data Banks', 'Un modelo relacional de datos para grandes bancos de datos compartidos', 'Edgar F. Codd', FUN, 'servidores', doi('10.1145/362384.362685'), 2,
    'Propone guardar los datos en <b>tablas (relaciones)</b> independientes de cómo se almacenan en disco, y consultarlos con un lenguaje basado en lógica matemática.',
    'De aquí nacen SQL, Oracle, MySQL y PostgreSQL. Entenderlo ayuda a entender la inyección SQL, una de las vulnerabilidades web más dañinas de la historia.', 'sv-owasp');
  P('unix74', 1974, 'The UNIX Time-Sharing System', 'El sistema de tiempo compartido UNIX', 'Dennis Ritchie, Ken Thompson', FUN, 'linux', doi('10.1145/361011.361061'), 1,
    'Describe UNIX: un sistema de archivos jerárquico, dispositivos tratados como archivos, procesos, el intérprete de comandos (shell) y un modelo de permisos simple. Todo con una filosofía de piezas pequeñas que se combinan.',
    'Linux, macOS, Android y la mayoría de servidores de internet heredan este diseño. Los permisos <code>rwx</code> y el bit SUID que practicas en los laboratorios vienen de aquí.', 'lx-permisos');

  // ---------------- Redes e internet ----------------
  P('baran64', 1964, 'On Distributed Communications', 'Sobre las comunicaciones distribuidas', 'Paul Baran (RAND)', RED, 'redes', 'https://www.rand.org/pubs/research_memoranda/RM3420.html', 1,
    'Serie de informes que propone una red en malla, sin centro, donde los mensajes se dividen en bloques que viajan por rutas distintas y se rearman al llegar, para que la red sobreviva aunque se destruyan nodos. Donald Davies llegó a la misma idea en Reino Unido y la llamó "paquete".',
    'La <b>conmutación de paquetes</b> es el principio de ARPANET y de internet. Explica por qué internet resiste fallas locales, y también por qué un paquete puede ser interceptado en cualquier salto del camino.', 'r-modelos');
  P('cerfkahn74', 1974, 'A Protocol for Packet Network Intercommunication', 'Un protocolo para la intercomunicación de redes de paquetes', 'Vinton Cerf, Robert Kahn', RED, 'redes', doi('10.1109/TCOM.1974.1092259'), 2,
    'Diseña cómo conectar redes distintas entre sí mediante pasarelas (gateways) y un protocolo común de extremo a extremo, con direcciones, secuencia y retransmisión. Ese protocolo se dividió luego en <b>TCP e IP</b>.',
    'Es literalmente el plano de internet ("inter-net": entre redes). Cada conexión que haces hoy usa sus ideas. Su diseño confiaba en todos los participantes, y por eso la seguridad tuvo que añadirse después (TLS, IPsec, firewalls).', 'r-modelos');
  P('ethernet76', 1976, 'Ethernet: Distributed Packet Switching for Local Computer Networks', 'Ethernet: conmutación de paquetes para redes locales', 'Robert Metcalfe, David Boggs', RED, 'redes', doi('10.1145/360248.360253'), 2,
    'Presenta una red local donde las computadoras comparten un cable, escuchan antes de transmitir y, si chocan dos mensajes, esperan un tiempo aleatorio y reintentan (CSMA/CD).',
    'Ethernet sigue siendo la red cableada de oficinas y centros de datos. Que en su origen todos "oyeran" todo explica ataques de red local como el envenenamiento ARP y por qué hoy se segmenta con switches y VLAN.', 'r-modelos');
  P('dns87', 1987, 'RFC 1034: Domain Names — Concepts and Facilities', 'Nombres de dominio: conceptos', 'Paul Mockapetris', RED, 'redes', 'https://www.rfc-editor.org/rfc/rfc1034', 2,
    'Define el <b>DNS</b>: un directorio de nombres jerárquico y distribuido (raíz, dominios de nivel superior, dominios) con caché, que reemplazó al archivo único de nombres que se copiaba entre todas las máquinas. Actualiza las RFC 882/883 de 1983.',
    'Sin DNS no hay web ni correo. Como no se diseñó con autenticación, nacieron el envenenamiento de caché y el secuestro de dominios, y luego DNSSEC y DNS cifrado para remediarlo.', 'r-dns');
  P('jacobson88', 1988, 'Congestion Avoidance and Control', 'Evitar y controlar la congestión', 'Van Jacobson', RED, 'redes', doi('10.1145/52325.52356'), 3,
    'Tras varios "colapsos por congestión" de internet en 1986, propone que TCP mida la red y regule su velocidad: arranque lento, reducción a la mitad ante pérdidas y aumento gradual.',
    'Salvó a internet de colapsar al crecer y sigue en cada conexión TCP. Ayuda a entender por qué un ataque de denegación de servicio no solo "satura", sino que hace que el tráfico legítimo se frene solo.', 'r-puertos');
  P('www89', 1989, 'Information Management: A Proposal', 'Gestión de la información: una propuesta', 'Tim Berners-Lee', RED, 'historia', 'https://www.w3.org/History/1989/proposal.html', 1,
    'Propuesta interna del CERN para enlazar documentos con <b>hipertexto</b> en una red, de modo que cualquiera pudiera navegar la información sin una jerarquía central. Su jefe anotó al margen: "vago pero emocionante".',
    'Dio origen a la World Wide Web (HTML, HTTP y URL). Se lee en 20 minutos y muestra cómo un problema concreto (perder información en una organización) produjo la tecnología más usada del mundo.', 'r-http-tls');
  P('pagerank98', 1998, 'The Anatomy of a Large-Scale Hypertextual Web Search Engine', 'Anatomía de un buscador web a gran escala', 'Sergey Brin, Lawrence Page', RED, 'osint', doi('10.1016/S0169-7552(98)00110-X'), 2,
    'Presenta el prototipo de Google y <b>PageRank</b>: una página es importante si la enlazan otras páginas importantes. Detalla cómo rastrear, indexar y ordenar millones de páginas.',
    'Cambió cómo encontramos información. Para OSINT es clave entender cómo indexan los buscadores: lo que un buscador rastrea queda expuesto, y los operadores de búsqueda son una herramienta básica del analista.', 'os-intro');
  P('rest00', 2000, 'Architectural Styles and the Design of Network-based Software Architectures', 'Estilos arquitectónicos y diseño de arquitecturas de software en red', 'Roy Fielding', RED, 'arquitectura', 'https://ics.uci.edu/~fielding/pubs/dissertation/top.htm', 2,
    'Tesis doctoral que define <b>REST</b>: recursos identificados por URL, operaciones estándar de HTTP, comunicación sin estado y respuestas que se pueden guardar en caché.',
    'Casi todas las API web siguen este estilo. Saber cómo debería funcionar una API REST ayuda a detectar fallos de control de acceso, la categoría número uno de OWASP.', 'ar-api');

  // ---------------- Criptografía ----------------
  P('dh76', 1976, 'New Directions in Cryptography', 'Nuevas direcciones en criptografía', 'Whitfield Diffie, Martin Hellman', CRI, 'ciberseguridad', doi('10.1109/TIT.1976.1055638'), 2,
    'Propone la <b>criptografía de clave pública</b>: dos personas que nunca se vieron pueden acordar una clave secreta hablando en un canal que todos escuchan (intercambio Diffie-Hellman), y plantea las firmas digitales. En el servicio de inteligencia británico GCHQ se había llegado a ideas similares en secreto.',
    'Es quizá el paper más importante de la seguridad informática. Cada conexión HTTPS, cada mensaje de WhatsApp o Signal y cada actualización firmada dependen de esta idea.', 'cs-cripto');
  P('rsa78', 1978, 'A Method for Obtaining Digital Signatures and Public-Key Cryptosystems', 'Un método para obtener firmas digitales y criptosistemas de clave pública', 'Ron Rivest, Adi Shamir, Leonard Adleman', CRI, 'ciberseguridad', doi('10.1145/359340.359342'), 3,
    'Presenta <b>RSA</b>, el primer sistema práctico para cifrar y firmar con clave pública. Su seguridad se basa en que multiplicar dos primos grandes es fácil, pero factorizar el resultado es extremadamente difícil.',
    'RSA protegió internet durante décadas y sigue en certificados y firmas. Es también la razón por la que una computadora cuántica grande (ver el algoritmo de Shor) sería una amenaza real.', 'cs-cripto');
  P('morris79', 1979, 'Password Security: A Case History', 'Seguridad de contraseñas: un caso histórico', 'Robert Morris, Ken Thompson', CRI, 'ciberseguridad', doi('10.1145/359168.359172'), 1,
    'Cuenta cómo UNIX pasó de guardar contraseñas en texto plano a guardarlas con un hash lento y con <b>sal</b> (un valor aleatorio por usuario), y muestra con datos reales que la gente elige contraseñas débiles.',
    'Sus lecciones siguen vigentes: nunca guardar contraseñas en claro, usar sal y funciones lentas (hoy Argon2 o bcrypt). Cada filtración de contraseñas mal guardadas repite el error que este paper ya explicaba.', 'cs-auth');
  P('shamir79', 1979, 'How to Share a Secret', 'Cómo compartir un secreto', 'Adi Shamir', CRI, 'ciberseguridad', doi('10.1145/359168.359176'), 2,
    'Divide un secreto en <b>n partes</b> de forma que cualquier grupo de <b>k</b> partes lo reconstruye, pero con k−1 no se aprende nada. Usa una idea elegante con polinomios. Ocupa una página.',
    'Se usa para proteger claves maestras (nadie las tiene completas), en carteras de criptomonedas y en la recuperación de cuentas. Aplica el principio de separación de privilegios.', 'cs-cripto');
  P('lamport81', 1981, 'Password Authentication with Insecure Communication', 'Autenticación con contraseña sobre comunicación insegura', 'Leslie Lamport', CRI, 'ciberseguridad', doi('10.1145/358790.358797'), 2,
    'Propone una <b>cadena de hashes</b> para crear contraseñas de un solo uso: si alguien captura una, no le sirve para la siguiente.',
    'Es la base de S/KEY y una idea precursora de los códigos de un solo uso que usas en la verificación en dos pasos.', 'cs-auth');
  P('gmr85', 1985, 'The Knowledge Complexity of Interactive Proof Systems', 'La complejidad del conocimiento en sistemas de prueba interactivos', 'Shafi Goldwasser, Silvio Micali, Charles Rackoff', CRI, 'blockchain', doi('10.1137/0218012'), 3,
    'Introduce las <b>pruebas de conocimiento cero</b>: convencer a alguien de que sabes algo (por ejemplo, una contraseña) sin revelarle nada más. El enlace es la versión de revista de 1989.',
    'Le valió el premio Turing a sus autores. Hoy se usa en criptomonedas privadas, en las "rollups" que escalan Ethereum y en sistemas que prueban tu edad sin mostrar tu fecha de nacimiento.', 'bc-que');
  P('ecc87', 1987, 'Elliptic Curve Cryptosystems', 'Criptosistemas de curvas elípticas', 'Neal Koblitz (y de forma independiente Victor Miller, 1985)', CRI, 'ciberseguridad', doi('10.1090/S0025-5718-1987-0866109-5'), 3,
    'Propone hacer criptografía de clave pública con puntos de una <b>curva elíptica</b>. Con claves mucho más cortas que RSA logra la misma seguridad.',
    'Las curvas elípticas protegen hoy casi todo: HTTPS (ECDHE), firmas de Bitcoin y Ethereum (ECDSA), Signal y SSH. Claves cortas significan conexiones rápidas en teléfonos y dispositivos IoT.', 'cs-cripto');
  P('merkle87', 1987, 'A Digital Signature Based on a Conventional Encryption Function', 'Una firma digital basada en una función de cifrado convencional', 'Ralph Merkle', CRI, 'blockchain', doi('10.1007/3-540-48184-2_32'), 3,
    'Presenta los <b>árboles de Merkle</b>: hashes de hashes organizados en árbol, que permiten demostrar que un dato pertenece a un conjunto enorme revisando solo unos pocos hashes.',
    'Están en Bitcoin (cada bloque resume sus transacciones así), en Git, en los registros de transparencia de certificados y en sistemas de archivos que detectan corrupción.', 'bc-que');
  P('kocher96', 1996, 'Timing Attacks on Implementations of Diffie-Hellman, RSA, DSS, and Other Systems', 'Ataques de tiempo contra implementaciones de Diffie-Hellman, RSA y otros', 'Paul Kocher', CRI, 'ciberseguridad', doi('10.1007/3-540-68697-5_9'), 3,
    'Muestra que el <b>tiempo</b> que tarda un programa en hacer una operación criptográfica puede filtrar información sobre la clave, aunque la matemática sea perfecta.',
    'Abrió el campo de los <b>canales laterales</b>: el algoritmo puede ser seguro y su implementación no. Por eso las bibliotecas serias usan código de tiempo constante. Es la familia de ideas detrás de Spectre.', 'cs-cripto');
  P('curve25519', 2006, 'Curve25519: New Diffie-Hellman Speed Records', 'Curve25519: nuevos récords de velocidad en Diffie-Hellman', 'Daniel J. Bernstein', CRI, 'ciberseguridad', 'https://cr.yp.to/ecdh/curve25519-20060209.pdf', 3,
    'Diseña una curva elíptica pensada para ser rápida y, sobre todo, <b>difícil de implementar mal</b>: evita por diseño varios errores y canales laterales comunes.',
    'Es la curva de SSH moderno, TLS 1.3, Signal, WireGuard y muchas más. Ejemplo de que una buena criptografía también se diseña para el programador que la usará.', 'cs-cripto');
  P('gentry09', 2009, 'Fully Homomorphic Encryption Using Ideal Lattices', 'Cifrado totalmente homomórfico con retículos ideales', 'Craig Gentry', CRI, 'ia', doi('10.1145/1536414.1536440'), 3,
    'Demuestra por primera vez que se pueden hacer <b>cálculos arbitrarios sobre datos cifrados</b> sin descifrarlos: el resultado, al descifrarse, es el mismo que si se hubiera calculado en claro.',
    'Promete nube e IA que procesen datos médicos o financieros sin verlos. Aún es lento para la mayoría de usos, pero mejora cada año y comparte matemática (retículos) con la criptografía poscuántica.', 'qc-pqc');
  P('fips203', 2024, 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM)', 'Estándar ML-KEM de encapsulamiento de claves', 'NIST (basado en CRYSTALS-Kyber)', CRI, 'cuantica', doi('10.6028/NIST.FIPS.203'), 3,
    'Estándar oficial de Estados Unidos para intercambiar claves de forma resistente a computadoras cuánticas, basado en problemas de <b>retículos</b>. Se publicó junto a FIPS 204 y 205 (firmas).',
    'Marca el inicio de la migración poscuántica: navegadores, VPN y sistemas operativos ya lo combinan con curvas elípticas en modo híbrido para protegerse de "guardar ahora, descifrar después".', 'qc-pqc');

  // ---------------- Seguridad ----------------
  P('ware70', 1970, 'Security Controls for Computer Systems (Ware Report)', 'Controles de seguridad para sistemas de cómputo (Informe Ware)', 'Willis Ware y equipo (Defense Science Board)', SEG, 'historia', 'https://www.rand.org/pubs/reports/R609-1.html', 1,
    'Primer gran estudio sobre la seguridad de computadoras compartidas por muchos usuarios. Analiza cómo se filtra información por hardware, software, comunicaciones y personas, y concluye que la seguridad debe diseñarse desde el principio.',
    'Fundó la seguridad informática como campo. Su advertencia de que no se puede "añadir seguridad al final" sigue siendo la base de DevSecOps y la seguridad por diseño.', 'cs-fund');
  P('saltzer75', 1975, 'The Protection of Information in Computer Systems', 'La protección de la información en los sistemas de cómputo', 'Jerome Saltzer, Michael Schroeder', SEG, 'arquitectura', doi('10.1109/PROC.1975.9939'), 2,
    'Enuncia <b>ocho principios de diseño seguro</b>: economía del mecanismo, valores seguros por defecto, mediación completa, diseño abierto, separación de privilegios, mínimo privilegio, mínimo mecanismo común y aceptabilidad psicológica.',
    'Son tan vigentes que siguen enseñándose casi palabra por palabra. Zero Trust es, en gran parte, mediación completa más mínimo privilegio aplicados a la red.', 'ar-zerotrust');
  P('thompson84', 1984, 'Reflections on Trusting Trust', 'Reflexiones sobre confiar en la confianza', 'Ken Thompson', SEG, 'devops', doi('10.1145/358198.358210'), 1,
    'Discurso del premio Turing. Explica de forma conceptual que un compilador alterado podría insertar una puerta trasera en lo que compila, incluso en nuevas versiones de sí mismo, sin que aparezca en ningún código fuente. Conclusión: no puedes confiar del todo en código que no creaste tú, incluidas tus herramientas.',
    'Es el texto fundador de la <b>seguridad de la cadena de suministro</b>. Los incidentes de SolarWinds (2020) y XZ Utils (2024) son su versión real. De ahí vienen las compilaciones reproducibles, SBOM y SLSA.', 'do-cicd');
  P('cohen87', 1987, 'Computer Viruses: Theory and Experiments', 'Virus informáticos: teoría y experimentos', 'Fred Cohen', SEG, 'ciberseguridad', doi('10.1016/0167-4048(87)90122-2'), 2,
    'Da la primera definición formal de <b>virus informático</b> (un programa que infecta a otros copiándose en ellos) y demuestra que es imposible construir un detector perfecto de virus. Presentado en 1984 y publicado en 1987.',
    'Explica por qué los antivirus nunca serán infalibles y por qué la defensa moderna combina detección por comportamiento, listas de aplicaciones permitidas y defensa en profundidad.', 'cs-atacantes');
  P('denning87', 1987, 'An Intrusion-Detection Model', 'Un modelo de detección de intrusiones', 'Dorothy Denning', SEG, 'ciberseguridad', doi('10.1109/TSE.1987.232894'), 2,
    'Propone detectar ataques comparando la actividad de cada usuario o sistema con un <b>perfil estadístico de lo normal</b>, construido a partir de los registros de auditoría.',
    'Es la base de los IDS, los SIEM y la analítica de comportamiento (UEBA) que usa un SOC. El laboratorio de análisis de registros y el de detección de anomalías en Python aplican esta idea.', 'cs-ir');
  P('spafford89', 1989, 'The Internet Worm Program: An Analysis', 'El programa gusano de internet: un análisis', 'Eugene Spafford', SEG, 'historia', doi('10.1145/66093.66095'), 1,
    'Análisis técnico y narrativo del gusano Morris de 1988, que dejó inservible a una parte importante de internet: qué fallas aprovechó, por qué se propagó tanto y cómo se respondió.',
    'El incidente llevó a crear el primer CERT/CC y es el inicio de la respuesta a incidentes organizada. Ver también su ficha en Hackeos e hitos.', 'cs-ir');
  P('asonov04', 2004, 'Keyboard Acoustic Emanations', 'Emanaciones acústicas del teclado', 'Dmitri Asonov, Rakesh Agrawal', SEG, 'ia', doi('10.1109/SECPRI.2004.1301311'), 2,
    'Muestra que cada tecla suena ligeramente distinto y que una red neuronal puede aprender a <b>reconocer qué tecla se pulsó por su sonido</b>. Zhuang, Zhou y Tygar (2005) lo lograron incluso sin ejemplos etiquetados.',
    'Abrió la investigación sobre canales laterales acústicos. Es un ejemplo de la sección de IA: inferir lo que alguien escribe a partir de audio o video. La defensa: autenticación multifactor y desconfiar de grabaciones durante el tecleo de contraseñas.', 'ia-pipeline');
  P('killchain11', 2011, 'Intelligence-Driven Computer Network Defense Informed by Analysis of Adversary Campaigns and Intrusion Kill Chains', 'Defensa guiada por inteligencia y la cadena de intrusión (Kill Chain)', 'Eric Hutchins, Michael Cloppert, Rohan Amin (Lockheed Martin)', SEG, 'ciberseguridad', 'https://www.lockheedmartin.com/content/dam/lockheed-martin/rms/documents/cyber/LM-White-Paper-Intel-Driven-Defense.pdf', 1,
    'Divide un ataque dirigido en <b>siete fases</b> (reconocimiento, preparación del arma, entrega, explotación, instalación, mando y control, acciones sobre objetivos) y propone defender cada una.',
    'Cambió la mentalidad defensiva: no hace falta detener todo, basta con romper un eslabón. Inspiró MITRE ATT&amp;CK, el lenguaje común de los equipos de detección.', 'cs-atacantes');
  P('rowhammer14', 2014, 'Flipping Bits in Memory Without Accessing Them', 'Cambiar bits de la memoria sin acceder a ellos (Rowhammer)', 'Yoongu Kim y otros', SEG, 'bases', doi('10.1109/ISCA.2014.6853210'), 3,
    'Demuestra que leer repetidamente una fila de memoria RAM moderna puede <b>alterar bits de filas vecinas</b>, por la densidad física de los chips.',
    'Probó que un defecto de hardware puede romper el aislamiento de software. Llevó a cambios en los chips de memoria (mitigaciones en DDR4 y DDR5) y a valorar más la memoria con corrección de errores.', 'b-computadora');
  P('heartbleed14', 2014, 'The Matter of Heartbleed', 'El asunto Heartbleed', 'Zakir Durumeric y otros', SEG, 'servidores', doi('10.1145/2663716.2663755'), 2,
    'Mide a escala de internet el impacto de Heartbleed (una falla de OpenSSL que dejaba leer memoria del servidor): cuántos sitios estaban expuestos, qué tan rápido se parchó y cuántos no revocaron sus certificados.',
    'Mostró que una sola biblioteca mantenida por pocas personas sostenía media internet, e impulsó la financiación de proyectos de código abierto críticos. También enseñó que parchar no basta si las claves ya pudieron filtrarse.', 'r-http-tls');
  P('mirai17', 2017, 'Understanding the Mirai Botnet', 'Entender la botnet Mirai', 'Manos Antonakakis y otros', SEG, 'iot', 'https://www.usenix.org/conference/usenixsecurity17/technical-sessions/presentation/antonakakis', 2,
    'Estudia durante meses la botnet Mirai, formada por cámaras y routers con <b>contraseñas de fábrica</b>, que en 2016 lanzó algunos de los mayores ataques de denegación de servicio registrados hasta entonces.',
    'Es la referencia para entender el riesgo del IoT. Sus conclusiones (sin contraseñas por defecto, actualizaciones automáticas) inspiraron leyes como la británica PSTI y la Ley de Ciberresiliencia europea.', 'io-intro');
  P('spectre18', 2018, 'Spectre Attacks: Exploiting Speculative Execution', 'Ataques Spectre: abusar de la ejecución especulativa', 'Paul Kocher, Jann Horn y otros (junto con Meltdown, de Lipp y otros)', SEG, 'bases', arx('1801.01203'), 3,
    'Muestra que los procesadores, al <b>adelantar trabajo por adivinación</b> para ir más rápido, dejan rastros en la caché que pueden revelar datos de otros programas. Meltdown (arXiv 1801.01207) es su variante hermana.',
    'Afectó a casi todos los procesadores de la década y obligó a cambiar sistemas operativos, navegadores y hardware. Lección: la búsqueda de velocidad puede crear fallas de seguridad en el propio silicio.', 'b-computadora');
  P('letsencrypt19', 2019, "Let's Encrypt: An Automated Certificate Authority to Encrypt the Entire Web", "Let's Encrypt: una autoridad de certificación automatizada", 'Josh Aas y otros', SEG, 'servidores', doi('10.1145/3319535.3363192'), 2,
    'Describe cómo una autoridad de certificación gratuita y <b>automatizada</b> (protocolo ACME) emite y renueva certificados sin intervención humana.',
    'Pasó la web de minoritariamente cifrada a mayoritariamente HTTPS en pocos años. Hoy no tener HTTPS no tiene excusa.', 'r-http-tls');
  P('zerotrust20', 2020, 'NIST SP 800-207: Zero Trust Architecture', 'Arquitectura de confianza cero', 'Scott Rose, Oliver Borchert, Stu Mitchell, Sean Connelly (NIST)', SEG, 'arquitectura', doi('10.6028/NIST.SP.800-207'), 1,
    'Define <b>Zero Trust</b>: ningún usuario ni dispositivo es confiable por estar "dentro" de la red; cada acceso se verifica por identidad, estado del equipo y contexto, con el mínimo privilegio.',
    'Es la referencia oficial que siguen gobiernos y empresas para dejar atrás el modelo de castillo y foso. Precedido por BeyondCorp de Google.', 'ar-zerotrust');
  P('beyondcorp14', 2014, 'BeyondCorp: A New Approach to Enterprise Security', 'BeyondCorp: un nuevo enfoque de seguridad empresarial', 'Rory Ward, Betsy Beyer (Google)', SEG, 'arquitectura', 'https://www.usenix.org/publications/login/dec14/ward', 1,
    'Cuenta cómo Google, tras sufrir la Operación Aurora (2009), eliminó la idea de red interna privilegiada: los empleados acceden a todo como si estuvieran en internet, verificando persona y dispositivo en cada petición.',
    'Es el primer caso real y a gran escala de Zero Trust, y demostró que es viable. Explica por qué la VPN tradicional está siendo reemplazada.', 'ar-zerotrust');

  // ---------------- Sistemas distribuidos y nube ----------------
  P('lamport78', 1978, 'Time, Clocks, and the Ordering of Events in a Distributed System', 'Tiempo, relojes y el orden de los eventos en un sistema distribuido', 'Leslie Lamport', DIS, 'infraestructura', doi('10.1145/359545.359563'), 3,
    'Explica que en un sistema distribuido no existe un "ahora" común, define la relación "ocurrió antes que" y propone <b>relojes lógicos</b> para ordenar eventos sin relojes sincronizados.',
    'Base teórica de bases de datos distribuidas, nube y blockchain. Ayuda a entender por qué correlacionar registros de varias máquinas en un incidente exige marcas de tiempo fiables (NTP).', 'in-nube');
  P('byzantine82', 1982, 'The Byzantine Generals Problem', 'El problema de los generales bizantinos', 'Leslie Lamport, Robert Shostak, Marshall Pease', DIS, 'blockchain', doi('10.1145/357172.357176'), 2,
    'Plantea cómo un grupo puede ponerse de acuerdo aunque algunos miembros sean <b>traidores</b> que mienten. Demuestra que, con mensajes simples, se necesitan más de dos tercios de miembros honestos.',
    'Es el problema que Bitcoin resolvió de otra forma (con prueba de trabajo) para un grupo abierto. Sistemas de aviones, naves espaciales y blockchains de prueba de participación usan tolerancia a fallas bizantinas.', 'bc-que');
  P('gfs03', 2003, 'The Google File System', 'El sistema de archivos de Google', 'Sanjay Ghemawat, Howard Gobioff, Shun-Tak Leung', DIS, 'infraestructura', doi('10.1145/945445.945450'), 2,
    'Describe un sistema de archivos repartido entre miles de computadoras baratas que <b>asume que algo siempre está fallando</b> y replica cada dato varias veces.',
    'Junto a MapReduce inspiró Hadoop y la era del big data, y su filosofía de "el fallo es normal" es la base del diseño en la nube.', 'in-nube');
  P('mapreduce04', 2004, 'MapReduce: Simplified Data Processing on Large Clusters', 'MapReduce: procesamiento de datos simplificado en grandes clústeres', 'Jeffrey Dean, Sanjay Ghemawat', DIS, 'infraestructura', doi('10.1145/1327452.1327492'), 2,
    'Propone escribir el procesamiento de datos masivos en dos funciones simples (map y reduce) y dejar que el sistema reparta el trabajo, maneje fallos y junte los resultados. El enlace es la versión de 2008 en Communications of the ACM.',
    'Hizo accesible el procesamiento de petabytes y dio origen a Hadoop y Spark. Los SIEM que buscan en terabytes de registros usan ideas parecidas.', 'in-nube');
  P('dynamo07', 2007, "Dynamo: Amazon's Highly Available Key-value Store", 'Dynamo: el almacén clave-valor altamente disponible de Amazon', 'Giuseppe DeCandia y otros', DIS, 'infraestructura', doi('10.1145/1294261.1294281'), 3,
    'Diseña una base de datos que prefiere <b>estar siempre disponible</b> aunque por momentos los datos no coincidan entre copias (consistencia eventual), para que el carrito de compras nunca falle.',
    'Inspiró Cassandra, DynamoDB y la familia NoSQL, y enseña el compromiso clásico de los sistemas distribuidos entre consistencia y disponibilidad.', 'in-nube');
  P('raft14', 2014, 'In Search of an Understandable Consensus Algorithm (Raft)', 'En busca de un algoritmo de consenso comprensible (Raft)', 'Diego Ongaro, John Ousterhout', DIS, 'devops', 'https://raft.github.io/', 2,
    'Diseña <b>Raft</b>, un algoritmo para que varias máquinas mantengan una copia idéntica de los datos aunque algunas fallen, con el objetivo explícito de ser fácil de entender (a diferencia de Paxos).',
    'Es el corazón de etcd, la base de datos de Kubernetes, y de muchas otras herramientas. La página enlazada tiene el paper y una visualización interactiva.', 'do-k8s');
  P('borg15', 2015, 'Large-scale Cluster Management at Google with Borg', 'Gestión de clústeres a gran escala en Google con Borg', 'Abhishek Verma y otros', DIS, 'devops', doi('10.1145/2741948.2741964'), 2,
    'Describe el sistema interno que reparte cientos de miles de trabajos en decenas de miles de máquinas, con aislamiento, prioridades y recuperación automática.',
    'Es el antecesor directo de Kubernetes, creado por ingenieros que trabajaron en Borg. Entenderlo explica conceptos de Kubernetes como pods, etiquetas y planificación.', 'do-k8s');

  // ---------------- Blockchain y dinero digital ----------------
  P('chaum81', 1981, 'Untraceable Electronic Mail, Return Addresses, and Digital Pseudonyms', 'Correo electrónico no rastreable, direcciones de respuesta y seudónimos digitales', 'David Chaum', PRI, 'darkweb', doi('10.1145/358549.358563'), 2,
    'Propone las <b>redes de mezcla (mix networks)</b>: los mensajes pasan cifrados en capas por varios servidores que los reordenan, para que nadie pueda saber quién habla con quién.',
    'Fundó la investigación en anonimato en línea. Tor, los remailers y las redes de mezcla modernas descienden de esta idea. Chaum también inventó el dinero electrónico anónimo (eCash).', 'dw-tor');
  P('haber91', 1991, 'How to Time-Stamp a Digital Document', 'Cómo poner sello de tiempo a un documento digital', 'Stuart Haber, W. Scott Stornetta', BC, 'blockchain', doi('10.1007/BF00196791'), 2,
    'Propone encadenar los documentos con <b>hashes</b>, de forma que cada sello de tiempo dependa del anterior y nadie pueda alterar el pasado sin que se note.',
    'Es una cadena de bloques avant la lettre: el white paper de Bitcoin cita tres trabajos de estos autores. Desde 1995 publicaban el hash de su cadena en el New York Times.', 'bc-que');
  P('dwork92', 1992, 'Pricing via Processing or Combatting Junk Mail', 'Poner precio mediante cómputo o cómo combatir el correo basura', 'Cynthia Dwork, Moni Naor', BC, 'blockchain', doi('10.1007/3-540-48071-4_10'), 3,
    'Propone exigir un pequeño <b>esfuerzo de cálculo</b> por cada mensaje enviado: insignificante para una persona, carísimo para quien envía millones de mensajes de spam.',
    'Es el origen de la <b>prueba de trabajo</b>, la idea que Bitcoin usa para asegurar su cadena.', 'bc-que');
  P('szabo97', 1997, 'Formalizing and Securing Relationships on Public Networks', 'Formalizar y asegurar relaciones en redes públicas', 'Nick Szabo', BC, 'blockchain', 'https://firstmonday.org/ojs/index.php/fm/article/view/548', 1,
    'Desarrolla la idea de <b>contratos inteligentes</b>: acuerdos cuyas cláusulas se ejecutan solas mediante protocolos informáticos, como una máquina expendedora que entrega el producto solo si se pagó.',
    'Anticipó lo que Ethereum hizo realidad 16 años después. Útil para entender por qué un error en un contrato inteligente es tan grave: el código <i>es</i> el contrato y se ejecuta sin vuelta atrás.', 'bc-que');
  P('bmoney98', 1998, 'b-money', 'b-money', 'Wei Dai', BC, 'blockchain', 'http://www.weidai.com/bmoney.txt', 1,
    'Propuesta breve de un <b>dinero electrónico anónimo y distribuido</b>, donde los participantes mantienen colectivamente el registro de quién tiene cuánto y crean dinero resolviendo problemas de cálculo.',
    'Es la primera referencia del white paper de Bitcoin. Se lee en cinco minutos.', 'bc-que');
  P('hashcash02', 2002, 'Hashcash — A Denial of Service Counter-Measure', 'Hashcash: una contramedida contra la denegación de servicio', 'Adam Back', BC, 'blockchain', 'http://www.hashcash.org/papers/hashcash.pdf', 2,
    'Formaliza un sistema de prueba de trabajo basado en <b>buscar un hash</b> que empiece con cierta cantidad de ceros: difícil de encontrar, trivial de verificar. Propuesto en 1997.',
    'Bitcoin usa exactamente esta mecánica para minar bloques. Puedes experimentarla en el laboratorio de blockchain de este sitio.', 'bc-que');
  P('bitcoin08', 2008, 'Bitcoin: A Peer-to-Peer Electronic Cash System', 'Bitcoin: un sistema de dinero electrónico entre pares', 'Satoshi Nakamoto (seudónimo)', BC, 'blockchain', 'https://bitcoin.org/bitcoin.pdf', 1,
    'En nueve páginas resuelve el problema del <b>doble gasto</b> sin un banco central: las transacciones se agrupan en bloques encadenados con hashes, y la cadena con más trabajo acumulado (prueba de trabajo) es la válida. Mientras los mineros honestos tengan la mayoría del poder de cálculo, alterar el pasado es económicamente inviable.',
    'Creó las criptomonedas y la tecnología blockchain. Combina ideas de casi todos los papers de esta categoría (Haber y Stornetta, Hashcash, b-money, Merkle). La identidad de Satoshi sigue siendo desconocida. Es corto y muy recomendable como primer paper.', 'bc-que');
  P('ethereum13', 2013, 'Ethereum: A Next-Generation Smart Contract and Decentralized Application Platform', 'Ethereum: plataforma de contratos inteligentes y aplicaciones descentralizadas', 'Vitalik Buterin', BC, 'blockchain', 'https://ethereum.org/en/whitepaper/', 1,
    'Propone una blockchain con un <b>lenguaje de programación completo</b>, donde cualquiera puede publicar programas (contratos inteligentes) que se ejecutan en todos los nodos.',
    'Dio origen a las finanzas descentralizadas, los tokens y los NFT. También a una nueva clase de vulnerabilidades: robos millonarios por errores en contratos, como el de The DAO en 2016.', 'bc-que');
  P('lightning16', 2016, 'The Bitcoin Lightning Network: Scalable Off-Chain Instant Payments', 'La red Lightning de Bitcoin: pagos instantáneos fuera de la cadena', 'Joseph Poon, Thaddeus Dryja', BC, 'blockchain', 'https://lightning.network/lightning-network-paper.pdf', 3,
    'Propone abrir <b>canales de pago</b> entre dos partes que intercambian pagos fuera de la blockchain y solo registran el saldo final, con garantías criptográficas de que nadie puede hacer trampa.',
    'Es la principal solución de escalado de Bitcoin ("capa 2") y el modelo para muchas otras redes.', 'bc-que');

  // ---------------- Privacidad y anonimato ----------------
  P('tor04', 2004, 'Tor: The Second-Generation Onion Router', 'Tor: el enrutador cebolla de segunda generación', 'Roger Dingledine, Nick Mathewson, Paul Syverson', PRI, 'darkweb', 'https://www.usenix.org/conference/13th-usenix-security-symposium/tor-second-generation-onion-router', 2,
    'Describe <b>Tor</b>: el tráfico viaja cifrado en capas por tres nodos voluntarios, y ninguno conoce a la vez el origen y el destino. Incluye los servicios ocultos (.onion) y sus límites conocidos.',
    'Protege a periodistas, activistas y personas bajo censura, y también es la base de la red oscura. El paper explica con honestidad qué no protege, por ejemplo frente a un adversario que observe ambos extremos.', 'dw-tor');
  P('signal16', 2016, 'The Double Ratchet Algorithm', 'El algoritmo de doble trinquete', 'Trevor Perrin, Moxie Marlinspike (Signal)', PRI, 'ciberseguridad', 'https://signal.org/docs/specifications/doubleratchet/', 3,
    'Especifica cómo cambiar la clave de cifrado <b>con cada mensaje</b>, de modo que robar una clave no permita leer mensajes pasados (secreto hacia adelante) ni, tras un tiempo, futuros.',
    'Lo usan Signal, WhatsApp, Google Messages y otros: miles de millones de personas. Es el estándar del cifrado de extremo a extremo.', 'cs-cripto');
  P('wireguard17', 2017, 'WireGuard: Next Generation Kernel Network Tunnel', 'WireGuard: túnel de red de nueva generación', 'Jason A. Donenfeld', PRI, 'redes', 'https://www.wireguard.com/papers/wireguard.pdf', 2,
    'Diseña una VPN de unas <b>4.000 líneas de código</b> (frente a cientos de miles de otras), con un conjunto fijo de algoritmos modernos y sin negociación de opciones.',
    'Integrada en Linux desde 2020, muestra el principio de economía del mecanismo: menos código, menos lugares donde esconder errores. Muy usada en VPN comerciales y empresariales.', 'r-wifi-vpn');
  P('shokri17', 2017, 'Membership Inference Attacks Against Machine Learning Models', 'Ataques de inferencia de pertenencia contra modelos de aprendizaje automático', 'Reza Shokri y otros', PRI, 'ia', arx('1610.05820'), 3,
    'Muestra que, observando solo las respuestas de un modelo, se puede saber si <b>los datos de una persona estuvieron en su entrenamiento</b>.',
    'Demostró que un modelo de IA puede filtrar información privada. Por eso se usan técnicas como la privacidad diferencial al entrenar con datos sensibles.', 'ia-pipeline');

  // ---------------- Inteligencia artificial ----------------
  P('backprop86', 1986, 'Learning Representations by Back-propagating Errors', 'Aprender representaciones propagando errores hacia atrás', 'David Rumelhart, Geoffrey Hinton, Ronald Williams', IA, 'ia', doi('10.1038/323533a0'), 3,
    'Popularizó la <b>retropropagación</b>: calcular cuánto contribuyó cada conexión de una red neuronal al error y ajustarla un poco. Así las redes de varias capas aprenden representaciones internas útiles.',
    'Es el algoritmo con el que se entrena prácticamente toda la IA moderna, desde un clasificador de spam hasta los grandes modelos de lenguaje.', 'ia-pipeline');
  P('lstm97', 1997, 'Long Short-Term Memory', 'Memoria a corto y largo plazo', 'Sepp Hochreiter, Jürgen Schmidhuber', IA, 'ia', doi('10.1162/neco.1997.9.8.1735'), 3,
    'Diseña una red recurrente con <b>"compuertas"</b> que deciden qué recordar y qué olvidar, para aprender dependencias largas en secuencias como texto o voz.',
    'Dominó el reconocimiento de voz y la traducción automática hasta la llegada del Transformer. Todavía se usa en series de tiempo, por ejemplo para detectar anomalías en tráfico de red.', 'ia-pipeline');
  P('lecun98', 1998, 'Gradient-Based Learning Applied to Document Recognition', 'Aprendizaje basado en gradientes aplicado al reconocimiento de documentos', 'Yann LeCun, Léon Bottou, Yoshua Bengio, Patrick Haffner', IA, 'ia', doi('10.1109/5.726791'), 3,
    'Presenta las <b>redes convolucionales</b> (LeNet) que reconocen dígitos escritos a mano aprendiendo filtros visuales por sí solas. Se usaron para leer cheques bancarios.',
    'Las redes convolucionales son la base de la visión por computadora: reconocimiento facial, autos autónomos y modelos que leen labios o infieren tecleo a partir de video.', 'ia-pipeline');
  P('alexnet12', 2012, 'ImageNet Classification with Deep Convolutional Neural Networks (AlexNet)', 'Clasificación de ImageNet con redes convolucionales profundas', 'Alex Krizhevsky, Ilya Sutskever, Geoffrey Hinton', IA, 'ia', doi('10.1145/3065386'), 2,
    'Una red convolucional profunda entrenada con <b>GPU</b> ganó el concurso ImageNet con una ventaja enorme sobre los métodos tradicionales. El enlace es la versión de revista de 2017.',
    'Marca el inicio de la era del aprendizaje profundo. Demostró que datos masivos más GPU más redes profundas superan a las reglas hechas a mano.', 'ia-pipeline');
  P('word2vec13', 2013, 'Efficient Estimation of Word Representations in Vector Space (word2vec)', 'Estimación eficiente de representaciones de palabras en espacio vectorial', 'Tomas Mikolov y otros (Google)', IA, 'ia', arx('1301.3781'), 2,
    'Convierte cada palabra en una lista de números (<b>embedding</b>) de modo que palabras con significado parecido quedan cerca. Famoso ejemplo: rey − hombre + mujer ≈ reina.',
    'Los embeddings son la base de la búsqueda semántica, de RAG y de cómo los modelos de lenguaje representan el significado.', 'ia-pipeline');
  P('adversarial13', 2013, 'Intriguing Properties of Neural Networks', 'Propiedades intrigantes de las redes neuronales', 'Christian Szegedy y otros', IA, 'ia', arx('1312.6199'), 3,
    'Descubre los <b>ejemplos adversarios</b>: cambios imperceptibles en una imagen que hacen que una red neuronal la clasifique con total seguridad como otra cosa.',
    'Fundó la seguridad de la IA (adversarial machine learning). Explica por qué un sistema de visión o un detector de malware con IA puede ser engañado y por qué hay que probarlo como a cualquier otro software.', 'ia-pipeline');
  P('gan14', 2014, 'Generative Adversarial Networks', 'Redes generativas antagónicas', 'Ian Goodfellow y otros', IA, 'ia', arx('1406.2661'), 2,
    'Pone a competir dos redes: una <b>genera</b> imágenes falsas y otra intenta <b>distinguirlas</b> de las reales. Ambas mejoran hasta que las falsas son muy convincentes.',
    'Abrió la era de la IA generativa de imágenes y de los <b>deepfakes</b>, hoy usados en fraudes por videollamada. Entenderlo ayuda a diseñar procesos de verificación que no dependan solo de ver o escuchar a alguien.', 'cs-social');
  P('resnet15', 2015, 'Deep Residual Learning for Image Recognition (ResNet)', 'Aprendizaje residual profundo para reconocimiento de imágenes', 'Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun', IA, 'ia', arx('1512.03385'), 3,
    'Añade <b>atajos</b> que permiten a la información saltarse capas, lo que hace posible entrenar redes de más de cien capas sin que el aprendizaje se degrade.',
    'Es uno de los papers más citados de toda la ciencia. Las conexiones residuales están dentro de cada Transformer.', 'ia-pipeline');
  P('alphago16', 2016, 'Mastering the Game of Go with Deep Neural Networks and Tree Search', 'Dominar el Go con redes neuronales profundas y búsqueda en árbol', 'David Silver y otros (DeepMind)', IA, 'ia', doi('10.1038/nature16961'), 2,
    'Combina redes neuronales entrenadas con partidas humanas y contra sí misma (<b>aprendizaje por refuerzo</b>) con búsqueda de jugadas. Venció al campeón europeo y luego a Lee Sedol.',
    'Mostró que la IA podía dominar un problema considerado intuitivo. El aprendizaje por refuerzo es hoy parte del entrenamiento de los asistentes de IA.', 'ia-pipeline');
  P('lipnet16', 2016, 'LipNet: End-to-End Sentence-level Lipreading', 'LipNet: lectura de labios a nivel de oración', 'Yannis Assael, Brendan Shillingford, Shimon Whiteson, Nando de Freitas', IA, 'ia', arx('1611.01599'), 2,
    'Una red neuronal lee <b>oraciones completas a partir del video de los labios</b>, sin audio. En un conjunto de datos de vocabulario limitado superó ampliamente a lectores de labios humanos.',
    'Es el ejemplo clásico de la sección de IA: inferir información sensible a partir de video. Sus resultados son en condiciones controladas; en video real es mucho más difícil, pero la tendencia obliga a pensar en la privacidad de cámaras y grabaciones.', 'ia-pipeline');
  P('transformer17', 2017, 'Attention Is All You Need', 'La atención es todo lo que necesitas', 'Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan Gomez, Łukasz Kaiser, Illia Polosukhin (Google)', IA, 'ia', arx('1706.03762'), 2,
    'Presenta el <b>Transformer</b>, que abandona la lectura palabra por palabra de las redes recurrentes. Con el mecanismo de <b>autoatención</b>, cada palabra "mira" a todas las demás a la vez para decidir cuáles importan, lo que permite entrenar en paralelo con enormes cantidades de datos. Se probó en traducción automática.',
    'Es el paper que hizo posible la IA generativa actual: GPT, BERT, Claude, Gemini, Llama, los generadores de imágenes y de código usan Transformers. Pocos trabajos han cambiado tanto la tecnología en tan poco tiempo.', 'ia-pipeline');
  P('bert18', 2018, 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding', 'BERT: preentrenamiento de Transformers bidireccionales', 'Jacob Devlin, Ming-Wei Chang, Kenton Lee, Kristina Toutanova (Google)', IA, 'ia', arx('1810.04805'), 2,
    'Entrena un Transformer a <b>adivinar palabras ocultas</b> en millones de textos y luego lo ajusta con pocos ejemplos para cualquier tarea: clasificar, responder, buscar.',
    'Popularizó el esquema "preentrenar y luego ajustar". Mejoró el buscador de Google y se usa en clasificadores de phishing y de contenido.', 'ia-pipeline');
  P('scaling20', 2020, 'Scaling Laws for Neural Language Models', 'Leyes de escala para modelos de lenguaje neuronales', 'Jared Kaplan y otros', IA, 'ia', arx('2001.08361'), 3,
    'Mide que el rendimiento de los modelos de lenguaje mejora de forma <b>predecible</b> al aumentar parámetros, datos y cómputo, siguiendo leyes de potencia.',
    'Justificó la carrera por modelos cada vez más grandes y la inversión masiva en centros de datos de IA.', 'ia-pipeline');
  P('gpt3_20', 2020, 'Language Models are Few-Shot Learners (GPT-3)', 'Los modelos de lenguaje aprenden con pocos ejemplos', 'Tom Brown y otros (OpenAI)', IA, 'ia', arx('2005.14165'), 2,
    'Muestra que un modelo de lenguaje muy grande puede hacer tareas nuevas solo con <b>unos ejemplos en la instrucción</b>, sin reentrenarlo.',
    'Hizo nacer la ingeniería de instrucciones (prompts) y anticipó a los asistentes conversacionales. El propio paper advierte sobre usos maliciosos como la desinformación y el phishing a escala.', 'ia-pipeline');
  P('rag20', 2020, 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 'Generación aumentada por recuperación (RAG)', 'Patrick Lewis y otros', IA, 'ia', arx('2005.11401'), 2,
    'Combina un modelo de lenguaje con un <b>buscador de documentos</b>: antes de responder, recupera textos relevantes y se apoya en ellos.',
    'Es la arquitectura de casi todos los asistentes empresariales que responden con documentos internos. También abre la puerta a la inyección indirecta de instrucciones.', 'ia-pipeline');
  P('ddpm20', 2020, 'Denoising Diffusion Probabilistic Models', 'Modelos probabilísticos de difusión', 'Jonathan Ho, Ajay Jain, Pieter Abbeel', IA, 'ia', arx('2006.11239'), 3,
    'Genera imágenes aprendiendo a <b>quitar ruido</b> paso a paso: parte de estática pura y la va convirtiendo en una imagen coherente.',
    'Es la base de los generadores de imágenes y video actuales. Por eso hoy ver ya no es creer, y la procedencia de las imágenes (C2PA) se vuelve importante.', 'ia-pipeline');
  P('extract21', 2021, 'Extracting Training Data from Large Language Models', 'Extraer datos de entrenamiento de grandes modelos de lenguaje', 'Nicholas Carlini y otros', IA, 'ia', arx('2012.07805'), 2,
    'Demuestra que un modelo de lenguaje puede <b>repetir textual</b> fragmentos de sus datos de entrenamiento, incluidos datos personales como nombres, teléfonos y correos.',
    'Mostró que entrenar con datos sensibles es arriesgado y motivó la deduplicación de datos y los filtros de privacidad en los modelos actuales.', 'ia-pipeline');
  P('alphafold21', 2021, 'Highly Accurate Protein Structure Prediction with AlphaFold', 'Predicción muy precisa de la estructura de proteínas con AlphaFold', 'John Jumper y otros (DeepMind)', IA, 'ia', doi('10.1038/s41586-021-03819-2'), 3,
    'Predice la <b>forma 3D de una proteína</b> a partir de su secuencia con precisión cercana a la experimental, un problema abierto durante 50 años.',
    'Valió el Premio Nobel de Química 2024 a Hassabis y Jumper. Es el mejor ejemplo de IA acelerando la ciencia.', 'ia-pipeline');
  P('instructgpt22', 2022, 'Training Language Models to Follow Instructions with Human Feedback', 'Entrenar modelos de lenguaje para seguir instrucciones con retroalimentación humana', 'Long Ouyang y otros (OpenAI)', IA, 'ia', arx('2203.02155'), 2,
    'Ajusta un modelo con <b>preferencias humanas</b> (RLHF): personas comparan respuestas y el modelo aprende a dar las preferidas. Un modelo pequeño así ajustado fue preferido a uno 100 veces más grande sin ajustar.',
    'Es el ingrediente que convirtió los modelos de lenguaje en asistentes útiles y es parte del trabajo de alineación y seguridad de la IA.', 'ia-pipeline');
  P('constitutional22', 2022, 'Constitutional AI: Harmlessness from AI Feedback', 'IA constitucional: inocuidad a partir de retroalimentación de IA', 'Yuntao Bai y otros (Anthropic)', IA, 'ia', arx('2212.08073'), 2,
    'Entrena un asistente para ser útil e inofensivo usando una lista de <b>principios escritos</b> (una "constitución"): el propio modelo critica y corrige sus respuestas según esos principios.',
    'Hace más transparente y escalable el entrenamiento de seguridad: los valores quedan escritos y se pueden revisar.', 'ia-pipeline');
  P('promptinj23', 2023, "Not What You've Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection", 'Inyección indirecta de instrucciones en aplicaciones con modelos de lenguaje', 'Kai Greshake y otros', IA, 'ia', arx('2302.12173'), 2,
    'Muestra que si una IA lee contenido externo (una web, un correo, un documento), ese contenido puede contener <b>instrucciones ocultas</b> que la IA obedece como si vinieran del usuario.',
    'Definió la amenaza principal de los agentes de IA. Defensas: separar datos de instrucciones, limitar permisos del agente y pedir confirmación humana para acciones sensibles. Figura en el OWASP Top 10 para aplicaciones con LLM.', 'ia-pipeline');
  P('keyboard23', 2023, 'A Practical Deep Learning-Based Acoustic Side Channel Attack on Keyboards', 'Un ataque práctico por canal lateral acústico contra teclados con aprendizaje profundo', 'Joshua Harrison, Ehsan Toreini, Maryam Mehrnezhad', IA, 'ia', arx('2308.01074'), 2,
    'Con IA moderna, reconoce teclas a partir del <b>sonido grabado con un teléfono cercano</b> o durante una videollamada, con alta precisión en condiciones de laboratorio.',
    'Actualiza la idea de 2004 con la potencia de la IA actual. Defensas: autenticación multifactor, gestores de contraseñas que autocompletan (no se teclea) y silenciar el micrófono al escribir datos sensibles.', 'ia-pipeline');

  // ---------------- Computación cuántica ----------------
  P('feynman82', 1982, 'Simulating Physics with Computers', 'Simular la física con computadoras', 'Richard Feynman', QC, 'cuantica', doi('10.1007/BF02650179'), 2,
    'Argumenta que una computadora clásica no puede simular eficientemente la naturaleza cuántica y propone construir <b>computadoras que funcionen con las propias reglas cuánticas</b>.',
    'Se considera el punto de partida de la computación cuántica. Sigue siendo una de sus aplicaciones más prometedoras: diseñar materiales y medicamentos.', 'qc-amenaza');
  P('bb84', 1984, 'Quantum Cryptography: Public Key Distribution and Coin Tossing (BB84)', 'Criptografía cuántica: distribución de claves (BB84)', 'Charles Bennett, Gilles Brassard', QC, 'cuantica', doi('10.1016/j.tcs.2014.05.025'), 2,
    'Propone intercambiar una clave usando fotones: por las leyes de la física, cualquier espía que los mida <b>deja huellas detectables</b>. El enlace es la reedición de 2014.',
    'Es la base de la distribución cuántica de claves (QKD), ya probada en redes urbanas y vía satélite. Es distinta de la criptografía poscuántica, que funciona en computadoras normales.', 'qc-amenaza');
  P('shor94', 1994, 'Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer', 'Algoritmos de tiempo polinomial para factorizar y calcular logaritmos discretos en una computadora cuántica', 'Peter Shor', QC, 'cuantica', arx('quant-ph/9508027'), 3,
    'Demuestra que una computadora cuántica suficientemente grande podría <b>factorizar números enormes</b> y resolver logaritmos discretos de forma eficiente.',
    'Si se construye esa máquina, RSA, Diffie-Hellman y las curvas elípticas quedarían rotos. Es la razón de toda la criptografía poscuántica y de la amenaza "guardar ahora, descifrar después".', 'qc-amenaza');
  P('grover96', 1996, 'A Fast Quantum Mechanical Algorithm for Database Search', 'Un algoritmo cuántico rápido para búsqueda en bases de datos', 'Lov Grover', QC, 'cuantica', arx('quant-ph/9605043'), 3,
    'Encuentra un elemento entre N posibilidades en unos <b>√N pasos</b> en lugar de N.',
    'Reduce a la mitad la seguridad efectiva de las claves simétricas frente a un atacante cuántico. Por eso se recomienda AES-256 a largo plazo: AES-128 quedaría en un nivel equivalente a 64 bits.', 'qc-amenaza');
  P('supremacy19', 2019, 'Quantum Supremacy Using a Programmable Superconducting Processor', 'Supremacía cuántica con un procesador superconductor programable', 'Frank Arute y otros (Google)', QC, 'cuantica', doi('10.1038/s41586-019-1666-5'), 2,
    'Con el procesador Sycamore de 53 cúbits operativos, resolvió en unos minutos una tarea de muestreo que, según sus cálculos, llevaría miles de años a la mejor supercomputadora. IBM y otros discutieron esa estimación.',
    'Primera demostración experimental de ventaja cuántica en una tarea concreta, aunque sin utilidad práctica. Romper RSA requiere máquinas con corrección de errores mucho mayores, todavía lejanas.', 'qc-amenaza');
})();
