/* Laboratorio: conversor de bases numéricas y de texto a bytes */
(function () {
  'use strict';
  const esc = CA.esc;
  CA.lab('bases', {
    title: 'Conversor de bases y bytes', icon: '🔢',
    desc: 'Convierte entre decimal, binario, hexadecimal y octal, mira los bits encendidos y descubre cómo se guarda un texto en UTF-8 byte a byte.',
    run(el) {
      el.innerHTML = `<div class="grid2"><div class="panel"><h3 style="margin-top:0">Número</h3>
          <div class="row">${['dec:Decimal', 'bin:Binario', 'hex:Hexadecimal', 'oct:Octal'].map((x) => { const [k, n] = x.split(':'); return `<label class="field" style="flex:1 1 140px">${n}<input class="mono" id="nb-${k}" spellcheck="false" aria-label="${n}"></label>`; }).join('')}</div>
          <div id="nb-bits" class="out bits"></div><p class="small muted" id="nb-info"></p></div>
        <div class="panel"><h3 style="margin-top:0">Texto → bytes</h3>
          <label class="field">Escribe algo (prueba con ñ, acentos o un emoji)<input id="tx-in" value="Hola ñ 🔐"></label>
          <div class="tbl-wrap" id="tx-out"></div></div></div>
        <div class="panel"><h3 style="margin-top:0">🎯 Práctica rápida</h3><div id="nb-q"></div></div>`;
      const $ = (s) => el.querySelector(s);
      const base = { dec: 10, bin: 2, hex: 16, oct: 8 };
      const set = (n, from) => {
        Object.keys(base).forEach((k) => { if (k !== from) $('#nb-' + k).value = n.toString(base[k]).toUpperCase(); });
        const b = n.toString(2), pad = b.padStart(Math.ceil(b.length / 8) * 8 || 8, '0');
        $('#nb-bits').innerHTML = pad.replace(/(.{8})(?=.)/g, '$1 ').split('').map((c) => (c === '1' ? '<span class="n">1</span>' : c === '0' ? '<span class="h">0</span>' : c)).join('');
        const bytes = pad.length / 8;
        $('#nb-info').textContent = `${b.length} bits significativos · ocupa ${bytes} byte${bytes > 1 ? 's' : ''}${n <= 255 ? ` · como carácter ASCII: ${n >= 32 && n < 127 ? '"' + String.fromCharCode(n) + '"' : '(control)'}` : ''}${n <= 0xffffffff && n > 0xffffff ? ' · como IPv4: ' + [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.') : ''}`;
      };
      Object.keys(base).forEach((k) => ($('#nb-' + k).oninput = (e) => {
        const v = e.target.value.trim().replace(/^0x|^0b/i, '').replace(/\s+/g, '');
        const ok = { dec: /^\d+$/, bin: /^[01]+$/, hex: /^[0-9a-f]+$/i, oct: /^[0-7]+$/ }[k].test(v);
        e.target.style.borderColor = ok || !v ? '' : 'var(--red)';
        if (ok) { const n = parseInt(v, base[k]); if (Number.isSafeInteger(n)) set(n, k); }
      }));
      $('#nb-dec').value = '178'; set(178, 'dec');
      const tx = () => {
        const s = $('#tx-in').value, rows = [];
        for (const ch of s) { const by = [...new TextEncoder().encode(ch)]; rows.push(`<tr><td class="mono">${esc(ch === ' ' ? '␠' : ch)}</td><td class="mono">U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}</td><td class="mono">${by.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</td><td class="mono small">${by.map((b) => b.toString(2).padStart(8, '0')).join(' ')}</td><td>${by.length}</td></tr>`); }
        const total = new TextEncoder().encode(s).length;
        $('#tx-out').innerHTML = `<table class="tbl"><thead><tr><th>Carácter</th><th>Unicode</th><th>Bytes UTF-8 (hex)</th><th>Binario</th><th>Bytes</th></tr></thead><tbody>${rows.join('')}</tbody></table><p class="small">${[...s].length} caracteres = <b>${total} bytes</b>. Base64: <code>${esc(btoa(unescape(encodeURIComponent(s))))}</code></p>`;
      };
      $('#tx-in').oninput = tx; tx();
      // Práctica
      let ok = 0, tot = 0;
      const q = () => {
        const n = 1 + Math.floor(Math.random() * 255), t = Math.floor(Math.random() * 3);
        const [preg, resp, b] = [[`¿Cuánto es <b class="mono">${n.toString(2).padStart(8, '0')}</b> en decimal?`, String(n), 10], [`¿Cuánto es <b class="mono">${n}</b> en hexadecimal?`, n.toString(16).toUpperCase(), 16], [`¿Cuánto es <b class="mono">0x${n.toString(16).toUpperCase()}</b> en binario (8 bits)?`, n.toString(2).padStart(8, '0'), 2]][t];
        $('#nb-q').innerHTML = `<p>${preg}</p><div class="row"><input class="input mono" id="q-a" style="flex:1" aria-label="Respuesta"><button class="btn primary small" id="q-ok">Comprobar</button><button class="btn small" id="q-n">Otra</button></div><p id="q-r" class="small"></p><p class="small muted">Aciertos: ${ok}/${tot}</p>`;
        const chk = () => { tot++; const v = $('#q-a').value.trim().replace(/^0x/i, '').toUpperCase(), good = b === 2 ? v.padStart(8, '0') === resp : v === resp; if (good) ok++; $('#q-r').innerHTML = good ? '<span class="ok-txt">✔ Correcto</span>' : `<span class="bad-txt">✘ Era ${resp}</span> — usa la tabla de arriba para comprobarlo.`; $('#nb-dec').value = n; set(n, 'dec'); setTimeout(q, 1400); };
        $('#q-ok').onclick = chk; $('#q-a').onkeydown = (e) => { if (e.key === 'Enter') chk(); }; $('#q-n').onclick = q;
      };
      q();
    },
  });
})();
