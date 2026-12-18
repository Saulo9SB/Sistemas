/* Novedades: registro de cambios y las 50 mejoras de la edición 2 */
(function () {
  CA.version = '2.0';
  CA.updated = '2026-12-18';
  CA.repo = 'https://github.com/Saulo9SB/Sistemas';
  CA.changelog = [
    { v: '2.0', fecha: '2026-12-18', titulo: 'Edición tipo libro: 50 mejoras', grupos: [
      ['📖 Lectura tipo libro', [
        'Capítulos y lecciones numerados como un libro (Capítulo 4 · Lección 4.2).',
        'Índice general del libro con todos los capítulos, lecciones y su estado.',
        'Versión imprimible de cada capítulo (o guardable como PDF).',
        'Tabla "En esta lección" generada automáticamente.',
        'Tiempo estimado de lectura por lección y por capítulo.',
        'Barra de progreso de lectura al desplazarse.',
        'Objetivos de aprendizaje al inicio de cada capítulo.',
        'Requisitos previos por capítulo, con enlaces, para no dejar huecos.',
        'Analogía de entrada ("Piénsalo así") en cada capítulo.',
        'Resumen del capítulo y fuentes primarias (RFC, NIST, OWASP, MITRE…).',
        'Figuras numeradas con pie de figura (Figura N.M).',
        'Más de 40 diagramas SVG nuevos que se adaptan al tema claro u oscuro.',
        'Anclas enlazables en cada subtítulo de lección.',
      ]],
      ['💡 Comprensión', [
        'Tooltips automáticos del glosario sobre los términos técnicos del texto.',
        'Tooltips accesibles con teclado y pantalla táctil.',
        'Cuadro "En palabras simples" al inicio de cada lección.',
        'Cuadro "Ideas clave" al final de cada lección.',
        'Capítulo nuevo "Bases de la computación" con 8 lecciones (hardware, binario, sistema operativo, programas, internet, terminal, higiene digital, laboratorio en casa).',
        'Aviso de nivel: las lecciones intermedias y expertas enlazan las básicas pendientes del mismo capítulo.',
        'Glosario ampliado con más de 20 términos nuevos.',
        'Glosario con navegación A–Z y "Aparece en" (lecciones que usan cada término).',
        '12 incidentes históricos nuevos en la línea de tiempo (Melissa, Code Red, Conficker, Mt. Gox, Bangladés/SWIFT, EternalBlue, Spectre, Marriott, Twitter 2020, ProxyLogon, LastPass, 3CX).',
      ]],
      ['🧠 Estudio activo', [
        'Página de repaso con las preguntas que fallaste.',
        'Examen por capítulo con puntuación guardada.',
        'Tarjetas de memoria (flashcards) del glosario con repetición espaciada.',
        'Notas personales en cada lección.',
        'Marcadores de lecciones.',
        'Insignias por capítulo completado y examen aprobado.',
        '"Continuar donde lo dejé" en la portada.',
        'Racha de días de estudio.',
      ]],
      ['🧪 Laboratorios nuevos', [
        'Conversor de bases (decimal, binario, hex, octal) y de texto a bytes UTF-8.',
        'Calculadora de permisos chmod con avisos de riesgo (777, SUID).',
        '"¿Es phishing?": 10 mensajes ficticios con las señales explicadas.',
        'Probador de expresiones regulares sobre registros reales, con retos.',
      ]],
      ['🧭 Navegación', [
        'Atajos de teclado (j/k, /, ?, t, f, b) con ventana de ayuda.',
        'Preferencias de lectura: tamaño de letra y ancho del texto.',
        'Modo enfoque que oculta el menú.',
        'Buscador navegable con flechas y términos resaltados.',
        'Filtro por nivel en cada capítulo.',
        'Barra de anterior/siguiente fija en móvil.',
        'Botón "volver arriba".',
        'Mapa visual de dependencias entre capítulos en la ruta de aprendizaje.',
      ]],
      ['✅ Calidad profesional', [
        'Pie de página con versión, fecha de actualización y repositorio.',
        'Enlace "Reportar un error" en cada lección (issue de GitHub prellenado).',
        'Página de novedades (esta página).',
        'Página 404 propia y robots.txt.',
        'Datos estructurados (JSON-LD) y descripción dinámica por página.',
        'Accesibilidad: foco visible, movimiento reducido, figuras con texto alternativo.',
        'Pruebas automáticas de contenido y enlaces, ejecutadas en GitHub Actions.',
        'Service worker con caché versionada de todos los archivos nuevos.',
      ]],
    ] },
    { v: '1.0', fecha: '2026-12-18', titulo: 'Primera edición', grupos: [['Contenido', ['16 secciones y 117 lecciones', '8 laboratorios en el navegador y 8 de Python', 'Línea de tiempo, glosario, ruta y recursos']]] },
  ];
})();
