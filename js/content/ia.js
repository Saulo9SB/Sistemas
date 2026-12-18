/* Sección: IA aplicada — cómo se construye, lectura de labios, inferencia por canales laterales, defensa y riesgos */
(function () {
  const { code, box, table, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'ia', icon: '🤖', title: 'IA aplicada: cómo se construye todo esto con inteligencia artificial', short: 'IA aplicada', group: 'Futuro', color: '#a78bfa',
    desc: 'Cómo se diseña un sistema de IA paso a paso; lectura de labios por video; inferir escritura y tecleo desde video, sonido, calor, Wi-Fi o sensores; más de 20 ejemplos reales; IA para defender, IA como amenaza, y un proyecto de IA para cada sección.',
    intro: box('ia', 'Enfoque de esta sección', '<p>Aquí se explica <b>cómo funcionan</b> estos sistemas (datos, modelos, métricas y límites) y <b>cómo protegerse</b>. Muchas de estas técnicas son de doble uso: la misma lectura de labios que ayuda a una persona con laringectomía a "hablar" puede usarse para espiar. Por eso cada caso incluye condiciones reales, límites y defensas. Las cifras provienen de artículos de investigación publicados y se obtuvieron en condiciones de laboratorio.</p>'),
    lessons: [
      {
        id: 'ia-pipeline', lvl: 1, era: 'ahora', t: 'Cómo se construye un sistema de IA, de la idea al despliegue',
        html: `<p>Todos los ejemplos de esta sección, desde leer labios hasta detectar malware, siguen el mismo proceso:</p>
        ${diagram(`1 PROBLEMA      ¿Qué entrada y qué salida?  (video de boca → texto) · ¿cómo mido el éxito?
2 DATOS         Recolectar (con consentimiento y licencia) · limpiar · etiquetar · dividir: entrenamiento / validación / prueba
3 PREPROCESO    Extraer la región útil (boca, mano, ventana de audio) · normalizar · aumentar datos
4 MODELO        Elegir arquitectura (CNN, Transformer…) o partir de un modelo preentrenado (transfer learning)
5 ENTRENAMIENTO Minimizar una función de pérdida con GPU · ajustar hiperparámetros
6 EVALUACIÓN    Métricas en datos NUNCA vistos · análisis de errores · sesgos
7 DESPLIEGUE    API, app o dispositivo · latencia · costo · privacidad
8 MONITOREO     El mundo cambia (deriva de datos) · reentrenar · auditar`, 'El ciclo de vida de un proyecto de aprendizaje automático')}
        ${table(['Tipo de aprendizaje', 'Idea', 'Ejemplo en seguridad'], [['Supervisado', 'Aprende de ejemplos etiquetados (entrada → respuesta correcta)', 'Clasificar correos en phishing / legítimo'], ['No supervisado', 'Encuentra estructura sin etiquetas', 'Detectar inicios de sesión anómalos (laboratorio 08 de Python)'], ['Autosupervisado', 'Crea sus propias etiquetas a partir de los datos (predecir partes ocultas)', 'Los grandes modelos de lenguaje y AV-HuBERT para labios'], ['Por refuerzo', 'Aprende por prueba y error con recompensas', 'Agentes que juegan CTF o ajustan defensas']])}
        ${table(['Arquitectura', 'Buena para', 'Dónde aparece aquí'], [['CNN (redes convolucionales)', 'Imágenes y patrones locales', 'Recortes de la boca, imágenes térmicas, espectrogramas de audio'], ['CNN 3D / (2+1)D', 'Video: espacio + tiempo', 'Movimiento de labios y manos'], ['RNN / LSTM / GRU', 'Secuencias (hoy menos usadas)', 'LipNet original'], ['Transformer / Conformer', 'Secuencias largas con atención; el estándar actual', 'Lectura de labios moderna, LLM, análisis de registros'], ['CTC', 'Alinear una secuencia de entrada con texto sin saber dónde empieza cada letra', 'Voz y labios a texto'], ['Autoencoders / Isolation Forest', 'Anomalías', 'Tráfico de red, sensores IoT'], ['Modelos de difusión', 'Generar imágenes, audio, video', 'Deepfakes y su detección']])}
        ${table(['Métrica', 'Qué mide'], [['Exactitud (accuracy)', '% de aciertos (engaña si las clases están desbalanceadas)'], ['Precisión / exhaustividad (recall) / F1', 'Cuántas alertas son reales / cuántos ataques se detectan / equilibrio'], ['WER / CER', 'Tasa de error de palabras / caracteres en reconocimiento de voz, labios o escritura'], ['Top-k', '¿La respuesta correcta está entre las k primeras? (contraseñas, palabras)'], ['Falsos positivos por día', 'Lo que de verdad importa en un SOC']])}
        ${box('tip', 'Herramientas para empezar', ul(['Python + <b>PyTorch</b> (o JAX/TensorFlow), <b>scikit-learn</b> para lo clásico.', '<b>Hugging Face</b>: miles de modelos y conjuntos de datos preentrenados.', '<b>OpenCV</b> y <b>MediaPipe</b> (Google): detectar rostros, puntos de los labios y de las manos en tiempo real.', '<b>Whisper</b> (OpenAI, código abierto): voz a texto multilingüe.', 'GPU gratuita para aprender: Google Colab, Kaggle Notebooks.', 'Modelos de lenguaje locales: Ollama, llama.cpp.']))}`,
        q: { p: '¿Por qué se evalúa un modelo con datos que nunca vio en el entrenamiento?', o: ['Para que sea más rápido', 'Para medir si generaliza y no solo memorizó', 'Porque es obligatorio por ley', 'No hace falta'], a: 1, e: 'Un modelo puede memorizar su conjunto de entrenamiento (sobreajuste); solo los datos nuevos revelan su rendimiento real.' },
      },
      {
        id: 'ia-labios', lvl: 2, era: 'ahora', t: 'Lectura de labios con IA (reconocimiento visual del habla)',
        html: `<p>La <b>lectura de labios automática</b> (VSR, Visual Speech Recognition) convierte el video de una boca en texto, sin audio. Su versión audiovisual (AVSR) combina audio y video para entender voz en ambientes ruidosos.</p>
        ${tl([['2016', 'LipNet (Universidad de Oxford)', 'Primer modelo de extremo a extremo a nivel de frase. En el conjunto GRID (frases de vocabulario muy limitado, como "place blue at F two now", grabadas de frente) logró ~95 % de exactitud, frente a ~52 % de lectores humanos expertos en la misma tarea.'], ['2017', 'Watch, Listen, Attend and Spell (Oxford + DeepMind)', 'Entrenado con miles de horas de programas de la BBC (conjunto LRS). Superó a un lector de labios profesional en ese material.'], ['2018', 'LRS3', 'Conjunto con más de 400 horas de charlas TED; se volvió la referencia.'], ['2022', 'AV-HuBERT (Meta)', 'Aprendizaje autosupervisado con video y audio sin etiquetar: necesita mucho menos texto transcrito.'], ['2023', 'Auto-AVSR (Imperial College)', 'Usó un reconocedor de voz para generar automáticamente transcripciones de miles de horas extra de video; bajó el error visual en LRS3 a cerca de 20 % WER.'], ['2024–2026', 'Modelos multilingües y en tiempo real', 'Investigación en lectura de labios en varios idiomas, combinación con grandes modelos de lenguaje para corregir frases y aplicaciones médicas de accesibilidad.']])}
        <h3>Cómo funciona por dentro</h3>
        ${diagram(`Video (25 fps)
  │ 1. Detección de rostro y 68+ puntos faciales (MediaPipe Face Mesh, RetinaFace)
  │ 2. Recorte y alineación de la región de la boca (≈ 88×88 px, escala de grises)
  ▼
Frontend visual: convolución 3D (captura movimiento entre fotogramas) + ResNet-18 por fotograma
  ▼
Codificador temporal: Transformer / Conformer (atención sobre toda la secuencia)
  ▼
Decodificador: CTC + atención  ──►  "hola cómo estás"
  ▲
Modelo de lenguaje (opcional): elige la frase más probable entre las que "se ven" igual`, 'Arquitectura típica de un lector de labios moderno')}
        ${code('python', `import torch, torch.nn as nn, torchvision

class LectorLabios(nn.Module):
    """Esqueleto didáctico de un modelo VSR (no entrenado). Entrada: (lote, 1, T, 88, 88)."""
    def __init__(self, vocab=40, d=256):
        super().__init__()
        self.front3d = nn.Sequential(                      # movimiento corto entre fotogramas
            nn.Conv3d(1, 64, kernel_size=(5, 7, 7), stride=(1, 2, 2), padding=(2, 3, 3)),
            nn.BatchNorm3d(64), nn.ReLU(), nn.MaxPool3d((1, 3, 3), (1, 2, 2), (0, 1, 1)))
        r = torchvision.models.resnet18()
        r.conv1 = nn.Conv2d(64, 64, 3, 1, 1, bias=False)
        r.fc = nn.Linear(512, d)
        self.resnet = r                                    # apariencia de la boca en cada fotograma
        capa = nn.TransformerEncoderLayer(d, nhead=4, batch_first=True)
        self.temporal = nn.TransformerEncoder(capa, num_layers=6)   # contexto de toda la frase
        self.salida = nn.Linear(d, vocab)                  # letras + "en blanco" para CTC

    def forward(self, x):
        b, _, t, h, w = x.shape
        x = self.front3d(x)                                # (b, 64, t, h', w')
        x = x.transpose(1, 2).reshape(b * t, 64, x.shape[-2], x.shape[-1])
        x = self.resnet(x).view(b, t, -1)                  # (b, t, d)
        return self.salida(self.temporal(x)).log_softmax(-1)

modelo = LectorLabios()
print(modelo(torch.randn(2, 1, 29, 88, 88)).shape)          # torch.Size([2, 29, 40])
perdida = nn.CTCLoss(blank=0)                               # se entrena con pares (video, texto)`, 'Esqueleto en PyTorch (para entender la arquitectura)')}
        <h3>Límites reales</h3>
        ${ul(['<b>Visemas</b>: varios sonidos se ven idénticos en los labios (p, b, m; f, v; t, d, n). Por eso el contexto y el modelo de lenguaje son decisivos.', 'Requiere buena resolución, rostro casi de frente, iluminación y que la boca no esté tapada.', 'Las cifras de laboratorio (frases de TED o BBC en inglés) no se trasladan directamente a video de vigilancia lejano, de lado o en otro idioma.', 'En español hay menos datos de entrenamiento (existen conjuntos como LIP-RTVE, con programas de la televisión española).'])}
        ${box('defensa', 'Usos positivos y riesgos', '<p><b>Positivos</b>: comunicación para personas que perdieron la voz (por ejemplo, la app SRAVI en hospitales), subtítulos en ambientes ruidosos, restaurar diálogos de películas mudas o videos sin sonido, mejorar el reconocimiento de voz en autos. <b>Riesgos</b>: vigilancia de conversaciones a distancia con cámaras. <b>Protección</b>: en conversaciones sensibles, cuidar la línea de visión de cámaras y ventanas; en la Unión Europea, la Ley de IA restringe la vigilancia biométrica en espacios públicos.</p>')}
        ${box('reto', 'Proyecto para ti (ético y realizable)', `<p>Con tu propia cara y con consentimiento: graba 50 videos cortos diciendo 10 palabras distintas, recorta la boca con MediaPipe Face Mesh (puntos de los labios), y entrena un clasificador de palabras aisladas (como el conjunto LRW pero en pequeño). Después prueba el modelo abierto ${a('https://github.com/mpc001/auto_avsr', 'Auto-AVSR')} sobre tus videos.</p>`)}`,
        q: { p: '¿Qué son los "visemas" y por qué limitan la lectura de labios?', o: ['Errores de la cámara', 'Grupos de sonidos que se ven iguales en los labios (p, b, m)', 'Un tipo de red neuronal', 'Idiomas'], a: 1, e: 'Como varios fonemas comparten la misma forma de boca, el modelo necesita contexto y un modelo de lenguaje para desambiguar.' },
      },
      {
        id: 'ia-escritura', lvl: 2, era: 'ahora', t: 'Inferir lo que alguien escribe: video, sonido, calor y sensores',
        html: `<p>Lo que escribes deja rastros físicos: el movimiento de la mano o del bolígrafo, el sonido de cada tecla, el calor de los dedos, la vibración del teléfono e incluso alteraciones de la señal Wi-Fi. La investigación en <b>canales laterales</b> demostró que la IA puede reconstruir texto a partir de esos rastros. Así funciona, en general:</p>
        ${diagram(`Señal física ──► segmentar eventos ──► extraer características ──► clasificar ──► modelo de lenguaje ──► texto
(video, audio,    (cada pulsación,      (espectrograma,          (CNN/Transformer:   (corrige con palabras
 calor, sensor)    cada trazo)           trayectoria, imagen)     qué tecla/letra)    y frases probables)`, 'El patrón común de todos estos sistemas')}
        ${table(['Señal', 'Qué se infiere', 'Investigación', 'Resultado reportado (laboratorio)', 'Condiciones / límites'], [
          ['Video de la mano escribiendo a mano (sin ver el papel)', 'Texto manuscrito a partir del movimiento del bolígrafo o la mano', 'Trabajos de reconstrucción de trayectorias de escritura (2013 en adelante) y reconocimiento de escritura "en el aire"', 'Reconocimiento alto en vocabulario limitado', 'Cámara cercana, ángulo favorable, un solo escritor'],
          ['Video de una videollamada (hombros y brazos)', 'Teclas pulsadas por el movimiento del cuerpo', '"Zoom on the Keystrokes" (NDSS 2021)', 'Recuperó una parte importante de palabras y contraseñas de prueba', 'Persona visible, teclado en posición conocida'],
          ['Audio de un teclado', 'Cada tecla tiene un sonido ligeramente distinto', 'Harrison, Toreini y Mehrnezhad (2023)', '95 % de teclas grabando con un teléfono cercano; 93 % a través de Zoom', 'Entrenado con ese teclado y esa persona'],
          ['Imagen térmica del teclado', 'Qué teclas se tocaron y en qué orden (las más recientes están más calientes)', 'ThermoSecure, Universidad de Glasgow (2022)', '86 % de contraseñas recuperadas si la foto se toma en los 20 s posteriores', 'Cámara térmica, poco tiempo después; peor con teclados metálicos'],
          ['Sensores de un reloj inteligente', 'Texto tecleado por el movimiento de la muñeca', 'MoLe (MobiCom 2015)', 'Reconstrucción parcial de palabras', 'Reloj en la muñeca que teclea'],
          ['Acelerómetro y giroscopio del teléfono', 'PIN y toques en pantalla por cómo se mueve el teléfono', 'TapLogger (2012) y sucesores', 'PIN de 4 dígitos en pocos intentos', 'Requiere una app con acceso a sensores (hoy más restringido)'],
          ['Señal Wi-Fi (CSI)', 'Pulsaciones por cómo los dedos alteran la señal', 'WiKey (2015)', '77–93 % de teclas', 'Entorno controlado, persona quieta'],
          ['Reflejo en anteojos durante videollamadas', 'Texto en la pantalla reflejado en los lentes', '"Private Eye" (IEEE S&P 2023)', 'Texto grande legible con cámaras de 720p', 'Lentes, buena iluminación de pantalla'],
        ])}
        ${box('defensa', 'Cómo protegerte', ul(['<b>Passkeys y gestores de contraseñas</b>: si no tecleas la contraseña, no hay pulsaciones que inferir.', 'MFA: aunque se obtenga una contraseña, no basta.', 'En videollamadas: silenciar el micrófono al escribir; fondo o encuadre que no muestre hombros y teclado; cuidado con lentes reflejantes.', 'Teclados virtuales con disposición aleatoria para PIN en cajeros y terminales.', 'Permisos de sensores restringidos en el teléfono (Android e iOS ya limitan la frecuencia en segundo plano).', 'Tapar el teclado del cajero al teclear el PIN (protege de cámaras normales y térmicas).']))}
        ${box('reto', 'Proyecto ético', '<p>Construye un reconocedor de <b>tu propia</b> escritura "en el aire": con MediaPipe Hands sigue la punta del dedo índice frente a la cámara, guarda la trayectoria (x, y, t) de cada letra que dibujas y entrena un clasificador (por ejemplo una pequeña red 1D-CNN o LSTM). Es la misma idea que los sistemas de investigación, con tus datos y para accesibilidad o control por gestos.</p>')}`,
        q: { p: '¿Qué medida neutraliza casi todos estos ataques de inferencia de contraseñas tecleadas?', o: ['Teclear más rápido', 'Usar passkeys o un gestor que rellene la contraseña, más MFA', 'Usar mayúsculas', 'Cambiar de teclado cada semana'], a: 1, e: 'Si no hay pulsaciones de la contraseña, no hay nada que inferir; y con MFA una contraseña sola no basta.' },
      },
      {
        id: 'ia-senales', lvl: 2, era: 'ahora', t: '25 ejemplos: la IA que extrae información de señales inesperadas',
        html: `<p>Catálogo de investigaciones publicadas que muestran cuánta información "fuga" el mundo físico. Sirve para entender el alcance de la IA y diseñar defensas.</p>
        ${table(['#', 'Señal', 'Qué se obtiene', 'Referencia', 'Cómo se construye (resumen)'], [
          ['1', 'Video de una bolsa de papitas o una planta', 'Sonido de la habitación', 'Visual Microphone, MIT (2014)', 'Video de alta velocidad; se miden vibraciones sub-píxel y se reconstruye la onda sonora'],
          ['2', 'Vibraciones de un foco colgante', 'Conversaciones a distancia', 'Lamphone (2020)', 'Sensor electro-óptico con telescopio; filtrado y modelo de reconstrucción de audio'],
          ['3', 'LED de encendido de un dispositivo grabado en video', 'Llaves criptográficas', 'Video-based cryptanalysis, Nassi et al. (2023)', 'El brillo del LED varía con el consumo de la CPU; la cámara (rolling shutter) lo muestrea'],
          ['4', 'Giroscopio del teléfono', 'Fragmentos de voz', 'Gyrophone, Stanford (2014)', 'El giroscopio capta vibraciones acústicas; clasificador de palabras'],
          ['5', 'Señal Wi-Fi', 'Postura del cuerpo (como una "cámara" a través de paredes)', 'DensePose from WiFi, CMU (2023)', 'Amplitud y fase de CSI → red que produce el mapa del cuerpo'],
          ['6', 'Wi-Fi', 'Quién está en la habitación, respiración, caídas', 'Investigación de "WiFi sensing"; estándar IEEE 802.11bf', 'Patrones de CSI + clasificadores'],
          ['7', 'Forma de caminar en video', 'Identidad de la persona (aun con el rostro cubierto)', 'Reconocimiento de marcha (gait recognition)', 'Siluetas o esqueletos → embeddings de identidad'],
          ['8', 'Voz', 'Una aproximación al rostro', 'Speech2Face, MIT (2019)', 'Rasgos de voz → embedding facial → generador de rostro (muy aproximado)'],
          ['9', 'Unos segundos de voz', 'Clon de la voz', 'Modelos de clonación (desde 2023 con 3 s de muestra)', 'Codec neuronal + modelo de lenguaje de audio'],
          ['10', 'Una foto', 'Ubicación donde se tomó', 'PlaNet de Google (2016) y herramientas actuales de geolocalización por IA', 'Clasificación de celdas geográficas con millones de fotos geoetiquetadas'],
          ['11', 'Actividad cerebral (fMRI)', 'Imagen aproximada de lo que la persona veía', 'Takagi y Nishimoto (2023)', 'Señal fMRI → espacios latentes de un modelo de difusión'],
          ['12', 'Señales cerebrales', 'Texto aproximado de lo que se escucha o imagina', 'Decodificador semántico, UT Austin (2023)', 'fMRI + modelo de lenguaje; solo funcionó con cooperación del participante'],
          ['13', 'Teclado + video de manos', 'Contraseñas', 'Varios trabajos de "shoulder surfing" automatizado', 'Detección de dedos + mapeo a teclas'],
          ['14', 'Sonido de una impresora 3D', 'La pieza que imprime', 'Ataques acústicos a manufactura (2016)', 'Sonido de motores → trayectoria del cabezal'],
          ['15', 'Consumo eléctrico', 'Qué video ves en la TV o qué aparato usas', 'Monitoreo de carga no intrusivo (NILM)', 'Desagregar la curva de consumo con redes neuronales'],
          ['16', 'Huella de tráfico cifrado', 'Qué sitio visitas pese a HTTPS/Tor', 'Website fingerprinting (Deep Fingerprinting, 2018)', 'Tamaños y tiempos de paquetes → CNN'],
          ['17', 'Tráfico cifrado de altavoces inteligentes o cámaras', 'Si hay movimiento en casa, qué comando se dio', 'Análisis de tráfico IoT', 'Patrones de volumen y tiempo'],
          ['18', 'Emisiones electromagnéticas del monitor', 'Lo que hay en la pantalla', 'TEMPEST clásico y "Deep-TEMPEST" (2024)', 'Radio definida por software + red que reconstruye el texto'],
          ['19', 'Reflejos en los ojos de una foto', 'Lo que la persona estaba viendo; también detectar deepfakes', 'Análisis de reflejos corneales', 'Ampliación + comparación de reflejos en ambos ojos'],
          ['20', 'Microvariaciones de color de la piel en video', 'Pulso cardiaco', 'Fotopletismografía remota (rPPG), MIT Eulerian Video Magnification (2012)', 'Amplificar cambios de color sutiles; también se usa para detectar deepfakes'],
          ['21', 'Ritmo de tecleo', 'Identidad del usuario', 'Biometría de comportamiento (keystroke dynamics)', 'Tiempos entre teclas → modelo de identidad; usado en antifraude bancario'],
          ['22', 'Movimiento del ratón', 'Bot vs humano, identidad', 'reCAPTCHA y antifraude', 'Trayectorias → clasificadores'],
          ['23', 'Texto escrito', 'Autor probable', 'Estilometría', 'Rasgos de estilo → clasificadores; también para atribuir textos generados por IA'],
          ['24', 'Imágenes satelitales', 'Actividad militar, económica, incendios', 'Análisis de imágenes de satélite (OSINT)', 'Detección de objetos y cambios'],
          ['25', 'Código binario', 'Si es malware y de qué familia', 'EMBER (2018) y modelos de los antivirus actuales', 'Características del archivo → gradient boosting o redes'],
        ])}
        ${box('tip', 'La lección general', '<p>Casi toda señal física correlacionada con un secreto puede, con suficientes datos y un modelo adecuado, revelar parte de ese secreto. Por eso la seguridad moderna busca que el secreto <b>no dependa</b> de un solo factor observable (passkeys, MFA, cifrado de extremo a extremo, rellenar el tráfico, limitar permisos de sensores).</p>')}`,
        q: { p: 'El "Visual Microphone" del MIT recuperaba sonido a partir de…', o: ['Un micrófono escondido', 'Video de alta velocidad de objetos que vibran con el sonido', 'Wi-Fi', 'Un satélite'], a: 1, e: 'Las ondas sonoras hacen vibrar objetos de forma microscópica; el video de alta velocidad capta esas vibraciones sub-píxel.' },
      },
      {
        id: 'ia-defensa', lvl: 3, era: 'ahora', t: 'IA para defender: del antispam a los agentes que encuentran vulnerabilidades',
        html: `${table(['Aplicación', 'Cómo funciona', 'Productos / ejemplos'], [
          ['Filtrado de spam y phishing', 'Clasificadores de texto, URL e imágenes; reputación', 'Gmail bloquea más del 99,9 % del spam y phishing con modelos de ML'],
          ['Detección de malware', 'Modelos sobre características estáticas y comportamiento', 'Motores de ML de los EDR (Defender, CrowdStrike, SentinelOne); conjunto abierto EMBER'],
          ['UEBA (comportamiento de usuarios)', 'Línea base por usuario y alertas por desviaciones', 'Sentinel, Splunk UBA, Exabeam'],
          ['Detección de fraude', 'Grafos y gradient boosting sobre transacciones', 'Bancos y pasarelas de pago'],
          ['Copilotos para el SOC', 'Modelos de lenguaje que resumen incidentes, traducen preguntas a consultas KQL/SPL y explican scripts', 'Microsoft Security Copilot, Gemini en Google SecOps, Charlotte AI'],
          ['Descubrimiento de vulnerabilidades', 'Agentes con LLM que leen código, generan pruebas y confirman fallas', 'Google Big Sleep encontró en 2024 una falla explotable real en SQLite; en el reto DARPA AIxCC (final en agosto de 2025) sistemas autónomos encontraron y parchearon vulnerabilidades en software abierto'],
          ['Pruebas de penetración asistidas', 'Agentes que encadenan reconocimiento y validación bajo supervisión', 'En 2025 el agente autónomo XBOW llegó a encabezar la clasificación de HackerOne en EE. UU.'],
          ['Detección de deepfakes', 'Artefactos de generación, inconsistencias fisiológicas, procedencia C2PA', 'Herramientas de verificación de medios y bancos (prueba de vida)'],
        ])}
        ${code('python', `# Clasificador de URLs de phishing con características simples (didáctico)
from sklearn.ensemble import GradientBoostingClassifier
import re, math
from collections import Counter

def caracteristicas(url: str) -> list[float]:
    host = re.sub(r"^https?://", "", url).split("/")[0]
    ent = -sum(c / len(url) * math.log2(c / len(url)) for c in Counter(url).values())
    return [len(url), host.count("."), host.count("-"), int(bool(re.match(r"^\\d+\\.\\d+", host))),
            int("@" in url), int(url.startswith("https")), sum(ch.isdigit() for ch in host), ent,
            int(any(p in url.lower() for p in ("login", "verify", "update", "secure", "account")))]

X = [caracteristicas(u) for u in ["https://www.banco.com/inicio", "http://banco-com.verify-login.xyz/secure/account",
                                    "https://github.com/python", "http://192.0.2.7/login/update.php"]]
y = [0, 1, 0, 1]                      # en la práctica: decenas de miles de ejemplos (p. ej. PhishTank, OpenPhish)
modelo = GradientBoostingClassifier().fit(X, y)
print(modelo.predict_proba([caracteristicas("http://secure-banco.account-verify.top/login")])[0][1])`, 'Idea de un detector de phishing')}
        ${box('tip', 'Lo que funciona en producción', ul(['IA para <b>priorizar y resumir</b>, personas para <b>decidir</b>.', 'Combinar reglas (conocido), modelos (desconocido) e inteligencia de amenazas (contexto).', 'Medir falsos positivos: un modelo con 99 % de exactitud que genera 10 000 alertas falsas al día es inútil.']))}`,
        q: { p: 'En un SOC, ¿cuál es el rol más efectivo de la IA hoy?', o: ['Reemplazar a todos los analistas', 'Priorizar, enriquecer y resumir alertas para que las personas decidan más rápido', 'Apagar los firewalls', 'Ninguno'], a: 1, e: 'Los copilotos aceleran la investigación; las decisiones de impacto (aislar, bloquear, notificar) siguen requiriendo criterio humano.' },
      },
      {
        id: 'ia-riesgos', lvl: 3, era: 'ahora', t: 'IA como amenaza y la seguridad de los propios sistemas de IA',
        html: `<h3>Cómo usan la IA los atacantes</h3>
        ${table(['Uso', 'Caso conocido'], [['Fraude con deepfake en videollamada', 'Arup (Hong Kong, 2024): un empleado transfirió unos 25 millones de dólares tras una videollamada con un "director financiero" y colegas generados por IA'], ['Clonación de voz', 'Estafas del "familiar en apuros" y suplantación de directivos por teléfono'], ['Phishing a escala y sin faltas de ortografía', 'Mensajes personalizados en cualquier idioma'], ['Trabajadores remotos falsos', 'Candidatos con identidades y rostros alterados por IA en entrevistas (redes de TI de Corea del Norte)'], ['Automatizar intrusiones', 'En noviembre de 2025 Anthropic informó haber detectado y cortado una campaña de espionaje, atribuida a un grupo patrocinado por el Estado chino, que usó un agente de IA para ejecutar gran parte de las tareas de intrusión con poca intervención humana']])}
        <h3>Atacar a la IA misma</h3>
        ${table(['Ataque', 'Idea', 'Defensa'], [['Inyección de instrucciones (prompt injection)', 'Texto oculto en una web, correo o documento que el modelo lee y obedece como si fueran órdenes', 'Separar instrucciones de datos, mínimos permisos para herramientas, confirmación humana en acciones sensibles'], ['Envenenamiento de datos', 'Contaminar los datos de entrenamiento para crear puertas traseras', 'Procedencia de datos, auditoría'], ['Ejemplos adversarios', 'Cambios imperceptibles que confunden al modelo (pegatinas en señales de alto, 2017)', 'Entrenamiento adversario, múltiples sensores'], ['Extracción de modelo o datos', 'Robar el modelo o datos de entrenamiento consultándolo', 'Límites de tasa, privacidad diferencial'], ['Jailbreak', 'Convencer al modelo de saltarse sus políticas', 'Capas de seguridad, monitoreo'], ['Agencia excesiva', 'Un agente con demasiados permisos ejecuta acciones dañinas', 'Mínimo privilegio, entornos aislados, aprobación humana'], ['Cadena de suministro de modelos', 'Modelos o archivos de pesos maliciosos (pickle) en repositorios públicos', 'Formatos seguros (safetensors), escaneo, firmas']])}
        ${box('info', 'Marcos de referencia', ul([`${a('https://genai.owasp.org/llm-top-10/', 'OWASP Top 10 para aplicaciones LLM (2025)')}`, `${a('https://atlas.mitre.org', 'MITRE ATLAS')}: el "ATT&amp;CK" de los ataques a IA`, 'NIST AI RMF (Marco de gestión de riesgos de IA)', 'Ley de IA de la UE: prácticas prohibidas aplicables desde febrero de 2025 (puntuación social, ciertos usos de reconocimiento biométrico en tiempo real en espacios públicos, inferir emociones en el trabajo o la escuela), obligaciones para modelos de propósito general desde agosto de 2025.']))}
        ${box('defensa', 'Defensa personal contra deepfakes', ul(['Palabra clave familiar para emergencias.', 'Verificar pagos y cambios por un segundo canal conocido, aunque la voz o el video sean "perfectos".', 'Desconfiar de la urgencia y del secreto ("no se lo digas a nadie").', 'Pedir en videollamada algo que el atacante no pueda preparar (girar la cabeza, mostrar un objeto).']))}`,
        q: { p: '¿Qué es una inyección de instrucciones (prompt injection)?', o: ['Un virus en la GPU', 'Contenido que el modelo lee (web, correo, archivo) con órdenes ocultas que intenta que obedezca', 'Un tipo de SQL', 'Un error de hardware'], a: 1, e: 'Por eso los agentes deben tratar lo que leen como datos y pedir confirmación antes de acciones sensibles.' },
      },
      {
        id: 'ia-proyectos', lvl: 3, era: 'ahora', t: 'Un proyecto de IA para cada sección de esta enciclopedia',
        html: `<p>La forma de aprender IA aplicada es construir. Este es un proyecto por sección, ordenado de menor a mayor dificultad, con los datos y herramientas para hacerlo de forma legal.</p>
        ${table(['Sección', 'Proyecto', 'Datos', 'Herramientas / modelo'], [
          [x('linux', '🐧 Linux'), 'Asistente que explica comandos y advierte de los peligrosos antes de ejecutarlos', 'Páginas man, tldr-pages', 'LLM local (Ollama) + reglas'],
          [x('python', '🐍 Python'), 'Detector de anomalías en registros de SSH (amplía el laboratorio 08 con datos reales de tu servidor)', 'Tus propios auth.log', 'scikit-learn: Isolation Forest, LOF'],
          [x('redes', '🌐 Redes'), 'IDS con aprendizaje automático sobre flujos de red', 'CIC-IDS2017, UNSW-NB15 (académicos)', 'Random Forest / XGBoost; cuidado con la fuga de datos entre entrenamiento y prueba'],
          [x('firewall', '🧱 Firewall'), 'Detector de "beaconing" (malware que llama a casa a intervalos regulares)', 'Registros de tu firewall o Zeek', 'Estadística de intervalos + clustering'],
          [x('servidores', '🖥️ Servidores'), 'Clasificador de peticiones web maliciosas (inyecciones, escaneos)', 'Registros de tu Juice Shop atacado por ti mismo', 'TF-IDF de caracteres + regresión logística'],
          [x('ciberseguridad', '🛡️ Ciberseguridad'), 'Clasificador de correos de phishing', 'Corpus públicos de phishing y spam', 'Transformers pequeños (DistilBERT multilingüe)'],
          [x('osint', '🔎 OSINT'), 'Verificador de imágenes: búsqueda de duplicados y metadatos + detección de imágenes generadas', 'Tus fotos + conjuntos públicos de imágenes sintéticas', 'CLIP embeddings, clasificadores de detección'],
          [x('iot', '📡 IoT'), 'Mantenimiento predictivo y anomalías en sensores', 'Tu sensor ESP32 o conjuntos públicos', 'Autoencoders sobre series de tiempo'],
          [x('blockchain', '⛓️ Blockchain'), 'Clasificar direcciones ilícitas a partir del grafo de transacciones', 'Elliptic Data Set (Bitcoin, etiquetado y público)', 'Redes neuronales de grafos (GNN)'],
          [x('devops', '♾️ DevOps'), 'Revisor de código que detecta secretos y patrones inseguros y explica la corrección', 'Tus repositorios', 'Semgrep + LLM para explicar'],
          [x('infraestructura', '🏗️ Infraestructura'), 'Detección de actividad anómala en registros de la nube', 'CloudTrail de tu cuenta de laboratorio', 'Modelos por identidad'],
          [x('cuantica', '⚛️ Cuántica'), 'Decodificador de corrección de errores con redes neuronales', 'Simulaciones con Stim', 'Ejemplo real: AlphaQubit de Google DeepMind (2024)'],
          ['🤖 IA', 'Lector de labios de palabras aisladas o escritura en el aire (tu propia cara/mano)', 'Tus videos con consentimiento', 'MediaPipe + CNN 3D / LSTM'],
        ])}
        ${box('tip', 'Ruta de aprendizaje de IA', ol(['Python + NumPy + pandas.', 'Matemáticas básicas: álgebra lineal, probabilidad, derivadas (3Blue1Brown, Khan Academy).', 'Aprendizaje automático clásico con scikit-learn (curso gratuito de Andrew Ng o el de Kaggle).', 'Deep learning con PyTorch (fast.ai, gratuito).', 'Transformers y Hugging Face (curso gratuito de Hugging Face).', 'Seguridad de IA: OWASP LLM Top 10 y MITRE ATLAS.', 'Proyectos propios publicados en GitHub con su informe.']))}`,
        q: { p: '¿Qué conjunto de datos público permite practicar la detección de transacciones ilícitas en Bitcoin?', o: ['MNIST', 'Elliptic Data Set', 'ImageNet', 'LRS3'], a: 1, e: 'Elliptic publicó un grafo de transacciones de Bitcoin con nodos etiquetados como lícitos o ilícitos para investigación.' },
      },
    ],
  });
})();
