# CiberAtlas · Enciclopedia de Tecnología y Ciberseguridad

Enciclopedia web en español, organizada como un **libro interactivo**, gratuita y sin dependencias, que recorre la historia y el presente de la tecnología **con enfoque en ciberseguridad**: de lo básico a experto, con cruces entre secciones, línea de tiempo de incidentes reales y laboratorios que se ejecutan en el navegador o en tu equipo.

**Sitio:** https://saulo9sb.github.io/Sistemas/

## Qué contiene

| Grupo | Secciones |
| --- | --- |
| Fundamentos | Bases de la computación (hardware, binario, sistema operativo, internet, terminal) · Historia de la programación y de la seguridad · Redes e IP · Linux (comandos y retos) · Python contra redes |
| Sistemas | Servidores · Firewall · Infraestructura · Arquitectura · DevOps / DevSecOps |
| Seguridad | Ciberseguridad (atacantes, defensa, SOC, respuesta) · OSINT · Red profunda y red oscura |
| Futuro | IoT · Blockchain · Computación cuántica · Inteligencia artificial (cómo construir todo con IA) |

- **17 capítulos y 125 lecciones** numeradas como un libro, en tres niveles (básico, intermedio, experto) y tres eras (antes, en medio, ahora).
- Cada lección abre con **"En palabras simples"**, cierra con **"Ideas clave"** y una pregunta; cada capítulo tiene objetivos, requisitos previos, una analogía, resumen y fuentes primarias (RFC, NIST, OWASP, MITRE…).
- **~70 figuras y diagramas** (SVG que se adaptan al tema claro u oscuro), numerados con su pie de figura.
- **Glosario de 181 términos** que aparecen como *tooltips* sobre el texto (ratón, teclado o toque), con navegación A–Z.
- **Biblioteca de 94 papers fundamentales**, de Turing (1936) al white paper de Bitcoin y *Attention Is All You Need* (el Transformer de Google): resumen en palabras simples, por qué importa, nivel de lectura y enlace verificado a la fuente, su DOI o arXiv.
- **Línea de tiempo** con 51 hackeos e incidentes explicados de forma informativa: qué pasó, por qué fue posible, consecuencias y lección. Sin instrucciones de ataque.
- **Estudio activo:** examen por capítulo, repaso de preguntas falladas, tarjetas de memoria con repetición espaciada, notas, marcadores, insignias y racha de estudio.
- **Lectura cómoda:** índice del libro, versión imprimible por capítulo, tabla "En esta lección", tiempo de lectura, barra de progreso, tamaño de letra, modo enfoque y atajos de teclado (`?`).
- Progreso guardado en tu navegador (exportar/importar), búsqueda con teclado, tema claro/oscuro y funcionamiento sin conexión (PWA).

La lista completa de las 50 mejoras de la edición 2 está en [MEJORAS.md](MEJORAS.md) y en la página *Novedades* del sitio.

## Laboratorios

En el navegador (no instalas nada):

| Laboratorio | Qué practicas |
| --- | --- |
| 🐧 Terminal Linux con 20 retos | Navegación, `grep`, `find`, tuberías, permisos SUID, investigación de una intrusión |
| 🧮 Subredes (CIDR) | Red, broadcast, hosts, máscara en binario y modo práctica |
| 🧱 Simulador de firewall | Orden de reglas, política por defecto y su equivalente en nftables |
| ⛓️ Blockchain desde cero | Minado con SHA-256, dificultad y detección de alteraciones |
| 🔐 Criptografía práctica | Hashes, efecto avalancha, codificar ≠ cifrar, César, fuerza de contraseñas |
| 🕵️ Analista de registros | Casos de SSH y de un servidor web, con preguntas |
| 📨 Auditor de cabeceras HTTP | Nota y explicación de cada protección |
| 🚪 Entrenador de puertos | Tarjetas rápidas y riesgo de exponer cada servicio |
| 🔢 Conversor de bases y bytes | Decimal, binario, hexadecimal, octal y texto a UTF-8 |
| 🔑 Calculadora chmod | Permisos rwx ↔ octal, SUID/SGID/sticky y avisos de riesgo |
| 🎣 ¿Es phishing? | 10 mensajes ficticios con las señales explicadas |
| 🔎 Expresiones regulares | Probador en vivo sobre registros, con retos |

En tu equipo, con Python: [`labs/python/`](labs/python/) (análisis de registros, sockets, escáner de puertos solo para redes propias, cabeceras HTTP, Scapy, integridad de archivos, honeypot y detección de anomalías con IA).

## Ejecutar en local

Es un sitio estático. Puedes abrir `index.html` directamente, o servirlo:

```powershell
python -m http.server 8000
```

y visitar http://localhost:8000.

## Estructura

```
index.html            Página única
css/styles.css        Estilos (tema claro/oscuro, móvil)
js/core.js            Registro de secciones, laboratorios y ayudantes de contenido
js/app.js             Enrutador, libro, tooltips, estudio, búsqueda, progreso
js/content/*.js       Una sección por archivo + incidentes, glosario y recursos
js/content/meta.js    Objetivos, requisitos, analogías, resúmenes y fuentes por capítulo
js/content/guia*.js   "En palabras simples" e "Ideas clave" de cada lección
js/content/diagramas.js  Figuras SVG (motor CA.D en core.js)
tests/check.mjs       Pruebas de contenido y enlaces (también en GitHub Actions)
js/labs/*.js          Laboratorios del navegador
labs/python/          Laboratorios de Python
sw.js, manifest.webmanifest, icon.svg   PWA
```

Para añadir una lección, edita el archivo de su sección en `js/content/`, agrega un objeto `{ id, lvl, era, t, html, q }` a `lessons` y su guía en `guia1.js`/`guia2.js`. Antes de publicar, ejecuta:

```powershell
node tests/check.mjs
```

## Uso responsable

Material **educativo y defensivo**. Practica solo en sistemas propios, en laboratorios preparados para ello (por ejemplo los enlazados en la sección de recursos) o con autorización por escrito. Acceder sin permiso a sistemas ajenos es delito en la mayoría de los países.
