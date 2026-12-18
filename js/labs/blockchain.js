/* Laboratorio: cadena de bloques con minado (prueba de trabajo) y detección de alteraciones */
(function () {
  'use strict';
  const esc = CA.esc;
  const H = (b) => CA.sha256hex(`${b.n}|${b.prev}|${b.data}|${b.nonce}`);

  CA.lab('blockchain', {
    title: 'Blockchain desde cero', icon: '⛓️',
    desc: 'Mina bloques con SHA-256, cambia un dato del pasado y observa cómo se rompe toda la cadena. Ajusta la dificultad y siente la prueba de trabajo.',
    run(el) {
      let diff = 3;
      const chain = [
        { n: 0, data: 'Bloque génesis', nonce: 0, prev: '0'.repeat(64) },
        { n: 1, data: 'Ana paga 5 a Luis', nonce: 0, prev: '' },
        { n: 2, data: 'Luis paga 2 a Marta', nonce: 0, prev: '' },
        { n: 3, data: 'Marta paga 1 a Ana', nonce: 0, prev: '' },
      ];
      el.innerHTML = `<div class="panel"><div class="row">
          <label class="field" style="flex-direction:row;align-items:center;gap:8px">Dificultad (ceros iniciales)<select class="input" id="bc-d">${[1, 2, 3, 4, 5].map((d) => `<option ${d === diff ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
          <button class="btn primary" id="bc-all">⛏ Minar toda la cadena</button><button class="btn" id="bc-add">+ Bloque</button><span class="muted small" id="bc-st"></span></div>
          <p class="small muted">Cada bloque guarda el hash del anterior. Minar = probar nonces hasta que el hash empiece con N ceros. Con dificultad 5 se nota el esfuerzo: así se “compra” la seguridad en Bitcoin, pero a escala planetaria.</p></div>
        <div class="blocks" id="bc-b"></div>
        <div class="callout cruce"><b>Experimento.</b> 1) Mina toda la cadena. 2) Cambia “5” por “500” en el bloque 1. 3) Mira cómo ese bloque <b>y todos los siguientes</b> se vuelven rojos: para falsificar el pasado tendrías que reminar todo lo posterior más rápido que el resto de la red. Esa es la idea del <a href="#/l/bc-consenso">consenso</a> y del ataque del 51 %.</div>`;
      const box = el.querySelector('#bc-b'), st = el.querySelector('#bc-st');
      const relink = () => { for (let i = 1; i < chain.length; i++) chain[i].prev = H(chain[i - 1]); };
      const valid = (i) => { const pref = '0'.repeat(diff); for (let k = 0; k <= i; k++) { if (!H(chain[k]).startsWith(pref)) return false; if (k > 0 && chain[k].prev !== H(chain[k - 1])) return false; } return true; };
      const draw = () => {
        box.innerHTML = chain.map((b, i) => { const h = H(b), ok = valid(i); return `<div class="block ${ok ? '' : 'bad'}" data-i="${i}">
          <b>Bloque #${b.n}</b> <span class="${ok ? 'ok-txt' : 'bad-txt'} small">${ok ? '✔ válido' : '✘ inválido'}</span>
          <label>Datos</label><textarea rows="2" data-k="data">${esc(b.data)}</textarea>
          <label>Nonce</label><input data-k="nonce" type="number" value="${b.nonce}">
          <label>Hash anterior</label><div class="hash">${b.prev}</div>
          <label>Hash de este bloque</label><div class="hash ${h.startsWith('0'.repeat(diff)) ? 'ok-txt' : 'bad-txt'}">${h}</div>
          <button class="btn small" data-mine style="margin-top:8px">⛏ Minar</button></div>`; }).join('');
        box.querySelectorAll('[data-k]').forEach((x) => (x.oninput = () => {
          const i = +x.closest('.block').dataset.i; chain[i][x.dataset.k] = x.dataset.k === 'nonce' ? +x.value || 0 : x.value;
          // Solo el hash propio y el "prev" del siguiente cambian; mantenemos el resto para que se vea la rotura.
          if (chain[i + 1]) chain[i + 1].prev = H(chain[i]);
          refresh();
        }));
        box.querySelectorAll('[data-mine]').forEach((b) => (b.onclick = () => mine(+b.closest('.block').dataset.i).then(draw)));
      };
      const refresh = () => box.querySelectorAll('.block').forEach((d, i) => {
        const b = chain[i], h = H(b), ok = valid(i); d.classList.toggle('bad', !ok);
        d.querySelector('span').className = (ok ? 'ok-txt' : 'bad-txt') + ' small'; d.querySelector('span').textContent = ok ? '✔ válido' : '✘ inválido';
        const hs = d.querySelectorAll('.hash'); hs[0].textContent = b.prev; hs[1].textContent = h; hs[1].className = 'hash ' + (h.startsWith('0'.repeat(diff)) ? 'ok-txt' : 'bad-txt');
      });
      const mine = (i) => new Promise((res) => {
        if (i > 0) chain[i].prev = H(chain[i - 1]);
        const pref = '0'.repeat(diff), b = chain[i], t0 = performance.now(); let tries = 0; b.nonce = 0;
        const step = () => {
          for (let k = 0; k < 4000; k++) { if (H(b).startsWith(pref)) { st.textContent = `Bloque #${i}: nonce ${b.nonce} tras ${(tries + 1).toLocaleString('es')} intentos en ${((performance.now() - t0) / 1000).toFixed(2)} s`; if (chain[i + 1]) chain[i + 1].prev = H(b); return res(); } b.nonce++; tries++; }
          st.textContent = `Minando bloque #${i}… ${tries.toLocaleString('es')} intentos`; setTimeout(step, 0);
        };
        step();
      });
      el.querySelector('#bc-all').onclick = async () => { for (let i = 0; i < chain.length; i++) await mine(i); draw(); };
      el.querySelector('#bc-add').onclick = () => { chain.push({ n: chain.length, data: 'Nueva transacción', nonce: 0, prev: H(chain[chain.length - 1]) }); draw(); };
      el.querySelector('#bc-d').onchange = (e) => { diff = +e.target.value; draw(); };
      relink(); draw();
    },
  });
})();
