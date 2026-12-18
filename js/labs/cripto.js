/* Laboratorio: hashes, codificaciones, cifrado clásico y fuerza de contraseñas */
(function () {
  'use strict';
  const esc = CA.esc;
  const enc = new TextEncoder();
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const digest = async (alg, s) => (crypto.subtle ? hex(await crypto.subtle.digest(alg, enc.encode(s))) : alg === 'SHA-256' ? CA.sha256hex(s) : '(requiere https o localhost)');
  const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
  const b64d = (s) => decodeURIComponent(escape(atob(s.trim())));
  const COMUNES = ['123456', 'password', '123456789', '12345678', 'qwerty', 'abc123', '111111', '123123', 'admin', 'contraseña', 'iloveyou', 'welcome', 'letmein', 'monkey', 'dragon', 'football', 'futbol', 'teamo', 'hola123', 'password1', 'qwerty123', '1q2w3e4r', 'superman', 'princesa', 'america', 'mexico', 'colombia', 'argentina', 'barcelona', 'realmadrid'];

  function fuerza(p) {
    if (!p) return null;
    let pool = 0; if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^A-Za-z0-9]/.test(p)) pool += 33;
    let bits = p.length * Math.log2(pool || 1); const avisos = [];
    const low = p.toLowerCase();
    if (COMUNES.some((c) => low.includes(c))) { bits = Math.min(bits, 10); avisos.push('Contiene una contraseña de las más filtradas: es lo primero que se prueba.'); }
    if (/(.)\1{2,}/.test(p)) { bits -= 8; avisos.push('Tiene caracteres repetidos seguidos.'); }
    if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|zxcv)/i.test(p)) { bits -= 10; avisos.push('Tiene secuencias de teclado o numéricas.'); }
    if (/(19|20)\d{2}[^A-Za-z0-9]*$/.test(p)) { bits -= 6; avisos.push('Termina en un año: patrón muy común.'); }
    if (/^[A-Za-z][a-z]+\d+[^A-Za-z0-9]{0,2}$/.test(p)) { bits = Math.min(bits, 30); avisos.push('Patrón “Palabra + números + símbolo”: los diccionarios con reglas lo prueban primero.'); }
    if (p.length < 12) avisos.push('Menos de 12 caracteres. NIST recomienda permitir y preferir frases largas.');
    bits = Math.max(0, bits);
    // Hash rápido sin sal (peor caso) ~ 1e11 intentos/s con GPUs; bcrypt/argon2 bien configurado ~ 1e4/s
    const t = (rate) => { const s = 2 ** bits / 2 / rate; const u = [[31536000 * 1e6, 'millones de años'], [31536000, 'años'], [86400, 'días'], [3600, 'horas'], [60, 'minutos'], [1, 'segundos']]; for (const [d, n] of u) if (s >= d) return `${(s / d).toLocaleString('es', { maximumFractionDigits: 0 })} ${n}`; return 'instantáneo'; };
    return { bits: Math.round(bits), avisos, rapido: t(1e11), lento: t(1e4) };
  }

  CA.lab('cripto', {
    title: 'Criptografía práctica', icon: '🔐',
    desc: 'Calcula hashes (SHA-1/256/512), observa el efecto avalancha, distingue codificar de cifrar, rompe un César y mide la fuerza real de una contraseña.',
    run(el) {
      el.innerHTML = `<div class="grid2">
        <div class="panel"><h3 style="margin-top:0">#️⃣ Hashes y efecto avalancha</h3>
          <label class="field">Texto<input id="h-in" value="Hola mundo"></label>
          <div class="out" id="h-out"></div>
          <p class="small muted">Cambia una sola letra (mayúscula/minúscula) y mira cuántos caracteres del SHA-256 cambian.</p><div id="h-av" class="small"></div></div>
        <div class="panel"><h3 style="margin-top:0">🔑 Fuerza de una contraseña</h3>
          <label class="field">Contraseña de prueba (no escribas una real)<input id="p-in" type="text" autocomplete="off" value="Verano2024!"></label>
          <div class="meter" style="margin:10px 0"><i id="p-bar"></i></div><div id="p-out" class="small"></div></div>
        <div class="panel"><h3 style="margin-top:0">🔤 Codificar ≠ cifrar</h3>
          <label class="field">Texto<input id="e-in" value="usuario:clave123"></label>
          <div class="out" id="e-out"></div><p class="small muted">Base64, hex y URL-encoding se revierten <b>sin clave</b>. Si ves <code>Authorization: Basic …</code> en una petición sin HTTPS, la contraseña viaja casi en claro.</p>
          <label class="field">Decodificar Base64<input id="d-in" value="Q2liZXJBdGxhcw=="></label><div class="out" id="d-out"></div></div>
        <div class="panel"><h3 style="margin-top:0">🏛️ César y por qué murió</h3>
          <label class="field">Mensaje<input id="c-in" value="ATACAR AL AMANECER"></label>
          <label class="field">Desplazamiento <input id="c-k" type="range" min="1" max="25" value="3"></label>
          <div class="out" id="c-out"></div>
          <button class="btn small" id="c-bf">Romperlo por fuerza bruta (25 claves)</button><div class="out" id="c-bf-out" hidden></div></div>
      </div>
      <div class="callout cruce">Esto conecta con <a href="#/l/cs-cripto">criptografía en Ciberseguridad</a>, el <a href="#/lab/blockchain">minado en blockchain</a> (SHA-256 repetido), la <a href="#/l/qc-pqc">criptografía poscuántica</a> y el script <code>06_integridad_archivos.py</code> de los <a href="#/labs">laboratorios de Python</a>.</div>`;
      const $ = (s) => el.querySelector(s);
      const hIn = $('#h-in'); let prev256 = '';
      const doHash = async () => {
        const s = hIn.value; const [a, b, c, d] = await Promise.all([digest('SHA-1', s), digest('SHA-256', s), digest('SHA-512', s), Promise.resolve(b64e(s))]);
        $('#h-out').textContent = `SHA-1   (roto para firmas, 2017) ${a}\nSHA-256 ${b}\nSHA-512 ${c}`;
        if (prev256) { let n = 0; for (let i = 0; i < 64; i++) if (prev256[i] !== b[i]) n++; $('#h-av').innerHTML = `Respecto al texto anterior cambiaron <b>${n}/64</b> caracteres hex del SHA-256 (${Math.round(n / 64 * 100)} %).`; }
        prev256 = b; void d;
      };
      hIn.oninput = doHash; doHash();
      const pIn = $('#p-in');
      const doP = () => {
        const r = fuerza(pIn.value), bar = $('#p-bar');
        if (!r) { bar.style.width = '0'; $('#p-out').textContent = ''; return; }
        const pct = Math.min(100, r.bits / 1.2), col = r.bits < 40 ? 'var(--red)' : r.bits < 70 ? 'var(--amber)' : 'var(--accent)';
        bar.style.width = pct + '%'; bar.style.background = col;
        $('#p-out').innerHTML = `<div class="kv"><b>Entropía estimada</b><span>${r.bits} bits</span><b>Hash rápido sin sal (GPU)</b><span>${r.rapido}</span><b>bcrypt/Argon2 bien configurado</b><span>${r.lento}</span></div>${r.avisos.length ? '<ul>' + r.avisos.map((a) => `<li>${esc(a)}</li>`).join('') + '</ul>' : '<p class="ok-txt">Sin patrones obvios. Aun así: única por sitio, en un gestor y con 2FA.</p>'}<p class="muted">Estimación didáctica: los atacantes reales usan diccionarios de filtraciones y reglas, por eso los patrones pesan tanto. Por eso el sitio debe guardar contraseñas con Argon2/bcrypt y no con SHA-256 a secas.</p>`;
      };
      pIn.oninput = doP; doP();
      const doE = () => { const s = $('#e-in').value; $('#e-out').textContent = `Base64: ${b64e(s)}\nHex:    ${hex(enc.encode(s))}\nURL:    ${encodeURIComponent(s)}`; };
      $('#e-in').oninput = doE; doE();
      const doD = () => { try { $('#d-out').textContent = b64d($('#d-in').value); } catch { $('#d-out').textContent = '(no es Base64 válido)'; } };
      $('#d-in').oninput = doD; doD();
      const cesar = (s, k) => s.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65));
      const doC = () => { const k = +$('#c-k').value; $('#c-out').textContent = `Clave ${k}: ${cesar($('#c-in').value, k)}`; };
      $('#c-in').oninput = doC; $('#c-k').oninput = doC; doC();
      $('#c-bf').onclick = () => { const ct = cesar($('#c-in').value, +$('#c-k').value), o = $('#c-bf-out'); o.hidden = false; o.textContent = Array.from({ length: 25 }, (_, i) => `k=${String(i + 1).padStart(2)} → ${cesar(ct, -(i + 1))}`).join('\n') + '\n\nSolo 25 claves posibles: un humano lo rompe en minutos. AES-256 tiene 2^256.'; };
    },
  });
})();
