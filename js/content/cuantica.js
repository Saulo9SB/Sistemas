/* Sección: Cuántica y criptografía post-cuántica (enlaza con el curso QuantumLab ES) */
(function () {
  const { code, box, table, cards, x, a, ul, ol, diagram, tl } = CA.H;
  const QL = 'https://saulo9sb.github.io/Cuantica/';
  CA.section({
    id: 'cuantica', icon: '⚛️', title: 'Computación cuántica y criptografía post-cuántica', short: 'Cuántica', group: 'Futuro', color: '#f472b6',
    desc: 'Qué es un qubit, por qué Shor rompe RSA y Grover debilita AES, los estándares post-cuánticos de NIST (ML-KEM, ML-DSA, SLH-DSA), "cosechar ahora, descifrar después" y cómo migrar.',
    intro: box('info', 'Curso completo de cuántica', `<p>Esta sección es el resumen orientado a seguridad. El curso completo con compositor de circuitos, laboratorios y 13 módulos está en ${a(QL, 'QuantumLab ES')}.</p>`),
    lessons: [
      {
        id: 'qc-basico', lvl: 1, era: 'ahora', t: 'Qubits en 5 minutos',
        html: `${cards([['Bit clásico', '0 o 1.'], ['Qubit', 'Puede estar en una <b>superposición</b> de 0 y 1 con ciertas amplitudes; al medirlo da 0 o 1 con probabilidades.'], ['Entrelazamiento', 'Varios qubits forman un estado conjunto que no se puede describir por separado; las mediciones quedan correlacionadas.'], ['Interferencia', 'Los algoritmos cuánticos combinan amplitudes para reforzar las respuestas correctas y cancelar las incorrectas.'], ['Decoherencia', 'El entorno destruye el estado cuántico: por eso los qubits físicos son frágiles y se necesita corrección de errores.'], ['Qubit lógico', 'Un qubit protegido por corrección de errores, construido con muchos qubits físicos.']])}
        ${box('warn', 'Lo que la cuántica NO es', '<p>No es "probar todas las respuestas a la vez y leer la correcta". Solo ciertos problemas con estructura matemática especial se aceleran enormemente. Para la mayoría de tareas (navegar, bases de datos, videojuegos) no aporta nada.</p>')}
        ${tl([['1994', 'Algoritmo de Shor', 'Factoriza números y calcula logaritmos discretos en tiempo polinomial: rompe RSA, Diffie-Hellman y curvas elípticas.'], ['1996', 'Algoritmo de Grover', 'Búsqueda con aceleración cuadrática: reduce a la mitad la seguridad efectiva de las llaves simétricas.'], ['2019', '"Supremacía cuántica" de Google (Sycamore)', 'Un cálculo especializado sin utilidad práctica.'], ['2024', 'Google Willow', 'Demuestra corrección de errores por debajo del umbral: más qubits = menos errores.'], ['2024', 'NIST publica FIPS 203, 204 y 205', 'Primeros estándares de criptografía post-cuántica.'], ['2025', 'Nuevas estimaciones', 'Investigaciones de Google estimaron que romper RSA-2048 requeriría menos de un millón de qubits físicos ruidosos (antes se estimaban unos 20 millones), aunque ninguna máquina actual se acerca.']])}`,
        q: { p: '¿Qué algoritmo cuántico amenaza a RSA y a las curvas elípticas?', o: ['Grover', 'Shor', 'Dijkstra', 'AES'], a: 1, e: 'Shor resuelve eficientemente la factorización y el logaritmo discreto, los problemas en que se basan RSA y ECC.' },
      },
      {
        id: 'qc-amenaza', lvl: 2, era: 'ahora', t: 'Qué rompe y qué no: el mapa de la amenaza',
        html: `${table(['Criptografía', 'Uso', 'Con una computadora cuántica grande', 'Qué hacer'], [
          ['RSA, Diffie-Hellman, ECDH, ECDSA, Ed25519', 'Intercambio de llaves y firmas en TLS, SSH, VPN, certificados, firmware, blockchain', '<b>Rota</b> (Shor)', 'Migrar a ML-KEM y ML-DSA / SLH-DSA'],
          ['AES-128', 'Cifrado simétrico', 'Debilitada (≈ 64 bits efectivos con Grover, en teoría)', 'Usar AES-256'],
          ['AES-256, ChaCha20', 'Cifrado simétrico', 'Segura', 'Nada'],
          ['SHA-256, SHA-3', 'Hashes', 'Segura en la práctica', 'Nada (o SHA-384 para margen)'],
          ['Contraseñas con Argon2/bcrypt', 'Almacenamiento', 'Sin cambio relevante', 'Nada'],
        ])}
        ${box('ataque', '"Cosechar ahora, descifrar después" (harvest now, decrypt later)', '<p>Un adversario puede <b>grabar hoy</b> tráfico cifrado (diplomático, médico, secretos industriales) y guardarlo hasta tener una computadora cuántica capaz de romper el intercambio de llaves. Por eso la migración del intercambio de llaves es urgente para datos que deben seguir siendo secretos 10 o 20 años, aunque esa computadora tarde en llegar.</p>')}
        ${box('tip', 'El teorema de Mosca', '<p>Si <b>X</b> = años que tus datos deben seguir secretos, <b>Y</b> = años que tardarás en migrar y <b>Z</b> = años hasta que exista una computadora cuántica relevante, entonces si <b>X + Y &gt; Z</b>, ya vas tarde.</p>')}`,
        q: { p: '¿Qué hay que cambiar en el cifrado simétrico frente a la amenaza cuántica?', o: ['Abandonarlo', 'Usar llaves de 256 bits (AES-256)', 'Usar MD5', 'Nada nunca'], a: 1, e: 'Grover reduce a la mitad la seguridad efectiva; con 256 bits queda un margen holgado.' },
      },
      {
        id: 'qc-pqc', lvl: 2, era: 'ahora', t: 'Los nuevos algoritmos: ML-KEM, ML-DSA, SLH-DSA',
        html: `${table(['Estándar (agosto 2024)', 'Nombre original', 'Tipo', 'Base matemática', 'Uso'], [['FIPS 203 · <b>ML-KEM</b>', 'CRYSTALS-Kyber', 'Encapsulación de llaves', 'Retículos (Module-LWE)', 'Reemplaza ECDH/RSA en el intercambio de llaves'], ['FIPS 204 · <b>ML-DSA</b>', 'CRYSTALS-Dilithium', 'Firma', 'Retículos', 'Firma de uso general'], ['FIPS 205 · <b>SLH-DSA</b>', 'SPHINCS+', 'Firma', 'Solo funciones hash', 'Respaldo muy conservador (firmas grandes)'], ['FN-DSA (en estandarización)', 'Falcon', 'Firma', 'Retículos NTRU', 'Firmas pequeñas'], ['HQC (seleccionado en 2025)', 'HQC', 'Encapsulación', 'Códigos correctores', 'Respaldo de ML-KEM con otra matemática']])}
        ${box('noticia', 'Ya lo estás usando', ul(['Chrome, Edge y Firefox negocian por defecto el intercambio híbrido <b>X25519MLKEM768</b> con servidores compatibles; Cloudflare reportó que una gran parte de su tráfico humano ya es post-cuántico.', 'Signal (PQXDH, 2023, y triple trinquete con ML-KEM en 2025) e iMessage (PQ3, 2024).', 'OpenSSH 10 (2025) usa por defecto un intercambio híbrido con ML-KEM.', 'OpenSSL 3.5 (2025) incluye ML-KEM, ML-DSA y SLH-DSA.', 'Agencias como la NSA (CNSA 2.0) fijaron calendarios para que sistemas de seguridad nacional sean post-cuánticos hacia 2030–2035.']))}
        ${code('bash', `openssl version                                     # 3.5 o superior
openssl list -kem-algorithms | grep -i mlkem
openssl genpkey -algorithm ML-DSA-65 -out firma.key
openssl pkey -in firma.key -pubout -out firma.pub
echo "contrato" > doc.txt
openssl pkeyutl -sign -inkey firma.key -in doc.txt -out doc.sig
openssl pkeyutl -verify -pubin -inkey firma.pub -in doc.txt -sigfile doc.sig
# ¿Tu servidor negocia post-cuántico?
openssl s_client -connect cloudflare.com:443 -groups X25519MLKEM768 </dev/null 2>/dev/null | grep -i "group"`, 'Probar post-cuántico con OpenSSL 3.5')}
        ${box('tip', '¿Por qué "híbrido"?', '<p>Se combinan un algoritmo clásico probado (X25519) y uno post-cuántico (ML-KEM): si mañana se descubriera una debilidad en el nuevo, el clásico sigue protegiendo; si llega la computadora cuántica, el nuevo protege. Es defensa en profundidad aplicada a la criptografía.</p>')}`,
        q: { p: '¿Qué estándar post-cuántico reemplaza al intercambio de llaves de curvas elípticas?', o: ['ML-DSA', 'ML-KEM', 'SHA-3', 'AES-512'], a: 1, e: 'ML-KEM (FIPS 203, antes Kyber) es el mecanismo de encapsulación de llaves estandarizado.' },
      },
      {
        id: 'qc-migrar', lvl: 3, era: 'ahora', t: 'Migración post-cuántica en una organización',
        html: `${ol(['<b>Inventario criptográfico (CBOM)</b>: dónde hay RSA/ECC: TLS, VPN, SSH, firmas de código, certificados, HSM, bases de datos, IoT, proveedores.', '<b>Priorizar</b> por vida útil del secreto (teorema de Mosca) y exposición: intercambio de llaves en tráfico de larga confidencialidad primero.', '<b>Agilidad criptográfica</b>: que cambiar de algoritmo sea configuración, no reescribir el sistema.', '<b>Actualizar bibliotecas y productos</b>: OpenSSL 3.5, BoringSSL, Go 1.24+, Java 24+, .NET 10, OpenSSH 10.', '<b>Activar híbridos</b> en TLS y VPN; probar rendimiento (las llaves y firmas son más grandes).', '<b>Exigir hojas de ruta</b> post-cuánticas a proveedores.', '<b>Firmas y PKI</b>: lo más lento de migrar (certificados, raíces, dispositivos embebidos con años de vida).'])}
        ${box('cruce', 'Cruce', `<p>Afecta a todo: certificados de ${x('servidores', 'Servidores')}, VPN de ${x('redes', 'Redes')}, firmas de firmware de ${x('iot', 'IoT')}, firmas de ${x('blockchain', 'Blockchain')} (Bitcoin y Ethereum usan curvas elípticas) y la cadena de suministro de ${x('devops', 'DevOps')}. Guía completa paso a paso, con código y un escáner de inventario: ${a(QL + '#/postcuantica', 'QuantumLab ES · Criptografía post-cuántica')}.</p>`)}`,
        q: { p: '¿Cuál es el primer paso de una migración post-cuántica?', o: ['Comprar una computadora cuántica', 'Hacer un inventario de dónde se usa criptografía (CBOM)', 'Apagar TLS', 'Esperar'], a: 1, e: 'No puedes migrar lo que no sabes que existe; el inventario guía las prioridades.' },
      },
    ],
  });
})();
