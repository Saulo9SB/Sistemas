# CiberAtlas · Enciclopedia de Tecnología y Ciberseguridad

Enciclopedia web en español, gratuita y sin dependencias, que recorre la historia y el presente de la tecnología **con enfoque en ciberseguridad**: de lo básico a experto, con cruces entre secciones, línea de tiempo de incidentes reales y laboratorios que se ejecutan en el navegador o en tu equipo.

**Sitio:** https://saulo9sb.github.io/Sistemas/

## Qué contiene

| Grupo | Secciones |
| --- | --- |
| Fundamentos | Historia de la programación y de la seguridad · Redes e IP · Linux (comandos y retos) · Python contra redes |
| Sistemas | Servidores · Firewall · Infraestructura · Arquitectura · DevOps / DevSecOps |
| Seguridad | Ciberseguridad (atacantes, defensa, SOC, respuesta) · OSINT · Red profunda y red oscura |
| Futuro | IoT · Blockchain · Computación cuántica · Inteligencia artificial (cómo construir todo con IA) |

- **117 lecciones** en tres niveles (básico, intermedio, experto) y tres eras (antes, en medio, ahora), cada una con su pregunta de repaso.
- **Línea de tiempo** con ~40 hackeos e incidentes que cambiaron la industria, explicados de forma informativa: qué pasó, por qué fue posible, qué consecuencias tuvo y qué lección dejó. No contienen instrucciones de ataque.
- **Glosario** con ~160 términos, **ruta de estudio** recomendada, recursos externos y certificaciones.
- **Progreso** guardado en tu navegador (con exportar/importar), búsqueda global, tema claro/oscuro y funcionamiento sin conexión (PWA).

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
js/app.js             Enrutador, búsqueda, progreso, páginas
js/content/*.js       Una sección por archivo + incidentes, glosario y recursos
js/labs/*.js          Laboratorios del navegador
labs/python/          Laboratorios de Python
sw.js, manifest.webmanifest, icon.svg   PWA
```

Para añadir una lección, edita el archivo de su sección en `js/content/` y agrega un objeto `{ id, lvl, era, t, html, q }` a `lessons`.

## Uso responsable

Material **educativo y defensivo**. Practica solo en sistemas propios, en laboratorios preparados para ello (por ejemplo los enlazados en la sección de recursos) o con autorización por escrito. Acceder sin permiso a sistemas ajenos es delito en la mayoría de los países.
