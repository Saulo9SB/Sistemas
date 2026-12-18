/* Sección: Red profunda y red oscura (informativo) */
(function () {
  const { code, box, table, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'darkweb', icon: '🧅', title: 'Red profunda y red oscura', short: 'Red profunda y oscura', group: 'Seguridad', color: '#8b5cf6',
    desc: 'Qué son la web superficial, la profunda y la oscura; cómo funciona Tor y el enrutamiento cebolla; usos legítimos, mercados desmantelados, foros de ransomware e inteligencia de amenazas. Enfoque informativo.',
    lessons: [
      {
        id: 'dw-capas', lvl: 1, t: 'Superficial, profunda y oscura: tres cosas distintas',
        html: `${table(['Capa', 'Qué es', 'Ejemplos', '¿Es ilegal?'], [
          ['Web superficial', 'Lo que indexan los buscadores', 'Noticias, Wikipedia, blogs', 'No'],
          ['<b>Web profunda</b> (deep web)', 'Todo lo que <b>no</b> indexan los buscadores: detrás de un inicio de sesión, formularios o configuraciones de privacidad. Es la gran mayoría del contenido web.', 'Tu correo, tu banca en línea, expedientes médicos, intranets, bases académicas de pago', 'No: la usas todos los días'],
          ['<b>Red oscura</b> (dark web)', 'Servicios en redes superpuestas que requieren software especial y ocultan la ubicación del servidor y del usuario', 'Sitios <code>.onion</code> en Tor, servicios en I2P', 'Usar Tor es legal en la mayoría de países; lo ilegal es lo que se hace'],
        ])}
        ${box('warn', 'Mito frecuente', '<p>"La deep web es el 90 % de internet y está llena de crimen" mezcla dos conceptos. La web profunda es enorme pero aburrida (tu bandeja de correo). La red oscura es pequeña: unos pocos miles de servicios .onion activos, de los que una parte son legítimos.</p>')}
        ${cards([['Usos legítimos', 'Periodistas y fuentes (SecureDrop), activistas en países con censura, víctimas de violencia, investigadores, ciudadanos que buscan privacidad.'], ['Medios con versión .onion', 'BBC, The New York Times, ProPublica, Deutsche Welle y otros publican sus sitios en Tor para lectores censurados.'], ['Empresas', 'Facebook/Meta tiene dirección .onion desde 2014; DuckDuckGo también.'], ['Usos criminales', 'Mercados de drogas y datos robados, foros de hacking, sitios de filtración de grupos de ransomware.']])}`,
        q: { p: 'Tu bandeja de correo electrónico pertenece a…', o: ['La red oscura', 'La web profunda', 'La web superficial', 'Ninguna'], a: 1, e: 'No está indexada por buscadores y requiere iniciar sesión: es web profunda, perfectamente legal.' },
      },
      {
        id: 'dw-tor', lvl: 2, era: 'medio', t: 'Cómo funciona Tor: el enrutamiento cebolla',
        html: `<p><b>Tor</b> (The Onion Router) nació de una investigación del Laboratorio de Investigación Naval de EE. UU. en los años 90; desde 2006 lo mantiene el Tor Project, una organización sin fines de lucro. Hoy tiene unos 7 000 relés voluntarios y millones de usuarios diarios.</p>
        ${diagram(`Tú ──[cifrado 3 capas]──► Relé de entrada ──[2 capas]──► Relé intermedio ──[1 capa]──► Relé de salida ──► sitio web normal
     (Tor Browser)          (ve tu IP, no el destino)   (no ve ni origen ni destino)   (ve el destino, no tu IP)

Cada relé "pela" una capa de cifrado: ninguno conoce a la vez quién eres y adónde vas.`, 'Circuito de Tor hacia un sitio normal')}
        ${diagram(`Tú ─► 3 relés ─► [punto de encuentro] ◄─ 3 relés ◄─ Servicio .onion
Ninguno conoce la IP del otro. La dirección .onion (56 caracteres en v3) es derivada de la llave pública
del servicio: el nombre mismo autentica al servidor.`, 'Servicios onion: anonimato en ambos lados')}
        ${table(['Limitación', 'Explicación'], [['El relé de salida ve el tráfico', 'Si el sitio no usa HTTPS, el relé de salida puede leerlo'], ['Correlación de tráfico', 'Un adversario que observe la entrada y la salida a la vez puede correlacionar tiempos y volúmenes'], ['Errores del usuario', 'Iniciar sesión con tu cuenta real, abrir documentos descargados fuera de Tor, instalar complementos'], ['Fallas del navegador', 'Vulnerabilidades explotadas para revelar la IP real (así se desanonimizó a usuarios en algunas operaciones policiales)'], ['Bloqueo', 'Algunos países bloquean Tor; existen "puentes" y transportes (obfs4, Snowflake) para eludirlo']])}
        ${box('noticia', 'Cómo caen los operadores (casi nunca por romper Tor)', '<p>Los grandes casos policiales se resolvieron por <b>errores operativos</b> y rastros fuera de Tor: un correo personal usado en un foro antiguo, servidores mal configurados que filtraban su IP real, rastreo de criptomonedas hasta exchanges con identidad verificada y la infiltración de foros por agentes encubiertos.</p>')}
        ${box('cruce', 'Otras redes', `<p><b>I2P</b> (red interna con enrutamiento "ajo"), <b>Freenet/Hyphanet</b> (almacenamiento distribuido) y redes de mensajería como <b>Session</b> o <b>Briar</b>. Las VPN comerciales son otra cosa: ocultan tu IP al sitio, pero el proveedor de la VPN ve todo.</p>`)}`,
        q: { p: 'En un circuito de Tor hacia un sitio normal, ¿qué relé conoce tu IP real?', o: ['El de salida', 'El intermedio', 'El de entrada', 'Ninguno lo sabe nunca'], a: 2, e: 'El relé de entrada ve tu IP, pero no sabe a qué sitio vas; el de salida ve el destino, pero no tu IP.' },
      },
      {
        id: 'dw-mercados', lvl: 2, t: 'Historia de los mercados y foros (y su caída)',
        html: `${tl([
          ['2011–2013', 'Silk Road', 'El primer gran mercado en Tor con pagos en bitcoin. Su creador, Ross Ulbricht ("Dread Pirate Roberts"), fue detenido en 2013 en una biblioteca de San Francisco y condenado a cadena perpetua en 2015; recibió un indulto presidencial en enero de 2025. Se le identificó en parte por mensajes antiguos en foros con su correo real.'],
          ['2017', 'AlphaBay y Hansa (Operación Bayonet)', 'El FBI cerró AlphaBay; la policía neerlandesa había tomado en secreto Hansa y la operó semanas, recolectando datos de los usuarios que huían hacia allí.'],
          ['2019', 'Wall Street Market', 'Desmantelado en una operación de Alemania, EE. UU. y Europol.'],
          ['2022', 'Hydra', 'El mayor mercado en ruso (más del 80 % de las ventas de la red oscura según Chainalysis), cerrado por Alemania con incautación de servidores y bitcoin.'],
          ['2023', 'Genesis Market', 'Vendía "identidades digitales" robadas por malware (cookies, huellas del navegador). Cerrado en la Operación Cookie Monster, con más de 100 detenciones.'],
          ['2023–2025', 'BreachForums', 'Foro de compraventa de bases de datos robadas: incautado y reaparecido varias veces; sus administradores fueron detenidos en EE. UU. y Francia.'],
          ['2024', 'LockBit (Operación Cronos)', 'La policía tomó el sitio de filtraciones del grupo de ransomware y lo usó para publicar información del propio grupo.'],
          ['2025', 'Operaciones RapTor y Archetyp', 'Europol y el FBI coordinaron detenciones de cientos de vendedores y el cierre de Archetyp Market, uno de los mercados de drogas más antiguos.'],
        ])}
        ${box('tip', 'El patrón', '<p>Ningún mercado dura para siempre: caen por operaciones policiales, por estafas de salida ("exit scams": los administradores desaparecen con el dinero) o por ataques de competidores. La red oscura es un entorno donde los propios criminales se estafan entre sí constantemente.</p>')}`,
        q: { p: '¿Qué hizo especial a la operación contra Hansa en 2017?', o: ['Rompieron el cifrado de Tor', 'La policía operó el mercado en secreto para identificar a los usuarios que llegaban de AlphaBay', 'Lo cerraron en un día', 'Lo compraron'], a: 1, e: 'Fue una operación de engaño coordinada: al cerrar AlphaBay, los usuarios migraron a un mercado ya controlado por la policía.' },
      },
      {
        id: 'dw-cti', lvl: 3, era: 'ahora', t: 'Red oscura e inteligencia de amenazas',
        html: `<p>Los equipos de inteligencia de amenazas (CTI) vigilan la red oscura y canales de mensajería para <b>enterarse antes</b> de que algo afecte a su organización. Lo hacen empresas especializadas con procesos legales y de seguridad estrictos.</p>
        ${table(['Qué se vigila', 'Por qué importa'], [['Sitios de filtración de grupos de ransomware', 'Saber si tu empresa o un proveedor aparece como víctima'], ['Ventas de accesos iniciales', 'Un "broker" vende acceso VPN o RDP a una empresa: hay tiempo para cerrarlo antes del ransomware'], ['Registros de infostealers ("logs")', 'Credenciales y cookies de empleados robadas por malware en equipos personales'], ['Bases de datos filtradas', 'Correos y contraseñas para reutilización'], ['Menciones de la marca, ejecutivos, dominios', 'Planificación de ataques o fraudes'], ['Herramientas y exploits en venta', 'Anticipar qué vulnerabilidades se van a explotar']])}
        ${box('noticia', 'Mensajería como nuevo foro', '<p>Desde 2020 gran parte de la compraventa criminal migró a canales de Telegram y otras plataformas de mensajería por su facilidad de uso. En 2024, tras la detención en Francia del fundador de Telegram, la plataforma empezó a entregar datos a autoridades con más frecuencia y parte de la actividad se movió a otras aplicaciones.</p>')}
        ${box('warn', 'Si trabajas en esto: reglas', ul(['Nunca compres datos ni accesos, ni siquiera "para comprobar": financias el delito y puede ser ilegal.', 'Entorno aislado (máquina virtual dedicada, sin datos personales).', 'Política y respaldo legal de tu organización.', 'Cuidado con descargar archivos: suelen contener malware dirigido a investigadores.', 'Para aprender, lee los informes públicos de CTI en lugar de navegar foros criminales.']))}
        ${box('cruce', 'Cruce', `<p>El rastreo de pagos en criptomonedas de estos mercados se explica en ${x('blockchain', 'Blockchain')}; la metodología de investigación en ${x('osint', 'OSINT')}; los grupos de ransomware en ${x('ciberseguridad', 'Ciberseguridad')}.</p>`)}`,
        q: { p: '¿Por qué interesa a un defensor detectar la venta de un "acceso inicial" a su empresa?', o: ['Para comprarlo', 'Porque suele preceder a un ataque de ransomware y da tiempo para cerrar ese acceso', 'No interesa', 'Para denunciar a Tor'], a: 1, e: 'Los brokers venden accesos que luego usan los grupos de ransomware; detectarlo a tiempo permite revocar credenciales y cerrar la vía.' },
      },
      {
        id: 'dw-privacidad', lvl: 2, era: 'ahora', t: 'Privacidad y anonimato para personas comunes',
        html: `<p>Entender estas redes también sirve para proteger tu privacidad legítima.</p>
        ${table(['Necesidad', 'Herramienta', 'Qué protege y qué no'], [['Navegar sin que tu proveedor vea qué sitios visitas', 'HTTPS + DNS cifrado (DoH), o una VPN confiable', 'La VPN ve lo que tu proveedor dejaría de ver: eliges en quién confiar'], ['Anonimato fuerte frente a sitios y redes', 'Tor Browser', 'No te protege si inicias sesión con tu identidad'], ['Mensajería privada', 'Signal (cifrado de extremo a extremo, con protocolo post-cuántico PQXDH desde 2023)', 'Protege el contenido; el teléfono desbloqueado sigue siendo un riesgo'], ['Sistema operativo amnésico', 'Tails (arranca desde USB y no deja rastro)', 'Para periodistas y situaciones de alto riesgo'], ['Reducir rastreo publicitario', 'Bloqueadores (uBlock Origin), navegadores con protección (Firefox, Brave)', 'No es anonimato, es menos rastreo']])}
        ${box('tip', 'Modelo de amenazas personal', '<p>Pregúntate: ¿de quién me protejo? (un anunciante, un ex, un ladrón de cuentas, un gobierno) y ¿qué estoy dispuesto a sacrificar en comodidad? La respuesta define si basta con un gestor de contraseñas y MFA, o necesitas Tor y Tails. La guía gratuita <i>Surveillance Self-Defense</i> de la EFF (en español) es excelente para esto.</p>')}`,
        q: { p: 'Si usas Tor Browser pero inicias sesión en tu cuenta personal de una red social, ¿qué ocurre?', o: ['Sigues siendo anónimo', 'La red social sabe que eres tú, aunque no vea tu IP real', 'Tor se apaga', 'Nada cambia'], a: 1, e: 'Tor oculta tu IP, no tu identidad si tú mismo la revelas.' },
      },
    ],
  });
})();
