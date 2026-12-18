/* Sección: Arquitectura de software y de seguridad */
(function () {
  const { code, box, table, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'arquitectura', icon: '🏛️', title: 'Arquitectura de software y de seguridad', short: 'Arquitectura', group: 'Sistemas', color: '#c084fc',
    desc: 'Monolitos, microservicios, eventos y APIs; OAuth/OIDC y JWT; principios de seguridad por diseño, modelado de amenazas STRIDE, Zero Trust y arquitectura de seguridad empresarial.',
    lessons: [
      {
        id: 'ar-intro', lvl: 1, t: 'Qué es arquitectura y por qué decide la seguridad',
        html: `<p>La <b>arquitectura</b> son las decisiones difíciles de cambiar: cómo se divide un sistema, cómo se comunican sus partes, dónde viven los datos y quién confía en quién. Un error de arquitectura no se arregla con un parche: hay que rediseñar.</p>
        ${diagram(`[Cliente: web / móvil]
        │ HTTPS
[Capa de presentación]   ← interfaz
        │
[Capa de negocio / API]  ← reglas, permisos
        │
[Capa de datos]          ← bases de datos, archivos
   Cada flecha es una "frontera de confianza": ahí se valida, autentica y cifra.`, 'Arquitectura en capas')}
        ${table(['Atributo de calidad', 'Pregunta'], [['Seguridad', '¿Resiste ataques? ¿Protege datos?'], ['Disponibilidad', '¿Sigue funcionando si algo falla?'], ['Escalabilidad', '¿Aguanta 10× usuarios?'], ['Mantenibilidad', '¿Se puede cambiar sin romper?'], ['Observabilidad', '¿Sabemos qué está pasando?'], ['Costo', '¿Cuánto cuesta operar?']])}
        ${box('tip', 'Frontera de confianza', '<p>Es el concepto más importante de esta sección: cualquier punto donde un dato pasa de una zona menos confiable a otra más confiable (del navegador a tu API, de internet a tu red, de un proveedor a tu sistema). En cada frontera se debe <b>autenticar, autorizar, validar y registrar</b>.</p>')}`,
        q: { p: '¿Qué se debe hacer en cada frontera de confianza?', o: ['Nada', 'Autenticar, autorizar, validar y registrar', 'Solo comprimir', 'Solo cachear'], a: 1, e: 'Las fronteras son donde los datos no confiables entran; ahí se aplican los controles.' },
      },
      {
        id: 'ar-estilos', lvl: 2, era: 'ahora', t: 'Monolito, microservicios, eventos y serverless',
        html: `${table(['Estilo', 'Ventajas', 'Desventajas', 'Implicaciones de seguridad'], [
          ['Monolito', 'Simple de desarrollar, desplegar y depurar', 'Difícil de escalar por partes; un cambio obliga a desplegar todo', 'Pocas fronteras internas: una falla da acceso a todo el proceso'],
          ['Monolito modular', 'Lo mejor de ambos para muchos equipos', 'Requiere disciplina', 'Módulos con interfaces claras'],
          ['Microservicios', 'Equipos y despliegues independientes, escala por servicio', 'Complejidad operativa, red, observabilidad', 'Muchas APIs internas que autenticar (mTLS, tokens), más superficie, secretos por servicio'],
          ['Orientado a eventos', 'Desacoplado, asíncrono (Kafka, RabbitMQ, SQS)', 'Difícil seguir el flujo', 'Validar mensajes, controlar quién publica y consume'],
          ['Serverless', 'Sin servidores que parchear, pago por uso', 'Arranques en frío, dependencia del proveedor', 'Permisos IAM por función, inyección por eventos'],
        ])}
        ${box('tip', 'Consejo de arquitecto', '<p>Empieza con un monolito bien modularizado y extrae microservicios solo cuando un equipo o una carga lo justifique. Muchas empresas volvieron de microservicios a monolitos al ver el costo de operar decenas de servicios.</p>')}
        ${box('cruce', 'Cruce', `<p>Los microservicios corren en contenedores orquestados por Kubernetes (${x('devops', 'DevOps')}) y se comunican a través de proxies y gateways (${x('servidores', 'Servidores')}).</p>`)}`,
        q: { p: '¿Qué reto de seguridad aumenta al pasar de monolito a microservicios?', o: ['Ninguno', 'Muchas más comunicaciones de red internas que autenticar y cifrar', 'Menos APIs', 'No hay secretos'], a: 1, e: 'Cada llamada entre servicios es una frontera; se resuelve con mTLS, tokens de servicio y políticas.' },
      },
      {
        id: 'ar-api', lvl: 2, era: 'ahora', t: 'APIs, OAuth 2.0, OpenID Connect y JWT',
        html: `${table(['Estilo de API', 'Características'], [['REST', 'Recursos y verbos HTTP (GET, POST, PUT, DELETE), JSON. El más común.'], ['GraphQL', 'Un endpoint; el cliente pide exactamente los campos. Cuidado con consultas costosas y la introspección en producción.'], ['gRPC', 'Binario (Protocol Buffers) sobre HTTP/2; rápido entre microservicios.'], ['Webhooks', 'El servidor avisa a otro por HTTP cuando ocurre algo. Verificar firma HMAC.'], ['WebSockets', 'Canal bidireccional permanente (chats, tiempo real).']])}
        <h3>Autenticación vs autorización</h3>
        <p><b>Autenticación</b>: ¿quién eres? <b>Autorización</b>: ¿qué puedes hacer? OAuth 2.0 resuelve la segunda (delegar permisos); <b>OpenID Connect</b> (OIDC) añade la primera encima.</p>
        ${diagram(`Usuario   App (cliente)        Servidor de autorización (Google, Entra, Okta, Keycloak)     API
  │──clic "Entrar con…"──►│
  │◄──redirige────────────│──► /authorize?client_id&scope=openid&code_challenge (PKCE) ─►│
  │──inicia sesión + MFA y acepta permisos───────────────────────────────────────────►│
  │◄──vuelve con un "code" de un solo uso────────────────────────────────────────────│
                          │──► /token (code + code_verifier) ──►│
                          │◄── access_token (+ id_token, refresh_token) ──│
                          │──► GET /datos  Authorization: Bearer <access_token> ───────────────────►│`, 'Flujo de código de autorización con PKCE (el recomendado hoy)')}
        ${code('text', `eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOiJhbmEiLCJyb2wiOiJ1c2VyIiwiZXhwIjoxNzk...} . firma
   └ cabecera (algoritmo)                └ datos (claims): sub, rol, exp, aud, iss            └ firma
Ojo: la parte central solo está en base64: CUALQUIERA puede leerla. No pongas secretos en un JWT.`, 'Anatomía de un JWT')}
        ${box('ataque', 'Fallos clásicos con tokens (para reconocerlos)', ul(['Aceptar tokens con algoritmo <code>none</code> o confundir algoritmos (firmar con la llave pública como si fuera secreto HMAC).', 'No verificar <code>exp</code>, <code>aud</code> o <code>iss</code>.', 'Guardar tokens en <code>localStorage</code> donde cualquier XSS los lee.', 'Tokens de larga duración sin forma de revocarlos.', 'Redirecciones abiertas en el flujo OAuth que filtran el código.']))}
        ${box('defensa', 'Buenas prácticas', ul(['Usar bibliotecas probadas; fijar el algoritmo esperado al verificar.', 'Tokens de acceso de vida corta (5–15 min) + refresh token rotativo.', 'PKCE siempre, incluso en apps de servidor (OAuth 2.1).', 'Autorización a nivel de objeto en cada endpoint (evita BOLA/IDOR).', 'Límites de tasa y cuotas por cliente.']))}`,
        q: { p: '¿Por qué no se deben poner secretos dentro de un JWT?', o: ['Porque es lento', 'Porque su contenido solo está codificado en base64 y cualquiera puede leerlo', 'Porque se borra', 'Porque es ilegal'], a: 1, e: 'La firma garantiza integridad, no confidencialidad. Para ocultar datos se usaría JWE (cifrado), pero lo normal es no incluir secretos.' },
      },
      {
        id: 'ar-principios', lvl: 2, era: 'antes', t: 'Principios de seguridad por diseño (de 1975 a hoy)',
        html: `<p>En 1975 Jerome Saltzer y Michael Schroeder publicaron <i>The Protection of Information in Computer Systems</i>. Sus principios siguen siendo la base de toda arquitectura segura:</p>
        ${table(['Principio', 'Significado', 'Ejemplo hoy'], [
          ['Economía del mecanismo', 'Diseños simples: menos código, menos errores', 'WireGuard (~4 000 líneas) frente a VPN clásicas'],
          ['Valores seguros por defecto (fail-safe defaults)', 'Negar salvo permiso explícito', 'Firewall default deny, buckets privados por defecto'],
          ['Mediación completa', 'Verificar cada acceso, siempre', 'Autorización en cada petición de la API, no solo al iniciar sesión'],
          ['Diseño abierto', 'La seguridad no depende de que el diseño sea secreto (principio de Kerckhoffs)', 'AES y TLS son públicos; el secreto es la llave'],
          ['Separación de privilegios', 'Requerir más de una condición o persona', 'MFA; aprobación de dos personas para pagos o despliegues'],
          ['Mínimo privilegio', 'Solo los permisos necesarios', 'IAM mínimo, servicios sin root'],
          ['Mínimo mecanismo común', 'Compartir lo menos posible entre usuarios', 'Aislamiento entre clientes (multi-tenant)'],
          ['Aceptación psicológica', 'Si es incómodo, la gente lo evitará', 'Passkeys: más seguras y más fáciles que contraseñas'],
        ])}
        ${cards([['Defensa en profundidad', 'Varias capas independientes: si una falla, otra detiene o detecta.'], ['Asumir la brecha (assume breach)', 'Diseña como si el atacante ya estuviera dentro: segmenta, registra, limita.'], ['Seguridad desde el diseño y por defecto', 'Iniciativa Secure by Design de CISA (2023): los fabricantes deben entregar productos seguros sin que el cliente tenga que configurarlos.'], ['Reducir la superficie de ataque', 'Lo que no existe no se puede atacar: quita funciones, puertos y dependencias.']])}`,
        q: { p: 'Según el principio de "diseño abierto", ¿de qué debe depender la seguridad de un sistema?', o: ['De que nadie conozca el algoritmo', 'Del secreto de las llaves, no del secreto del diseño', 'De la suerte', 'Del precio'], a: 1, e: 'Es el principio de Kerckhoffs (1883): un sistema debe ser seguro aunque el enemigo conozca todo excepto la llave.' },
      },
      {
        id: 'ar-amenazas', lvl: 3, t: 'Modelado de amenazas con STRIDE',
        html: `<p>El <b>modelado de amenazas</b> responde cuatro preguntas (Adam Shostack): <b>¿Qué estamos construyendo? ¿Qué puede salir mal? ¿Qué vamos a hacer al respecto? ¿Lo hicimos bien?</b> Se hace en el diseño, cuando arreglar es barato.</p>
        ${table(['STRIDE', 'Amenaza', 'Propiedad violada', 'Control típico'], [
          ['<b>S</b>poofing', 'Suplantar identidad', 'Autenticación', 'MFA, certificados, firmas'],
          ['<b>T</b>ampering', 'Alterar datos', 'Integridad', 'Firmas, hashes, controles de acceso'],
          ['<b>R</b>epudiation', 'Negar haber hecho algo', 'No repudio', 'Registros de auditoría firmados'],
          ['<b>I</b>nformation disclosure', 'Filtrar información', 'Confidencialidad', 'Cifrado, mínimo privilegio'],
          ['<b>D</b>enial of service', 'Dejar sin servicio', 'Disponibilidad', 'Límites de tasa, redundancia, CDN'],
          ['<b>E</b>levation of privilege', 'Obtener más permisos', 'Autorización', 'Validación, sandbox, mínimo privilegio'],
        ])}
        ${diagram(`  [Usuario] ──(1) HTTPS──► ┃ [API de pagos] ──(2)──► [(BD pagos)]
     externo               ┃       │
                frontera ──┃       └──(3) webhook──► [Proveedor de pagos externo]
Amenazas STRIDE por flujo:
 (1) S: robo de sesión → MFA, cookies seguras · T: alterar el monto → validar en servidor · D: abuso → rate limit
 (2) I: SQLi expone tarjetas → parametrizar, tokenizar · E: usuario de BD con permisos de admin → mínimo privilegio
 (3) S: webhook falso "pago aprobado" → verificar firma HMAC y origen · R: disputas → registro firmado`, 'Ejemplo: diagrama de flujo de datos de un sistema de pagos')}
        ${box('tip', 'Herramientas', ul(['OWASP Threat Dragon y Microsoft Threat Modeling Tool (gratuitas).', 'Árboles de ataque: el objetivo del atacante arriba, las formas de lograrlo como ramas.', 'LINDDUN para amenazas de privacidad; PASTA para un enfoque orientado a riesgo de negocio.', 'MITRE ATT&amp;CK para basar las amenazas en técnicas reales observadas.']))}
        ${box('cruce', 'Cruce', `<p>Aplica STRIDE a un dispositivo de ${x('iot', 'IoT')} o a un contrato inteligente de ${x('blockchain', 'Blockchain')}: verás que las categorías funcionan igual.</p>`)}`,
        q: { p: 'Un webhook falso que dice "pago aprobado" es, en STRIDE, una amenaza de…', o: ['Denial of service', 'Spoofing (suplantación)', 'Repudiation', 'Information disclosure'], a: 1, e: 'Alguien se hace pasar por el proveedor de pagos; se mitiga verificando la firma del webhook.' },
      },
      {
        id: 'ar-zerotrust', lvl: 3, era: 'ahora', t: 'Zero Trust: nunca confiar, siempre verificar',
        html: `<p>El modelo clásico de "castillo y foso" confiaba en todo lo que estaba dentro de la red. Con nube, móviles y trabajo remoto ya no hay un "dentro". <b>Zero Trust</b> evalúa cada acceso según identidad, dispositivo y contexto, sin importar desde dónde llega.</p>
        ${tl([['2004', 'Jericho Forum', 'Propone la "desperimetrización".'], ['2010', 'John Kindervag (Forrester) acuña "Zero Trust"', ''], ['2014', 'Google publica BeyondCorp', 'Tras la Operación Aurora (2009–2010), Google eliminó la VPN: cada empleado accede a cada aplicación según su identidad y el estado de su dispositivo.'], ['2020', 'NIST SP 800-207', 'Define la arquitectura Zero Trust de referencia.'], ['2021–2022', 'Orden ejecutiva 14028 y memorando M-22-09 en EE. UU.', 'Obliga a las agencias federales a migrar a Zero Trust.']])}
        ${diagram(`Sujeto (usuario + dispositivo) ──► [PEP: punto de aplicación de política] ──► Recurso
                                           ▲
                                 [PDP: motor de decisión]
     señales: identidad + MFA · salud del dispositivo (EDR, parches) · ubicación · hora · riesgo
     del comportamiento · sensibilidad del recurso  →  permitir / pedir más verificación / denegar`, 'Componentes según NIST SP 800-207')}
        ${table(['Pilar (modelo CISA)', 'Controles'], [['Identidad', 'SSO, MFA resistente a phishing, acceso condicional'], ['Dispositivos', 'Inventario, EDR, cumplimiento antes de dar acceso'], ['Redes', 'Microsegmentación, cifrado interno, ZTNA en lugar de VPN'], ['Aplicaciones y cargas', 'Autorización por petición, mTLS entre servicios'], ['Datos', 'Clasificación, cifrado, DLP'], ['Visibilidad y automatización', 'SIEM/SOAR, análisis continuo']])}
        ${box('warn', 'Zero Trust no es un producto', '<p>Es una estrategia que se implementa por etapas. Si alguien te vende "Zero Trust en una caja", te está vendiendo una pieza (normalmente ZTNA o un IdP).</p>')}`,
        q: { p: '¿Qué empresa popularizó Zero Trust al eliminar su VPN con el proyecto BeyondCorp?', o: ['Microsoft', 'Google', 'Apple', 'Meta'], a: 1, e: 'Google publicó BeyondCorp en 2014 tras los ataques de la Operación Aurora.' },
      },
      {
        id: 'ar-empresa', lvl: 3, era: 'ahora', t: 'Arquitectura de seguridad empresarial y marcos de referencia',
        html: `${diagram(`  GOBIERNO: políticas · riesgos · cumplimiento (NIST CSF 2.0, ISO 27001, CIS Controls)
 ┌───────────────────────────────────────────────────────────────────────────┐
 │ Identidad: IdP + MFA + PAM        │ Endpoints: EDR/XDR, parches, MDM          │
 │ Red: NGFW, segmentación, ZTNA, DNS│ Nube: CSPM/CNAPP, IAM mínimo              │
 │ Aplicaciones: SDLC seguro, WAF    │ Datos: clasificación, cifrado, DLP, backup│
 └───────────────────────────────────────────────────────────────────────────┘
  DETECCIÓN Y RESPUESTA: registros → SIEM → SOC (analistas) → SOAR (automatización) → IR
  PERSONAS: concienciación, simulacros de phishing, cultura`, 'Capas de una arquitectura de seguridad')}
        ${table(['Marco', 'Para qué sirve'], [
          ['NIST CSF 2.0 (2024)', 'Seis funciones: <b>Gobernar</b>, Identificar, Proteger, Detectar, Responder, Recuperar. El lenguaje común con la dirección.'],
          ['ISO/IEC 27001:2022', 'Sistema de gestión certificable; 93 controles en el Anexo A.'],
          ['CIS Controls v8.1', '18 controles priorizados con grupos de implementación (IG1 es el mínimo para cualquier organización).'],
          ['MITRE ATT&amp;CK', 'Catálogo de tácticas y técnicas reales de atacantes: para detectar y probar defensas.'],
          ['MITRE D3FEND', 'El catálogo equivalente de técnicas defensivas.'],
          ['NIST SP 800-53', 'Catálogo exhaustivo de controles (gobierno de EE. UU. y referencia global).'],
          ['PCI DSS 4.0', 'Obligatorio para quien procesa tarjetas.'],
          ['Regulación', 'GDPR (UE), NIS2 (UE, 2024), DORA (finanzas UE, 2025), Ley Federal de Protección de Datos Personales (México, nueva ley 2025), HIPAA (salud, EE. UU.).'],
        ])}
        ${box('tip', 'Si solo pudieras hacer 8 cosas (impacto real contra ransomware)', ol(['MFA resistente a phishing en correo, VPN y administración.', 'Parchear lo expuesto a internet en días.', 'EDR en todos los equipos y servidores.', 'Copias inmutables probadas.', 'Eliminar privilegios de administrador local y proteger AD.', 'Segmentar la red.', 'Registros centralizados con alertas revisadas.', 'Plan de respuesta ensayado.']))}
        ${box('cruce', 'Cruce', `<p>El funcionamiento del SOC, MITRE ATT&amp;CK y la respuesta a incidentes en la práctica: ${x('ciberseguridad', 'Ciberseguridad')}.</p>`)}`,
        q: { p: '¿Qué función nueva añadió el NIST CSF 2.0 en 2024?', o: ['Detectar', 'Gobernar', 'Recuperar', 'Proteger'], a: 1, e: 'Gobernar (Govern) pone la estrategia, los roles y la gestión de riesgos de ciberseguridad en el centro.' },
      },
    ],
  });
})();
