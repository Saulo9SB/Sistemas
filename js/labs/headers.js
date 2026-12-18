/* Laboratorio: auditor de cabeceras de seguridad HTTP (pegadas por el usuario) */
(function () {
  'use strict';
  const esc = CA.esc;
  const EJEMPLOS = {
    malo: `HTTP/1.1 200 OK
Server: Apache/2.4.29 (Ubuntu)
X-Powered-By: PHP/7.2.24
Content-Type: text/html; charset=UTF-8
Set-Cookie: PHPSESSID=8f2a1c; path=/
Access-Control-Allow-Origin: *`,
    bueno: `HTTP/2 200
content-type: text/html; charset=utf-8
strict-transport-security: max-age=63072000; includeSubDomains; preload
content-security-policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
permissions-policy: camera=(), microphone=(), geolocation=()
cross-origin-opener-policy: same-origin
set-cookie: sesion=abc; Path=/; Secure; HttpOnly; SameSite=Lax`,
  };
  const CHECKS = [
    ['strict-transport-security', 20, (v) => (v && /max-age=(\d+)/.test(v) && +v.match(/max-age=(\d+)/)[1] >= 15552000 ? 'ok' : v ? 'warn' : 'bad'), 'HSTS obliga al navegador a usar siempre HTTPS y evita ataques de “downgrade” en Wi-Fi públicas. Recomendado: max-age de al menos 6 meses.'],
    ['content-security-policy', 25, (v) => (!v ? 'bad' : /unsafe-inline|unsafe-eval|\*/.test(v) ? 'warn' : 'ok'), "CSP limita de dónde se cargan scripts: es la mejor red de seguridad contra XSS. 'unsafe-inline' o comodines la debilitan."],
    ['x-content-type-options', 10, (v) => (v && /nosniff/i.test(v) ? 'ok' : 'bad'), 'nosniff impide que el navegador “adivine” el tipo de un archivo y ejecute como script algo que no lo es.'],
    ['referrer-policy', 10, (v) => (!v ? 'bad' : /unsafe-url|no-referrer-when-downgrade/.test(v) ? 'warn' : 'ok'), 'Controla cuánto de la URL se filtra a otros sitios (las URL a veces llevan tokens).'],
    ['permissions-policy', 10, (v) => (v ? 'ok' : 'bad'), 'Desactiva funciones potentes (cámara, micrófono, geolocalización) que tu sitio no usa.'],
    ['frame-protección', 10, (v, h) => (/frame-ancestors/.test(h['content-security-policy'] || '') || /deny|sameorigin/i.test(h['x-frame-options'] || '') ? 'ok' : 'bad'), 'Impide que otro sitio te meta en un iframe invisible para engañar clics (clickjacking). Usa frame-ancestors en la CSP o X-Frame-Options.'],
    ['cross-origin-opener-policy', 5, (v) => (v ? 'ok' : 'warn'), 'Aísla tu ventana de otras abiertas por sitios ajenos (mitiga ataques tipo Spectre y de pestañas).'],
  ];

  function audit(txt) {
    const h = {}, cookies = [];
    txt.split(/\r?\n/).forEach((l) => { const m = l.match(/^([A-Za-z0-9-]+):\s*(.*)$/); if (!m) return; const k = m[1].toLowerCase(); if (k === 'set-cookie') cookies.push(m[2]); else h[k] = m[2]; });
    let score = 0, max = 0; const rows = [];
    CHECKS.forEach(([k, w, fn, why]) => { const v = h[k]; const r = fn(v, h); max += w; score += r === 'ok' ? w : r === 'warn' ? w / 2 : 0; rows.push([k, v, r, why]); });
    const fugas = [];
    if (h.server && /\d/.test(h.server)) fugas.push(`<b>Server: ${esc(h.server)}</b> revela producto y versión: facilita buscar CVE conocidos. Ocúltala o quita la versión.`);
    if (h['x-powered-by']) fugas.push(`<b>X-Powered-By: ${esc(h['x-powered-by'])}</b> revela el lenguaje y versión${/PHP\/[57]\./.test(h['x-powered-by']) ? ' (¡versión sin soporte!)' : ''}. Elimínala.`);
    if (h['access-control-allow-origin'] === '*') fugas.push('<b>Access-Control-Allow-Origin: *</b> permite que cualquier sitio lea las respuestas. Aceptable en APIs públicas, peligroso con datos de usuario.');
    cookies.forEach((c) => { const miss = ['Secure', 'HttpOnly', 'SameSite'].filter((f) => !new RegExp(f, 'i').test(c)); if (miss.length) fugas.push(`Cookie <code>${esc(c.split(';')[0])}</code> sin <b>${miss.join(', ')}</b>: ${miss.includes('HttpOnly') ? 'un XSS podría robarla; ' : ''}${miss.includes('Secure') ? 'podría viajar por HTTP; ' : ''}${miss.includes('SameSite') ? 'más expuesta a CSRF.' : ''}`); });
    score = Math.max(0, Math.round((score / max) * 100) - fugas.length * 5);
    return { rows, fugas, score };
  }

  CA.lab('headers', {
    title: 'Auditor de cabeceras HTTP', icon: '📨',
    desc: 'Pega las cabeceras de respuesta de un sitio (de las DevTools o de curl -I) y obtén una nota con explicación de cada protección que falta.',
    run(el) {
      el.innerHTML = `<p>Cómo obtenerlas: en el navegador, <b>F12 → Red → clic en el documento → Cabeceras de respuesta</b>; o en terminal: <code>curl -sI https://example.com</code>. También puedes usar el script <code>labs/python/04_cabeceras_http.py</code>.</p>
        <div class="row"><button class="btn small" data-ej="malo">Ejemplo: servidor descuidado</button><button class="btn small" data-ej="bueno">Ejemplo: servidor endurecido</button></div>
        <textarea class="input" id="hd-in" aria-label="Cabeceras HTTP" style="margin-top:8px"></textarea>
        <div id="hd-out"></div>
        <div class="callout cruce">Relación con otras secciones: <a href="#/l/sv-owasp">OWASP y ataques web</a>, <a href="#/l/sv-web">servidores web</a> y <a href="#/l/r-http-tls">HTTP y TLS</a>.</div>`;
      const ta = el.querySelector('#hd-in'), out = el.querySelector('#hd-out');
      const run = () => {
        if (!ta.value.trim()) { out.innerHTML = ''; return; }
        const r = audit(ta.value), g = r.score >= 85 ? ['A', 'ok-txt'] : r.score >= 65 ? ['B', 'ok-txt'] : r.score >= 45 ? ['C', 'warn-txt'] : r.score >= 25 ? ['D', 'warn-txt'] : ['F', 'bad-txt'];
        out.innerHTML = `<div class="panel"><h3 style="margin-top:0">Nota: <span class="${g[1]}" style="font-size:1.6em">${g[0]}</span> <span class="muted">(${r.score}/100)</span></h3>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Cabecera</th><th>Valor</th><th>Por qué importa</th></tr></thead><tbody>
          ${r.rows.map(([k, v, s, why]) => `<tr><td>${s === 'ok' ? '✅' : s === 'warn' ? '⚠️' : '❌'}</td><td class="mono">${esc(k)}</td><td class="mono small">${v ? esc(v.length > 70 ? v.slice(0, 70) + '…' : v) : '<span class="muted">—</span>'}</td><td class="small">${esc(why)}</td></tr>`).join('')}
          </tbody></table></div>${r.fugas.length ? `<h4>Filtraciones y cookies</h4><ul>${r.fugas.map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}
          <p class="small muted">Las cabeceras son una capa más: no sustituyen el código seguro, pero convierten muchos fallos en inofensivos.</p></div>`;
      };
      ta.oninput = run;
      el.querySelectorAll('[data-ej]').forEach((b) => (b.onclick = () => { ta.value = EJEMPLOS[b.dataset.ej]; run(); }));
      ta.value = EJEMPLOS.malo; run();
    },
  });
})();
