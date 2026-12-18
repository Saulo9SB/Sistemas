/* Laboratorio: expresiones regulares para análisis de registros */
(function () {
  'use strict';
  const esc = CA.esc;
  const TEXTO = `Mar 14 03:12:01 web01 sshd[4101]: Failed password for root from 203.0.113.45 port 50122 ssh2
Mar 14 03:12:04 web01 sshd[4102]: Failed password for invalid user admin from 203.0.113.45 port 50131 ssh2
Mar 14 03:14:02 web01 sshd[4001]: Accepted publickey for ana from 10.0.20.15 port 51022 ssh2
Mar 14 03:36:41 web01 sshd[4190]: Accepted password for test from 198.51.100.23 port 50311 ssh2
198.51.100.7 - - [14/Mar/2026:10:01:12 +0000] "GET /index.html HTTP/1.1" 200 5120
192.0.2.200 - - [14/Mar/2026:10:02:02 +0000] "GET /backup.zip HTTP/1.1" 200 48211934
203.0.113.9 - - [14/Mar/2026:10:05:51 +0000] "GET /producto?id=12%27%20OR%20%271 HTTP/1.1" 500 512
Contacto: soporte@empresa.example · ventas@empresa.example · Tel. +52 55 1234 5678
Hash sospechoso: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`;
  const RETOS = [
    ['Todas las direcciones IPv4', String.raw`\b(?:\d{1,3}\.){3}\d{1,3}\b`, 7],
    ['Usuarios que fallaron (captura el nombre)', String.raw`Failed password for (?:invalid user )?(\w+)`, 2],
    ['Inicios de sesión exitosos con contraseña', String.raw`Accepted password`, 1],
    ['Respuestas HTTP con código 5xx', String.raw`" 5\d\d `, 1],
    ['Correos electrónicos', String.raw`[\w.+-]+@[\w-]+\.[\w.]+`, 2],
    ['Hashes SHA-256 (64 caracteres hex)', String.raw`\b[a-f0-9]{64}\b`, 1],
  ];
  const AYUDA = [['.', 'cualquier carácter'], ['\\d  \\w  \\s', 'dígito, letra/número/_, espacio'], ['[abc]  [^abc]', 'uno de / ninguno de'], ['*  +  ?  {2,4}', '0+, 1+, 0 o 1, de 2 a 4 veces'], ['^  $  \\b', 'inicio, fin, borde de palabra'], ['( )  (?: )', 'grupo que captura / que no captura'], ['a|b', 'a o b']];

  CA.lab('regex', {
    title: 'Expresiones regulares para registros', icon: '🔎',
    desc: 'Escribe expresiones regulares y mira en vivo qué atrapan en registros reales de SSH y web. Seis retos con la solución para comparar.',
    run(el) {
      el.innerHTML = `<div class="split"><div>
          <div class="row"><input class="input mono" id="rx" style="flex:1" value="Failed password" aria-label="Expresión regular"><label class="small"><input type="checkbox" id="rx-i"> sin mayúsculas (i)</label></div>
          <div class="out" id="rx-out" style="font-size:.78rem"></div><p class="small" id="rx-st"></p>
          <details class="panel"><summary>Editar el texto de prueba</summary><textarea class="input" id="rx-tx"></textarea></details></div>
        <div><h3 style="margin-top:0">Retos</h3><div id="rx-retos" class="retos"></div><h3>Chuleta</h3>${CA.H.table(['Patrón', 'Significa'], AYUDA.map(([a, b]) => [`<code>${esc(a)}</code>`, b]))}
        <p class="small muted">En la terminal: <code>grep -E</code> usa una sintaxis casi igual; en Python, el módulo <code>re</code>.</p></div></div>`;
      const $ = (s) => el.querySelector(s); $('#rx-tx').value = TEXTO;
      const run = () => {
        const src = $('#rx').value, t = $('#rx-tx').value; let re;
        try { re = new RegExp(src, 'g' + ($('#rx-i').checked ? 'i' : '')); $('#rx').style.borderColor = ''; } catch (e) { $('#rx').style.borderColor = 'var(--red)'; $('#rx-st').innerHTML = `<span class="bad-txt">${esc(e.message)}</span>`; return; }
        if (!src) { $('#rx-out').textContent = t; $('#rx-st').textContent = ''; return; }
        let out = '', last = 0, n = 0, groups = [];
        for (const m of t.matchAll(re)) { if (!m[0]) break; n++; out += esc(t.slice(last, m.index)) + `<mark>${esc(m[0])}</mark>`; last = m.index + m[0].length; if (m.length > 1) groups.push(m.slice(1).join(' | ')); }
        $('#rx-out').innerHTML = out + esc(t.slice(last));
        $('#rx-st').innerHTML = `<b>${n}</b> coincidencia${n === 1 ? '' : 's'}${groups.length ? ' · grupos capturados: ' + groups.map((g) => `<code>${esc(g)}</code>`).join(' ') : ''}`;
        RETOS.forEach(([, , cnt], k) => { const r = el.querySelector(`[data-k="${k}"]`); if (r && r.dataset.cur === '1') r.querySelector('.st').innerHTML = n === cnt ? '<span class="ok-txt">✔ ¡atrapa exactamente lo pedido!</span>' : `<span class="muted">${n}/${cnt}</span>`; });
      };
      $('#rx-retos').innerHTML = RETOS.map(([t, sol, cnt], k) => `<div class="reto" data-k="${k}"><h4>${k + 1}. ${esc(t)}</h4><p class="small muted">Debe dar ${cnt} coincidencia${cnt > 1 ? 's' : ''}. <span class="st"></span></p><div class="row"><button class="btn small" data-try="${k}">Intentar este</button><details><summary class="small">Solución</summary><code>${esc(sol)}</code></details></div></div>`).join('');
      el.querySelectorAll('[data-try]').forEach((b) => (b.onclick = () => { el.querySelectorAll('.reto').forEach((r) => (r.dataset.cur = '')); b.closest('.reto').dataset.cur = '1'; $('#rx').value = ''; $('#rx').focus(); run(); }));
      $('#rx').oninput = run; $('#rx-i').onchange = run; $('#rx-tx').oninput = run; run();
    },
  });
})();
