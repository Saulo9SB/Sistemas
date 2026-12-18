// Pruebas de contenido de CiberAtlas: se ejecuta con `node tests/check.mjs`.
// Carga los scripts en un contexto aislado (sin navegador) y valida estructura y enlaces.
import fs from 'node:fs';
import vm from 'node:vm';

const errors = [], warns = [];
const err = (m) => errors.push(m), warn = (m) => warns.push(m);
const idx = fs.readFileSync('index.html', 'utf8');
const scripts = [...idx.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);

// 1) Todo script referenciado existe y todo archivo JS está referenciado
for (const s of scripts) if (!fs.existsSync(s)) err(`index.html referencia ${s}, que no existe`);
for (const dir of ['js/content', 'js/labs']) for (const f of fs.readdirSync(dir)) if (!scripts.includes(`${dir}/${f}`)) err(`${dir}/${f} no está en index.html`);

// 2) Cargar contenido y laboratorios (sin app.js, que necesita DOM)
const noop = () => {};
const ctx = { console, setTimeout, clearTimeout, btoa, atob, TextEncoder, TextDecoder, crypto: globalThis.crypto, document: { addEventListener: noop, querySelector: () => null }, localStorage: { getItem: () => null, setItem: noop } };
ctx.window = ctx; vm.createContext(ctx);
for (const s of scripts.filter((x) => x !== 'js/app.js')) {
  try { vm.runInContext(fs.readFileSync(s, 'utf8'), ctx, { filename: s }); } catch (e) { err(`${s}: ${e.message}`); }
}
const CA = ctx.CA;
if (!CA) { console.error('CA no se definió'); process.exit(1); }

// 3) Secciones y lecciones
const secIds = CA.sections.map((s) => s.id), lessons = new Map();
for (const s of CA.sections) {
  for (const k of ['id', 'icon', 'title', 'group', 'desc']) if (!s[k]) err(`sección ${s.id}: falta ${k}`);
  if (!CA.meta[s.id]) err(`sección ${s.id}: falta CA.meta`);
  for (const lab of s.labs || []) if (!CA.labs[lab]) err(`sección ${s.id}: laboratorio inexistente ${lab}`);
  for (const l of s.lessons) {
    if (lessons.has(l.id)) err(`lección duplicada ${l.id}`);
    lessons.set(l.id, l);
    if (![1, 2, 3].includes(l.lvl)) err(`${l.id}: nivel inválido`);
    if (l.era && !['antes', 'medio', 'ahora'].includes(l.era)) err(`${l.id}: era inválida`);
    if (!l.html || l.html.length < 200) err(`${l.id}: contenido demasiado corto`);
    if (!l.q) warn(`${l.id}: sin pregunta`);
    else if (!Array.isArray(l.q.o) || l.q.a < 0 || l.q.a >= l.q.o.length) err(`${l.id}: pregunta con respuesta fuera de rango`);
    if (!CA.guide[l.id]) err(`${l.id}: falta guía "en palabras simples"`);
    if (/\$\{/.test(l.html)) err(`${l.id}: contiene \${ sin interpolar`);
  }
}
for (const id of CA.routeOrder) if (!secIds.includes(id)) err(`routeOrder: sección inexistente ${id}`);
for (const id of secIds) if (!CA.routeOrder.includes(id)) err(`routeOrder: falta ${id}`);
for (const [id, m] of Object.entries(CA.meta)) {
  if (!secIds.includes(id)) err(`meta de sección inexistente ${id}`);
  for (const p of m.pre || []) if (!secIds.includes(p)) err(`meta ${id}: requisito inexistente ${p}`);
}
for (const id of Object.keys(CA.guide)) if (!lessons.has(id)) err(`guía de lección inexistente ${id}`);
for (const id of Object.keys(CA.figures)) if (!lessons.has(id)) err(`figura para lección inexistente ${id}`);
for (const [id, fs_] of Object.entries(CA.figures)) for (const f of fs_) {
  if (!/^<svg[\s\S]*<\/svg>$/.test(f.svg.trim())) err(`figura de ${id}: SVG mal formado`);
  if (!f.cap) err(`figura de ${id}: sin pie de figura`);
  if (f.after && lessons.has(id) && !lessons.get(id).html.includes(f.after)) err(`figura de ${id}: ancla "${f.after}" no encontrada`);
  if ((f.svg.match(/<g\b/g) || []).length !== (f.svg.match(/<\/g>/g) || []).length) err(`figura de ${id}: <g> sin cerrar`);
}

// 4) Enlaces internos en todo el contenido
const all = scripts.map((s) => fs.readFileSync(s, 'utf8')).join('\n') + CA.sections.flatMap((s) => s.lessons.map((l) => l.html)).join('\n') + CA.incidents.map((i) => i.html).join('\n');
for (const m of all.matchAll(/#\/l\/([a-z0-9-]+)/g)) if (!lessons.has(m[1])) err(`enlace a lección inexistente: ${m[1]}`);
for (const m of all.matchAll(/#\/s\/([a-z0-9-]+)/g)) if (!secIds.includes(m[1])) err(`enlace a sección inexistente: ${m[1]}`);
for (const m of all.matchAll(/#\/lab\/([a-z0-9-]+)/g)) if (!CA.labs[m[1]]) err(`enlace a laboratorio inexistente: ${m[1]}`);

// 5) Incidentes y glosario
const incIds = new Set();
for (const i of CA.incidents) { if (incIds.has(i.id)) err(`incidente duplicado ${i.id}`); incIds.add(i.id); if (!(i.y > 1900 && i.y <= 2026)) err(`incidente ${i.id}: año inválido`); }
const gseen = new Map();
for (const [t, d, s] of CA.glossary) {
  const k = t.toLowerCase(); if (gseen.has(k)) err(`término de glosario duplicado: ${t}`); gseen.set(k, 1);
  if (!d) err(`glosario ${t}: sin definición`);
  if (s && !secIds.includes(s)) err(`glosario ${t}: sección inexistente ${s}`);
}

// 5b) Papers
const pids = new Set();
for (const x of CA.papers || []) {
  if (pids.has(x.id)) err(`paper duplicado ${x.id}`); pids.add(x.id);
  for (const k of ['t', 'es', 'a', 'cat', 'sec', 'url', 'res', 'imp']) if (!x[k]) err(`paper ${x.id}: falta ${k}`);
  if (!secIds.includes(x.sec)) err(`paper ${x.id}: sección inexistente ${x.sec}`);
  if (x.l && !lessons.has(x.l)) err(`paper ${x.id}: lección inexistente ${x.l}`);
  if (![1, 2, 3].includes(x.n)) err(`paper ${x.id}: dificultad inválida`);
  if (!/^https?:\/\/[^\s"']+$/.test(x.url)) err(`paper ${x.id}: URL inválida`);
  if (!(x.y >= 1800 && x.y <= 2026)) err(`paper ${x.id}: año inválido`);
}

// 6) Service worker: debe cachear todos los scripts
const sw = fs.readFileSync('sw.js', 'utf8');
for (const s of scripts) if (!sw.includes(`'${s}'`)) err(`sw.js no cachea ${s}`);

// 7) Privacidad: nada de correos personales en el repositorio
for (const s of [...scripts, 'index.html', 'README.md']) { const t = fs.readFileSync(s, 'utf8'); for (const m of t.matchAll(/[\w.+-]+@(gmail|hotmail|outlook|yahoo)\.com/gi)) err(`${s}: posible correo personal ${m[0]}`); }

const nL = lessons.size, nF = Object.values(CA.figures).reduce((a, f) => a + f.length, 0);
console.log(`Secciones: ${secIds.length} · Lecciones: ${nL} · Figuras: ${nF} · Glosario: ${CA.glossary.length} · Incidentes: ${CA.incidents.length} · Labs: ${Object.keys(CA.labs).length} · Papers: ${(CA.papers || []).length}`);
warns.forEach((w) => console.log('aviso:', w));
if (errors.length) { errors.forEach((e) => console.error('ERROR:', e)); console.error(`${errors.length} errores`); process.exit(1); }
console.log('✔ Todas las comprobaciones pasaron');
