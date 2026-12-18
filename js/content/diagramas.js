/* Diagramas SVG de las lecciones (se insertan tras el primer párrafo y se numeran como "Figura N.M") */
(function () {
  const D = CA.D, F = CA.addFig;

  // ---------------- Redes ----------------
  F('r-modelos', D.svg(640, 300, 'Encapsulación en el modelo TCP/IP', () => {
    const L = [['Datos de la aplicación (HTTP)', 'v', 0], ['Cabecera TCP + datos', 'c', 1], ['Cabecera IP + segmento TCP', 'a', 2], ['Cabecera Ethernet + paquete IP + cola', 'y', 3]];
    let o = '';
    L.forEach(([t, c, i]) => { const pad = 30 * i; o += D.box(140 - pad, 20 + i * 66, 320 + pad * 2, 46, t, c) + D.txt(70 - pad / 2, 43 + i * 66, ['Aplicación', 'Transporte', 'Internet', 'Enlace'][i], 'muted small'); });
    o += D.arrow(560, 30, 560, 250, 'baja\nal enviar', '', 0) + D.txt(320, 288, 'Al recibir, cada capa quita su cabecera (desencapsula) en orden inverso.', 'muted small');
    return o;
  }), 'Cada capa envuelve lo que recibe de la capa superior con su propia cabecera.');

  F('r-puertos', D.seq('Saludo de tres vías de TCP y cierre', ['Cliente', 'Servidor :443'], [
    [0, 1, 'SYN (quiero conectar, seq=x)', 'c'], [1, 0, 'SYN-ACK (acepto, seq=y, ack=x+1)', 'a'], [0, 1, 'ACK (ack=y+1) → conexión establecida', 'c'],
    [0, 1, 'Datos (petición HTTP cifrada con TLS)', 'v'], [1, 0, 'Datos (respuesta)', 'v'], [0, 1, 'FIN (terminé)', 'y'], [1, 0, 'ACK + FIN', 'y'], [0, 1, 'ACK', 'y'],
  ], { cw: 320, step: 40 }), 'TCP confirma cada paso; UDP, en cambio, envía sin saludo ni confirmación.');

  F('r-dns', D.seq('Resolución de un nombre DNS', ['Tu equipo', 'Resolutor\n(ISP, 1.1.1.1)', 'Raíz (.)', 'TLD .com', 'Autoritativo\nexample.com'], [
    [0, 1, '¿IP de www.example.com?', 'c'], [1, 2, '¿quién sabe de .com?'], [2, 1, 'pregunta a los de .com'], [1, 3, '¿example.com?'], [3, 1, 'pregunta a ns1.example.com'],
    [1, 4, '¿www.example.com?'], [4, 1, 'A 93.184.215.14 (TTL)', 'a'], [1, 0, 'respuesta (y la guarda en caché)', 'a'],
  ], { cw: 150, step: 38 }), 'El resolutor hace el trabajo pesado y guarda la respuesta en caché durante el TTL.');

  F('r-http-tls', D.seq('Negociación TLS 1.3 simplificada', ['Navegador', 'Servidor'], [
    [0, 1, 'ClientHello: versiones, cifrados, parte de la llave (key share)', 'c'],
    [1, 0, 'ServerHello + key share → ya hay secreto compartido', 'a'],
    [1, 0, 'Certificado + firma + Finished (todo ya cifrado)', 'a'],
    [0, 1, 'Comprueba el certificado con su CA de confianza', 'y'],
    [0, 1, 'Finished + petición HTTP cifrada', 'v'], [1, 0, 'Respuesta HTTP cifrada', 'v'],
  ], { cw: 360, step: 44 }), 'TLS 1.3 necesita una sola ida y vuelta antes de enviar datos; el certificado prueba que hablas con el servidor real.');

  F('r-ip', D.svg(660, 220, 'NAT: muchas IP privadas detrás de una pública', () =>
    D.box(10, 20, 170, 40, 'Laptop 192.168.1.20', 'c') + D.box(10, 90, 170, 40, 'Teléfono 192.168.1.31', 'c') + D.box(10, 160, 170, 40, 'TV 192.168.1.45', 'c') +
    D.box(260, 70, 160, 80, 'Router con NAT\nIP pública\n203.0.113.7', 'a') + D.box(500, 85, 150, 50, 'Internet', 'y') +
    D.arrow(182, 40, 256, 95) + D.arrow(182, 110, 256, 110) + D.arrow(182, 180, 256, 125) + D.arrow(422, 110, 496, 110, 'todo sale\ncomo .7', '', -18)),
  'El router traduce direcciones privadas a una sola pública y recuerda qué respuesta corresponde a cada equipo.');

  F('r-subredes', D.svg(660, 170, 'Una /24 dividida en cuatro /26', () => {
    let o = D.box(10, 16, 640, 40, '192.168.10.0/24 → 256 direcciones (254 hosts útiles)', 'c');
    ['.0/26\n.1 – .62', '.64/26\n.65 – .126', '.128/26\n.129 – .190', '.192/26\n.193 – .254'].forEach((t, i) => (o += D.box(10 + i * 160, 80, 156, 56, t, ['a', 'v', 'y', 'r'][i])));
    return o + D.txt(330, 156, 'Cada /26 tiene 64 direcciones: la primera es la red y la última el broadcast.', 'muted small');
  }), 'Tomar 2 bits prestados de la parte de host convierte una red en cuatro subredes iguales.');

  F('r-wifi-vpn', D.svg(660, 190, 'Túnel VPN sobre una red no confiable', () =>
    D.box(10, 60, 130, 60, 'Tu laptop\nen un café', 'c') + D.box(250, 40, 170, 100, '', 'dash') + D.txt(335, 30, 'Wi-Fi pública / internet', 'muted small') +
    `<rect x="140" y="78" width="380" height="24" rx="12" class="tunnel"/>` + D.txt(330, 90, '🔒 túnel cifrado (WireGuard / IPsec)', 'small') +
    D.box(520, 60, 130, 60, 'Servidor VPN\nde la empresa', 'a') + D.txt(330, 170, 'Quien espía en el café solo ve tráfico cifrado hacia el servidor VPN.', 'muted small')),
  'Una VPN encapsula tu tráfico cifrado hasta un punto de confianza.');

  // ---------------- Linux ----------------
  F('lx-navegar', D.svg(660, 250, 'Árbol de directorios de Linux', () => {
    const dirs = [['/etc', 'configuración'], ['/home', 'usuarios'], ['/var', 'registros y datos'], ['/usr', 'programas'], ['/tmp', 'temporales'], ['/root', 'casa de root'], ['/proc', 'kernel en vivo']];
    let o = D.box(285, 10, 90, 40, '/', 'a');
    dirs.forEach(([d, n], i) => { const x0 = 10 + i * 93; o += `<path d="M330 50 V70 H${x0 + 42} V92" class="pth soft"/>` + D.box(x0, 92, 86, 40, d, 'c') + D.txt(x0 + 43, 148, n, 'muted small'); });
    o += `<path d="M145 132 V180" class="pth soft"/>` + D.box(90, 180, 110, 36, '/home/ana', 'v') + `<path d="M238 132 V200 H300" class="pth soft"/>` + D.box(300, 182, 140, 36, '/var/log/auth.log', 'y');
    return o;
  }), 'Todo cuelga de "/": no hay letras de unidad como C:\\ en Windows.');

  F('lx-permisos', D.svg(660, 210, 'Permisos rwx y su valor octal', () => {
    let o = D.txt(330, 18, '-rwxr-x---  1 ana  devs  script.sh', 'big mono');
    [['dueño (u)', 'rwx', '4+2+1 = 7', 'a'], ['grupo (g)', 'r-x', '4+0+1 = 5', 'c'], ['otros (o)', '---', '0+0+0 = 0', 'r']].forEach(([w, p, v, c], i) => { o += D.box(40 + i * 200, 50, 180, 44, p, c) + D.txt(130 + i * 200, 110, w, 'muted') + D.txt(130 + i * 200, 136, v, 'big'); });
    return o + D.txt(330, 180, 'r = leer (4) · w = escribir (2) · x = ejecutar (1)  →  chmod 750 script.sh', 'small');
  }), 'Tres grupos de tres bits: cada grupo se escribe como un dígito octal.');

  F('lx-texto', D.flow('Tubería de comandos', [['grep "Failed"\nauth.log', 'c'], ['awk\n\'{print $11}\'', 'v'], ['sort', 'y'], ['uniq -c', 'a'], ['sort -nr\n| head', 'r']], { labels: ['|', '|', '|', '|'], gap: 40 }),
    'La salida de cada comando es la entrada del siguiente: aquí, las IP que más fallaron al iniciar sesión.');

  // ---------------- Servidores ----------------
  F('sv-proxy', D.svg(680, 240, 'Proxy inverso y balanceo de carga', () =>
    D.box(10, 95, 110, 50, 'Usuarios', 'c') + D.box(170, 95, 100, 50, 'CDN / WAF', 'y') + D.box(320, 85, 140, 70, 'Proxy inverso\nnginx (TLS)', 'a') +
    D.box(530, 20, 140, 44, 'App 1', 'v') + D.box(530, 98, 140, 44, 'App 2', 'v') + D.box(530, 176, 140, 44, 'App 3', 'v') +
    D.arrow(122, 120, 166, 120) + D.arrow(272, 120, 316, 120) + D.arrow(462, 110, 526, 42) + D.arrow(462, 120, 526, 120) + D.arrow(462, 130, 526, 198) +
    D.txt(390, 200, 'Solo el proxy se expone;\nlas apps quedan en red privada', 'muted small')),
  'El proxy termina TLS, reparte la carga y oculta los servidores de aplicación.');

  F('sv-correo', D.seq('SPF, DKIM y DMARC al recibir un correo', ['Servidor que envía\n(dice ser banco.com)', 'Servidor que recibe', 'DNS de banco.com'], [
    [0, 1, 'Correo firmado con DKIM', 'c'], [1, 2, '¿Esta IP puede enviar? (SPF)'], [2, 1, 'Lista de IP autorizadas', 'a'], [1, 2, '¿Llave pública DKIM?'], [2, 1, 'Llave → firma válida', 'a'],
    [1, 2, '¿Política DMARC?'], [2, 1, 'p=reject: si falla, rechazar', 'r'], [1, 1, 'Entrega, cuarentena o rechazo', 'y'],
  ], { cw: 230, step: 38 }), 'El receptor consulta el DNS del dominio para decidir si el correo es auténtico.');

  // ---------------- Firewall ----------------
  F('fw-intro', D.svg(680, 260, 'Arquitectura con DMZ', () =>
    D.box(10, 105, 110, 50, 'Internet', 'y') + D.box(180, 90, 120, 80, 'Firewall\nperimetral', 'r') +
    D.box(370, 20, 180, 90, '', 'dash') + D.txt(460, 34, 'DMZ', 'muted small') + D.box(385, 50, 150, 44, 'Web / correo', 'c') +
    D.box(370, 150, 180, 90, '', 'dash') + D.txt(460, 164, 'Red interna', 'muted small') + D.box(385, 180, 150, 44, 'Usuarios, BD, AD', 'a') +
    D.arrow(122, 130, 176, 130) + D.arrow(302, 115, 381, 72, '80/443', '', -8) + D.arrow(302, 145, 381, 200, 'solo salientes\ny respuestas', '', 14) +
    D.arrow(460, 96, 460, 176, 'solo lo\nnecesario', 'soft', 0) + D.txt(610, 130, 'Si comprometen\nla web, la red\ninterna sigue\nseparada', 'muted small')),
  'La DMZ aísla lo que se publica a internet de lo que nunca debe verse desde fuera.');

  F('fw-reglas', D.svg(640, 290, 'Evaluación de reglas: la primera coincidencia gana', () => {
    let o = D.box(240, 8, 160, 38, 'Llega un paquete', 'c'), y = 70;
    ['Regla 1: ¿coincide?', 'Regla 2: ¿coincide?', 'Regla N: ¿coincide?'].forEach((t, i) => { o += D.box(220, y, 200, 40, t, 'v') + D.arrow(422, y + 20, 520, y + 20, 'sí') + D.box(524, y + 2, 110, 36, 'Su acción', 'a'); if (i < 2) o += D.arrow(320, y + 42, 320, y + 64, 'no', '', 0); y += 66; });
    o += D.arrow(320, y - 24, 320, y + 2, 'ninguna', '', 0) + D.box(220, y + 4, 200, 40, 'Política por defecto\n(mejor: DROP)', 'r');
    o += D.arrow(320, 48, 320, 66);
    return o;
  }), 'Por eso el orden importa: una regla general arriba "tapa" a las específicas de abajo.');

  // ---------------- Infraestructura y arquitectura ----------------
  F('in-nube', D.svg(680, 300, 'Modelo de responsabilidad compartida', () => {
    const rows = ['Datos y accesos', 'Aplicación', 'Sistema operativo', 'Red virtual', 'Hardware y centro de datos'];
    const cols = [['En casa', [1, 1, 1, 1, 1]], ['IaaS', [1, 1, 1, 0.5, 0]], ['PaaS', [1, 1, 0, 0, 0]], ['SaaS', [1, 0.5, 0, 0, 0]]];
    let o = '';
    rows.forEach((r, i) => (o += D.txt(110, 60 + i * 44, r, 'small')));
    cols.forEach(([c, v], j) => { o += D.txt(270 + j * 110, 26, c, 'big'); v.forEach((k, i) => (o += D.box(222 + j * 110, 42 + i * 44, 96, 36, k === 1 ? 'Tú' : k ? 'Compartido' : 'Proveedor', k === 1 ? 'a' : k ? 'y' : 'c'))); });
    return o + D.txt(440, 280, 'Los datos y quién accede a ellos siempre son tu responsabilidad.', 'muted small');
  }), 'Cuanto más gestionado es el servicio, menos capas administras tú, pero nunca dejas de responder por tus datos e identidades.');

  F('ar-zerotrust', D.svg(680, 230, 'Zero Trust: cada acceso se decide en el momento', () =>
    D.box(10, 90, 130, 56, 'Usuario +\ndispositivo', 'c') + D.box(220, 20, 220, 190, '', 'dash') + D.txt(330, 36, 'Punto de decisión (PDP/PEP)', 'muted small') +
    D.box(240, 56, 180, 36, 'Identidad + MFA', 'a') + D.box(240, 100, 180, 36, 'Estado del dispositivo', 'a') + D.box(240, 144, 180, 36, 'Contexto y riesgo', 'a') +
    D.box(520, 60, 150, 44, 'App A', 'v') + D.box(520, 130, 150, 44, 'Datos B', 'v') +
    D.arrow(142, 118, 236, 118) + D.arrow(422, 100, 516, 82, 'permitir\nsolo esto', '', -14) + D.arrow(422, 140, 516, 152, '', 'soft')),
  'No hay "red de confianza": cada petición se evalúa con identidad, dispositivo y contexto, y se da el mínimo acceso.');

  F('ar-api', D.seq('OAuth 2.0 con código de autorización + PKCE', ['Usuario\n(navegador)', 'App cliente', 'Servidor de\nautorización', 'API'], [
    [0, 1, 'Quiero entrar', 'c'], [1, 0, 'Redirige a iniciar sesión (+ desafío PKCE)'], [0, 2, 'Usuario se autentica y acepta permisos', 'y'],
    [2, 0, 'Redirige con código de un solo uso'], [0, 1, 'Entrega el código'], [1, 2, 'Código + verificador PKCE'], [2, 1, 'Token de acceso (JWT corto)', 'a'], [1, 3, 'Petición con el token', 'v'], [3, 1, 'Datos permitidos por el alcance (scope)', 'v'],
  ], { cw: 170, step: 36 }), 'La app nunca ve la contraseña del usuario: recibe un token limitado en tiempo y permisos.');

  // ---------------- DevOps ----------------
  F('do-cicd', D.flow('Canalización CI/CD con controles de seguridad', [['Commit\n(firmado)', 'c'], ['Secretos\n(gitleaks)', 'r'], ['SAST +\ndependencias', 'y'], ['Build +\nSBOM', 'v'], ['Escaneo de\nimagen', 'y'], ['Despliegue\naprobado', 'a']], { gap: 30, minw: 92 }),
    'Cada etapa puede detener el cambio: es mucho más barato corregir aquí que en producción.');

  F('do-k8s', D.svg(680, 260, 'Arquitectura de Kubernetes', () =>
    D.box(10, 20, 250, 220, '', 'dash') + D.txt(135, 36, 'Plano de control', 'muted small') +
    D.box(30, 52, 210, 36, 'API server (la puerta)', 'r') + D.box(30, 96, 100, 36, 'etcd\n(secretos)', 'y') + D.box(140, 96, 100, 36, 'scheduler', 'c') + D.box(30, 140, 210, 36, 'controller manager', 'c') +
    D.box(330, 20, 340, 100, '', 'dash') + D.txt(500, 36, 'Nodo 1', 'muted small') + D.box(345, 50, 90, 56, 'kubelet', 'v') + D.box(450, 50, 100, 56, 'Pod\n(contenedores)', 'a') + D.box(560, 50, 100, 56, 'Pod', 'a') +
    D.box(330, 140, 340, 100, '', 'dash') + D.txt(500, 156, 'Nodo 2', 'muted small') + D.box(345, 170, 90, 56, 'kubelet', 'v') + D.box(450, 170, 100, 56, 'Pod', 'a') +
    D.arrow(242, 70, 341, 78) + D.arrow(242, 76, 341, 196) + D.txt(135, 212, 'Exponer el API server o etcd\n= entregar el clúster', 'bad small')),
  'El API server es la puerta de todo el clúster: protegerlo con RBAC y red privada es prioridad.');

  // ---------------- Ciberseguridad ----------------
  F('cs-fund', D.svg(560, 300, 'Tríada CIA', () =>
    `<polygon points="280,30 70,260 490,260" class="tri"/>` + D.circ(280, 52, 52, 'Confiden-\ncialidad', 'c') + D.circ(92, 240, 52, 'Integridad', 'a') + D.circ(468, 240, 52, 'Disponi-\nbilidad', 'y') +
    D.txt(280, 170, 'Información\nprotegida', 'big') + D.txt(150, 130, 'cifrado,\naccesos', 'muted small') + D.txt(410, 130, 'copias,\nredundancia', 'muted small') + D.txt(280, 285, 'hashes, firmas, registros', 'muted small')),
  'Todo incidente rompe al menos una de las tres propiedades.');
  F('cs-fund', D.rings('Defensa en profundidad', [['Políticas y personas', 'v'], ['Perímetro y red', 'y'], ['Equipos (EDR, parches)', 'c'], ['Aplicaciones', 'a'], ['Datos', 'r']]),
    'Defensa en profundidad: si una capa falla, la siguiente sigue protegiendo los datos.');

  F('cs-atacantes', D.flow('Cyber Kill Chain', [['1 Reconoci-\nmiento', 'c'], ['2 Prepara-\nción', 'c'], ['3 Entrega', 'y'], ['4 Explotación', 'y'], ['5 Instalación', 'r'], ['6 Mando y\ncontrol', 'r'], ['7 Objetivos', 'v']], { gap: 22, minw: 84, h: 58 }),
    'Cortar cualquier eslabón detiene el ataque; MITRE ATT&CK detalla las técnicas de cada fase.');

  F('cs-ir', D.cycle('Ciclo de respuesta a incidentes (NIST)', [['Preparación', 'c'], ['Detección\ny análisis', 'y'], ['Contención', 'r'], ['Erradicación\ny recuperación', 'a'], ['Lecciones\naprendidas', 'v']], { r: 130, center: 'Respuesta a\nincidentes' }),
    'Las lecciones aprendidas alimentan la preparación del siguiente incidente.');

  F('cs-cripto', D.svg(680, 250, 'Cifrado simétrico frente a asimétrico', () =>
    D.txt(170, 18, 'Simétrico (AES)', 'big') + D.box(10, 40, 100, 44, 'Mensaje', 'c') + D.box(120, 40, 100, 44, '🔑 misma\nllave', 'y') + D.box(230, 40, 100, 44, 'Cifrado', 'v') + D.arrow(112, 62, 118, 62) + D.arrow(222, 62, 228, 62) +
    D.txt(170, 110, 'Rápido, pero ¿cómo compartes la llave?', 'muted small') +
    D.txt(510, 18, 'Asimétrico (RSA, ECC, ML-KEM)', 'big') + D.box(370, 40, 90, 44, 'Mensaje', 'c') + D.box(470, 40, 100, 44, 'Llave\npública', 'a') + D.box(580, 40, 90, 44, 'Cifrado', 'v') +
    D.txt(520, 110, 'Solo la llave privada lo abre', 'muted small') +
    D.box(150, 150, 380, 70, 'En la práctica (TLS): asimétrico para acordar\nuna llave de sesión + simétrico para los datos', 'a')),
  'Los sistemas reales combinan ambos: lo mejor de cada uno.');

  F('cs-auth', D.svg(640, 170, 'Factores de autenticación', () =>
    D.box(10, 20, 190, 80, 'Algo que sabes\ncontraseña, PIN', 'c') + D.box(225, 20, 190, 80, 'Algo que tienes\nllave FIDO2, teléfono', 'a') + D.box(440, 20, 190, 80, 'Algo que eres\nhuella, rostro', 'v') +
    D.txt(320, 130, 'MFA = combinar factores de tipos distintos.', 'big') + D.txt(320, 155, 'Las passkeys unen "tienes" + "eres/sabes" y no se pueden entregar a un sitio falso.', 'muted small')),
  'Dos contraseñas no son MFA: los factores deben ser de categorías distintas.');

  F('cs-social', D.flow('Anatomía de un phishing', [['Pretexto\n(urgencia,\nautoridad)', 'y'], ['Mensaje\nsuplantado', 'c'], ['Enlace o\nadjunto', 'r'], ['Página falsa\no malware', 'r'], ['Robo de\ncredenciales', 'v']], { gap: 30 }),
    'Cada paso deja señales: remitente, dominio, urgencia, petición inusual.');

  // ---------------- IoT, blockchain, OSINT, red oscura ----------------
  F('io-intro', D.flow('Capas de un sistema IoT', [['Sensores y\nactuadores', 'c'], ['Microcontrolador\n(ESP32)', 'v'], ['Pasarela /\nbroker MQTT', 'y'], ['Nube:\ndatos y reglas', 'a'], ['App y\npaneles', 'r']], { labels: ['GPIO', 'Wi-Fi/BLE', 'TLS', 'API'] }),
    'Cada salto es una superficie de ataque: dispositivo, red, nube y aplicación.');

  F('io-ot', D.stack('Modelo Purdue (simplificado)', [
    ['Nivel 5–4: red corporativa e internet', 'c', 'Correo, ERP, usuarios'],
    ['DMZ industrial', 'y', 'Historiadores, accesos remotos controlados'],
    ['Nivel 3: operaciones del sitio', 'v', 'Servidores de la planta'],
    ['Nivel 2: supervisión (SCADA, HMI)', 'a', 'Pantallas de operadores'],
    ['Nivel 1: control (PLC, RTU)', 'r', 'Controladores que mueven el proceso'],
    ['Nivel 0: proceso físico', '', 'Válvulas, motores, sensores'],
  ], { w: 340, side: 300, h: 36 }), 'Los ataques graves a la industria cruzan desde la red corporativa hacia los niveles bajos.');

  F('bc-que', D.svg(680, 190, 'Bloques encadenados por hashes', () => {
    let o = '';
    [['Bloque 100', '0000a3…', '0000f9…'], ['Bloque 101', '0000f9…', '00007c…'], ['Bloque 102', '00007c…', '0000b2…']].forEach(([t, p, h], i) => {
      const x0 = 10 + i * 230; o += D.box(x0, 20, 200, 130, '', 'a') + D.txt(x0 + 100, 40, t, 'big') + D.txt(x0 + 100, 70, 'anterior: ' + p, 'small mono') + D.txt(x0 + 100, 94, 'transacciones…', 'muted small') + D.txt(x0 + 100, 122, 'hash: ' + h, 'small mono');
      if (i < 2) o += D.arrow(x0 + 202, 122, x0 + 228, 70);
    });
    return o + D.txt(340, 176, 'Cambiar un dato cambia su hash y rompe todos los enlaces siguientes.', 'muted small');
  }), 'Cada bloque incluye el hash del anterior: por eso alterar el pasado es evidente.');

  F('os-intro', D.cycle('Ciclo de inteligencia', [['Planificación', 'c'], ['Recolección', 'y'], ['Procesamiento', 'v'], ['Análisis', 'a'], ['Difusión', 'r']], { r: 120, center: 'Pregunta\nconcreta' }),
    'Sin una pregunta clara, la recolección se vuelve acumulación de datos.');

  F('dw-tor', D.svg(680, 200, 'Enrutamiento cebolla de Tor', () =>
    D.box(10, 70, 100, 56, 'Tú', 'c') + D.box(160, 70, 110, 56, 'Guardia\n(conoce tu IP)', 'a') + D.box(320, 70, 110, 56, 'Intermedio\n(no sabe nada)', 'v') + D.box(480, 70, 110, 56, 'Salida\n(ve el destino)', 'y') + D.box(620, 74, 50, 48, 'Sitio', 'r') +
    D.arrow(112, 98, 156, 98, '3 capas') + D.arrow(272, 98, 316, 98, '2 capas') + D.arrow(432, 98, 476, 98, '1 capa') + D.arrow(592, 98, 616, 98) +
    D.txt(340, 160, 'Ningún nodo conoce a la vez quién eres y adónde vas.', 'big') + D.txt(340, 184, 'Con HTTPS, el nodo de salida tampoco ve el contenido.', 'muted small')),
  'Cada nodo quita una capa de cifrado, como pelar una cebolla.');

  F('dw-capas', D.svg(560, 290, 'Superficial, profunda y oscura', () =>
    `<polygon points="200,20 360,20 400,80 160,80" class="ice a"/>` + D.txt(280, 50, 'Web superficial (indexada)', 'small') +
    `<line x1="20" y1="84" x2="540" y2="84" class="water"/>` + D.txt(500, 76, 'buscadores', 'muted small') +
    `<polygon points="160,90 400,90 470,220 90,220" class="ice c"/>` + D.txt(280, 150, 'Web profunda: correo, banca,\nintranets, bases con login\n(la gran mayoría, y es legal)', 'small') +
    `<polygon points="90,226 470,226 420,280 140,280" class="ice r"/>` + D.txt(280, 254, 'Red oscura: redes como Tor (.onion)', 'small')),
  'La web profunda no es "peligrosa": es todo lo que requiere iniciar sesión.');

  // ---------------- Cuántica, IA, Python ----------------
  F('qc-amenaza', D.svg(660, 170, 'Cosechar ahora, descifrar después', () =>
    `<line x1="20" y1="80" x2="640" y2="80" class="bus"/>` + D.box(30, 30, 160, 44, 'Hoy: se graba\ntráfico cifrado', 'y') + D.box(250, 30, 170, 44, 'Los datos siguen\nvaliosos años', 'c') + D.box(470, 30, 170, 44, 'Futuro: computadora\ncuántica los abre', 'r') +
    D.txt(330, 115, 'Si tus datos deben seguir secretos más tiempo del que falta para la amenaza cuántica,', 'small') + D.txt(330, 135, 'la migración post-cuántica ya es urgente (teorema de Mosca).', 'small')),
  'Por eso TLS ya usa intercambio híbrido con ML-KEM en los navegadores principales.');

  F('ia-pipeline', D.flow('Ciclo de vida de un sistema de IA', [['Problema y\nmétrica', 'c'], ['Datos:\nrecolectar y\netiquetar', 'y'], ['Entrenar y\nvalidar', 'v'], ['Evaluar\n(sesgos,\nseguridad)', 'r'], ['Desplegar', 'a'], ['Monitorear\ny reentrenar', 'c']], { gap: 26, minw: 92, h: 70 }),
    'La mayor parte del trabajo está en los datos y en vigilar el modelo después de desplegarlo.');

  F('py-sockets', D.seq('Llamadas de sockets TCP', ['Servidor', 'Cliente'], [
    [0, 0, 'socket() → bind(127.0.0.1, 9000) → listen()', 'c'], [1, 1, 'socket()', 'c'], [1, 0, 'connect() → saludo TCP', 'a'], [0, 0, 'accept() devuelve un socket nuevo', 'a'],
    [1, 0, 'sendall(b"hola")', 'v'], [0, 1, 'recv() → sendall(respuesta)', 'v'], [1, 0, 'close()', 'y'],
  ], { cw: 340, step: 40 }), 'El servidor escucha en un puerto; cada cliente que se conecta obtiene su propio socket.');
})();
