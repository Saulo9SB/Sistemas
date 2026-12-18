/* =====================================================================
 * core.js — Espacio de nombres CA (CiberAtlas) y ayudantes para escribir contenido
 * Cada archivo de js/content/ llama a CA.section({...}) con sus lecciones.
 * ===================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CA = (window.CA = {
    sections: [],      // secciones de la enciclopedia
    labs: {},          // laboratorios en el navegador: id -> { title, icon, desc, run(el) }
    glossary: [],      // [término, definición, sección]
    resources: [],     // { cat, items: [[nombre, url, descripción]] }
    incidents: [],     // línea de tiempo de incidentes
    esc,
  });

  CA.section = (s) => {
    s.lessons.forEach((l, i) => { l.sec = s.id; l.n = i + 1; });
    CA.sections.push(s);
  };
  CA.lab = (id, def) => { CA.labs[id] = Object.assign({ id }, def); };

  // ---------- Ayudantes de contenido (H) ----------
  const H = (CA.H = {});
  // Bloque de código con botón de copiar. lang: bash, python, powershell, text, nginx, yaml…
  H.code = (lang, text, title) => `<div class="code"><div class="code-h"><span>${esc(title || lang)}</span><button class="copy" type="button" aria-label="Copiar código">Copiar</button></div><pre><code class="lang-${esc(lang)}">${esc(String(text).replace(/^\n+|\s+$/g, ''))}</code></pre></div>`;
  // Recuadros: info, tip, warn, hito, cruce, ataque, defensa, noticia, reto
  const ICON = { info: 'ℹ️', tip: '💡', warn: '⚠️', hito: '🏁', cruce: '🔀', ataque: '🎯', defensa: '🛡️', noticia: '📰', reto: '🧩', ia: '🤖' };
  H.box = (type, title, html) => `<div class="callout ${type}"><b>${ICON[type] || ''} ${title}</b>${html}</div>`;
  // Tabla: cabeceras y filas (las celdas aceptan HTML)
  H.table = (head, rows, cls) => `<div class="tbl-wrap"><table class="tbl ${cls || ''}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  // Tabla de comandos: [[comando, qué hace], …]
  H.cmds = (rows) => H.table(['Comando', 'Qué hace'], rows.map(([c, d]) => [`<code>${esc(c)}</code>`, d]), 'cmds');
  // Enlace externo
  H.a = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text || esc(url)}↗</a>`;
  // Referencia cruzada a otra sección o lección
  H.x = (target, text) => `<a class="xref" href="#/${target.includes('/') ? target : 's/' + target}">${text}</a>`;
  // Lista rápida
  H.ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  H.ol = (items) => `<ol>${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
  // Línea de tiempo: [[año, título, texto], …]
  H.tl = (rows) => `<ol class="tl">${rows.map(([y, t, d]) => `<li><span class="tl-y">${y}</span><div><b>${t}</b>${d ? `<p>${d}</p>` : ''}</div></li>`).join('')}</ol>`;
  // Tarjetas de definición: [[título, texto], …]
  H.cards = (rows) => `<div class="mini-cards">${rows.map(([t, d]) => `<div class="mini-card"><b>${t}</b><p>${d}</p></div>`).join('')}</div>`;
  // Diagrama en texto monoespaciado
  H.diagram = (text, title) => `<figure class="diagram"><pre>${esc(String(text).replace(/^\n+|\s+$/g, ''))}</pre>${title ? `<figcaption>${title}</figcaption>` : ''}</figure>`;
  // Botón que abre un laboratorio
  H.lab = (id, text) => `<a class="btn lab-btn" href="#/lab/${id}">🧪 ${text || 'Abrir laboratorio'}</a>`;
})();
