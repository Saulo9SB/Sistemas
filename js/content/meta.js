/* Metadatos de cada capítulo: objetivos, requisitos previos, analogía, resumen, fuentes primarias y horas estimadas */
(function () {
  const M = (id, o) => (CA.meta[id] = o);

  M('bases', {
    horas: 3, pre: [],
    analogia: 'Una computadora es una cocina: la CPU es el cocinero, la RAM la mesa de trabajo, el disco la despensa, el sistema operativo el jefe de cocina que reparte turnos, y los programas son las recetas.',
    obj: ['Explicar qué hacen CPU, RAM, almacenamiento y E/S.', 'Convertir entre binario, decimal y hexadecimal.', 'Distinguir kernel, procesos y privilegios.', 'Saber cómo un error de programación se vuelve vulnerabilidad.', 'Describir el viaje de una petición por internet.', 'Usar la terminal y montar un laboratorio aislado.'],
    resumen: ['Todo son bits interpretados: números, texto, imágenes y llaves.', 'El kernel controla el hardware; los programas le piden permiso con llamadas al sistema.', 'Las vulnerabilidades nacen de confiar en datos sin validarlos.', 'Internet es una red de redes física: DNS, routers, BGP, cables submarinos y TLS.', 'Practica solo en entornos aislados y propios.'],
    fuentes: [['How Computers Work (Code.org / Khan Academy)', 'https://www.khanacademy.org/computing/computer-science'], ['The Linux Command Line (William Shotts, libre)', 'https://linuxcommand.org/tlcl.php'], ['Unicode y UTF-8 (unicode.org)', 'https://home.unicode.org/'], ['Guía de ciberhigiene de CISA', 'https://www.cisa.gov/secure-our-world']],
  });
  M('historia', {
    horas: 3, pre: ['bases'],
    analogia: 'La historia de la tecnología es el árbol genealógico de lo que usas hoy: cada lenguaje, protocolo y error de seguridad tiene padres y abuelos que explican por qué es como es.',
    obj: ['Ubicar los hitos desde Ada Lovelace hasta los agentes de IA.', 'Relacionar familias de lenguajes y sus usos actuales.', 'Entender por qué Unix e internet definieron la infraestructura de hoy.', 'Explicar la deuda de seguridad de memoria y la cadena de suministro open source.'],
    resumen: ['Las decisiones de los años 70 (C, Unix, TCP/IP) siguen presentes en todo.', 'La seguridad se añadió después; por eso abundan los parches.', 'El software libre sostiene internet y es a la vez su mayor dependencia.', 'La IA es la nueva capa sobre la nube y la virtualización.'],
    fuentes: [['Computer History Museum', 'https://computerhistory.org/'], ['Internet Society: breve historia de internet', 'https://www.internetsociety.org/internet/history-internet/brief-history-internet/'], ['CISA: The Case for Memory Safe Roadmaps', 'https://www.cisa.gov/resources-tools/resources/case-memory-safe-roadmaps']],
  });
  M('redes', {
    horas: 6, pre: ['bases'],
    analogia: 'Una red funciona como el correo postal: la IP es la dirección, el puerto el número de departamento, el DNS la guía telefónica, TCP el envío certificado con acuse de recibo y TLS el sobre sellado.',
    obj: ['Explicar el modelo OSI/TCP-IP y la encapsulación.', 'Calcular subredes y reconocer IP privadas y públicas.', 'Identificar puertos y servicios comunes.', 'Seguir una resolución DNS y una negociación TLS.', 'Diagnosticar con ping, traceroute, ss, tcpdump y Wireshark.', 'Reconocer ataques de red y su detección.'],
    resumen: ['Cada capa resuelve un problema y añade su cabecera.', 'Las subredes son matemática de bits.', 'DNS y TLS son la base de la confianza en la web.', 'Casi todo ataque de red deja huella en registros o capturas.'],
    fuentes: [['RFC 9293 — TCP', 'https://www.rfc-editor.org/rfc/rfc9293'], ['RFC 8446 — TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc8446'], ['RFC 1918 — Direcciones privadas', 'https://www.rfc-editor.org/rfc/rfc1918'], ['Cloudflare Learning Center', 'https://www.cloudflare.com/learning/'], ['Documentación de Wireshark', 'https://www.wireshark.org/docs/']],
  });
  M('linux', {
    horas: 8, pre: ['bases'],
    analogia: 'Linux es un edificio donde todo es un archivo: cada habitante (usuario) tiene llaves (permisos) para ciertas puertas, el conserje (root) tiene llave maestra y el libro de visitas (registros) anota quién entró.',
    obj: ['Navegar el sistema de archivos con soltura.', 'Combinar comandos con tuberías y redirecciones.', 'Gestionar usuarios, permisos, procesos y servicios.', 'Leer registros para detectar una intrusión.', 'Endurecer un servidor y automatizar con Bash.'],
    resumen: ['Todo cuelga de "/" y casi todo es un archivo de texto.', 'Las tuberías convierten comandos simples en herramientas potentes.', 'Mínimo privilegio: root solo cuando hace falta (sudo).', 'auth.log, journalctl y los permisos SUID son las primeras pistas de un incidente.'],
    fuentes: [['The Linux Command Line', 'https://linuxcommand.org/tlcl.php'], ['Páginas man en línea', 'https://man7.org/linux/man-pages/'], ['CIS Benchmarks', 'https://www.cisecurity.org/cis-benchmarks'], ['OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/']],
  });
  M('python', {
    horas: 6, pre: ['bases', 'redes', 'linux'],
    analogia: 'Python es una navaja suiza: no es la herramienta más rápida para cada tarea, pero tiene la hoja adecuada para casi todas y se abre en segundos.',
    obj: ['Escribir scripts claros con buenas prácticas.', 'Usar sockets, asyncio y HTTP.', 'Construir y analizar paquetes con Scapy en un laboratorio.', 'Automatizar análisis de registros y defensas.', 'Aplicar aprendizaje automático a la detección de anomalías.'],
    resumen: ['Python automatiza lo que harías a mano en la terminal.', 'Todo script de red se prueba contra 127.0.0.1 o tus propias VM.', 'Las bibliotecas estándar alcanzan para mucho; Scapy y scikit-learn amplían.'],
    fuentes: [['Documentación oficial de Python', 'https://docs.python.org/es/3/'], ['Documentación de Scapy', 'https://scapy.readthedocs.io/'], ['scikit-learn: detección de anomalías', 'https://scikit-learn.org/stable/modules/outlier_detection.html']],
  });
  M('servidores', {
    horas: 6, pre: ['redes', 'linux'],
    analogia: 'Un servidor es un restaurante abierto al público: el proxy es el recepcionista, el servidor web el mesero, la base de datos la bodega y las copias de seguridad el seguro contra incendios.',
    obj: ['Desplegar un servidor web con HTTPS.', 'Entender proxies, balanceo, caché y CDN.', 'Proteger bases de datos contra la inyección SQL.', 'Configurar SPF, DKIM y DMARC.', 'Conocer los riesgos de Active Directory y la virtualización.', 'Aplicar el OWASP Top 10 y planes de continuidad.'],
    resumen: ['Exponer lo mínimo: solo el proxy da la cara a internet.', 'Las consultas parametrizadas eliminan la inyección SQL.', 'Active Directory y los hipervisores son los objetivos favoritos del ransomware.', 'Una copia que no se ha probado restaurar no es una copia.'],
    fuentes: [['Documentación de nginx', 'https://nginx.org/en/docs/'], ['OWASP Top 10', 'https://owasp.org/www-project-top-ten/'], ['Mozilla SSL Configuration Generator', 'https://ssl-config.mozilla.org/'], ['DMARC.org', 'https://dmarc.org/']],
  });
  M('firewall', {
    horas: 4, pre: ['redes', 'linux'],
    analogia: 'Un firewall es el guardia de la entrada de un edificio con una lista ordenada: revisa a cada visitante contra la lista de arriba hacia abajo y, si no aparece, no pasa.',
    obj: ['Diseñar reglas con denegación por defecto.', 'Escribir reglas en nftables, UFW y firewalld.', 'Distinguir firewall, NGFW, IDS/IPS y WAF.', 'Usar el filtrado de salida y los registros para detectar.'],
    resumen: ['El orden de las reglas decide; la primera coincidencia gana.', 'Denegar por defecto y abrir solo lo necesario.', 'Los dispositivos de borde son blanco prioritario: parchearlos es urgente.', 'El tráfico de salida revela malware que ya está dentro.'],
    fuentes: [['Wiki de nftables', 'https://wiki.nftables.org/'], ['NIST SP 800-41 Rev. 1 (firewalls)', 'https://csrc.nist.gov/pubs/sp/800/41/r1/final'], ['CISA Known Exploited Vulnerabilities', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog']],
  });
  M('infraestructura', {
    horas: 5, pre: ['servidores', 'firewall'],
    analogia: 'La nube es como rentar oficinas amuebladas: el edificio y la seguridad del lobby son del dueño, pero cerrar tu puerta y decidir a quién das llave sigue siendo tu trabajo.',
    obj: ['Entender centros de datos y la nube pública.', 'Aplicar IAM y mínimo privilegio.', 'Evitar errores de configuración que filtran datos.', 'Escribir infraestructura como código revisable.', 'Diseñar redes de nube y detección.'],
    resumen: ['En la nube, la identidad es el nuevo perímetro.', 'La mayoría de las filtraciones en nube son configuraciones erróneas.', 'Todo como código: revisable, versionado y reproducible.'],
    fuentes: [['AWS Well-Architected: pilar de seguridad', 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html'], ['Microsoft Cloud Adoption Framework', 'https://learn.microsoft.com/azure/cloud-adoption-framework/'], ['CIS Controls', 'https://www.cisecurity.org/controls']],
  });
  M('arquitectura', {
    horas: 4, pre: ['servidores', 'infraestructura'],
    analogia: 'La arquitectura es el plano de una casa: decide dónde van las puertas antes de comprar las cerraduras. Corregir un muro mal puesto después cuesta muchísimo más.',
    obj: ['Comparar monolito, microservicios, eventos y serverless.', 'Asegurar APIs con OAuth 2.0, OIDC y JWT.', 'Aplicar principios de seguridad por diseño.', 'Modelar amenazas con STRIDE.', 'Diseñar con Zero Trust y marcos de referencia.'],
    resumen: ['La seguridad se diseña; no se agrega al final.', 'Cada frontera de confianza es un lugar para validar.', 'Zero Trust evalúa cada acceso con identidad, dispositivo y contexto.'],
    fuentes: [['NIST SP 800-207 (Zero Trust)', 'https://csrc.nist.gov/pubs/sp/800/207/final'], ['OWASP Threat Modeling', 'https://owasp.org/www-community/Threat_Modeling'], ['OAuth 2.0 Security BCP (RFC 9700)', 'https://www.rfc-editor.org/rfc/rfc9700']],
  });
  M('devops', {
    horas: 5, pre: ['linux', 'servidores'],
    analogia: 'DevOps es una línea de producción con inspectores en cada estación: cada pieza (cambio de código) se revisa antes de avanzar, en vez de inspeccionar el auto terminado.',
    obj: ['Usar Git sin filtrar secretos.', 'Construir y ejecutar contenedores seguros.', 'Entender Kubernetes y su superficie de ataque.', 'Asegurar CI/CD y la cadena de suministro.', 'Aplicar prácticas de SRE y gestión de incidentes.'],
    resumen: ['Automatizar también la seguridad: escaneos en cada commit.', 'Imágenes mínimas, sin root y firmadas.', 'Las acciones y dependencias de terceros se fijan por versión exacta.', 'Despliegues graduales evitan desastres como el de CrowdStrike.'],
    fuentes: [['SLSA', 'https://slsa.dev/'], ['OWASP Top 10 CI/CD Security Risks', 'https://owasp.org/www-project-top-10-ci-cd-security-risks/'], ['Kubernetes: seguridad', 'https://kubernetes.io/docs/concepts/security/'], ['Google SRE Book (libre)', 'https://sre.google/sre-book/table-of-contents/']],
  });
  M('ciberseguridad', {
    horas: 8, pre: ['redes', 'linux'],
    analogia: 'La ciberseguridad se parece a la medicina: prevención (higiene), diagnóstico (detección), tratamiento (respuesta) y estudio de casos (incidentes), con especialistas para cada etapa.',
    obj: ['Usar el vocabulario base: CIA, riesgo, amenaza, vulnerabilidad.', 'Explicar autenticación moderna y phishing.', 'Clasificar malware y describir cómo operan los atacantes.', 'Gestionar vulnerabilidades con CVE, CVSS, EPSS y KEV.', 'Entender un SOC, la respuesta a incidentes y el pentesting.', 'Aplicar criptografía correctamente.'],
    resumen: ['Todo incidente rompe confidencialidad, integridad o disponibilidad.', 'La identidad (MFA, passkeys) frena la mayoría de los ataques.', 'Prioriza lo que se explota de verdad (KEV, EPSS), no solo lo que puntúa alto.', 'Prepararse antes del incidente define cómo termina.'],
    fuentes: [['NIST Cybersecurity Framework 2.0', 'https://www.nist.gov/cyberframework'], ['MITRE ATT&CK', 'https://attack.mitre.org/'], ['NIST SP 800-61 Rev. 3 (respuesta a incidentes)', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final'], ['FIRST: CVSS y EPSS', 'https://www.first.org/'], ['INCIBE', 'https://www.incibe.es/']],
  });
  M('osint', {
    horas: 3, pre: ['redes', 'ciberseguridad'],
    analogia: 'OSINT es trabajo de detective con lo que está a la vista: periódicos, registros públicos y fotos, sin forzar ninguna puerta.',
    obj: ['Aplicar el ciclo de inteligencia con ética y límites legales.', 'Buscar con operadores avanzados y archivos web.', 'Investigar dominios, certificados y dispositivos expuestos.', 'Verificar imágenes y videos.', 'Auditar y reducir tu propia huella.'],
    resumen: ['Empieza con una pregunta concreta y documenta tus fuentes.', 'Público no significa que se pueda usar para cualquier fin.', 'La mejor defensa contra el OSINT malicioso es reducir tu huella.'],
    fuentes: [['OSINT Framework', 'https://osintframework.com/'], ['Bellingcat: guías', 'https://www.bellingcat.com/category/resources/how-tos/'], ['Berkeley Protocol on Digital Open Source Investigations', 'https://www.ohchr.org/en/publications/policy-and-methodological-publications/berkeley-protocol-digital-open-source']],
  });
  M('darkweb', {
    horas: 2, pre: ['redes', 'ciberseguridad'],
    analogia: 'La web profunda es la parte del edificio con puerta cerrada (tu correo, tu banco); la red oscura es un pasillo de túneles con entrada especial donde nadie ve quién camina.',
    obj: ['Distinguir web superficial, profunda y oscura.', 'Explicar cómo funciona Tor.', 'Conocer la historia de mercados y foros.', 'Usar la red oscura como fuente de inteligencia de amenazas.', 'Proteger la privacidad personal.'],
    resumen: ['La web profunda es legal y enorme; la oscura es una fracción pequeña.', 'Tor protege el anonimato pero no te protege de lo que descargas.', 'Los equipos de CTI vigilan filtraciones y anuncios de acceso.'],
    fuentes: [['Tor Project: documentación', 'https://support.torproject.org/'], ['EFF: Surveillance Self-Defense', 'https://ssd.eff.org/'], ['Europol IOCTA', 'https://www.europol.europa.eu/publication-events/main-reports/']],
  });
  M('iot', {
    horas: 4, pre: ['redes', 'ciberseguridad'],
    analogia: 'Un sistema IoT es un sistema nervioso: los sensores son los sentidos, el microcontrolador el reflejo, la nube el cerebro y la app la voz. Un nervio comprometido puede engañar a todo el cuerpo.',
    obj: ['Describir las capas de un sistema IoT.', 'Comparar Zigbee, Thread, Matter, BLE y MQTT.', 'Explicar por qué el IoT es inseguro y cómo cambia la regulación.', 'Entender OT/ICS y el modelo Purdue.', 'Construir un sensor con MQTT sobre TLS.'],
    resumen: ['Contraseñas por defecto y falta de actualizaciones son el problema histórico.', 'En OT la disponibilidad y la seguridad física van primero.', 'Segmentar y actualizar: las dos defensas clave.'],
    fuentes: [['ETSI EN 303 645', 'https://www.etsi.org/technologies/consumer-iot-security'], ['NIST SP 800-82 Rev. 3 (OT)', 'https://csrc.nist.gov/pubs/sp/800/82/r3/final'], ['OWASP IoT Top 10', 'https://owasp.org/www-project-internet-of-things/']],
  });
  M('blockchain', {
    horas: 3, pre: ['ciberseguridad'],
    analogia: 'Una blockchain es un libro contable copiado en miles de casas: para cambiar una línea del pasado tendrías que reescribir todas las copias a la vez y más rápido que todos los demás.',
    obj: ['Explicar bloques, hashes, consenso y carteras.', 'Entender contratos inteligentes y DeFi.', 'Analizar los grandes robos y sus causas.', 'Conocer el análisis on-chain y la auditoría de contratos.'],
    resumen: ['La cadena es difícil de alterar, pero las llaves y los puentes se roban.', 'La mayoría de los robos fueron llaves comprometidas o errores de lógica.', 'Todo queda registrado: el rastreo on-chain es posible.'],
    fuentes: [['Bitcoin: el documento original', 'https://bitcoin.org/bitcoin.pdf'], ['ethereum.org: aprender', 'https://ethereum.org/es/learn/'], ['Solodit (hallazgos de auditorías)', 'https://solodit.cyfrin.io/']],
  });
  M('cuantica', {
    horas: 2, pre: ['ciberseguridad'],
    analogia: 'Un qubit es como una moneda girando en el aire: mientras gira no es cara ni cruz, y al atraparla (medirla) cae en una de las dos con cierta probabilidad.',
    obj: ['Explicar qué es un qubit y qué no hace la computación cuántica.', 'Saber qué criptografía rompe y cuál no.', 'Conocer ML-KEM, ML-DSA y SLH-DSA.', 'Planear una migración post-cuántica.'],
    resumen: ['RSA y ECC caerán ante una computadora cuántica grande; AES-256 y SHA-2 resisten.', 'La amenaza ya existe hoy: cosechar ahora y descifrar después.', 'Inventario criptográfico primero; agilidad criptográfica siempre.'],
    fuentes: [['NIST: estándares post-cuánticos (FIPS 203/204/205)', 'https://csrc.nist.gov/projects/post-quantum-cryptography'], ['QuantumLab ES (curso hermano)', 'https://saulo9sb.github.io/Cuantica/'], ['IBM Quantum Learning', 'https://learning.quantum.ibm.com/']],
  });
  M('ia', {
    horas: 6, pre: ['python', 'ciberseguridad'],
    analogia: 'Un modelo de IA es un aprendiz que vio millones de ejemplos: no memoriza reglas, aprende patrones. Por eso acierta en lo parecido a lo que vio y puede equivocarse con seguridad en lo que no.',
    obj: ['Recorrer el ciclo completo de un sistema de IA.', 'Entender cómo se extrae información de video, sonido y sensores.', 'Aplicar IA a la defensa.', 'Reconocer los riesgos de la IA y cómo proteger sistemas de IA.', 'Plantear un proyecto de IA por cada sección.'],
    resumen: ['Los datos y la evaluación pesan más que el algoritmo.', 'Las señales "inocentes" (sonido, video, consumo) filtran información: hay que considerarlas en el modelo de amenazas.', 'Los sistemas de IA tienen su propia superficie de ataque: inyección de instrucciones, envenenamiento, fuga de datos.'],
    fuentes: [['NIST AI Risk Management Framework', 'https://www.nist.gov/itl/ai-risk-management-framework'], ['OWASP Top 10 para aplicaciones LLM', 'https://genai.owasp.org/'], ['MITRE ATLAS', 'https://atlas.mitre.org/'], ['Curso de ML de Google', 'https://developers.google.com/machine-learning/crash-course?hl=es-419']],
  });
})();
