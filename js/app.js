/* =====================================================================
 * app.js — Enrutador, menú, buscador, progreso y páginas
 * ===================================================================== */
(function () {
  'use strict';
  const CA = window.CA, H = CA.H, esc = CA.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LVL = { 1: ['Básico', 'b'], 2: ['Intermedio', 'i'], 3: ['Experto', 'e'] };
  const ERA = { antes: '🕰️ Antes', medio: '⚙️ En medio', ahora: '🚀 Ahora' };

  // ---------------- Progreso ----------------
  const store = (() => { try { localStorage.setItem('__ca', 1); localStorage.removeItem('__ca'); return localStorage; } catch { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; } })();
  const KEY = 'catlas-progress-v1';
  const P = Object.assign({ read: {}, quiz: {}, labs: {}, retos: {} }, (() => { try { return JSON.parse(store.getItem(KEY)) || {}; } catch { return {}; } })());
  const save = () => { store.setItem(KEY, JSON.stringify(P)); renderLevel(); };
  CA.progress = P; CA.save = save;
  CA.toast = (msg) => {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'show'; clearTimeout(t._h); t._h = setTimeout(() => (t.className = ''), 2600);
  };

  const allLessons = () => CA.sections.flatMap((s) => s.lessons.map((l) => Object.assign(l, { s })));
  const findLesson = (id) => allLessons().find((l) => l.id === id);
  const findSection = (id) => CA.sections.find((s) => s.id === id);
  function pct() { const L = allLessons(); return L.length ? Math.round((100 * L.filter((l) => P.read[l.id]).length) / L.length) : 0; }
  function renderLevel() { const p = pct(); $('#levelNum').textContent = p + '%'; $('#levelBar').style.width = p + '%'; }
  const secPct = (s) => Math.round((100 * s.lessons.filter((l) => P.read[l.id]).length) / s.lessons.length);

  // ---------------- Menú ----------------
  const GROUPS = ['Fundamentos', 'Sistemas', 'Seguridad', 'Futuro'];
  function renderNav() {
    const g = (name) => CA.sections.filter((s) => s.group === name).map((s) => `<a href="#/s/${s.id}"><span class="ico">${s.icon}</span>${esc(s.short || s.title)}<span class="badge">${s.lessons.length}</span></a>`).join('');
    $('#nav').innerHTML = `
      <div class="nav-section">Empezar</div>
      <a href="#/"><span class="ico">🏠</span>Inicio</a>
      <a href="#/ruta"><span class="ico">🗺️</span>Ruta de aprendizaje</a>
      ${GROUPS.map((n) => `<div class="nav-section">${n}</div>${g(n)}`).join('')}
      <div class="nav-section">Practicar y consultar</div>
      <a href="#/labs"><span class="ico">🧪</span>Laboratorios<span class="badge">${Object.keys(CA.labs).length}</span></a>
      <a href="#/linea"><span class="ico">📰</span>Hackeos e hitos<span class="badge">${CA.incidents.length}</span></a>
      <a href="#/glosario"><span class="ico">📚</span>Glosario<span class="badge">${CA.glossary.length}</span></a>
      <a href="#/recursos"><span class="ico">🔗</span>Recursos y certificaciones</a>
      <a href="#/progreso"><span class="ico">📈</span>Mi progreso</a>`;
  }
  function markNav() {
    const h = location.hash || '#/';
    $$('#nav a').forEach((a) => {
      const href = a.getAttribute('href');
      const on = href === h || (href !== '#/' && h.startsWith(href + '/')) || (h.startsWith('#/l/') && href === '#/s/' + (findLesson(h.slice(4)) || {}).sec);
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function setSidebar(open) {
    $('#sidebar').classList.toggle('open', open); $('#sidebarBackdrop').hidden = !open;
    $('#menuBtn').setAttribute('aria-expanded', String(open));
  }

  // ---------------- Páginas ----------------
  const view = () => $('#view');
  const levelTag = (l) => `<span class="lvl lvl-${LVL[l][1]}">${LVL[l][0]}</span>`;

  function pageHome(el) {
    const L = allLessons();
    el.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Enciclopedia de tecnología · enfoque en ciberseguridad</p>
        <h1>Aprende cómo funciona <span class="grad-text">la tecnología</span>, cómo se ataca y cómo se defiende</h1>
        <p class="lead">${CA.sections.length} secciones y ${L.length} lecciones ordenadas de <b>básico</b> a <b>intermedio</b> y <b>experto</b>: la tecnología de <b>antes</b> (de dónde viene), la de <b>en medio</b> (lo que sigue corriendo) y la de <b>ahora</b> (lo que se usa hoy). Cada lección cruza datos con las demás, trae comandos probados, hitos e incidentes reales explicados de forma informativa, y una pregunta para comprobar.</p>
        <div class="hero-actions"><a class="btn primary" href="#/ruta">🗺️ Ver la ruta completa</a><a class="btn" href="#/lab/terminal">🐧 Abrir la terminal Linux con retos</a><a class="btn" href="#/linea">📰 Hackeos que cambiaron todo</a></div>
      </section>
      ${H.box('info', 'Cómo leer esta enciclopedia', `<p>Ve sección por sección o sigue la <a href="#/ruta">ruta</a>. Las etiquetas ${levelTag(1)} ${levelTag(2)} ${levelTag(3)} indican el nivel. Los recuadros <b>🔀 Cruce</b> conectan temas (por ejemplo, cómo un firewall protege un servidor Linux que corre un contenedor de DevOps). Los <b>🎯 Ataque</b> explican <i>qué</i> hace un atacante y por qué funciona, nunca un paso a paso ofensivo; los <b>🛡️ Defensa</b> dicen cómo se detiene.</p>`)}
      ${GROUPS.map((g) => `<h2>${g}</h2><div class="cards">${CA.sections.filter((s) => s.group === g).map(secCard).join('')}</div>`).join('')}
      <h2>Practicar</h2>
      <div class="cards">${Object.values(CA.labs).map(labCard).join('')}</div>
      ${H.box('warn', 'Ética y ley', '<p>Todo lo de esta página es para aprender y defender. Escanear, probar contraseñas o acceder a sistemas que no son tuyos <b>sin permiso por escrito</b> es delito en casi todos los países (en México, el Código Penal Federal, arts. 211 bis 1 a 211 bis 7; en EE. UU., la CFAA; en España, el art. 197 bis del Código Penal). Practica en los laboratorios de esta página, en máquinas virtuales propias o en plataformas legales como TryHackMe, Hack The Box, OverTheWire o picoCTF.</p>')}`;
  }
  const secCard = (s) => `<a class="card sec-card" href="#/s/${s.id}" style="--c:${s.color || 'var(--accent)'}"><div class="card-ico">${s.icon}</div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><div class="card-foot"><span>${s.lessons.length} lecciones</span><span class="pbar"><i style="width:${secPct(s)}%"></i></span></div></a>`;
  const labCard = (l) => `<a class="card" href="#/lab/${l.id}"><div class="card-ico">${l.icon}</div><h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p>${P.labs[l.id] ? '<span class="done-tag">✔ usado</span>' : ''}</a>`;

  function pageSection(el, id) {
    const s = findSection(id); if (!s) return notFound(el);
    const by = (n) => s.lessons.filter((l) => l.lvl === n);
    el.innerHTML = `
      <nav class="crumbs"><a href="#/">Inicio</a> › ${esc(s.title)}</nav>
      <header class="sec-head" style="--c:${s.color || 'var(--accent)'}"><div class="sec-ico">${s.icon}</div><div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.desc)}</p>
      <div class="sec-meta"><span>${s.lessons.length} lecciones</span><span>${secPct(s)}% leído</span><span class="pbar wide"><i style="width:${secPct(s)}%"></i></span></div></div></header>
      ${s.intro || ''}
      ${[1, 2, 3].filter((n) => by(n).length).map((n) => `<h2>${levelTag(n)} Nivel ${LVL[n][0].toLowerCase()}</h2><ol class="lesson-list">${by(n).map((l) => `<li class="${P.read[l.id] ? 'done' : ''}"><a href="#/l/${l.id}"><span class="ln">${l.n}</span><span class="lt">${esc(l.t)}</span>${l.era ? `<span class="era">${ERA[l.era]}</span>` : ''}${P.read[l.id] ? '<span class="chk">✔</span>' : ''}</a></li>`).join('')}</ol>`).join('')}
      ${s.labs ? `<h2>Laboratorios de esta sección</h2><div class="cards">${s.labs.map((k) => CA.labs[k]).filter(Boolean).map(labCard).join('')}</div>` : ''}`;
  }

  function pageLesson(el, id) {
    const l = findLesson(id); if (!l) return notFound(el);
    const s = l.s, i = s.lessons.indexOf(l), prev = s.lessons[i - 1], next = s.lessons[i + 1] || (CA.sections[CA.sections.indexOf(s) + 1] || {}).lessons?.[0];
    const q = l.q;
    el.innerHTML = `
      <nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/s/${s.id}">${s.icon} ${esc(s.title)}</a> › Lección ${l.n}</nav>
      <article class="lesson">
        <header><div class="tags">${levelTag(l.lvl)}${l.era ? `<span class="era">${ERA[l.era]}</span>` : ''}</div><h1>${esc(l.t)}</h1></header>
        ${l.html}
        ${q ? `<section class="quiz" aria-labelledby="qz-${l.id}"><h2 id="qz-${l.id}">✅ Comprueba</h2><p><b>${q.p}</b></p>
          <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt" data-j="${j}">${o}</button>`).join('')}</div><div class="quiz-fb" aria-live="polite"></div></section>` : ''}
        <div class="lesson-actions"><button type="button" class="btn ${P.read[l.id] ? '' : 'primary'}" id="readBtn">${P.read[l.id] ? '✔ Leída (desmarcar)' : 'Marcar como leída'}</button></div>
        <nav class="pager">${prev ? `<a class="btn" href="#/l/${prev.id}">← ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/l/${next.id}">${esc(next.t)} →</a>` : ''}</nav>
      </article>`;
    $('#readBtn').onclick = () => { if (P.read[l.id]) delete P.read[l.id]; else { P.read[l.id] = Date.now(); CA.toast('✔ Lección guardada en tu progreso'); } save(); pageLesson(el, id); };
    if (q) $$('.opt', el).forEach((b) => (b.onclick = () => {
      const ok = +b.dataset.j === q.a;
      $$('.opt', el).forEach((x) => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      $('.quiz-fb', el).innerHTML = `<p class="${ok ? 'good' : 'badtxt'}">${ok ? '¡Correcto!' : 'No exactamente.'}</p>${q.e ? `<p>${q.e}</p>` : ''}`;
      if (ok) { P.quiz[l.id] = 1; if (!P.read[l.id]) { P.read[l.id] = Date.now(); CA.toast('✔ Correcto: lección marcada como leída'); } save(); $('#readBtn').textContent = '✔ Leída (desmarcar)'; $('#readBtn').classList.remove('primary'); }
    }));
  }

  function pageLabs(el) {
    el.innerHTML = `<h1>🧪 Laboratorios</h1><p class="lead">Se ejecutan aquí mismo, en tu navegador, sin instalar nada y sin tocar ninguna red real. Al final encontrarás los laboratorios de Python para correr en tu computadora (solo contra <code>127.0.0.1</code> o tus propias máquinas virtuales).</p>
      <div class="cards">${Object.values(CA.labs).map(labCard).join('')}</div>
      ${CA.pythonLabsHTML ? CA.pythonLabsHTML() : ''}`;
  }
  function pageLab(el, id) {
    const lab = CA.labs[id]; if (!lab) return notFound(el);
    el.innerHTML = `<nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/labs">Laboratorios</a> › ${esc(lab.title)}</nav><h1>${lab.icon} ${esc(lab.title)}</h1><p class="lead">${esc(lab.desc)}</p><div class="lab-root"></div>`;
    P.labs[id] = 1; save();
    lab.run($('.lab-root', el));
  }

  function pageTimeline(el, params) {
    const cats = [...new Set(CA.incidents.map((x) => x.cat))];
    const sel = params.get('cat') || '';
    const list = CA.incidents.filter((x) => !sel || x.cat === sel).sort((a, b) => a.y - b.y);
    const era = (y) => (y < 2000 ? 'antes' : y < 2016 ? 'medio' : 'ahora');
    el.innerHTML = `<h1>📰 Hackeos, incidentes e hitos</h1>
      <p class="lead">Los casos que cambiaron cómo se hace seguridad. Cada ficha explica <b>qué pasó</b>, <b>por qué funcionó</b> (a nivel conceptual), <b>qué consecuencias tuvo</b> y <b>qué lección dejó</b>. No hay instrucciones de ataque: el objetivo es entender y defender.</p>
      <div class="chips"><a class="chip ${sel ? '' : 'on'}" href="#/linea">Todos (${CA.incidents.length})</a>${cats.map((c) => `<a class="chip ${c === sel ? 'on' : ''}" href="#/linea?cat=${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</div>
      <div class="incidents">${list.map((x) => `<article class="incident" id="inc-${x.id}"><div class="inc-y">${x.y}<span class="era">${ERA[era(x.y)]}</span></div><div class="inc-b"><h3>${esc(x.t)} <span class="inc-cat">${esc(x.cat)}</span></h3>${x.html}${x.x ? `<p class="small">Ver también: ${x.x.map(([t, txt]) => H.x(t, txt)).join(' · ')}</p>` : ''}</div></article>`).join('')}</div>`;
  }

  function pageGlossary(el, params) {
    const f = (params.get('q') || '').toLowerCase();
    const list = CA.glossary.slice().sort((a, b) => a[0].localeCompare(b[0], 'es'));
    el.innerHTML = `<h1>📚 Glosario</h1><p class="lead">${list.length} términos explicados en simple. Filtra escribiendo:</p>
      <input class="input" id="gf" type="search" placeholder="Ej.: DNS, SIEM, hash, VLAN…" value="${esc(f)}" aria-label="Filtrar glosario">
      <dl class="gloss" id="gl">${list.map(([t, d, s]) => `<div class="g-item" data-k="${esc((t + ' ' + d).toLowerCase())}"><dt>${esc(t)}${s ? ` <a class="small" href="#/s/${s}">${(findSection(s) || {}).icon || ''}</a>` : ''}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
    const apply = () => { const v = $('#gf').value.toLowerCase().trim(); $$('.g-item', el).forEach((g) => (g.hidden = v && !g.dataset.k.includes(v))); };
    $('#gf').oninput = apply; apply();
  }

  function pageResources(el) {
    el.innerHTML = `<h1>🔗 Recursos, plataformas y certificaciones</h1><p class="lead">Enlaces reales y vigentes para seguir aprendiendo y practicar legalmente.</p>
      ${CA.resourcesIntro || ''}
      ${CA.resources.map((g) => `<h2>${g.cat}</h2>${g.html || ''}<div class="res">${(g.items || []).map(([n, u, d]) => `<a class="res-item" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)} ↗</b><span>${d}</span></a>`).join('')}</div>`).join('')}`;
  }

  function pageRoute(el) {
    const order = CA.routeOrder || CA.sections.map((s) => s.id);
    const phase = (n) => order.map(findSection).filter(Boolean).map((s) => ({ s, ls: s.lessons.filter((l) => l.lvl === n) })).filter((x) => x.ls.length);
    el.innerHTML = `<h1>🗺️ Ruta de aprendizaje</h1>
      ${CA.routeIntro || ''}
      ${[1, 2, 3].map((n) => `<h2>${levelTag(n)} Fase ${n}: ${['', 'cimientos', 'oficio', 'especialista'][n]}</h2>
        <div class="route">${phase(n).map(({ s, ls }) => `<div class="route-step"><h3><a href="#/s/${s.id}">${s.icon} ${esc(s.title)}</a></h3><ol>${ls.map((l) => `<li class="${P.read[l.id] ? 'done' : ''}"><a href="#/l/${l.id}">${esc(l.t)}</a>${P.read[l.id] ? ' ✔' : ''}</li>`).join('')}</ol></div>`).join('')}</div>`).join('')}
      ${CA.routeOutro || ''}`;
  }

  function pageProgress(el) {
    const L = allLessons();
    el.innerHTML = `<h1>📈 Mi progreso</h1><p class="lead">Se guarda solo en este navegador.</p>
      <div class="stats"><div><b>${pct()}%</b><span>de la enciclopedia</span></div><div><b>${Object.keys(P.read).length}/${L.length}</b><span>lecciones leídas</span></div><div><b>${Object.keys(P.quiz).length}</b><span>preguntas acertadas</span></div><div><b>${Object.keys(P.labs).length}/${Object.keys(CA.labs).length}</b><span>laboratorios abiertos</span></div><div><b>${Object.keys(P.retos).length}</b><span>retos Linux resueltos</span></div></div>
      ${H.table(['Sección', 'Básico', 'Intermedio', 'Experto', 'Total'], CA.sections.map((s) => { const c = (n) => { const ls = s.lessons.filter((l) => l.lvl === n); return ls.length ? `${ls.filter((l) => P.read[l.id]).length}/${ls.length}` : '—'; }; return [`<a href="#/s/${s.id}">${s.icon} ${esc(s.title)}</a>`, c(1), c(2), c(3), `<span class="pbar"><i style="width:${secPct(s)}%"></i></span> ${secPct(s)}%`]; }))}
      <p><button class="btn" id="exp">⬇️ Exportar progreso</button> <button class="btn" id="imp">⬆️ Importar</button> <button class="btn danger" id="rst">Borrar progreso</button></p>`;
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P)], { type: 'application/json' })); a.download = 'ciberatlas-progreso.json'; a.click(); };
    $('#imp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { Object.assign(P, JSON.parse(await i.files[0].text())); save(); pageProgress(el); CA.toast('Progreso importado'); } catch { CA.toast('Archivo no válido'); } }; i.click(); };
    $('#rst').onclick = () => { if (confirm('¿Borrar todo tu progreso de este navegador?')) { ['read', 'quiz', 'labs', 'retos'].forEach((k) => (P[k] = {})); save(); pageProgress(el); } };
  }
  function notFound(el) { el.innerHTML = '<h1>No encontrado</h1><p><a href="#/">Volver al inicio</a></p>'; }

  // ---------------- Buscador ----------------
  let index = null;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
  function buildIndex() {
    index = [
      ...allLessons().map((l) => ({ t: l.t, sub: `${l.s.icon} ${l.s.title} · ${LVL[l.lvl][0]}`, href: '#/l/' + l.id, k: norm(l.t), body: norm(strip(l.html)) })),
      ...Object.values(CA.labs).map((l) => ({ t: l.title, sub: '🧪 Laboratorio', href: '#/lab/' + l.id, k: norm(l.title), body: norm(l.desc) })),
      ...CA.incidents.map((x) => ({ t: `${x.t} (${x.y})`, sub: '📰 Incidente · ' + x.cat, href: '#/linea?cat=' + encodeURIComponent(x.cat), k: norm(x.t), body: norm(strip(x.html)) })),
      ...CA.glossary.map(([t, d]) => ({ t, sub: '📚 Glosario', href: '#/glosario?q=' + encodeURIComponent(t), k: norm(t), body: norm(strip(d)) })),
    ];
  }
  function search(q) {
    if (!index) buildIndex();
    const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    return index.map((e) => ({ e, sc: w.reduce((a, x) => a + (e.k.includes(x) ? 10 : 0) + (e.body.includes(x) ? 1 : 0), 0) - (w.every((x) => e.k.includes(x) || e.body.includes(x)) ? 0 : 1000) }))
      .filter((r) => r.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 12).map((r) => r.e);
  }
  function initSearch() {
    const inp = $('#searchInput'), box = $('#searchResults');
    const close = () => { box.classList.remove('open'); };
    inp.addEventListener('input', () => {
      const r = search(inp.value);
      box.innerHTML = r.length ? r.map((e) => `<a href="${e.href}"><b>${esc(e.t)}</b><small>${esc(e.sub)}</small></a>`).join('') : (inp.value.trim() ? '<div class="nores">Sin resultados</div>' : '');
      box.classList.toggle('open', !!inp.value.trim());
    });
    box.addEventListener('click', () => { close(); inp.value = ''; });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = $('a', box); if (a) { location.hash = a.getAttribute('href'); close(); inp.value = ''; inp.blur(); } } if (e.key === 'Escape') { close(); inp.blur(); } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); } });
  }

  // ---------------- Router ----------------
  function route() {
    const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean), params = new URLSearchParams(qs || ''), el = view();
    const pages = { '': pageHome, s: (e) => pageSection(e, parts[1]), l: (e) => pageLesson(e, parts[1]), labs: pageLabs, lab: (e) => pageLab(e, parts[1]), linea: (e) => pageTimeline(e, params), glosario: (e) => pageGlossary(e, params), recursos: pageResources, ruta: pageRoute, progreso: pageProgress };
    (pages[parts[0] || ''] || notFound)(el);
    markNav(); setSidebar(false); window.scrollTo(0, 0);
    const t = $('h1', el); document.title = (t && parts.length ? t.textContent.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim() + ' · ' : '') + 'CiberAtlas';
    if (parts.length) el.focus({ preventScroll: true });
  }

  // Copiar bloques de código
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.copy'); if (!b) return;
    const txt = b.closest('.code').querySelector('code').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = '¡Copiado!'; setTimeout(() => (b.textContent = 'Copiar'), 1400); }).catch(() => CA.toast('Selecciona el texto y cópialo con Ctrl+C'));
  });

  // ---------------- Arranque ----------------
  renderNav(); renderLevel(); initSearch();
  $('#menuBtn').onclick = () => setSidebar(!$('#sidebar').classList.contains('open'));
  $('#sidebarBackdrop').onclick = () => setSidebar(false);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSidebar(false); });
  $('#themeBtn').onclick = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; store.setItem('catlas-theme', t); };
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
