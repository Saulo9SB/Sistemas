/* Laboratorio: calculadora de permisos de Linux (chmod) con explicación de riesgos */
(function () {
  'use strict';
  const W = ['u', 'g', 'o'], WN = { u: 'Dueño', g: 'Grupo', o: 'Otros' }, P = [['r', 4, 'leer'], ['w', 2, 'escribir'], ['x', 1, 'ejecutar']];
  const CASOS = [
    ['Script que solo tú ejecutas', '700'], ['Página web pública (archivo)', '644'], ['Directorio público de una web', '755'],
    ['Llave privada SSH (~/.ssh/id_ed25519)', '600'], ['Directorio ~/.ssh', '700'], ['Archivo de configuración con contraseñas de una app', '640'],
  ];
  CA.lab('chmod', {
    title: 'Calculadora de permisos (chmod)', icon: '🔏',
    desc: 'Marca casillas y obtén el valor octal y simbólico, o al revés. Te avisa de combinaciones peligrosas como 777 o SUID y propone ejercicios reales.',
    run(el) {
      el.innerHTML = `<div class="grid2"><div class="panel"><h3 style="margin-top:0">Permisos</h3>
          <table class="tbl"><thead><tr><th></th>${P.map(([l, , n]) => `<th>${l} (${n})</th>`).join('')}</tr></thead><tbody>
          ${W.map((w) => `<tr><td><b>${WN[w]}</b> (${w})</td>${P.map(([l]) => `<td><input type="checkbox" data-w="${w}" data-p="${l}" aria-label="${WN[w]} ${l}"></td>`).join('')}</tr>`).join('')}</tbody></table>
          <div class="row"><label class="small"><input type="checkbox" id="suid"> SUID (4000)</label><label class="small"><input type="checkbox" id="sgid"> SGID (2000)</label><label class="small"><input type="checkbox" id="sticky"> Sticky (1000)</label><label class="small"><input type="checkbox" id="isdir"> es directorio</label></div></div>
        <div class="panel"><h3 style="margin-top:0">Resultado</h3>
          <label class="field">Octal (puedes escribirlo)<input id="oct" class="mono" value="644" aria-label="Valor octal"></label>
          <div class="out" id="sym"></div><div id="warn"></div></div></div>
        <div class="panel"><h3 style="margin-top:0">🎯 ¿Qué permiso le pondrías?</h3><div id="ej"></div></div>`;
      const $ = (s) => el.querySelector(s), boxes = [...el.querySelectorAll('input[data-w]')];
      const fromBoxes = () => { const sp = ($('#suid').checked ? 4 : 0) + ($('#sgid').checked ? 2 : 0) + ($('#sticky').checked ? 1 : 0); const d = W.map((w) => P.reduce((a, [l, v]) => a + (el.querySelector(`[data-w="${w}"][data-p="${l}"]`).checked ? v : 0), 0)).join(''); return (sp ? sp : '') + d; };
      const toBoxes = (o) => { const s = o.length === 4 ? +o[0] : 0, d = o.slice(-3); W.forEach((w, i) => P.forEach(([l, v]) => (el.querySelector(`[data-w="${w}"][data-p="${l}"]`).checked = (+d[i] & v) > 0))); $('#suid').checked = !!(s & 4); $('#sgid').checked = !!(s & 2); $('#sticky').checked = !!(s & 1); };
      const show = () => {
        const o = fromBoxes(), d = o.slice(-3), sp = o.length === 4 ? +o[0] : 0, dir = $('#isdir').checked;
        let sym = W.map((w, i) => P.map(([l, v]) => ((+d[i] & v) ? l : '-')).join('')).join('');
        const s = sym.split(''); if (sp & 4) s[2] = s[2] === 'x' ? 's' : 'S'; if (sp & 2) s[5] = s[5] === 'x' ? 's' : 'S'; if (sp & 1) s[8] = s[8] === 'x' ? 't' : 'T'; sym = s.join('');
        $('#oct').value = o;
        $('#sym').textContent = `${dir ? 'd' : '-'}${sym}\n\nchmod ${o} ${dir ? 'carpeta/' : 'archivo'}\nchmod u=${s.slice(0, 3).join('').replace(/-/g, '')},g=${s.slice(3, 6).join('').replace(/-/g, '')},o=${s.slice(6).join('').replace(/-/g, '')} ${dir ? 'carpeta/' : 'archivo'}`;
        const w = [];
        if (+d[2] & 2) w.push(['bad', 'Cualquier usuario del sistema puede <b>modificarlo</b> (otros con w). Es la puerta para reemplazar scripts o configuraciones.']);
        if (d === '777') w.push(['bad', '777 casi nunca es la respuesta: suele ocultar un problema de dueño o grupo. Usa <code>chown</code> en su lugar.']);
        if (sp & 4) w.push(['bad', 'SUID: el programa se ejecuta con los permisos de su <b>dueño</b> (a menudo root). Un binario SUID inesperado es señal clásica de escalada de privilegios: <code>find / -perm -4000</code>.']);
        if (sp & 1 && dir) w.push(['ok', 'Sticky en un directorio (como /tmp): cada quien solo puede borrar sus propios archivos.']);
        if (+d[2] & 4 && !dir) w.push(['warn', 'Cualquiera puede leerlo: no sirve para secretos, llaves ni configuraciones con contraseñas.']);
        if (dir && !(+d[0] & 1)) w.push(['warn', 'En un directorio, sin x no se puede entrar (cd) aunque tengas r.']);
        $('#warn').innerHTML = w.map(([c, t]) => `<p class="small ${c}-txt">${c === 'ok' ? '✔' : '⚠'} ${t}</p>`).join('') || '<p class="small ok-txt">✔ Sin riesgos evidentes.</p>';
      };
      boxes.concat([$('#suid'), $('#sgid'), $('#sticky'), $('#isdir')]).forEach((b) => (b.onchange = show));
      $('#oct').oninput = (e) => { const v = e.target.value.trim(); if (/^[0-7]{3,4}$/.test(v)) { toBoxes(v); show(); e.target.style.borderColor = ''; } else e.target.style.borderColor = 'var(--red)'; };
      toBoxes('644'); show();
      let i = 0;
      const ej = () => { const [t, r] = CASOS[i % CASOS.length]; $('#ej').innerHTML = `<p>${t}</p><div class="row"><input class="input mono" id="ej-a" style="width:120px" placeholder="p. ej. 640" aria-label="Respuesta"><button class="btn primary small" id="ej-ok">Comprobar</button><button class="btn small" id="ej-n">Siguiente</button></div><p id="ej-r" class="small"></p>`;
        $('#ej-ok').onclick = () => { const v = $('#ej-a').value.trim(), ok = v === r; $('#ej-r').innerHTML = ok ? '<span class="ok-txt">✔ Exacto.</span>' : `<span class="warn-txt">La recomendación habitual es <b>${r}</b>.</span>`; toBoxes(r); $('#isdir').checked = /directorio/i.test(t); show(); };
        $('#ej-n').onclick = () => { i++; ej(); }; };
      ej();
    },
  });
})();
