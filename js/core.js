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
  // Figura numerada (la numeración "Figura N.M" la pone app.js al mostrar la lección)
  H.fig = (svg, caption) => `<figure class="fig">${svg}<figcaption>${caption}</figcaption></figure>`;

  // ---------- Datos complementarios ----------
  CA.guide = {};    // lección -> { s: 'en palabras simples', k: ['idea clave', …] }
  CA.meta = {};     // sección -> { obj, pre, analogia, resumen, fuentes, horas }
  CA.figures = {};  // lección -> [ { svg, cap, after } ]
  CA.addFig = (lesson, svg, cap, after) => (CA.figures[lesson] = CA.figures[lesson] || []).push({ svg, cap, after });

  // ---------- Mini motor de diagramas SVG (usa variables CSS: respeta tema claro/oscuro) ----------
  let uid = 0;
  const D = (CA.D = {});
  const lines = (t) => String(t).split('\n');
  const tw = (t) => Math.max(...lines(t).map((l) => l.length)) * 7.4 + 22;
  D.txt = (x, y, t, cls = '', anchor = 'middle') => { const L = lines(t), y0 = y - ((L.length - 1) * 16) / 2; return `<text x="${x}" y="${y0}" class="${cls}" text-anchor="${anchor}" dominant-baseline="middle">${L.map((l, i) => `<tspan x="${x}" dy="${i ? 16 : 0}">${esc(l)}</tspan>`).join('')}</text>`; };
  D.box = (x, y, w, h, t, cls = '') => `<g class="bx ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${t ? D.txt(x + w / 2, y + h / 2, t) : ''}</g>`;
  D.circ = (cx, cy, r, t, cls = '') => `<g class="bx ${cls}"><circle cx="${cx}" cy="${cy}" r="${r}"/>${t ? D.txt(cx, cy, t) : ''}</g>`;
  D.arrow = (x1, y1, x2, y2, label, cls = '', dy = -9) => `<g class="ar ${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#m${uid})"/>${label ? D.txt((x1 + x2) / 2, (y1 + y2) / 2 + dy, label, 'lbl') : ''}</g>`;
  D.path = (d, cls = '') => `<path d="${d}" class="pth ${cls}" marker-end="url(#m${uid})"/>`;
  // Envoltorio: crea el marcador de flecha único de este SVG
  D.svg = (w, h, title, body) => { uid++; const b = typeof body === 'function' ? body() : body; return `<svg class="fig-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><defs><marker id="m${uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk"/></marker></defs>${b}</svg>`; };
  // Importante: el cuerpo se pasa como función para que D.arrow use el marcador de este SVG.
  // Flujo horizontal de cajas: items = [[texto, clase], …]
  D.flow = (title, items, o = {}) => (() => {
    const h = o.h || 64, gap = o.gap || 46, ws = items.map(([t]) => Math.max(o.minw || 96, tw(t)));
    const W = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1) + 20, H = h + 40 + (o.labels ? 10 : 0);
    return D.svg(W, H, title, () => { let x = 10, out = ''; items.forEach(([t, c], i) => { out += D.box(x, 20, ws[i], h, t, c); if (i < items.length - 1) out += D.arrow(x + ws[i] + 3, 20 + h / 2, x + ws[i] + gap - 3, 20 + h / 2, o.labels && o.labels[i]); x += ws[i] + gap; }); return out; });
  })();
  // Capas apiladas (de arriba hacia abajo): items = [[texto, clase, nota-derecha], …]
  D.stack = (title, items, o = {}) => { const w = o.w || 360, h = o.h || 40, side = items.some((i) => i[2]) ? (o.side || 300) : 0, W = w + side + 20, H = items.length * (h + 8) + 12;
    return D.svg(W, H, title, () => items.map(([t, c, n], i) => D.box(10, 8 + i * (h + 8), w, h, t, c) + (n ? D.txt(w + 24, 8 + i * (h + 8) + h / 2, n, 'muted', 'start') : '')).join('')); };
  // Diagrama de secuencia: actores en columnas y mensajes en orden
  D.seq = (title, actors, msgs, o = {}) => { const cw = o.cw || 200, W = actors.length * cw, H = 70 + msgs.length * (o.step || 42) + 20;
    return D.svg(W, H, title, () => { let out = ''; actors.forEach((a, i) => { const x = cw / 2 + i * cw; out += D.box(x - 80, 8, 160, 40, a, 'c') + `<line x1="${x}" y1="48" x2="${x}" y2="${H - 8}" class="life"/>`; });
      msgs.forEach(([f, t, l, c], i) => { const y = 78 + i * (o.step || 42), x1 = cw / 2 + f * cw, x2 = cw / 2 + t * cw; if (f === t) { const w = Math.min(cw - 10, tw(l)); out += D.box(x1 - w / 2, y - 15, w, 30, l, (c || '') + ' note'); return; } out += D.arrow(x1 + (x2 > x1 ? 4 : -4), y, x2 + (x2 > x1 ? -6 : 6), y, l, c, -10); }); return out; }); };
  // Ciclo: cajas alrededor de un círculo con flechas entre ellas
  D.cycle = (title, items, o = {}) => { const R = o.r || 150, W = 2 * R + 220, H = 2 * R + 90, cx = W / 2, cy = H / 2, n = items.length;
    return D.svg(W, H, title, () => { let out = o.center ? D.txt(cx, cy, o.center, 'big') : ''; const P = items.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
      P.forEach(([x, y], i) => { const [x2, y2] = P[(i + 1) % n], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy), k = Math.min(0.32, 62 / L); out += D.arrow(x + dx * k, y + dy * k, x2 - dx * k, y2 - dy * k, '', 'soft'); });
      P.forEach(([x, y], i) => { const [t, c] = items[i], w = Math.max(110, tw(t)); out += D.box(x - w / 2, y - 24, w, 48, t, c); }); return out; }); };
  // Anillos concéntricos (defensa en profundidad, capas de la web…)
  D.rings = (title, items) => { const n = items.length, R = 40 + n * 34, W = 2 * R + 20, H = 2 * R + 20;
    return D.svg(W, H, title, () => items.map(([t, c], i) => { const r = R - i * 34; return `<g class="bx ${c || ''}"><circle cx="${W / 2}" cy="${H / 2}" r="${r}"/></g>` + D.txt(W / 2, H / 2 - r + (i === n - 1 ? r : 17), t, 'small'); }).join('')); };
})();
