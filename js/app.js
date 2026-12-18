/* =====================================================================
 * app.js — Enrutador, menú, buscador, progreso, lectura tipo libro,
 * tooltips del glosario, herramientas de estudio y preferencias.
 * ===================================================================== */
(function () {
  'use strict';
  const CA = window.CA, H = CA.H, esc = CA.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LVL = { 1: ['Básico', 'b'], 2: ['Intermedio', 'i'], 3: ['Experto', 'e'] };
  const LVL_TIP = { 1: 'Básico: no necesitas conocimientos previos de este tema.', 2: 'Intermedio: conviene haber leído las lecciones básicas del capítulo.', 3: 'Experto: integra varios capítulos; ideal para profundizar.' };
  const ERA = { antes: '🕰️ Antes', medio: '⚙️ En medio', ahora: '🚀 Ahora' };
  const ERA_TIP = { antes: 'Tecnología de origen: explica de dónde viene lo actual.', medio: 'Tecnología que sigue funcionando en muchos sistemas.', ahora: 'Lo que se usa hoy y las tendencias vigentes.' };

  // ---------------- Almacenamiento y progreso ----------------
  const store = (() => { try { localStorage.setItem('__ca', 1); localStorage.removeItem('__ca'); return localStorage; } catch { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; } })();
  const KEY = 'catlas-progress-v1';
  const P = Object.assign({ read: {}, quiz: {}, labs: {}, retos: {}, fail: {}, exam: {}, marks: {}, notes: {}, cards: {}, days: {}, last: '' }, (() => { try { return JSON.parse(store.getItem(KEY)) || {}; } catch { return {}; } })());
  ['fail', 'exam', 'marks', 'notes', 'cards', 'days'].forEach((k) => (P[k] = P[k] || {}));
  const save = () => { store.setItem(KEY, JSON.stringify(P)); renderLevel(); };
  CA.progress = P; CA.save = save;
  CA.toast = (msg) => {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'show'; clearTimeout(t._h); t._h = setTimeout(() => (t.className = ''), 2600);
  };
  const today = () => new Date().toISOString().slice(0, 10);
  const streak = () => { let n = 0; const d = new Date(); if (!P.days[today()]) d.setDate(d.getDate() - 1); while (P.days[d.toISOString().slice(0, 10)]) { n++; d.setDate(d.getDate() - 1); } return n; };

  // Preferencias de lectura
  const PREF_KEY = 'catlas-prefs';
  const PREF = Object.assign({ fs: 1, wide: false, focus: false }, (() => { try { return JSON.parse(store.getItem(PREF_KEY)) || {}; } catch { return {}; } })());
  const applyPrefs = () => { const r = document.documentElement; r.style.setProperty('--fs', PREF.fs); r.classList.toggle('wide', !!PREF.wide); r.classList.toggle('focus', !!PREF.focus); store.setItem(PREF_KEY, JSON.stringify(PREF)); };

  // ---------------- Estructura del libro ----------------
  const ORDER = (CA.routeOrder || []).filter((id) => CA.sections.some((s) => s.id === id)).concat(CA.sections.map((s) => s.id).filter((id) => !(CA.routeOrder || []).includes(id)));
  const chap = (s) => ORDER.indexOf(s.id) + 1;
  const sectionsBook = () => ORDER.map((id) => CA.sections.find((s) => s.id === id));
  const allLessons = () => sectionsBook().flatMap((s) => s.lessons.map((l) => Object.assign(l, { s })));
  const findLesson = (id) => allLessons().find((l) => l.id === id);
  const findSection = (id) => CA.sections.find((s) => s.id === id);
  const lnum = (l) => `${chap(l.s)}.${l.n}`;
  function pct() { const L = allLessons(); return L.length ? Math.round((100 * L.filter((l) => P.read[l.id]).length) / L.length) : 0; }
  function renderLevel() { const p = pct(); $('#levelNum').textContent = p + '%'; $('#levelBar').style.width = p + '%'; }
  const secPct = (s) => Math.round((100 * s.lessons.filter((l) => P.read[l.id]).length) / s.lessons.length);
  const strip = (h) => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
  const minutes = (html) => Math.max(1, Math.round(strip(html).split(' ').length / 170));
  const lessonHTML = (l) => {
    let h = l.html; const figs = CA.figures[l.id] || [];
    figs.forEach((f) => { const block = H.fig(f.svg, f.cap); const i = f.after ? h.indexOf(f.after) : h.indexOf('</p>'); h = i >= 0 ? h.slice(0, i + (f.after ? f.after.length : 4)) + block + h.slice(i + (f.after ? f.after.length : 4)) : block + h; });
    return h;
  };
  const lessonMin = (l) => minutes(l.html) + (CA.figures[l.id] || []).length;
  const secMin = (s) => s.lessons.reduce((a, l) => a + lessonMin(l), 0);
  const fmtMin = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim());

  // ---------------- Menú ----------------
  const GROUPS = ['Fundamentos', 'Sistemas', 'Seguridad', 'Futuro'];
  function renderNav() {
    const g = (name) => sectionsBook().filter((s) => s.group === name).map((s) => `<a href="#/s/${s.id}"><span class="ico">${s.icon}</span><span class="nt"><small>Cap. ${chap(s)}</small>${esc(s.short || s.title)}</span><span class="badge">${s.lessons.length}</span></a>`).join('');
    $('#nav').innerHTML = `
      <div class="nav-section">Empezar</div>
      <a href="#/"><span class="ico">🏠</span>Inicio</a>
      <a href="#/indice"><span class="ico">📖</span>Índice del libro</a>
      <a href="#/ruta"><span class="ico">🗺️</span>Ruta de aprendizaje</a>
      ${GROUPS.map((n) => `<div class="nav-section">${n}</div>${g(n)}`).join('')}
      <div class="nav-section">Practicar y repasar</div>
      <a href="#/labs"><span class="ico">🧪</span>Laboratorios<span class="badge">${Object.keys(CA.labs).length}</span></a>
      <a href="#/repaso"><span class="ico">🔁</span>Repaso y exámenes</a>
      <a href="#/tarjetas"><span class="ico">🃏</span>Tarjetas de memoria</a>
      <a href="#/marcadores"><span class="ico">🔖</span>Marcadores y notas</a>
      <div class="nav-section">Consultar</div>
      <a href="#/linea"><span class="ico">📰</span>Hackeos e hitos<span class="badge">${CA.incidents.length}</span></a>
      <a href="#/papers"><span class="ico">📄</span>Papers clave<span class="badge">${(CA.papers || []).length}</span></a>
      <a href="#/glosario"><span class="ico">📚</span>Glosario<span class="badge">${CA.glossary.length}</span></a>
      <a href="#/recursos"><span class="ico">🔗</span>Recursos y certificaciones</a>
      <a href="#/progreso"><span class="ico">📈</span>Mi progreso</a>
      <a href="#/novedades"><span class="ico">✨</span>Novedades</a>`;
  }
  function markNav() {
    const h = location.hash || '#/';
    $$('#nav a').forEach((a) => {
      const href = a.getAttribute('href');
      const on = href === h || (href !== '#/' && h.startsWith(href + '/')) || (h.startsWith('#/l/') && href === '#/s/' + (findLesson(h.slice(4).split('?')[0]) || {}).sec);
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function setSidebar(open) {
    $('#sidebar').classList.toggle('open', open); $('#sidebarBackdrop').hidden = !open;
    $('#menuBtn').setAttribute('aria-expanded', String(open));
  }

  // ---------------- Fragmentos comunes ----------------
  const levelTag = (l) => `<span class="lvl lvl-${LVL[l][1]}" data-tip="${esc(LVL_TIP[l])}">${LVL[l][0]}</span>`;
  const eraTag = (e) => (e ? `<span class="era" data-tip="${esc(ERA_TIP[e])}">${ERA[e]}</span>` : '');
  const secCard = (s) => `<a class="card sec-card" href="#/s/${s.id}" style="--c:${s.color || 'var(--accent)'}"><div class="card-ico">${s.icon}</div><p class="eyebrow">Capítulo ${chap(s)}</p><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><div class="card-foot"><span>${s.lessons.length} lecciones · ${fmtMin(secMin(s))}</span><span class="pbar"><i style="width:${secPct(s)}%"></i></span></div></a>`;
  const labCard = (l) => `<a class="card" href="#/lab/${l.id}"><div class="card-ico">${l.icon}</div><h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p>${P.labs[l.id] ? '<span class="done-tag">✔ usado</span>' : ''}</a>`;
  const badge = (s) => { const done = secPct(s) === 100, ex = (P.exam[s.id] || 0) >= 80; return done && ex ? '🏆' : done ? '🥈' : ex ? '🎓' : ''; };

  // ---------------- Páginas ----------------
  function pageHome(el) {
    const L = allLessons(), last = P.last && findLesson(P.last), st = streak();
    const next = last ? allLessons()[allLessons().indexOf(last) + (P.read[last.id] ? 1 : 0)] : null;
    el.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Enciclopedia de tecnología · enfoque en ciberseguridad · edición ${CA.version || '1.0'}</p>
        <h1>Aprende cómo funciona <span class="grad-text">la tecnología</span>, cómo se ataca y cómo se defiende</h1>
        <p class="lead">Un libro interactivo de ${ORDER.length} capítulos y ${L.length} lecciones, de <b>básico</b> a <b>experto</b>, con ${allLessons().reduce((a, l) => a + (lessonHTML(l).match(/<figure/g) || []).length, 0)} figuras y diagramas, ${CA.glossary.length} términos explicados al pasar el cursor, ${Object.keys(CA.labs).length} laboratorios y ${CA.incidents.length} incidentes reales contados de forma informativa.</p>
        <div class="hero-actions">${next ? `<a class="btn primary" href="#/l/${next.id}">▶ Continuar: ${esc(next.t)}</a>` : `<a class="btn primary" href="#/l/${L[0].id}">▶ Empezar por el capítulo 1</a>`}<a class="btn" href="#/indice">📖 Índice del libro</a><a class="btn" href="#/ruta">🗺️ Ruta</a><a class="btn" href="#/papers">📄 Papers clave</a><a class="btn" href="#/lab/terminal">🐧 Terminal con retos</a></div>
        ${st ? `<p class="small muted">🔥 Racha: ${st} día${st > 1 ? 's' : ''} seguidos estudiando.</p>` : ''}
      </section>
      ${H.box('info', 'Cómo leer este libro', `<p>Empieza por el <a href="#/s/bases">capítulo 1</a> si eres nuevo, o salta al capítulo que necesites: cada uno indica sus <b>requisitos previos</b>. Las etiquetas ${levelTag(1)} ${levelTag(2)} ${levelTag(3)} marcan el nivel (pasa el cursor sobre ellas). Las palabras <span class="gl demo" tabindex="0" data-tip="Así se ven los términos del glosario: pasa el cursor, tócalos o enfócalos con Tab para leer su definición.">subrayadas con puntos</span> tienen definición. Los recuadros <b>🔀 Cruce</b> conectan capítulos; <b>🎯 Ataque</b> explica <i>qué</i> hace un atacante y por qué funciona, nunca un paso a paso; <b>🛡️ Defensa</b> dice cómo se detiene. Pulsa <kbd>?</kbd> para ver los atajos de teclado.</p>`)}
      ${GROUPS.map((g) => `<h2>${g}</h2><div class="cards">${sectionsBook().filter((s) => s.group === g).map(secCard).join('')}</div>`).join('')}
      <h2>Practicar</h2>
      <div class="cards">${Object.values(CA.labs).map(labCard).join('')}</div>
      ${H.box('warn', 'Ética y ley', '<p>Todo lo de esta página es para aprender y defender. Escanear, probar contraseñas o acceder a sistemas que no son tuyos <b>sin permiso por escrito</b> es delito en casi todos los países (en México, el Código Penal Federal, arts. 211 bis 1 a 211 bis 7; en EE. UU., la CFAA; en España, el art. 197 bis del Código Penal). Practica en los laboratorios de esta página, en máquinas virtuales propias o en plataformas legales como TryHackMe, Hack The Box, OverTheWire o picoCTF.</p>')}`;
  }

  function pageIndex(el) {
    el.innerHTML = `<h1>📖 Índice del libro</h1><p class="lead">${ORDER.length} capítulos · ${allLessons().length} lecciones · lectura total estimada: ${fmtMin(sectionsBook().reduce((a, s) => a + secMin(s), 0))}. Las marcadas con ✔ ya las leíste.</p>
      <ol class="toc-book">${sectionsBook().map((s) => `<li><a class="toc-ch" href="#/s/${s.id}"><span class="toc-n">${chap(s)}</span><span>${s.icon} ${esc(s.title)}</span><span class="muted small">${fmtMin(secMin(s))} ${badge(s)}</span></a>
        <ol>${s.lessons.map((l) => `<li class="${P.read[l.id] ? 'done' : ''}"><a href="#/l/${l.id}"><span class="toc-n">${lnum(l)}</span><span>${esc(l.t)}</span>${levelTag(l.lvl)}<span class="muted small">${lessonMin(l)} min</span>${P.read[l.id] ? '<span class="chk">✔</span>' : ''}</a></li>`).join('')}</ol></li>`).join('')}</ol>`;
  }

  function pageSection(el, id) {
    const s = findSection(id); if (!s) return notFound(el);
    const m = CA.meta[s.id] || {}, by = (n) => s.lessons.filter((l) => l.lvl === n);
    const pre = (m.pre || []).map(findSection).filter(Boolean);
    el.innerHTML = `
      <nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/indice">Índice</a> › Capítulo ${chap(s)}</nav>
      <header class="sec-head" style="--c:${s.color || 'var(--accent)'}"><div class="sec-ico">${s.icon}</div><div><p class="eyebrow">Capítulo ${chap(s)} ${badge(s)}</p><h1>${esc(s.title)}</h1><p class="lead">${esc(s.desc)}</p>
      <div class="sec-meta"><span>${s.lessons.length} lecciones</span><span>⏱ ${fmtMin(secMin(s))} de lectura${m.horas ? ` · ~${m.horas} h con prácticas` : ''}</span><span>${secPct(s)}% leído</span><span class="pbar wide"><i style="width:${secPct(s)}%"></i></span></div></div></header>
      ${m.analogia ? `<div class="callout analogia"><b>💭 Piénsalo así</b><p>${m.analogia}</p></div>` : ''}
      <div class="grid2">
        ${m.obj ? `<div class="panel"><h3 style="margin-top:0">🎯 Al terminar este capítulo podrás…</h3>${H.ul(m.obj)}</div>` : ''}
        <div class="panel"><h3 style="margin-top:0">🧭 Antes de empezar</h3>${pre.length ? `<p>Te ayudará haber leído:</p><ul>${pre.map((p) => `<li><a href="#/s/${p.id}">Cap. ${chap(p)} · ${p.icon} ${esc(p.title)}</a> ${secPct(p) === 100 ? '✔' : `<span class="muted small">(${secPct(p)}% leído)</span>`}</li>`).join('')}</ul>` : '<p>No necesitas conocimientos previos: este capítulo es un buen punto de partida.</p>'}
          <p class="small"><a href="#/imprimir/${s.id}">🖨️ Versión imprimible del capítulo</a> · <a href="#/examen/${s.id}">📝 Examen del capítulo</a>${P.exam[s.id] != null ? ` (mejor: ${P.exam[s.id]}%)` : ''}</p></div>
      </div>
      ${s.intro || ''}
      <div class="chips" role="group" aria-label="Filtrar por nivel"><button class="chip on" data-f="0">Todas</button>${[1, 2, 3].filter((n) => by(n).length).map((n) => `<button class="chip" data-f="${n}">${LVL[n][0]} (${by(n).length})</button>`).join('')}</div>
      ${[1, 2, 3].filter((n) => by(n).length).map((n) => `<div class="lvl-block" data-l="${n}"><h2>${levelTag(n)} Nivel ${LVL[n][0].toLowerCase()}</h2><ol class="lesson-list">${by(n).map((l) => `<li class="${P.read[l.id] ? 'done' : ''}"><a href="#/l/${l.id}"><span class="ln">${lnum(l)}</span><span class="lt">${esc(l.t)}${CA.guide[l.id] ? `<small>${esc(CA.guide[l.id].s.slice(0, 120))}${CA.guide[l.id].s.length > 120 ? '…' : ''}</small>` : ''}</span>${eraTag(l.era)}<span class="muted small">${lessonMin(l)} min</span>${P.read[l.id] ? '<span class="chk">✔</span>' : ''}</a></li>`).join('')}</ol></div>`).join('')}
      ${s.labs ? `<h2>🧪 Laboratorios de este capítulo</h2><div class="cards">${s.labs.map((k) => CA.labs[k]).filter(Boolean).map(labCard).join('')}</div>` : ''}
      ${papersOf(s.id).length ? `<h2>📄 Papers fundamentales de este capítulo</h2><p class="small muted">Los documentos originales donde nacieron las ideas de este capítulo. Ver la <a href="#/papers">biblioteca completa</a>.</p><ul class="paper-mini">${papersOf(s.id).map((x) => `<li><span class="py">${x.y}</span><a href="#/papers?p=${x.id}">${esc(x.es)}</a> <span class="muted small">· ${esc(x.a.split(',')[0].split(' (')[0])}</span></li>`).join('')}</ul>` : ''}
      ${m.resumen ? `<div class="callout resumen"><b>📌 Resumen del capítulo</b>${H.ul(m.resumen)}</div>` : ''}
      ${m.fuentes ? `<h2>📚 Fuentes y lecturas recomendadas</h2><ul class="fuentes">${m.fuentes.map(([n, u]) => `<li>${H.a(u, esc(n))}</li>`).join('')}</ul>` : ''}
      ${chapterPager(s)}`;
    $$('[data-f]', el).forEach((b) => (b.onclick = () => { $$('[data-f]', el).forEach((x) => x.classList.toggle('on', x === b)); $$('.lvl-block', el).forEach((d) => (d.hidden = b.dataset.f !== '0' && d.dataset.l !== b.dataset.f)); }));
  }
  const chapterPager = (s) => { const i = ORDER.indexOf(s.id), p = findSection(ORDER[i - 1]), n = findSection(ORDER[i + 1]); return `<nav class="pager">${p ? `<a class="btn" href="#/s/${p.id}">← Cap. ${chap(p)}: ${esc(p.short || p.title)}</a>` : '<span></span>'}${n ? `<a class="btn primary" href="#/s/${n.id}">Cap. ${chap(n)}: ${esc(n.short || n.title)} →</a>` : ''}</nav>`; };

  function quizHTML(l, compact) {
    const q = l.q; if (!q) return '';
    return `<section class="quiz" data-id="${l.id}" aria-labelledby="qz-${l.id}"><h${compact ? 3 : 2} id="qz-${l.id}">${compact ? `${lnum(l)} · ${esc(l.t)}` : '✅ Comprueba'}</h${compact ? 3 : 2}><p><b>${q.p}</b></p>
      <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt" data-j="${j}">${o}</button>`).join('')}</div><div class="quiz-fb" aria-live="polite"></div></section>`;
  }
  function bindQuiz(root, onDone) {
    $$('.quiz', root).forEach((qz) => {
      const l = findLesson(qz.dataset.id), q = l.q;
      $$('.opt', qz).forEach((b) => (b.onclick = () => {
        const ok = +b.dataset.j === q.a;
        $$('.opt', qz).forEach((x) => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('bad');
        $('.quiz-fb', qz).innerHTML = `<p class="${ok ? 'good' : 'badtxt'}">${ok ? '¡Correcto!' : 'No exactamente.'}</p>${q.e ? `<p>${q.e}</p>` : ''}${ok ? '' : `<p class="small"><a href="#/l/${l.id}">Releer la lección ${lnum(l)}</a> · quedará en tu <a href="#/repaso">repaso</a>.</p>`}`;
        if (ok) { P.quiz[l.id] = 1; delete P.fail[l.id]; } else P.fail[l.id] = Date.now();
        save(); if (onDone) onDone(l, ok);
      }));
    });
  }

  // Glosario: índice de alias para tooltips automáticos
  let GL = null;
  const STOP = new Set(['proceso', 'dependencia', 'intérprete', 'compilador', 'riesgo', 'amenaza', 'bit']);
  function glossIndex() {
    if (GL) return GL;
    const map = new Map(), alts = [];
    CA.glossary.forEach((g) => {
      const [t] = g; const al = new Set();
      t.split(/\s*\/\s*/).forEach((p) => { const m = p.match(/^(.*?)\s*\((.+)\)\s*$/); if (m) { al.add(m[1]); al.add(m[2]); } else al.add(p); });
      al.forEach((a) => { a = a.trim(); if (a.length < 2 || STOP.has(a.toLowerCase())) return; const key = a.toLowerCase(); if (!map.has(key)) { map.set(key, { g, cs: /^[A-Z0-9][A-Z0-9.\-&]{1,7}$/.test(a), a }); alts.push(a); } });
    });
    alts.sort((a, b) => b.length - a.length);
    const re = new RegExp(`(?<![\\p{L}\\p{N}_])(${alts.map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_])`, 'giu');
    return (GL = { map, re });
  }
  function linkGlossary(root, max = 40) {
    const { map, re } = glossIndex(), seen = new Set(); let n = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (t) => (t.parentElement.closest('code,pre,a,h1,h2,h3,button,svg,.quiz,.gl,th,kbd,.crumbs,.tags,figcaption,.toc,label,summary') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (n >= max) break;
      const txt = node.nodeValue; re.lastIndex = 0; let m, last = 0; const frag = document.createDocumentFragment(); let changed = false;
      while ((m = re.exec(txt)) && n < max) {
        const e = map.get(m[1].toLowerCase()); if (!e || (e.cs && m[1] !== e.a) || seen.has(e.g[0])) continue;
        seen.add(e.g[0]); n++; changed = true;
        frag.append(txt.slice(last, m.index));
        const s = document.createElement('span'); s.className = 'gl'; s.tabIndex = 0; s.textContent = m[1]; s.dataset.term = e.g[0]; frag.append(s); last = m.index + m[1].length;
      }
      if (changed) { frag.append(txt.slice(last)); node.replaceWith(frag); }
    }
  }

  function pageLesson(el, id) {
    const l = findLesson(id); if (!l) return notFound(el);
    const s = l.s, i = s.lessons.indexOf(l), L = allLessons(), gi = L.indexOf(l), prev = L[gi - 1], next = L[gi + 1];
    const g = CA.guide[l.id], c = chap(s);
    const pend = l.lvl > 1 ? s.lessons.filter((x) => x.lvl < l.lvl && !P.read[x.id]) : [];
    P.last = l.id; P.days[today()] = 1; save();
    el.innerHTML = `
      <nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/s/${s.id}">Cap. ${c} · ${s.icon} ${esc(s.short || s.title)}</a> › Lección ${lnum(l)}</nav>
      <article class="lesson">
        <header><p class="eyebrow">Capítulo ${c} · Lección ${lnum(l)} de ${c}.${s.lessons.length}</p><h1>${esc(l.t)}</h1>
          <div class="tags">${levelTag(l.lvl)}${eraTag(l.era)}<span class="era" data-tip="Tiempo estimado de lectura, sin contar los laboratorios.">⏱ ${lessonMin(l)} min</span>
          <button type="button" class="chip" id="markBtn" aria-pressed="${!!P.marks[l.id]}">${P.marks[l.id] ? '🔖 Guardada' : '🔖 Guardar'}</button></div></header>
        ${pend.length ? `<div class="callout prereq"><b>🧭 Antes de esta lección</b><p>Es de nivel ${LVL[l.lvl][0].toLowerCase()}. Si algo no queda claro, repasa: ${pend.map((x) => `<a href="#/l/${x.id}">${lnum(x)} ${esc(x.t)}</a>`).join(' · ')}.</p></div>` : ''}
        ${g ? `<div class="callout simple"><b>💬 En palabras simples</b><p>${g.s}</p></div>` : ''}
        <nav class="toc" id="toc" aria-label="En esta lección" hidden></nav>
        <div class="lesson-body">${lessonHTML(l)}</div>
        ${g && g.k ? `<div class="callout resumen"><b>🧠 Ideas clave</b>${H.ul(g.k)}</div>` : ''}
        ${quizHTML(l)}
        <details class="notes" ${P.notes[l.id] ? 'open' : ''}><summary>📝 Mis notas de esta lección</summary><textarea class="input" id="noteTx" placeholder="Escribe lo que quieras recordar. Se guarda solo en este navegador.">${esc(P.notes[l.id] || '')}</textarea></details>
        <div class="lesson-actions"><button type="button" class="btn ${P.read[l.id] ? '' : 'primary'}" id="readBtn">${P.read[l.id] ? '✔ Leída (desmarcar)' : 'Marcar como leída'}</button>
          <button type="button" class="btn" id="linkBtn">🔗 Copiar enlace</button>
          <a class="btn" target="_blank" rel="noopener noreferrer" href="${CA.repo}/issues/new?title=${encodeURIComponent(`[${l.id}] ${l.t}`)}&body=${encodeURIComponent(`Lección: ${l.t} (${lnum(l)})\n\nQué está mal o qué falta:\n\n`)}">🐞 Reportar un error</a></div>
        <nav class="pager">${prev ? `<a class="btn" href="#/l/${prev.id}" rel="prev">← ${lnum(prev)} ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/l/${next.id}" rel="next">${lnum(next)} ${esc(next.t)} →</a>` : ''}</nav>
      </article>
      <nav class="mnav" aria-label="Navegación entre lecciones">${prev ? `<a href="#/l/${prev.id}" aria-label="Lección anterior">←</a>` : '<span></span>'}<span>${lnum(l)}</span>${next ? `<a href="#/l/${next.id}" aria-label="Lección siguiente">→</a>` : '<span></span>'}</nav>`;
    void i;
    // Figuras numeradas, anclas, índice y glosario
    const body = $('.lesson-body', el);
    $$('figure', body).forEach((f, k) => { const cap = $('figcaption', f); const n = `Figura ${lnum(l)}.${k + 1}`; f.id = `fig-${k + 1}`; if (cap) cap.innerHTML = `<b>${n}.</b> ${cap.innerHTML}`; else f.insertAdjacentHTML('beforeend', `<figcaption><b>${n}.</b></figcaption>`); });
    const items = [];
    $$('h3', body).forEach((h, k) => { h.id = h.id || `sec-${k + 1}`; h.insertAdjacentHTML('beforeend', ` <a class="anchor" href="#/l/${l.id}?a=${h.id}" aria-label="Enlace a esta sección">#</a>`); items.push([h.id, h.textContent.replace(/\s#$/, ''), '']); });
    $$('figure', body).forEach((f) => items.push([f.id, ($('figcaption', f) || {}).textContent || 'Figura', 'fig']));
    if (items.length >= 3) { const toc = $('#toc', el); toc.hidden = false; toc.innerHTML = `<b>En esta lección</b><ol>${items.sort((a, b) => document.getElementById(a[0]).compareDocumentPosition(document.getElementById(b[0])) & 4 ? -1 : 1).map(([hid, t, k]) => `<li class="${k}"><a href="#/l/${l.id}?a=${hid}">${esc(t.length > 90 ? t.slice(0, 90) + '…' : t)}</a></li>`).join('')}${l.q ? `<li><a href="#/l/${l.id}?a=qz-${l.id}">✅ Comprueba</a></li>` : ''}</ol>`; }
    linkGlossary(body); linkGlossary($('.simple', el) || document.createElement('div'), 8);
    // Acciones
    $('#readBtn').onclick = () => { if (P.read[l.id]) delete P.read[l.id]; else { P.read[l.id] = Date.now(); CA.toast('✔ Lección guardada en tu progreso'); } save(); const b = $('#readBtn'); b.textContent = P.read[l.id] ? '✔ Leída (desmarcar)' : 'Marcar como leída'; b.classList.toggle('primary', !P.read[l.id]); };
    $('#markBtn').onclick = () => { if (P.marks[l.id]) delete P.marks[l.id]; else P.marks[l.id] = Date.now(); save(); $('#markBtn').textContent = P.marks[l.id] ? '🔖 Guardada' : '🔖 Guardar'; $('#markBtn').setAttribute('aria-pressed', !!P.marks[l.id]); CA.toast(P.marks[l.id] ? 'Añadida a marcadores' : 'Quitada de marcadores'); };
    $('#linkBtn').onclick = () => { const u = location.href.split('?')[0]; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => CA.toast('Enlace copiado')).catch(() => CA.toast(u)); };
    let nt; $('#noteTx').oninput = (e) => { clearTimeout(nt); nt = setTimeout(() => { const v = e.target.value.trim(); if (v) P.notes[l.id] = v; else delete P.notes[l.id]; save(); }, 400); };
    bindQuiz(el, (x, ok) => { if (ok && !P.read[x.id]) { P.read[x.id] = Date.now(); save(); CA.toast('✔ Correcto: lección marcada como leída'); const b = $('#readBtn'); b.textContent = '✔ Leída (desmarcar)'; b.classList.remove('primary'); } });
  }

  function pagePrint(el, id) {
    const s = findSection(id); if (!s) return notFound(el);
    const m = CA.meta[s.id] || {};
    el.innerHTML = `<div class="print-bar no-print"><a class="btn" href="#/s/${s.id}">← Volver al capítulo</a><button class="btn primary" id="prBtn">🖨️ Imprimir o guardar como PDF</button></div>
      <article class="book"><p class="eyebrow">CiberAtlas · Capítulo ${chap(s)}</p><h1>${s.icon} ${esc(s.title)}</h1><p class="lead">${esc(s.desc)}</p>
      ${m.analogia ? `<div class="callout analogia"><b>💭 Piénsalo así</b><p>${m.analogia}</p></div>` : ''}${m.obj ? `<h2>Objetivos</h2>${H.ul(m.obj)}` : ''}
      ${s.lessons.map((l) => { const g = CA.guide[l.id]; return `<section class="book-lesson"><h2>${lnum(l)} ${esc(l.t)}</h2>${g ? `<div class="callout simple"><b>💬 En palabras simples</b><p>${g.s}</p></div>` : ''}${lessonHTML(l)}${g ? `<div class="callout resumen"><b>🧠 Ideas clave</b>${H.ul(g.k)}</div>` : ''}${l.q ? `<p><b>Pregunta:</b> ${l.q.p}<br><span class="small muted">Respuesta: ${l.q.o[l.q.a]}</span></p>` : ''}</section>`; }).join('')}
      ${m.resumen ? `<h2>Resumen del capítulo</h2>${H.ul(m.resumen)}` : ''}${m.fuentes ? `<h2>Fuentes</h2><ul>${m.fuentes.map(([n, u]) => `<li>${esc(n)} — ${esc(u)}</li>`).join('')}</ul>` : ''}</article>`;
    $$('.book-lesson', el).forEach((sec, i) => $$('figure', sec).forEach((f, k) => { const cap = $('figcaption', f); if (cap) cap.innerHTML = `<b>Figura ${chap(s)}.${i + 1}.${k + 1}.</b> ${cap.innerHTML}`; }));
    $('#prBtn').onclick = () => window.print();
  }

  function pageExam(el, id) {
    const s = findSection(id); if (!s) return notFound(el);
    const qs = s.lessons.filter((l) => l.q).sort(() => Math.random() - 0.5);
    let ok = 0, done = 0;
    el.innerHTML = `<nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/s/${s.id}">Cap. ${chap(s)} · ${esc(s.short || s.title)}</a> › Examen</nav>
      <h1>📝 Examen: ${esc(s.title)}</h1><p class="lead">${qs.length} preguntas en orden aleatorio. Con 80 % o más obtienes la insignia 🎓 del capítulo.</p>
      <div id="exq">${qs.map((l) => quizHTML(l, true)).join('')}</div><div id="exr" aria-live="polite"></div>`;
    bindQuiz(el, (l, good) => {
      done++; if (good) ok++;
      if (done === qs.length) {
        const p = Math.round((100 * ok) / qs.length); P.exam[s.id] = Math.max(P.exam[s.id] || 0, p); save();
        $('#exr', el).innerHTML = `<div class="callout ${p >= 80 ? 'defensa' : 'tip'}"><b>Resultado: ${ok}/${qs.length} (${p} %) ${p >= 80 ? '🎓' : ''}</b><p>${p >= 80 ? '¡Aprobado! La insignia aparece en tu progreso.' : 'Repasa las lecciones de las preguntas falladas; las encontrarás en tu repaso.'}</p><p><button class="btn" id="exAgain">Repetir</button> <a class="btn" href="#/repaso">Ir al repaso</a></p></div>`;
        $('#exAgain', el).onclick = () => { pageExam(el, id); window.scrollTo(0, 0); };
        $('#exr', el).scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  function pageReview(el) {
    const fails = allLessons().filter((l) => P.fail[l.id] && l.q);
    const readQ = allLessons().filter((l) => P.read[l.id] && l.q && !P.fail[l.id]).sort(() => Math.random() - 0.5).slice(0, 5);
    el.innerHTML = `<h1>🔁 Repaso y exámenes</h1><p class="lead">La repetición es lo que convierte la lectura en conocimiento. Aquí están las preguntas que fallaste y un repaso al azar de lo que ya leíste.</p>
      <h2>Preguntas falladas (${fails.length})</h2>${fails.length ? fails.map((l) => quizHTML(l, true)).join('') : '<p class="muted">No tienes preguntas pendientes. 🎉</p>'}
      <h2>Repaso al azar de lo leído</h2>${readQ.length ? readQ.map((l) => quizHTML(l, true)).join('') : '<p class="muted">Lee algunas lecciones y vuelve aquí.</p>'}
      <h2>Exámenes por capítulo</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Capítulo</th><th>Preguntas</th><th>Mejor resultado</th><th></th></tr></thead><tbody>${sectionsBook().map((s) => `<tr><td>${chap(s)}. ${s.icon} ${esc(s.title)}</td><td>${s.lessons.filter((l) => l.q).length}</td><td>${P.exam[s.id] != null ? P.exam[s.id] + ' %' : '—'} ${(P.exam[s.id] || 0) >= 80 ? '🎓' : ''}</td><td><a class="btn small" href="#/examen/${s.id}">Hacer examen</a></td></tr>`).join('')}</tbody></table></div>`;
    bindQuiz(el);
  }

  function pageCards(el) {
    const cards = CA.glossary.slice();
    const box = (t) => P.cards[t] || 0;
    let cur;
    const pick = () => { const min = Math.min(...cards.map((c) => box(c[0]))); const pool = cards.filter((c) => box(c[0]) === min); return pool[Math.floor(Math.random() * pool.length)]; };
    const draw = () => {
      cur = pick(); const known = cards.filter((c) => box(c[0]) >= 2).length;
      el.innerHTML = `<h1>🃏 Tarjetas de memoria</h1><p class="lead">Mira el término, intenta explicarlo en voz alta y voltea la tarjeta. Las que no sabes vuelven más seguido (repetición espaciada).</p>
        <p class="small muted">Dominadas: ${known}/${cards.length}</p><div class="meter"><i style="width:${(100 * known) / cards.length}%;background:var(--accent)"></i></div>
        <button class="flash" id="fc" aria-live="polite"><span class="ft">${esc(cur[0])}</span><span class="fb" hidden>${cur[1]}</span><span class="small muted fh">Toca para voltear</span></button>
        <div class="row" id="fcb" hidden><button class="btn danger" data-k="0">✘ No la sabía</button><button class="btn" data-k="1">≈ Más o menos</button><button class="btn primary" data-k="2">✔ La sabía</button>${cur[2] ? `<a class="btn small" href="#/s/${cur[2]}">Ver capítulo</a>` : ''}</div>`;
      $('#fc').onclick = () => { $('.fb', el).hidden = false; $('.fh', el).hidden = true; $('#fcb').hidden = false; };
      $$('[data-k]', el).forEach((b) => (b.onclick = () => { const k = +b.dataset.k; P.cards[cur[0]] = k === 0 ? 0 : Math.min(5, box(cur[0]) + k); save(); draw(); }));
    };
    draw();
  }

  function pageMarks(el) {
    const ms = allLessons().filter((l) => P.marks[l.id]), ns = allLessons().filter((l) => P.notes[l.id]);
    el.innerHTML = `<h1>🔖 Marcadores y notas</h1><p class="lead">Lo que guardaste para volver. Todo vive solo en este navegador (puedes exportarlo desde <a href="#/progreso">Mi progreso</a>).</p>
      <h2>Lecciones guardadas (${ms.length})</h2>${ms.length ? `<ol class="lesson-list">${ms.map((l) => `<li><a href="#/l/${l.id}"><span class="ln">${lnum(l)}</span><span class="lt">${esc(l.t)}</span>${levelTag(l.lvl)}</a></li>`).join('')}</ol>` : '<p class="muted">Usa el botón 🔖 Guardar en cualquier lección.</p>'}
      <h2>Mis notas (${ns.length})</h2>${ns.length ? ns.map((l) => `<div class="panel"><h3 style="margin-top:0"><a href="#/l/${l.id}">${lnum(l)} ${esc(l.t)}</a></h3><p style="white-space:pre-wrap">${esc(P.notes[l.id])}</p></div>`).join('') : '<p class="muted">Abre "📝 Mis notas" al final de una lección.</p>'}`;
  }

  function pageNews(el) {
    el.innerHTML = `<h1>✨ Novedades</h1><p class="lead">Edición ${CA.version} · actualizado el ${CA.updated}. ¿Encontraste un error o tienes una sugerencia? <a href="${CA.repo}/issues" target="_blank" rel="noopener noreferrer">Abre un issue en GitHub ↗</a>.</p>
      ${(CA.changelog || []).map((c) => { let n = 0; return `<h2>Versión ${c.v} — ${esc(c.titulo)} <span class="muted small">${c.fecha}</span></h2>${c.grupos.map(([g, it]) => `<h3>${g}</h3><ol start="${n + 1}">${it.map((x) => (n++, `<li>${x}</li>`)).join('')}</ol>`).join('')}`; }).join('')}`;
  }

  function pageLabs(el) {
    el.innerHTML = `<h1>🧪 Laboratorios</h1><p class="lead">Se ejecutan aquí mismo, en tu navegador, sin instalar nada y sin tocar ninguna red real. Al final encontrarás los laboratorios de Python para correr en tu computadora (solo contra <code>127.0.0.1</code> o tus propias máquinas virtuales).</p>
      <div class="cards">${Object.values(CA.labs).map(labCard).join('')}</div>
      ${CA.pythonLabsHTML ? CA.pythonLabsHTML() : ''}`;
  }
  function pageLab(el, id) {
    const lab = CA.labs[id]; if (!lab) return notFound(el);
    const secs = CA.sections.filter((s) => (s.labs || []).includes(id));
    el.innerHTML = `<nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/labs">Laboratorios</a> › ${esc(lab.title)}</nav><h1>${lab.icon} ${esc(lab.title)}</h1><p class="lead">${esc(lab.desc)}</p>${secs.length ? `<p class="small muted">Relacionado con: ${secs.map((s) => `<a href="#/s/${s.id}">Cap. ${chap(s)} · ${esc(s.short || s.title)}</a>`).join(' · ')}</p>` : ''}<div class="lab-root"></div>`;
    P.labs[id] = 1; save();
    lab.run($('.lab-root', el));
  }

  function pageTimeline(el, params) {
    const cats = [...new Set(CA.incidents.map((x) => x.cat))];
    const sel = params.get('cat') || '', dec = params.get('dec') || '';
    const decs = [...new Set(CA.incidents.map((x) => Math.floor(x.y / 10) * 10))].sort();
    const list = CA.incidents.filter((x) => (!sel || x.cat === sel) && (!dec || Math.floor(x.y / 10) * 10 === +dec)).sort((a, b) => a.y - b.y);
    const era = (y) => (y < 2000 ? 'antes' : y < 2016 ? 'medio' : 'ahora');
    const qs = (c, d) => { const p = new URLSearchParams(); if (c) p.set('cat', c); if (d) p.set('dec', d); const s = p.toString(); return '#/linea' + (s ? '?' + s : ''); };
    el.innerHTML = `<h1>📰 Hackeos, incidentes e hitos</h1>
      <p class="lead">Los casos que cambiaron cómo se hace seguridad. Cada ficha explica <b>qué pasó</b>, <b>por qué funcionó</b> (a nivel conceptual), <b>qué consecuencias tuvo</b> y <b>qué lección dejó</b>. No hay instrucciones de ataque: el objetivo es entender y defender.</p>
      <div class="chips" aria-label="Filtrar por categoría"><a class="chip ${sel ? '' : 'on'}" href="${qs('', dec)}">Todas las categorías</a>${cats.map((c) => `<a class="chip ${c === sel ? 'on' : ''}" href="${qs(c, dec)}">${esc(c)}</a>`).join('')}</div>
      <div class="chips" aria-label="Filtrar por década"><a class="chip ${dec ? '' : 'on'}" href="${qs(sel, '')}">Todas las décadas</a>${decs.map((d) => `<a class="chip ${String(d) === dec ? 'on' : ''}" href="${qs(sel, d)}">${d}s</a>`).join('')}</div>
      <p class="small muted">${list.length} de ${CA.incidents.length} casos.</p>
      <div class="incidents">${list.map((x) => `<article class="incident" id="inc-${x.id}"><div class="inc-y">${x.y}${eraTag(era(x.y))}</div><div class="inc-b"><h3>${esc(x.t)} <span class="inc-cat">${esc(x.cat)}</span></h3>${x.html}${x.x ? `<p class="small">Ver también: ${x.x.map(([t, txt]) => H.x(t, txt)).join(' · ')}</p>` : ''}</div></article>`).join('')}</div>`;
    linkGlossary($('.incidents', el), 60);
  }

  function pageGlossary(el, params) {
    const f = params.get('q') || '';
    const list = CA.glossary.slice().sort((a, b) => a[0].localeCompare(b[0], 'es', { sensitivity: 'base' }));
    const first = (t) => t[0].toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z]/, '#');
    const letters = [...new Set(list.map(first))];
    const used = (t) => { const k = t.split(/[\s/(]/)[0].toLowerCase(); if (k.length < 3) return []; return allLessons().filter((l) => strip(l.html).toLowerCase().includes(k)).slice(0, 4); };
    el.innerHTML = `<h1>📚 Glosario</h1><p class="lead">${list.length} términos explicados en simple. También aparecen como <span class="gl demo" tabindex="0" data-tip="Términos subrayados: pasa el cursor o tócalos para ver la definición.">tooltips</span> dentro de las lecciones.</p>
      <input class="input" id="gf" type="search" placeholder="Ej.: DNS, SIEM, hash, VLAN…" value="${esc(f)}" aria-label="Filtrar glosario" style="width:100%">
      <nav class="az" aria-label="Letras">${letters.map((x) => `<a href="#/glosario?l=${encodeURIComponent(x)}" data-l="${x}">${x}</a>`).join('')}</nav>
      <dl class="gloss" id="gl">${list.map((g) => { const [t, d, s] = g; const sec = findSection(s); return `<div class="g-item" id="g-${encodeURIComponent(t)}" data-l="${first(t)}" data-k="${esc((t + ' ' + strip(d)).toLowerCase())}"><dt>${esc(t)}</dt><dd>${d}${sec ? ` <a class="small" href="#/s/${s}">${sec.icon} Cap. ${chap(sec)}</a>` : ''}<span class="used" data-t="${esc(t)}"></span></dd></div>`; }).join('')}</dl>`;
    const apply = () => { const v = $('#gf').value.toLowerCase().trim(); $$('.g-item', el).forEach((g) => (g.hidden = v && !g.dataset.k.includes(v))); };
    $('#gf').oninput = apply; apply();
    $$('.az a', el).forEach((a) => (a.onclick = (e) => { e.preventDefault(); $('#gf').value = ''; apply(); const t = $(`.g-item[data-l="${a.dataset.l}"]`, el); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    // "Aparece en": se calcula al ver cada término (perezoso)
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const sp = e.target; io.unobserve(sp); const u = used(sp.dataset.t); if (u.length) sp.innerHTML = `<br><span class="small muted">Aparece en: ${u.map((l) => `<a href="#/l/${l.id}">${lnum(l)}</a>`).join(', ')}</span>`; })) : null;
    if (io) $$('.used', el).forEach((s) => io.observe(s));
  }

  const papersOf = (sec) => (CA.papers || []).filter((x) => x.sec === sec).sort((a, b) => a.y - b.y);
  const PAPER_LVL = { 1: ['Lectura accesible', 'b', 'Se entiende sin formación especializada: ideal para empezar.'], 2: ['Lectura técnica', 'i', 'Requiere bases del capítulo relacionado; las fórmulas se pueden saltar.'], 3: ['Muy técnico', 'e', 'Matemática o ingeniería avanzada: lee el resumen, la introducción y las figuras.'] };
  function pagePapers(el, params) {
    const all = (CA.papers || []).slice().sort((a, b) => a.y - b.y);
    const cats = [...new Set(all.map((x) => x.cat))];
    const sel = params.get('cat') || '', focus = params.get('p') || '';
    el.innerHTML = `<h1>📄 Papers que cambiaron la tecnología</h1>
      <p class="lead">${all.length} documentos originales, de Turing (1936) a hoy: qué propone cada uno en palabras simples, por qué importa y dónde leerlo.</p>
      ${CA.papersIntro || ''}
      <input class="input" id="pf" type="search" placeholder="Buscar: Bitcoin, Transformer, Diffie, Tor…" aria-label="Buscar papers" style="width:100%">
      <div class="chips" aria-label="Filtrar por categoría"><button class="chip ${sel ? '' : 'on'}" data-c="">Todos (${all.length})</button>${cats.map((c) => `<button class="chip ${c === sel ? 'on' : ''}" data-c="${esc(c)}">${esc(c)} (${all.filter((x) => x.cat === c).length})</button>`).join('')}</div>
      <div class="chips" aria-label="Filtrar por dificultad"><button class="chip on" data-n="0">Cualquier nivel</button>${[1, 2, 3].map((n) => `<button class="chip" data-n="${n}" data-tip="${esc(PAPER_LVL[n][2])}">${PAPER_LVL[n][0]}</button>`).join('')}</div>
      <p class="small muted" id="pcount"></p>
      <div class="papers">${all.map((x) => { const s = findSection(x.sec), l = x.l && findLesson(x.l); return `<article class="paper" id="pp-${x.id}" data-c="${esc(x.cat)}" data-n="${x.n}" data-k="${esc(norm(x.t + ' ' + x.es + ' ' + x.a + ' ' + x.cat + ' ' + x.y + ' ' + strip(x.res)))}">
        <div class="paper-y">${x.y}</div>
        <div class="paper-b"><h3>${esc(x.es)}</h3><p class="paper-orig"><i>${esc(x.t)}</i></p><p class="paper-a">${esc(x.a)}</p>
          <div class="tags"><span class="lvl lvl-${PAPER_LVL[x.n][1]}" data-tip="${esc(PAPER_LVL[x.n][2])}">${PAPER_LVL[x.n][0]}</span><span class="era">${esc(x.cat)}</span></div>
          <p><b>Qué propone.</b> ${x.res}</p><p><b>Por qué importa.</b> ${x.imp}</p>
          <p class="paper-links"><a class="btn small primary" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Leer el paper ↗</a>${s ? `<a class="btn small" href="#/s/${s.id}">${s.icon} Cap. ${chap(s)}</a>` : ''}${l ? `<a class="btn small" href="#/l/${l.id}">Lección ${lnum(l)}</a>` : ''}</p></div></article>`; }).join('')}</div>
      ${H.box('info', 'Sobre los enlaces', '<p>Cada enlace lleva a la fuente original, a su DOI (identificador permanente de publicaciones) o a arXiv. Algunos editores piden suscripción; en ese caso busca el título exacto en Google Scholar, donde suele aparecer una versión gratuita de los autores. Los resúmenes de esta página son explicaciones propias, no traducciones del texto original.</p>')}`;
    let cat = sel, lv = '0';
    const apply = () => { const q = norm($('#pf').value.trim()); let n = 0; $$('.paper', el).forEach((p) => { const ok = (!cat || p.dataset.c === cat) && (lv === '0' || p.dataset.n === lv) && (!q || q.split(/\s+/).every((w) => p.dataset.k.includes(w))); p.hidden = !ok; if (ok) n++; }); $('#pcount').textContent = `${n} de ${all.length} papers`; };
    $$('[data-c]', el).forEach((b) => (b.onclick = () => { cat = b.dataset.c; $$('[data-c]', el).forEach((x) => x.classList.toggle('on', x === b)); apply(); }));
    $$('[data-n]', el).forEach((b) => (b.onclick = () => { lv = b.dataset.n; $$('[data-n]', el).forEach((x) => x.classList.toggle('on', x === b)); apply(); }));
    $('#pf').oninput = apply; apply();
    linkGlossary($('.papers', el), 120);
    if (focus) { const t = document.getElementById('pp-' + focus); if (t) setTimeout(() => { t.scrollIntoView({ block: 'start' }); t.classList.add('flash-hl'); }, 0); }
  }

  function pageResources(el) {
    el.innerHTML = `<h1>🔗 Recursos, plataformas y certificaciones</h1><p class="lead">Enlaces reales y vigentes para seguir aprendiendo y practicar legalmente.</p>
      ${CA.resourcesIntro || ''}
      ${CA.resources.map((g) => `<h2>${g.cat}</h2>${g.html || ''}<div class="res">${(g.items || []).map(([n, u, d]) => `<a class="res-item" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)} ↗</b><span>${d}</span></a>`).join('')}</div>`).join('')}`;
  }

  // Mapa de dependencias entre capítulos (SVG generado a partir de los requisitos)
  function depMap() {
    const S = sectionsBook(), lvl = {};
    const depth = (s) => { if (lvl[s.id] != null) return lvl[s.id]; const pre = ((CA.meta[s.id] || {}).pre || []).map(findSection).filter(Boolean); return (lvl[s.id] = pre.length ? 1 + Math.max(...pre.map(depth)) : 0); };
    S.forEach(depth);
    const cols = {}; S.forEach((s) => (cols[lvl[s.id]] = cols[lvl[s.id]] || []).push(s));
    const nC = Object.keys(cols).length, maxR = Math.max(...Object.values(cols).map((c) => c.length)), cw = 200, rh = 50, W = nC * cw + 20, Hh = maxR * rh + 30;
    const pos = {}; Object.entries(cols).forEach(([c, arr]) => arr.forEach((s, r) => (pos[s.id] = [10 + c * cw, 15 + r * rh + ((maxR - arr.length) * rh) / 2])));
    return CA.D.svg(W, Hh, 'Mapa de dependencias entre capítulos', () => {
      let o = '';
      S.forEach((s) => ((CA.meta[s.id] || {}).pre || []).forEach((p) => { if (!pos[p]) return; const [x1, y1] = pos[p], [x2, y2] = pos[s.id]; o += `<path d="M${x1 + 170} ${y1 + 18} C ${x1 + 176} ${y1 + 18}, ${x2 - 14} ${y2 + 18}, ${x2} ${y2 + 18}" class="pth soft dep"/>`; }));
      S.forEach((s) => { const [x, y] = pos[s.id]; o += `<a href="#/s/${s.id}">${CA.D.box(x, y, 170, 36, `${chap(s)}. ${s.short || s.title}`, secPct(s) === 100 ? 'a' : secPct(s) ? 'y' : 'c')}</a>`; });
      return o;
    });
  }
  function pageRoute(el) {
    const phase = (n) => sectionsBook().map((s) => ({ s, ls: s.lessons.filter((l) => l.lvl === n) })).filter((x) => x.ls.length);
    el.innerHTML = `<h1>🗺️ Ruta de aprendizaje</h1>
      ${CA.routeIntro || ''}
      <h2>Mapa de capítulos</h2><p class="small muted">Cada flecha indica "conviene leer antes". Verde: completo · amarillo: empezado · azul: pendiente. Haz clic en un capítulo para abrirlo.</p>
      <figure class="fig scroll-x">${depMap()}</figure>
      ${[1, 2, 3].map((n) => `<h2>${levelTag(n)} Fase ${n}: ${['', 'cimientos', 'oficio', 'especialista'][n]}</h2>
        <div class="route">${phase(n).map(({ s, ls }) => `<div class="route-step"><h3><a href="#/s/${s.id}">${chap(s)}. ${s.icon} ${esc(s.title)}</a></h3><ol>${ls.map((l) => `<li class="${P.read[l.id] ? 'done' : ''}"><a href="#/l/${l.id}">${lnum(l)} ${esc(l.t)}</a>${P.read[l.id] ? ' ✔' : ''}</li>`).join('')}</ol></div>`).join('')}</div>`).join('')}
      ${CA.routeOutro || ''}`;
  }

  function pageProgress(el) {
    const L = allLessons(), st = streak(), bs = sectionsBook().filter(badge);
    el.innerHTML = `<h1>📈 Mi progreso</h1><p class="lead">Se guarda solo en este navegador.</p>
      <div class="stats"><div><b>${pct()}%</b><span>del libro</span></div><div><b>${Object.keys(P.read).length}/${L.length}</b><span>lecciones leídas</span></div><div><b>${Object.keys(P.quiz).length}</b><span>preguntas acertadas</span></div><div><b>${Object.keys(P.labs).length}/${Object.keys(CA.labs).length}</b><span>laboratorios abiertos</span></div><div><b>${Object.keys(P.retos).filter((k) => /^t\d+$/.test(k)).length}/20</b><span>retos Linux</span></div><div><b>🔥 ${st}</b><span>días de racha</span></div></div>
      <h2>Insignias</h2>${bs.length ? `<div class="badges">${bs.map((s) => `<div class="badge-card"><span>${badge(s)}</span><b>${esc(s.short || s.title)}</b><small>${badge(s) === '🏆' ? 'Capítulo y examen' : badge(s) === '🥈' ? 'Capítulo leído' : 'Examen aprobado'}</small></div>`).join('')}</div>` : '<p class="muted">🥈 al leer un capítulo completo, 🎓 al aprobar su examen con 80 % y 🏆 con ambas.</p>'}
      ${H.table(['Capítulo', 'Básico', 'Intermedio', 'Experto', 'Examen', 'Total'], sectionsBook().map((s) => { const c = (n) => { const ls = s.lessons.filter((l) => l.lvl === n); return ls.length ? `${ls.filter((l) => P.read[l.id]).length}/${ls.length}` : '—'; }; return [`<a href="#/s/${s.id}">${chap(s)}. ${s.icon} ${esc(s.title)}</a> ${badge(s)}`, c(1), c(2), c(3), P.exam[s.id] != null ? P.exam[s.id] + ' %' : '—', `<span class="pbar"><i style="width:${secPct(s)}%"></i></span> ${secPct(s)}%`]; }))}
      <p><button class="btn" id="exp">⬇️ Exportar progreso</button> <button class="btn" id="imp">⬆️ Importar</button> <button class="btn danger" id="rst">Borrar progreso</button></p>`;
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P)], { type: 'application/json' })); a.download = 'ciberatlas-progreso.json'; a.click(); };
    $('#imp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { Object.assign(P, JSON.parse(await i.files[0].text())); save(); pageProgress(el); CA.toast('Progreso importado'); } catch { CA.toast('Archivo no válido'); } }; i.click(); };
    $('#rst').onclick = () => { if (confirm('¿Borrar todo tu progreso, notas y marcadores de este navegador?')) { ['read', 'quiz', 'labs', 'retos', 'fail', 'exam', 'marks', 'notes', 'cards', 'days'].forEach((k) => (P[k] = {})); P.last = ''; save(); pageProgress(el); } };
  }
  function notFound(el) { el.innerHTML = '<h1>No encontrado</h1><p>Esa página no existe. Prueba con el <a href="#/indice">índice del libro</a> o el buscador.</p>'; }

  // ---------------- Buscador ----------------
  let index = null;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function buildIndex() {
    index = [
      ...sectionsBook().map((s) => ({ t: `Capítulo ${chap(s)}: ${s.title}`, sub: `${s.icon} Capítulo`, href: '#/s/' + s.id, k: norm(s.title + ' ' + (s.short || '')), body: norm(s.desc) })),
      ...allLessons().map((l) => ({ t: `${lnum(l)} ${l.t}`, sub: `${l.s.icon} ${l.s.title} · ${LVL[l.lvl][0]}`, href: '#/l/' + l.id, k: norm(l.t), body: norm(strip(l.html) + ' ' + ((CA.guide[l.id] || {}).s || '')) })),
      ...Object.values(CA.labs).map((l) => ({ t: l.title, sub: '🧪 Laboratorio', href: '#/lab/' + l.id, k: norm(l.title), body: norm(l.desc) })),
      ...CA.incidents.map((x) => ({ t: `${x.t} (${x.y})`, sub: '📰 Incidente · ' + x.cat, href: '#/linea?cat=' + encodeURIComponent(x.cat), k: norm(x.t), body: norm(strip(x.html)) })),
      ...(CA.papers || []).map((x) => ({ t: `${x.es} (${x.y})`, sub: '📄 Paper · ' + x.a.split(',')[0], href: '#/papers?p=' + x.id, k: norm(x.t + ' ' + x.es), body: norm(x.a + ' ' + strip(x.res + ' ' + x.imp)) })),
      ...CA.glossary.map(([t, d]) => ({ t, sub: '📚 Glosario', href: '#/glosario?q=' + encodeURIComponent(t), k: norm(t), body: norm(strip(d)) })),
    ];
  }
  function search(q) {
    if (!index) buildIndex();
    const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    return index.map((e) => ({ e, sc: w.reduce((a, x) => a + (e.k.includes(x) ? 10 : 0) + (e.k.startsWith(x) ? 5 : 0) + (e.body.includes(x) ? 1 : 0), 0) - (w.every((x) => e.k.includes(x) || e.body.includes(x)) ? 0 : 1000) }))
      .filter((r) => r.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 12).map((r) => r.e);
  }
  const hl = (t, q) => { let s = esc(t); norm(q).split(/\s+/).filter((w) => w.length > 1).forEach((w) => { const i = norm(t).indexOf(w); if (i >= 0) { const orig = t.slice(i, i + w.length); s = s.replace(esc(orig), `<mark>${esc(orig)}</mark>`); } }); return s; };
  function initSearch() {
    const inp = $('#searchInput'), box = $('#searchResults'); let act = -1;
    const close = () => { box.classList.remove('open'); act = -1; inp.setAttribute('aria-expanded', 'false'); };
    const setAct = (i) => { const a = $$('a', box); if (!a.length) return; act = (i + a.length) % a.length; a.forEach((x, k) => x.classList.toggle('act', k === act)); a[act].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', a[act].id); };
    inp.setAttribute('aria-controls', 'searchResults'); inp.setAttribute('aria-autocomplete', 'list'); box.setAttribute('role', 'listbox');
    inp.addEventListener('input', () => {
      const r = search(inp.value); act = -1;
      box.innerHTML = r.length ? r.map((e, i) => `<a href="${e.href}" id="sr-${i}" role="option"><b>${hl(e.t, inp.value)}</b><small>${esc(e.sub)}</small></a>`).join('') : (inp.value.trim() ? '<div class="nores">Sin resultados. Prueba con otra palabra o revisa el <a href="#/glosario">glosario</a>.</div>' : '');
      box.classList.toggle('open', !!inp.value.trim()); inp.setAttribute('aria-expanded', String(!!inp.value.trim()));
    });
    box.addEventListener('click', () => { close(); inp.value = ''; });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
      else if (e.key === 'Enter') { const a = $$('a', box)[act < 0 ? 0 : act]; if (a) { location.hash = a.getAttribute('href'); close(); inp.value = ''; inp.blur(); } }
      else if (e.key === 'Escape') { close(); inp.blur(); }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) close(); });
  }

  // ---------------- Tooltips (glosario y [data-tip]) ----------------
  function initTips() {
    const tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
    let cur = null, hideT;
    const gl = (t) => CA.glossary.find((g) => g[0] === t);
    const show = (elx) => {
      clearTimeout(hideT); if (cur && cur !== elx) cur.removeAttribute('aria-describedby'); cur = elx;
      if (elx.classList.contains('gl') && elx.dataset.term) { const g = gl(elx.dataset.term); if (!g) return; const sec = findSection(g[2]); tip.innerHTML = `<b>${esc(g[0])}</b><span>${g[1]}</span><a href="#/glosario?q=${encodeURIComponent(g[0])}">Ver en el glosario${sec ? ' · ' + sec.icon + ' Cap. ' + chap(sec) : ''} →</a>`; }
      else tip.innerHTML = `<span>${esc(elx.dataset.tip)}</span>`;
      tip.hidden = false; elx.setAttribute('aria-describedby', 'tip');
      const r = elx.getBoundingClientRect(), tw = Math.min(320, window.innerWidth - 16); tip.style.maxWidth = tw + 'px';
      const th = tip.offsetHeight; let top = r.top - th - 8, below = false; if (top < 8) { top = r.bottom + 8; below = true; }
      let left = Math.max(8, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, window.innerWidth - tip.offsetWidth - 8));
      tip.style.top = top + window.scrollY + 'px'; tip.style.left = left + window.scrollX + 'px'; tip.classList.toggle('below', below);
    };
    const hide = (now) => { clearTimeout(hideT); hideT = setTimeout(() => { tip.hidden = true; if (cur) cur.removeAttribute('aria-describedby'); cur = null; }, now ? 0 : 180); };
    const target = (e) => e.target.closest && e.target.closest('.gl, [data-tip]');
    document.addEventListener('mouseover', (e) => { const t = target(e); if (t) show(t); else if (!e.target.closest('#tip')) hide(); });
    document.addEventListener('focusin', (e) => { const t = target(e); if (t) show(t); else if (!e.target.closest('#tip')) hide(true); });
    tip.addEventListener('mouseenter', () => clearTimeout(hideT)); tip.addEventListener('mouseleave', () => hide());
    document.addEventListener('click', (e) => { const t = target(e); if (t && !t.matches('a,button')) { if (cur === t && !tip.hidden) hide(true); else show(t); } else if (!e.target.closest('#tip')) hide(true); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(true); });
    window.addEventListener('hashchange', () => hide(true)); window.addEventListener('scroll', () => { if (!tip.hidden && cur && !cur.matches(':hover')) hide(true); }, { passive: true });
  }

  // ---------------- Preferencias, atajos y extras de interfaz ----------------
  function initUI() {
    // Barra de lectura y botón arriba
    const bar = document.createElement('div'); bar.id = 'readbar'; document.body.appendChild(bar);
    const up = document.createElement('button'); up.id = 'toTop'; up.className = 'icon-btn'; up.type = 'button'; up.setAttribute('aria-label', 'Volver arriba'); up.textContent = '↑'; up.hidden = true; document.body.appendChild(up);
    up.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    const onScroll = () => { const h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.width = (location.hash.startsWith('#/l/') && max > 0 ? (100 * h.scrollTop) / max : 0) + '%'; up.hidden = h.scrollTop < 900; };
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('hashchange', () => setTimeout(onScroll, 50));
    // Panel de lectura
    const pb = $('#prefBtn'), pp = $('#prefPanel');
    if (pb && pp) {
      const draw = () => { pp.innerHTML = `<b>Lectura</b><div class="row"><span>Tamaño</span><button class="btn small" data-a="-">A−</button><span class="mono">${Math.round(PREF.fs * 100)}%</span><button class="btn small" data-a="+">A+</button></div>
        <label class="small"><input type="checkbox" id="pfW" ${PREF.wide ? 'checked' : ''}> Texto más ancho</label><label class="small"><input type="checkbox" id="pfF" ${PREF.focus ? 'checked' : ''}> Modo enfoque (ocultar menú) <kbd>f</kbd></label>
        <button class="btn small" id="pfK">⌨️ Atajos de teclado <kbd>?</kbd></button>`;
        $$('[data-a]', pp).forEach((b) => (b.onclick = () => { PREF.fs = Math.min(1.4, Math.max(0.85, +(PREF.fs + (b.dataset.a === '+' ? 0.05 : -0.05)).toFixed(2))); applyPrefs(); draw(); }));
        $('#pfW', pp).onchange = (e) => { PREF.wide = e.target.checked; applyPrefs(); }; $('#pfF', pp).onchange = (e) => { PREF.focus = e.target.checked; applyPrefs(); }; $('#pfK', pp).onclick = () => { pp.hidden = true; keysHelp(); }; };
      pb.onclick = (e) => { e.stopPropagation(); pp.hidden = !pp.hidden; pb.setAttribute('aria-expanded', String(!pp.hidden)); if (!pp.hidden) draw(); };
      document.addEventListener('click', (e) => { if (!e.target.closest('#prefPanel, #prefBtn')) { pp.hidden = true; pb.setAttribute('aria-expanded', 'false'); } });
    }
    // Atajos
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(document.activeElement.tagName) || document.activeElement.isContentEditable) return;
      const k = e.key;
      if (k === '/') { e.preventDefault(); $('#searchInput').focus(); }
      else if (k === '?') { e.preventDefault(); keysHelp(); }
      else if (k === 't') $('#themeBtn').click();
      else if (k === 'f') { PREF.focus = !PREF.focus; applyPrefs(); CA.toast(PREF.focus ? 'Modo enfoque activado (f para salir)' : 'Modo enfoque desactivado'); }
      else if (k === 'j' || k === 'ArrowRight' && location.hash.startsWith('#/l/')) { const a = $('.pager a[rel=next]'); if (a) location.hash = a.getAttribute('href'); }
      else if (k === 'k' || k === 'ArrowLeft' && location.hash.startsWith('#/l/')) { const a = $('.pager a[rel=prev]'); if (a) location.hash = a.getAttribute('href'); }
      else if (k === 'b') { const b = $('#markBtn'); if (b) b.click(); }
      else if (k === 'g') location.hash = '#/indice';
    });
  }
  function keysHelp() {
    let d = $('#keysDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'keysDlg'; d.innerHTML = `<h2>⌨️ Atajos de teclado</h2>${H.table(['Tecla', 'Acción'], [['<kbd>/</kbd>', 'Buscar'], ['<kbd>j</kbd> o <kbd>→</kbd>', 'Lección siguiente'], ['<kbd>k</kbd> o <kbd>←</kbd>', 'Lección anterior'], ['<kbd>g</kbd>', 'Índice del libro'], ['<kbd>b</kbd>', 'Guardar o quitar marcador'], ['<kbd>t</kbd>', 'Tema claro/oscuro'], ['<kbd>f</kbd>', 'Modo enfoque'], ['<kbd>?</kbd>', 'Esta ayuda'], ['<kbd>Esc</kbd>', 'Cerrar']])}<form method="dialog"><button class="btn primary">Cerrar</button></form>`; document.body.appendChild(d); }
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  // ---------------- Enrutador ----------------
  function setMeta(desc) { const m = $('meta[name=description]'); if (m && desc) m.setAttribute('content', strip(desc).slice(0, 300)); }
  function route() {
    const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean), params = new URLSearchParams(qs || ''), el = $('#view');
    const pages = { '': pageHome, indice: pageIndex, s: (e) => pageSection(e, parts[1]), l: (e) => pageLesson(e, parts[1]), imprimir: (e) => pagePrint(e, parts[1]), examen: (e) => pageExam(e, parts[1]), repaso: pageReview, tarjetas: pageCards, marcadores: pageMarks, novedades: pageNews, labs: pageLabs, lab: (e) => pageLab(e, parts[1]), linea: (e) => pageTimeline(e, params), glosario: (e) => pageGlossary(e, params), recursos: pageResources, papers: (e) => pagePapers(e, params), ruta: pageRoute, progreso: pageProgress };
    (pages[parts[0] || ''] || notFound)(el);
    document.documentElement.classList.toggle('printing', parts[0] === 'imprimir');
    markNav(); setSidebar(false);
    const anchor = params.get('a'); const tgt = anchor && document.getElementById(anchor);
    if (tgt) tgt.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
    if (parts[0] === 'glosario' && params.get('q')) { const g = document.getElementById('g-' + encodeURIComponent(params.get('q'))); if (g) { g.classList.add('flash-hl'); } }
    const t = $('h1', el); document.title = (t && parts.length ? t.textContent.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim() + ' · ' : '') + 'CiberAtlas';
    const l = parts[0] === 'l' && findLesson(parts[1]), s = parts[0] === 's' && findSection(parts[1]);
    setMeta(l ? (CA.guide[l.id] || {}).s || l.t : s ? s.desc : 'Enciclopedia en español de tecnología con enfoque en ciberseguridad, de básico a experto, con diagramas, glosario y laboratorios.');
    if (parts.length && !tgt) el.focus({ preventScroll: true });
  }

  // Copiar bloques de código
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.copy'); if (!b) return;
    const txt = b.closest('.code').querySelector('code').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = '¡Copiado!'; setTimeout(() => (b.textContent = 'Copiar'), 1400); }).catch(() => CA.toast('Selecciona el texto y cópialo con Ctrl+C'));
  });

  // ---------------- Arranque ----------------
  applyPrefs(); renderNav(); renderLevel(); initSearch(); initTips(); initUI();
  const foot = $('#siteFoot'); if (foot) foot.innerHTML = `CiberAtlas · edición ${CA.version} · actualizado el ${CA.updated} · <a href="${CA.repo}" target="_blank" rel="noopener noreferrer">código en GitHub ↗</a> · <a href="#/novedades">novedades</a> · contenido educativo y defensivo: practica solo en sistemas propios o con permiso.`;
  $('#menuBtn').onclick = () => setSidebar(!$('#sidebar').classList.contains('open'));
  $('#sidebarBackdrop').onclick = () => setSidebar(false);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSidebar(false); });
  $('#themeBtn').onclick = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; store.setItem('catlas-theme', t); };
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
