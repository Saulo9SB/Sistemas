/* Laboratorio: calculadora de subredes IPv4 en binario + práctica */
(function () {
  'use strict';
  const esc = CA.esc;
  const toInt = (ip) => { const p = ip.trim().split('.'); if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return p.reduce((a, x) => a * 256 + +x, 0); };
  const toIp = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
  const bin = (n) => n.toString(2).padStart(32, '0');
  const maskInt = (c) => (c === 0 ? 0 : (2 ** 32 - 2 ** (32 - c)));
  function info(n, c) {
    const m = maskInt(c), size = 2 ** (32 - c);
    const net = Math.floor(n / size) * size, bc = net + size - 1;
    const hosts = c >= 31 ? (c === 31 ? 2 : 1) : size - 2;
    return { net, bc, m, size, hosts, first: c >= 31 ? net : net + 1, last: c >= 31 ? bc : bc - 1, wild: 2 ** 32 - 1 - m };
  }
  function kind(n) {
    const a = Math.floor(n / 2 ** 24), b = Math.floor(n / 2 ** 16) % 256;
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return ['Privada (RFC 1918)', 'ok-txt'];
    if (a === 127) return ['Loopback', 'warn-txt'];
    if (a === 169 && b === 254) return ['Link-local (APIPA: el DHCP falló)', 'warn-txt'];
    if (a === 100 && b >= 64 && b <= 127) return ['CGNAT (RFC 6598): tu operador comparte IP pública', 'warn-txt'];
    if ((a === 192 && b === 0 && Math.floor(n / 256) % 256 === 2) || (a === 198 && b === 51) || (a === 203 && b === 0)) return ['Documentación (RFC 5737)', 'warn-txt'];
    if (a >= 224 && a <= 239) return ['Multicast', 'warn-txt'];
    if (a >= 240) return ['Reservada', 'bad-txt'];
    if (a === 0) return ['"Esta red" (no enrutable)', 'bad-txt'];
    return ['Pública (enrutable en Internet)', 'bad-txt'];
  }
  const colorBits = (n, c) => { const b = bin(n); return `<span class="n">${b.slice(0, c)}</span><span class="h">${b.slice(c)}</span>`.replace(/(.{8})(?=.)/g, '$1'); };
  const dotted = (n, c) => { const b = bin(n); let out = ''; for (let i = 0; i < 32; i++) { if (i && i % 8 === 0) out += '.'; out += `<span class="${i < c ? 'n' : 'h'}">${b[i]}</span>`; } return out; };

  CA.lab('subredes', {
    title: 'Calculadora de subredes (CIDR)', icon: '🧮',
    desc: 'Escribe una IP con su prefijo y mira red, broadcast, rango de hosts y la máscara en binario. Incluye un modo de práctica con preguntas aleatorias.',
    run(el) {
      el.innerHTML = `<div class="panel"><div class="row">
          <label class="field" style="flex:1">Dirección IP / prefijo<input id="sn-in" value="192.168.10.77/26" spellcheck="false"></label>
          <label class="field">Dividir en subredes de /<input id="sn-split" type="number" min="1" max="32" value="28" style="width:80px"></label>
        </div><div id="sn-out"></div></div>
        <div class="panel"><h3 style="margin-top:0">🎯 Modo práctica</h3><p class="muted small">Resuelve a mano (o en papel) y comprueba. Es exactamente lo que se pregunta en exámenes de redes y entrevistas.</p>
        <div id="sn-q"></div></div>`;
      const inp = el.querySelector('#sn-in'), sp = el.querySelector('#sn-split'), out = el.querySelector('#sn-out');
      const calc = () => {
        const [ipS, cS = '24'] = inp.value.split('/'); const n = toInt(ipS), c = +cS;
        if (n === null || !(c >= 0 && c <= 32) || !/^\d+$/.test(cS)) { out.innerHTML = '<p class="bad-txt">Formato: 4 números de 0 a 255 y un prefijo de 0 a 32, por ejemplo 10.0.0.5/24</p>'; return; }
        const r = info(n, c), [k, kc] = kind(n);
        let html = `<div class="kv" style="margin-top:12px">
          <b>Tipo</b><span class="${kc}">${k}</span>
          <b>Red</b><span class="mono">${toIp(r.net)}/${c}</span>
          <b>Máscara</b><span class="mono">${toIp(r.m)} <span class="muted">(wildcard ${toIp(r.wild)})</span></span>
          <b>Broadcast</b><span class="mono">${c >= 31 ? '— (no aplica en /31 y /32)' : toIp(r.bc)}</span>
          <b>Hosts útiles</b><span class="mono">${toIp(r.first)} – ${toIp(r.last)} → <b>${r.hosts.toLocaleString('es')}</b> hosts</span>
          <b>Direcciones totales</b><span class="mono">2^${32 - c} = ${r.size.toLocaleString('es')}</span></div>
          <div class="out bits">IP       ${dotted(n, c)}\nMáscara  ${dotted(r.m, c)}\nRed      ${dotted(r.net, c)}\n<span class="n">■ bits de red (${c})</span>  <span class="h">■ bits de host (${32 - c})</span></div>`;
        const s = +sp.value;
        if (s > c && s <= 32) {
          const cnt = 2 ** (s - c), step = 2 ** (32 - s);
          const rows = []; for (let i = 0; i < Math.min(cnt, 64); i++) { const sn = info(r.net + i * step, s); rows.push(`<tr><td>${i + 1}</td><td class="mono">${toIp(sn.net)}/${s}</td><td class="mono">${toIp(sn.first)} – ${toIp(sn.last)}</td><td class="mono">${s >= 31 ? '—' : toIp(sn.bc)}</td><td>${sn.hosts}</td></tr>`); }
          html += `<h4>${toIp(r.net)}/${c} dividida en ${cnt.toLocaleString('es')} subredes /${s}${cnt > 64 ? ' (se muestran 64)' : ''}</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Subred</th><th>Hosts</th><th>Broadcast</th><th>Útiles</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
        }
        out.innerHTML = html;
        CA.progress.labs.subredes = 1;
      };
      inp.oninput = calc; sp.oninput = calc; calc();
      // Práctica
      const q = el.querySelector('#sn-q'); let cur, score = 0, total = 0;
      const nuevo = () => {
        const c = 16 + Math.floor(Math.random() * 15), bases = [[10, 0], [172, 16 + Math.floor(Math.random() * 16)], [192, 168]];
        const [a, b] = bases[Math.floor(Math.random() * 3)];
        const n = ((a * 256 + b) * 256 + Math.floor(Math.random() * 256)) * 256 + Math.floor(Math.random() * 256);
        const r = info(n, c), tipo = Math.floor(Math.random() * 4);
        const preg = [['¿Cuál es la dirección de red?', toIp(r.net)], ['¿Cuál es el broadcast?', toIp(r.bc)], ['¿Cuántos hosts útiles hay?', String(r.hosts)], ['¿Cuál es la máscara en formato decimal?', toIp(r.m)]][tipo];
        cur = { ip: `${toIp(n)}/${c}`, p: preg[0], a: preg[1] };
        q.innerHTML = `<p>Para <b class="mono">${cur.ip}</b>: ${cur.p}</p><div class="row"><input class="input mono" id="sn-a" style="flex:1" aria-label="Tu respuesta"><button class="btn primary small" id="sn-ok">Comprobar</button><button class="btn small" id="sn-new">Otra</button></div><p id="sn-res" class="small"></p><p class="small muted">Aciertos: ${score}/${total}</p>`;
        const ans = q.querySelector('#sn-a');
        q.querySelector('#sn-ok').onclick = () => {
          total++; const ok = ans.value.trim().replace(/\.$/, '') === cur.a;
          if (ok) score++;
          q.querySelector('#sn-res').innerHTML = ok ? '<span class="ok-txt">✔ Correcto.</span>' : `<span class="bad-txt">✘ Era <b class="mono">${esc(cur.a)}</b>.</span> Pista: el bloque mide 2^(32−prefijo); la red es el múltiplo de ese tamaño que queda por debajo de la IP.`;
          q.querySelector('.small.muted').textContent = `Aciertos: ${score}/${total}`;
          inp.value = cur.ip; calc();
        };
        ans.onkeydown = (e) => { if (e.key === 'Enter') q.querySelector('#sn-ok').click(); };
        q.querySelector('#sn-new').onclick = nuevo;
      };
      nuevo();
    },
  });
})();
