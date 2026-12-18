/* Sección: Blockchain */
(function () {
  const { code, box, table, cards, x, a, ul, ol, diagram, lab, tl } = CA.H;
  CA.section({
    id: 'blockchain', icon: '⛓️', title: 'Blockchain y criptoactivos', short: 'Blockchain', group: 'Futuro', color: '#eab308',
    desc: 'Hashes, bloques, consenso, Bitcoin, Ethereum y contratos inteligentes; los grandes robos (Mt. Gox, The DAO, Ronin, Bybit), cómo se rastrean los fondos y cómo auditar contratos.',
    labs: ['blockchain'],
    lessons: [
      {
        id: 'bc-que', lvl: 1, era: 'medio', t: 'Qué es una blockchain, explicado con hashes',
        html: `<p>Una <b>blockchain</b> es un registro (libro contable) de transacciones agrupadas en <b>bloques</b>, donde cada bloque incluye el <b>hash</b> del anterior. Si alguien cambia un dato viejo, su hash cambia y rompe toda la cadena posterior: por eso es <b>inmutable en la práctica</b>. Además, miles de nodos guardan una copia y se ponen de acuerdo sobre cuál es la válida (<b>consenso</b>).</p>
        ${diagram(`┌ Bloque 1 ─────────────┐   ┌ Bloque 2 ─────────────┐   ┌ Bloque 3 ─────────────┐
│ hash previo: 0000…    │   │ hash previo: 00a3f1…  │◄──│ hash previo: 00b77c…  │
│ datos: Ana→Luis 5     │◄──│ datos: Luis→Eva 2     │   │ datos: Eva→Ana 1      │
│ nonce: 52341          │   │ nonce: 18877          │   │ nonce: 90412          │
│ hash: 00a3f1…         │   │ hash: 00b77c…         │   │ hash: 00e902…         │
└───────────────────────┘   └───────────────────────┘   └───────────────────────┘
Cambia "5" por "50" en el bloque 1 → su hash cambia → el bloque 2 ya no apunta a él → la cadena se rompe.`)}
        ${lab('blockchain', 'Mina y manipula una blockchain en el navegador')}
        ${tl([['1991', 'Haber y Stornetta', 'Sellado de tiempo de documentos encadenando hashes: la idea base.'], ['2008', 'Satoshi Nakamoto publica el whitepaper de Bitcoin', '"Bitcoin: A Peer-to-Peer Electronic Cash System", en plena crisis financiera.'], ['2009', 'Bloque génesis de Bitcoin', 'Incluye un titular del periódico The Times sobre rescates bancarios.'], ['2015', 'Ethereum', 'Vitalik Buterin y otros: una blockchain programable con contratos inteligentes.'], ['2022', 'The Merge', 'Ethereum cambia de prueba de trabajo a prueba de participación y reduce su consumo energético en más de 99 %.'], ['2024', 'ETF de bitcoin al contado en EE. UU.', 'Entrada masiva de inversión institucional.']])}
        ${box('warn', 'Esto no es asesoría financiera', '<p>Esta sección explica tecnología y seguridad. No recomienda comprar ni vender criptoactivos.</p>')}`,
        q: { p: '¿Por qué alterar un bloque antiguo rompe la cadena?', o: ['Porque se borra internet', 'Porque cambia su hash y el siguiente bloque guarda el hash original', 'Porque es ilegal', 'Porque los bloques están cifrados'], a: 1, e: 'Cada bloque "apunta" al anterior por su hash; cualquier cambio invalida todos los enlaces posteriores.' },
      },
      {
        id: 'bc-consenso', lvl: 1, t: 'Consenso, llaves y carteras',
        html: `${table(['Mecanismo', 'Cómo se elige quién añade el bloque', 'Ejemplos', 'Riesgo principal'], [['Prueba de trabajo (PoW)', 'Quien encuentre primero un nonce que dé un hash con cierto número de ceros (mucha computación)', 'Bitcoin', 'Ataque del 51 % si alguien controla la mayoría del poder de cómputo'], ['Prueba de participación (PoS)', 'Validadores que bloquean ("stakean") monedas; si hacen trampa, las pierden', 'Ethereum, Solana, Cardano', 'Concentración en pocos validadores'], ['Autoridad (PoA) / permisionadas', 'Nodos conocidos y autorizados', 'Hyperledger Fabric, redes de empresas', 'Confianza en los operadores']])}
        <h3>Llaves: tu identidad en la blockchain</h3>
        ${ul(['Una <b>llave privada</b> (un número aleatorio de 256 bits) firma tus transacciones. Quien la tiene, controla los fondos: <b>no hay "olvidé mi contraseña"</b>.', 'La <b>llave pública</b> (curva elíptica secp256k1 en Bitcoin y Ethereum) y de ella la <b>dirección</b>.', 'La <b>frase semilla</b> (12 o 24 palabras, estándar BIP-39) regenera todas tus llaves.'])}
        ${table(['Cartera', 'Ventaja', 'Riesgo'], [['Custodia de un exchange', 'Fácil', 'Si el exchange quiebra o lo hackean, pierdes ("not your keys, not your coins")'], ['Caliente (software, extensión, móvil)', 'Cómoda', 'Malware, extensiones falsas, phishing de firmas'], ['Fría (hardware: Ledger, Trezor)', 'La llave nunca toca la computadora', 'Perder la semilla; dispositivos falsificados'], ['Multifirma (multisig)', 'Requiere M de N firmas', 'Complejidad; y como mostró Bybit, la interfaz donde se firma']])}
        ${box('ataque', 'Cómo roban a los usuarios (sin tecnicismos ofensivos)', ul(['<b>Phishing de semilla</b>: sitios o "soporte" falsos que piden las 12/24 palabras. Nadie legítimo las pide jamás.', '<b>Drainers</b>: sitios que hacen firmar una aprobación ilimitada de tokens disfrazada de "reclamar premio".', '<b>Clipper malware</b>: cambia la dirección copiada en el portapapeles.', '<b>Address poisoning</b>: envían transacciones desde direcciones parecidas para que copies la equivocada del historial.', '<b>Estafas de inversión</b> ("pig butchering"): relaciones falsas de meses que terminan en plataformas fraudulentas.']))}`,
        q: { p: 'Si alguien obtiene tu frase semilla, ¿qué puede hacer?', o: ['Nada', 'Regenerar tus llaves privadas y mover todos tus fondos', 'Solo ver tu saldo', 'Cambiar tu contraseña de correo'], a: 1, e: 'La semilla es la llave maestra; por eso nunca se escribe en un sitio web ni se guarda en la nube.' },
      },
      {
        id: 'bc-contratos', lvl: 2, era: 'ahora', t: 'Contratos inteligentes y DeFi',
        html: `<p>Un <b>contrato inteligente</b> es un programa guardado en la blockchain que se ejecuta exactamente como está escrito (en Ethereum, normalmente en <b>Solidity</b>). Es público, inmutable una vez desplegado y suele manejar dinero: un bug es un robo esperando a ocurrir.</p>
        ${code('solidity', `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Alcancia {
    mapping(address => uint256) public saldo;

    function depositar() external payable { saldo[msg.sender] += msg.value; }

    // Patrón seguro "checks-effects-interactions": primero actualizar el estado, después enviar
    function retirar(uint256 monto) external {
        require(saldo[msg.sender] >= monto, "Saldo insuficiente");   // checks
        saldo[msg.sender] -= monto;                                  // effects
        (bool ok, ) = msg.sender.call{value: monto}("");             // interactions
        require(ok, "Fallo el envio");
    }
}`, 'Un contrato sencillo y el patrón que evita la reentrada')}
        ${box('hito', 'The DAO (2016): el bug que dividió Ethereum', '<p>The DAO era un fondo de inversión en un contrato que recaudó unos 150 millones de dólares en ether. Su función de retiro <b>enviaba el dinero antes de actualizar el saldo</b>. Un atacante hizo que, al recibir el pago, su contrato volviera a llamar a retirar una y otra vez (<b>reentrada</b>) y drenó cerca de un tercio de los fondos. La comunidad decidió revertirlo con un "hard fork": quien no estuvo de acuerdo siguió en la cadena original, hoy Ethereum Classic.</p>')}
        ${table(['Concepto DeFi', 'Qué es', 'Riesgo característico'], [['Exchange descentralizado (DEX)', 'Intercambio automático con fondos de liquidez (Uniswap)', 'Manipulación de precios, front-running (MEV)'], ['Préstamos', 'Pedir prestado dejando garantía (Aave)', 'Oráculos de precio manipulados'], ['Flash loans', 'Préstamo enorme que se devuelve en la misma transacción', 'Amplifica cualquier bug lógico'], ['Puentes (bridges)', 'Mover activos entre blockchains', 'Concentran fondos enormes: los mayores robos de la historia'], ['Stablecoins', 'Tokens que buscan valer 1 dólar', 'Reservas, congelamiento, colapso (TerraUSD, 2022)']])}`,
        q: { p: '¿Qué error permitió el robo de The DAO?', o: ['Contraseña débil', 'Enviar fondos antes de actualizar el saldo, permitiendo la reentrada', 'Un DDoS', 'Un empleado'], a: 1, e: 'El patrón checks-effects-interactions y los guardias de reentrada existen por este caso.' },
      },
      {
        id: 'bc-robos', lvl: 2, era: 'ahora', t: 'Los grandes robos: qué pasó y qué enseñaron',
        html: `${table(['Año', 'Caso', 'Monto aprox.', 'Qué falló (conceptual)', 'Lección'], [
          ['2014', 'Mt. Gox (Japón)', '~850 000 BTC', 'Llaves en carteras calientes robadas gradualmente durante años, mala contabilidad', 'Auditar reservas; separar fondos fríos'],
          ['2016', 'The DAO', '~3,6 M ETH', 'Reentrada en el contrato', 'Patrones seguros y auditorías'],
          ['2016', 'Bitfinex', '~120 000 BTC', 'Compromiso de la infraestructura multifirma', 'En 2022 se recuperaron miles de millones y se detuvo a los responsables: la blockchain es rastreable'],
          ['2022', 'Ronin (Axie Infinity)', '~620 M USD', 'Atacantes obtuvieron 5 de las 9 llaves de validadores, una vía oferta de empleo falsa con un PDF malicioso', 'Descentralización real de llaves; atribuido a Lazarus (Corea del Norte)'],
          ['2022', 'Wormhole', '~320 M USD', 'Falla en la verificación de firmas del puente', 'Auditorías de puentes'],
          ['2022', 'FTX', 'Miles de millones', 'No fue un hackeo técnico: fraude y mezcla de fondos de clientes', 'Prueba de reservas, regulación'],
          ['2025', '<b>Bybit</b>', '~1 500 M USD', 'Se comprometió la interfaz web de la cartera multifirma: los firmantes aprobaron una transacción que parecía legítima pero cambiaba el control del contrato', 'El robo de criptomonedas más grande registrado; atribuido por el FBI a Corea del Norte. Verificar lo que se firma fuera de la interfaz web'],
        ])}
        ${box('noticia', 'Corea del Norte y las criptomonedas', '<p>Según firmas de análisis como Chainalysis y Elliptic, grupos norcoreanos (conocidos como Lazarus, TraderTraitor y otros nombres) robaron miles de millones de dólares en criptoactivos entre 2017 y 2025, con 2025 como el año récord por el caso Bybit. Sus técnicas favoritas son la ingeniería social a desarrolladores (ofertas de empleo, pruebas técnicas con código malicioso) y la infiltración de falsos trabajadores remotos de TI en empresas occidentales.</p>')}
        ${box('cruce', 'Cruce', `<p>Casi todos estos robos empezaron por <b>personas y llaves</b>, no por romper la criptografía: ${x('ciberseguridad', 'ingeniería social')} y gestión de secretos de ${x('devops', 'DevOps')}.</p>`)}`,
        q: { p: '¿Cómo empezó el robo de Ronin en 2022?', o: ['Rompiendo la criptografía', 'Con una oferta de empleo falsa que llevó a comprometer llaves de validadores', 'Con un ataque del 51 %', 'Por un error de redondeo'], a: 1, e: 'La ingeniería social contra un empleado dio acceso a sistemas que controlaban la mayoría de las llaves necesarias.' },
      },
      {
        id: 'bc-rastreo', lvl: 3, t: 'Análisis on-chain: cómo se rastrean los fondos',
        html: `<p>Bitcoin y Ethereum son <b>seudónimos, no anónimos</b>: todas las transacciones son públicas para siempre. Si una dirección se vincula a una identidad (por ejemplo, al depositar en un exchange con verificación KYC), se puede reconstruir el historial.</p>
        ${ul(['<b>Exploradores</b>: mempool.space y blockchair (Bitcoin), Etherscan (Ethereum).', '<b>Heurísticas</b>: entradas comunes (varias direcciones usadas en una misma transacción probablemente son del mismo dueño), direcciones de cambio, patrones de tiempo.', '<b>Etiquetas</b>: bases de datos de direcciones de exchanges, mezcladores, grupos criminales y sanciones.', '<b>Herramientas comerciales</b>: Chainalysis, TRM Labs, Elliptic; abiertas: GraphSense, Breadcrumbs (con plan gratuito).'])}
        ${code('python', `# Consultar una dirección pública con la API de mempool.space (Bitcoin)
import json, urllib.request
direccion = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"   # dirección de ejemplo de la documentación BIP-173
with urllib.request.urlopen(f"https://mempool.space/api/address/{direccion}") as r:
    datos = json.load(r)
c = datos["chain_stats"]
print("Transacciones:", c["tx_count"])
print("Recibido (BTC):", c["funded_txo_sum"] / 1e8, "· Gastado (BTC):", c["spent_txo_sum"] / 1e8)`, 'Análisis de una dirección pública')}
        ${box('noticia', 'Mezcladores y sanciones', '<p>Los mezcladores intentan romper el rastro juntando fondos de muchos usuarios. EE. UU. sancionó a Tornado Cash en 2022 (sanción levantada en 2025 tras fallos judiciales) y las autoridades desmantelaron servicios como ChipMixer (2023) y Samourai Wallet (2024). En 2022, la recuperación de los fondos de Bitfinex mostró que el rastreo funciona incluso años después.</p>')}
        ${box('cruce', 'Cruce', `<p>Es OSINT aplicado a datos financieros públicos: ver ${x('osint', 'OSINT')}. Los mercados de la red oscura y su relación con las criptomonedas, en ${x('darkweb', 'Red profunda y oscura')}.</p>`)}`,
        q: { p: '¿Por qué se dice que Bitcoin es seudónimo y no anónimo?', o: ['Porque usa nombres falsos', 'Porque las transacciones son públicas y pueden vincularse a identidades', 'Porque está cifrado', 'Porque es ilegal'], a: 1, e: 'Toda la historia es pública; basta un punto de contacto con la identidad real para empezar a reconstruirla.' },
      },
      {
        id: 'bc-auditoria', lvl: 3, era: 'ahora', t: 'Auditoría de contratos inteligentes',
        html: `${table(['Vulnerabilidad', 'Idea', 'Defensa'], [['Reentrada', 'Volver a entrar a una función antes de que termine', 'Checks-effects-interactions, ReentrancyGuard'], ['Control de acceso', 'Funciones administrativas sin restricción', 'Ownable/AccessControl, multisig con timelock'], ['Manipulación de oráculos', 'Precio tomado de una fuente manipulable en una transacción', 'Oráculos robustos (Chainlink), precios promediados (TWAP)'], ['Errores de lógica y redondeo', 'Cálculos que favorecen al atacante', 'Pruebas exhaustivas, verificación formal'], ['Firmas reutilizables', 'Una firma válida usada dos veces', 'Nonces, EIP-712, chainId'], ['Actualizaciones (proxies)', 'Quien controla la actualización controla todo', 'Timelocks, gobernanza transparente']])}
        ${code('bash', `pip install slither-analyzer          # análisis estático de Solidity (Trail of Bits)
slither contratos/Alcancia.sol
curl -L https://foundry.paradigm.xyz | bash && foundryup   # Foundry: pruebas y fuzzing
forge init alcancia && cd alcancia && forge test -vv
# Practica legalmente: Ethernaut (OpenZeppelin) y Damn Vulnerable DeFi son retos con contratos vulnerables a propósito`, 'Herramientas del auditor')}
        ${box('tip', 'Carrera', `<p>La auditoría de contratos es una especialidad muy demandada. Plataformas como Code4rena, Sherlock y Immunefi organizan competencias y programas de recompensas. Recursos: ${a('https://ethernaut.openzeppelin.com', 'Ethernaut')}, ${a('https://www.damnvulnerabledefi.xyz', 'Damn Vulnerable DeFi')}, ${a('https://solodit.cyfrin.io', 'Solodit')} (buscador de hallazgos de auditorías reales) y la lista de verificación de Solcurity.</p>`)}`,
        q: { p: '¿Qué herramienta hace análisis estático de contratos en Solidity?', o: ['Nmap', 'Slither', 'Wireshark', 'Hashcat'], a: 1, e: 'Slither, de Trail of Bits, detecta decenas de patrones de vulnerabilidad en Solidity.' },
      },
    ],
  });
})();
