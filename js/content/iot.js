/* Sección: IoT y sistemas industriales (OT/ICS) */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'iot', icon: '📡', title: 'IoT y sistemas industriales', short: 'IoT', group: 'Futuro', color: '#fb923c',
    desc: 'Internet de las cosas y tecnología operacional: protocolos (MQTT, Zigbee, Matter, LoRaWAN), Mirai, Stuxnet, ataques a redes eléctricas, firmware y cómo construir dispositivos seguros.',
    lessons: [
      {
        id: 'io-intro', lvl: 1, era: 'ahora', t: 'Qué es IoT y cómo se arma un sistema',
        html: `<p><b>IoT</b> (Internet of Things) son objetos físicos con sensores, actuadores y conexión: cámaras, termostatos, focos, relojes, medidores eléctricos, autos, bombas de insulina, sensores agrícolas. Se calcula que hay más de 18 000 millones de dispositivos IoT conectados.</p>
        ${diagram(`[Sensor / actuador + microcontrolador (ESP32, nRF52, STM32)]
        │ BLE · Zigbee · Thread · Wi-Fi · LoRaWAN · celular (NB-IoT, LTE-M)
[Gateway / hub]  (traduce protocolos, filtra)
        │ MQTT / HTTPS / CoAP sobre TLS
[Nube IoT: AWS IoT Core, Azure IoT Hub, ThingsBoard, Home Assistant]
        │
[App / tablero / análisis / IA]`, 'Arquitectura típica de IoT')}
        ${table(['Componente', 'Ejemplos'], [['Microcontrolador', 'ESP32 (Wi-Fi + BLE), Raspberry Pi Pico W, Arduino, STM32, nRF52'], ['Computadora de placa', 'Raspberry Pi 5: Linux completo para gateways'], ['Sistema operativo', 'Sin SO (bare metal), FreeRTOS, Zephyr, Linux embebido (Yocto, OpenWrt)'], ['Plataformas', 'Home Assistant (casa), AWS IoT, Azure IoT, ThingsBoard, Node-RED']])}
        ${box('cruce', 'Cruce', `<p>IoT junta todo: ${x('redes', 'redes')}, ${x('linux', 'Linux')} embebido, ${x('servidores', 'servidores')} en la nube, ${x('firewall', 'firewall')} para aislarlo e ${x('ia', 'IA')} para analizar los datos.</p>`)}`,
        q: { p: '¿Qué hace el gateway en una arquitectura IoT?', o: ['Fabrica sensores', 'Traduce protocolos locales (Zigbee, BLE) a IP y filtra hacia la nube', 'Es la app móvil', 'Genera electricidad'], a: 1, e: 'Muchos sensores no hablan IP; el gateway hace de puente y punto de control.' },
      },
      {
        id: 'io-protocolos', lvl: 1, era: 'ahora', t: 'Protocolos IoT: de Zigbee a Matter y MQTT',
        html: `${table(['Protocolo', 'Alcance', 'Consumo', 'Uso'], [
          ['Wi-Fi (incluido Wi-Fi HaLow)', '50 m (HaLow ~1 km)', 'Alto', 'Cámaras, enchufes'], ['Bluetooth LE', '10–100 m', 'Muy bajo', 'Wearables, cerraduras, rastreadores'],
          ['Zigbee', '10–100 m, malla', 'Muy bajo', 'Focos y sensores domóticos'], ['Z-Wave', 'Malla, sub-GHz', 'Bajo', 'Domótica'],
          ['Thread', 'Malla IPv6', 'Muy bajo', 'Base de Matter'], ['<b>Matter</b> (2022)', 'Sobre Wi-Fi/Thread/Ethernet', '—', 'Estándar común de Apple, Google, Amazon y Samsung, con certificados por dispositivo'],
          ['LoRaWAN', '2–15 km', 'Ultra bajo', 'Agricultura, ciudades, medidores'], ['NB-IoT / LTE-M', 'Red celular', 'Bajo', 'Rastreo, medidores'],
        ])}
        <h3>MQTT: el protocolo de mensajería de IoT</h3>
        <p>Modelo <b>publicar/suscribir</b>: los dispositivos publican en "temas" (<code>casa/sala/temperatura</code>) en un <b>broker</b>, y quien esté suscrito recibe el mensaje. Ligero y perfecto para redes inestables. Puerto 1883 (sin cifrar) y 8883 (TLS).</p>
        ${code('bash', `sudo apt install mosquitto mosquitto-clients
# Terminal 1: suscribirse a todo lo de la casa
mosquitto_sub -h localhost -t "casa/#" -v
# Terminal 2: publicar una lectura
mosquitto_pub -h localhost -t "casa/sala/temperatura" -m '{"c": 23.5}'`, 'Probar MQTT en tu equipo')}
        ${code('text', `# /etc/mosquitto/conf.d/seguro.conf
listener 8883
cafile   /etc/mosquitto/certs/ca.crt
certfile /etc/mosquitto/certs/broker.crt
keyfile  /etc/mosquitto/certs/broker.key
require_certificate true          # cada dispositivo con su certificado (mTLS)
use_identity_as_username true
allow_anonymous false
acl_file /etc/mosquitto/acl       # cada dispositivo solo publica en su propio tema`, 'Broker MQTT endurecido')}
        ${box('ataque', 'Brokers abiertos', '<p>Buscadores como Shodan muestran decenas de miles de brokers MQTT en el puerto 1883 sin autenticación, que publican en abierto datos de casas, flotas y fábricas, y a veces aceptan comandos. El error es el mismo que con las bases de datos: dejar un servicio interno expuesto sin autenticación.</p>')}`,
        q: { p: 'En MQTT, ¿quién recibe los mensajes publicados en un tema?', o: ['Todos los dispositivos de internet', 'Los clientes suscritos a ese tema en el broker', 'Solo el broker', 'Nadie'], a: 1, e: 'El broker reenvía cada mensaje a los suscriptores del tema; con ACL se controla quién puede publicar o leer cada tema.' },
      },
      {
        id: 'io-seguridad', lvl: 2, era: 'ahora', t: 'Por qué el IoT es inseguro y cómo está cambiando',
        html: `${box('hito', 'Mirai (2016): el hito que lo cambió todo', '<p>Mirai buscaba en internet cámaras y routers con Telnet abierto y probaba una lista de unas 60 combinaciones de usuario y contraseña de fábrica (admin/admin, root/12345…). Reunió cientos de miles de dispositivos y lanzó algunos de los DDoS más grandes vistos hasta entonces: contra el periodista Brian Krebs, contra OVH y contra el proveedor DNS <b>Dyn</b>, que dejó inaccesibles grandes sitios en EE. UU. el 21 de octubre de 2016. Sus autores, jóvenes que empezaron atacando servidores de Minecraft, publicaron el código fuente; hoy existen cientos de variantes.</p>')}
        ${table(['Problema típico', 'Por qué ocurre'], [['Contraseñas por defecto o fijas en el firmware', 'Abaratar el soporte'], ['Sin actualizaciones o actualizaciones sin firmar', 'Fabricantes que no dan soporte tras la venta'], ['Servicios innecesarios (Telnet, UPnP, depuración)', 'Configuraciones de desarrollo que llegan a producción'], ['Comunicaciones sin cifrar', 'Microcontroladores con pocos recursos (hoy ya no es excusa)'], ['APIs en la nube con control de acceso roto', 'Ver la cámara de otro cliente cambiando un ID'], ['Vida útil de 10–20 años', 'Dispositivos que siguen funcionando mucho después del fin del soporte']])}
        ${box('noticia', 'La regulación llega', ul(['<b>Reino Unido (PSTI, abril de 2024)</b>: prohíbe contraseñas por defecto universales, exige un canal para reportar vulnerabilidades y declarar el periodo de soporte.', '<b>Unión Europea (Cyber Resilience Act, 2024)</b>: requisitos de seguridad para productos con elementos digitales, obligaciones de notificar vulnerabilidades explotadas desde 2026 y aplicación completa en 2027.', '<b>EE. UU. (U.S. Cyber Trust Mark, 2025)</b>: etiqueta voluntaria de la FCC para dispositivos de consumo que cumplan criterios del NIST.']))}
        ${box('defensa', 'En tu casa o empresa', ul(['Red o VLAN separada para IoT, sin acceso a tus computadoras.', 'Cambiar contraseñas de fábrica; desactivar UPnP en el router.', 'Actualizar firmware; reemplazar lo que ya no recibe parches.', 'Preferir dispositivos Matter/Thread con controlador local (Home Assistant) y menos dependencia de nubes desconocidas.', 'Inventario: no se puede proteger lo que no sabes que existe.']))}`,
        q: { p: '¿Qué aprovechaba principalmente Mirai para infectar dispositivos?', o: ['Zero-days sofisticados', 'Contraseñas de fábrica en servicios como Telnet', 'Phishing', 'Fallas de Bluetooth'], a: 1, e: 'Una lista corta de credenciales por defecto bastó para reclutar cientos de miles de dispositivos.' },
      },
      {
        id: 'io-ot', lvl: 2, t: 'OT e ICS: cuando el ataque es físico',
        html: `<p><b>OT</b> (tecnología operacional) controla procesos físicos: electricidad, agua, petróleo, manufactura, trenes, hospitales. Sus piezas: <b>PLC</b> (controladores), <b>HMI</b> (pantallas de operador), <b>SCADA</b> (supervisión a distancia), <b>historiadores</b> (datos) y protocolos industriales como <b>Modbus</b> (1979), DNP3, IEC 61850, OPC UA y PROFINET, muchos <b>sin autenticación</b> porque se diseñaron para redes aisladas.</p>
        ${diagram(`Nivel 5  Internet / nube
Nivel 4  Red corporativa (TI): correo, ERP
────────  DMZ industrial (historiador réplica, accesos remotos con MFA)  ────────
Nivel 3  Operaciones del sitio: SCADA, historiador
Nivel 2  Supervisión: HMI, estaciones de ingeniería
Nivel 1  Control: PLC, RTU
Nivel 0  Proceso físico: sensores, válvulas, motores`, 'Modelo Purdue (base de la norma IEC 62443)')}
        ${tl([
          ['2010', 'Stuxnet', 'Gusano atribuido a EE. UU. e Israel que saboteó centrifugadoras de enriquecimiento de uranio en Natanz (Irán). Usó cuatro zero-days de Windows, se propagó por USB para cruzar la red aislada y modificó la lógica de PLC Siemens mientras mostraba lecturas normales a los operadores. Primer "arma digital" con efecto físico conocido.'],
          ['2015 y 2016', 'Apagones en Ucrania', 'Atacantes atribuidos al grupo ruso Sandworm abrieron interruptores a distancia y dejaron sin luz a unas 230 000 personas (2015). En 2016, el malware Industroyer automatizó el ataque contra una subestación de Kiev.'],
          ['2017', 'Triton / Trisis', 'Malware dirigido a sistemas instrumentados de seguridad (SIS) de una planta petroquímica en Arabia Saudita: los sistemas diseñados para evitar explosiones. Se detectó porque provocó un apagado seguro.'],
          ['2021', 'Colonial Pipeline', 'Ransomware en la red de TI (entrada: una VPN sin MFA con contraseña filtrada). La empresa detuvo el oleoducto que lleva cerca del 45 % del combustible de la costa este de EE. UU. por precaución: compras de pánico durante días.'],
          ['2023–2025', 'Volt Typhoon y ataques a servicios de agua', 'Agencias de EE. UU. alertaron de que un grupo vinculado a China se preinstalaba en infraestructura crítica (energía, agua, puertos) para un posible sabotaje futuro, usando técnicas "vivir de la tierra". Hacktivistas atacaron PLC de servicios de agua expuestos a internet con contraseñas por defecto.'],
        ])}
        ${box('defensa', 'Defensas en OT', ul(['Segmentación estricta TI/OT con DMZ industrial; nada de internet directo a PLC/HMI.', 'Acceso remoto de proveedores solo por pasarela con MFA y grabación de sesión.', 'Inventario pasivo y monitoreo de red industrial (Nozomi, Claroty, Dragos, Zeek con parsers ICS).', 'Copias de la lógica de los PLC y procedimientos de operación manual.', 'Norma <b>IEC 62443</b> y guías del NIST SP 800-82.', 'En OT la prioridad es la <b>seguridad de las personas y la disponibilidad</b>: no se parchea ni se escanea como en TI.']))}`,
        q: { p: '¿Qué hizo especial a Stuxnet?', o: ['Fue el primer virus', 'Causó daño físico manipulando PLC industriales mientras mostraba datos normales', 'Robó tarjetas de crédito', 'Fue un DDoS'], a: 1, e: 'Stuxnet saboteó centrifugadoras reales; es el ejemplo clásico de ciberataque con efecto físico.' },
      },
      {
        id: 'io-firmware', lvl: 3, t: 'Firmware y hardware: cómo se evalúa un dispositivo',
        html: `<p>Los investigadores evalúan dispositivos IoT para encontrar fallas antes que los atacantes. El proceso, a nivel conceptual (siempre con dispositivos propios):</p>
        ${table(['Paso', 'Qué se busca', 'Herramientas'], [['Abrir y fotografiar la placa', 'Chips (memoria flash, microcontrolador) y puertos de depuración', 'Lupa, datasheets'], ['Puertos de depuración', 'UART (consola serie), JTAG/SWD: si están abiertos pueden dar una consola con privilegios', 'Adaptador USB-serie, multímetro, analizador lógico'], ['Obtener el firmware', 'Del sitio del fabricante o de la memoria flash', 'binwalk, programador SPI'], ['Analizar el firmware', 'Contraseñas fijas, llaves privadas, servicios, versiones vulnerables', 'binwalk, unblob, strings, Ghidra, EMBA, FACT'], ['Emular', 'Ejecutar servicios sin el hardware', 'QEMU, Firmadyne/FirmAE'], ['Radio', 'Analizar BLE, Zigbee, sub-GHz', 'nRF Sniffer, SDR (HackRF, RTL-SDR), Flipper Zero']])}
        ${code('bash', `binwalk -e firmware.bin                       # identificar y extraer sistemas de archivos
grep -rniE "password|passwd|secret|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY" _firmware.bin.extracted/ | head
find _firmware.bin.extracted/ -name "shadow" -o -name "passwd" | xargs cat
strings -n 8 firmware.bin | grep -iE "http|telnetd|dropbear" | head`, 'Revisar un firmware descargado del fabricante (análisis estático)')}
        ${box('defensa', 'Lo que un dispositivo seguro debe tener', ul(['<b>Secure Boot</b>: solo arranca firmware firmado.', '<b>Actualizaciones OTA firmadas</b> con posibilidad de volver atrás.', 'Puertos de depuración deshabilitados en producción.', 'Identidad única por dispositivo (certificado en un elemento seguro o TPM).', 'Llaves fuera del firmware; flash cifrada (ESP32 Flash Encryption).', 'SBOM del firmware y política de vulnerabilidades publicada.']))}`,
        q: { p: '¿Qué protege Secure Boot?', o: ['La batería', 'Que solo se ejecute firmware firmado por el fabricante', 'La velocidad de la red', 'La pantalla'], a: 1, e: 'Cada etapa de arranque verifica la firma de la siguiente; un firmware alterado no arranca.' },
      },
      {
        id: 'io-construir', lvl: 3, era: 'ahora', t: 'Construye un sensor IoT seguro (ESP32 + MQTT con TLS)',
        html: `<p>Proyecto de fin de sección: un sensor de temperatura con ESP32 que publica por MQTT cifrado a tu broker local, con identidad por certificado.</p>
        ${code('cpp', `// Arduino IDE / PlatformIO — ESP32 con WiFiClientSecure + PubSubClient
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "IoT-VLAN";            // red separada para IoT
const char* WIFI_PASS = "...";                 // en producción: provisión segura, no en el código
const char* BROKER    = "broker.casa.lan";

extern const char ca_crt[]     asm("_binary_ca_crt_start");     // CA del broker
extern const char client_crt[] asm("_binary_sensor01_crt_start"); // certificado del dispositivo
extern const char client_key[] asm("_binary_sensor01_key_start");

WiFiClientSecure net;
PubSubClient mqtt(net);

void setup() {
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  net.setCACert(ca_crt);              // verifica que el broker es el real
  net.setCertificate(client_crt);     // mTLS: el broker verifica al sensor
  net.setPrivateKey(client_key);
  mqtt.setServer(BROKER, 8883);
}

void loop() {
  if (!mqtt.connected()) mqtt.connect("sensor01");
  float c = temperatureRead();        // sensor interno de ejemplo
  char msg[48]; snprintf(msg, sizeof msg, "{\\"c\\":%.1f}", c);
  mqtt.publish("casa/sensor01/temperatura", msg);
  mqtt.loop();
  delay(30000);
}`, 'Firmware del sensor (fragmento ilustrativo)')}
        ${code('bash', `# Crear una CA propia y un certificado por dispositivo (laboratorio)
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 -keyout ca.key -out ca.crt -subj "/CN=CA-Casa"
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout sensor01.key -out sensor01.csr -subj "/CN=sensor01"
openssl x509 -req -in sensor01.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 825 -out sensor01.crt
# ACL: sensor01 solo puede escribir en su propio tema
printf "user sensor01\\ntopic write casa/sensor01/#\\n" | sudo tee -a /etc/mosquitto/acl`, 'PKI mínima para tus dispositivos')}
        ${box('cruce', 'Siguiente paso', `<p>Lleva las lecturas a Home Assistant o a Grafana, y entrena un modelo sencillo de detección de anomalías (por ejemplo, Isolation Forest) como en ${x('ia', 'IA aplicada')}.</p>`)}`,
        q: { p: 'En el ejemplo, ¿qué garantiza el mTLS?', o: ['Que el sensor consuma menos', 'Que el broker y el sensor se autentiquen mutuamente con certificados', 'Que el Wi-Fi sea más rápido', 'Nada'], a: 1, e: 'Con TLS mutuo, el sensor verifica al broker y el broker verifica al sensor; un dispositivo falso no puede publicar.' },
      },
    ],
  });
})();
