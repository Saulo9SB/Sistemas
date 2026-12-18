/* Laboratorio: simulador de reglas de firewall (primera coincidencia gana) */
(function () {
  'use strict';
  const esc = CA.esc;
  const ipInt = (ip) => ip.split('.').reduce((a, x) => a * 256 + +x, 0);
  const inCidr = (ip, cidr) => {
    if (!cidr || cidr === '*' || cidr === 'any') return true;
    const [net, c = '32'] = cidr.split('/'); const size = 2 ** (32 - +c);
    return Math.floor(ipInt(ip) / size) === Math.floor(ipInt(net) / size);
  };
  const portMatch = (p, spec) => { if (!spec || spec === '*' || spec === 'any') return true; return spec.split(',').some((s) => { const [a, b] = s.split('-').map(Number); return b ? p >= a && p <= b : p === a; }); };

  // Escenario: servidor web 10.0.30.5 en una DMZ; administración solo desde 10.0.20.0/24
  const PAQUETES = [
    { d: 'Visitante de Internet abre la web por HTTPS', src: '203.0.113.10', dst: '10.0.30.5', proto: 'tcp', port: 443, want: 'ACCEPT' },
    { d: 'Visitante intenta HTTP (para redirigir a HTTPS)', src: '198.51.100.7', dst: '10.0.30.5', proto: 'tcp', port: 80, want: 'ACCEPT' },
    { d: 'Administradora entra por SSH desde la red de TI', src: '10.0.20.15', dst: '10.0.30.5', proto: 'tcp', port: 22, want: 'ACCEPT' },
    { d: 'Bot de Internet prueba contraseñas por SSH', src: '203.0.113.45', dst: '10.0.30.5', proto: 'tcp', port: 22, want: 'DROP' },
    { d: 'Alguien de Internet busca la base de datos', src: '192.0.2.77', dst: '10.0.30.5', proto: 'tcp', port: 5432, want: 'DROP' },
    { d: 'Escaneo a RDP desde Internet', src: '203.0.113.99', dst: '10.0.30.5', proto: 'tcp', port: 3389, want: 'DROP' },
    { d: 'Equipo de oficina (no TI) intenta SSH', src: '10.0.10.50', dst: '10.0.30.5', proto: 'tcp', port: 22, want: 'DROP' },
    { d: 'Monitoreo hace ping desde la red de TI', src: '10.0.20.15', dst: '10.0.30.5', proto: 'icmp', port: 0, want: 'ACCEPT' },
    { d: 'Consulta DNS por UDP a un servidor ajeno', src: '203.0.113.10', dst: '10.0.30.5', proto: 'udp', port: 53, want: 'DROP' },
    { d: 'Panel de administración web (8443) desde Internet', src: '198.51.100.7', dst: '10.0.30.5', proto: 'tcp', port: 8443, want: 'DROP' },
  ];
  const INICIAL = [
    { act: 'ACCEPT', proto: 'tcp', src: 'any', port: '22', },
    { act: 'ACCEPT', proto: 'tcp', src: 'any', port: '80,443' },
    { act: 'DROP', proto: 'tcp', src: '10.0.20.0/24', port: '22' },
  ];
  const SOLUCION = [
    { act: 'ACCEPT', proto: 'tcp', src: 'any', port: '80,443' },
    { act: 'ACCEPT', proto: 'tcp', src: '10.0.20.0/24', port: '22' },
    { act: 'ACCEPT', proto: 'icmp', src: '10.0.20.0/24', port: 'any' },
  ];

  CA.lab('firewall', {
    title: 'Simulador de firewall', icon: '🧱',
    desc: 'Ordena reglas y política por defecto para proteger un servidor web en la DMZ. Lanza 10 paquetes de prueba y mira cuál regla decide cada uno.',
    run(el) {
      let rules = JSON.parse(JSON.stringify(INICIAL)), policy = 'ACCEPT';
      el.innerHTML = `<div class="callout reto"><b>Misión.</b> El servidor <code>10.0.30.5</code> debe: publicar web (80/443) a todo el mundo, aceptar SSH y ping <b>solo</b> desde la red de TI <code>10.0.20.0/24</code>, y no exponer nada más. Las reglas se evalúan <b>de arriba hacia abajo y gana la primera que coincide</b>; si ninguna coincide, se aplica la política por defecto. La configuración inicial tiene 3 errores clásicos. ¡Arréglala!</div>
        <div class="panel"><div class="fw-rule small muted"><span>#</span><span>Acción</span><span>Protocolo</span><span>Origen (CIDR)</span><span>Puerto(s) destino</span><span>Mover</span><span></span></div>
        <div id="fw-rules"></div>
        <div class="row" style="margin-top:8px"><button class="btn small" id="fw-add">+ Regla</button>
          <label class="field" style="flex-direction:row;align-items:center;gap:8px">Política por defecto <select class="input" id="fw-pol"><option>ACCEPT</option><option>DROP</option></select></label>
          <button class="btn primary" id="fw-run">▶ Probar 10 paquetes</button><button class="btn small" id="fw-reset">Restablecer</button><button class="btn small" id="fw-sol">Ver una solución</button></div></div>
        <div id="fw-res"></div><h4>Equivalente aproximado en nftables</h4><div class="out" id="fw-nft"></div>`;
      const box = el.querySelector('#fw-rules'), pol = el.querySelector('#fw-pol');
      const nft = () => {
        const L = ['table inet filtro {', '  chain entrada {', `    type filter hook input priority 0; policy ${policy.toLowerCase()};`, '    ct state established,related accept', '    iif lo accept'];
        rules.forEach((r) => { const src = r.src && r.src !== 'any' ? `ip saddr ${r.src} ` : ''; const pr = r.proto === 'icmp' ? 'icmp type echo-request' : r.proto === 'any' ? '' : `${r.proto} dport ${r.port.includes(',') ? '{ ' + r.port.replace(/,/g, ', ') + ' }' : r.port === 'any' ? '0-65535' : r.port}`; L.push(`    ${src}${pr} ${r.act === 'ACCEPT' ? 'accept' : 'drop'}`.replace(/\s+/g, ' ').replace(/^ /, '    ')); });
        L.push('  }', '}'); el.querySelector('#fw-nft').textContent = L.join('\n');
      };
      const draw = () => {
        pol.value = policy;
        box.innerHTML = rules.map((r, i) => `<div class="fw-rule" data-i="${i}"><span class="mono">${i + 1}</span>
          <select data-k="act"><option ${r.act === 'ACCEPT' ? 'selected' : ''}>ACCEPT</option><option ${r.act === 'DROP' ? 'selected' : ''}>DROP</option></select>
          <select data-k="proto">${['tcp', 'udp', 'icmp', 'any'].map((p) => `<option ${r.proto === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
          <input data-k="src" placeholder="origen" value="${esc(r.src)}" aria-label="Origen regla ${i + 1}"><input data-k="port" placeholder="puertos" value="${esc(r.port)}" aria-label="Puertos regla ${i + 1}">
          <span><button class="btn small" data-mv="-1" aria-label="Subir">↑</button><button class="btn small" data-mv="1" aria-label="Bajar">↓</button></span>
          <button class="btn small danger" data-del aria-label="Borrar regla">✕</button></div>`).join('');
        box.querySelectorAll('[data-k]').forEach((x) => (x.oninput = x.onchange = () => { rules[+x.closest('.fw-rule').dataset.i][x.dataset.k] = x.value.trim(); nft(); }));
        box.querySelectorAll('[data-mv]').forEach((b) => (b.onclick = () => { const i = +b.closest('.fw-rule').dataset.i, j = i + +b.dataset.mv; if (j < 0 || j >= rules.length) return; [rules[i], rules[j]] = [rules[j], rules[i]]; draw(); }));
        box.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { rules.splice(+b.closest('.fw-rule').dataset.i, 1); draw(); }));
        nft();
      };
      pol.onchange = () => { policy = pol.value; nft(); };
      el.querySelector('#fw-add').onclick = () => { rules.push({ act: 'ACCEPT', proto: 'tcp', src: 'any', port: '443' }); draw(); };
      el.querySelector('#fw-reset').onclick = () => { rules = JSON.parse(JSON.stringify(INICIAL)); policy = 'ACCEPT'; draw(); el.querySelector('#fw-res').innerHTML = ''; };
      el.querySelector('#fw-sol').onclick = () => { rules = JSON.parse(JSON.stringify(SOLUCION)); policy = 'DROP'; draw(); CA.toast('Esta es una solución; hay otras igual de válidas.'); };
      el.querySelector('#fw-run').onclick = () => {
        let ok = 0;
        const rows = PAQUETES.map((p) => {
          let idx = rules.findIndex((r) => (r.proto === 'any' || r.proto === p.proto) && inCidr(p.src, r.src) && (p.proto === 'icmp' || portMatch(p.port, r.port)));
          const act = idx >= 0 ? rules[idx].act : policy, good = act === p.want; if (good) ok++;
          return `<div class="pkt ${act === 'ACCEPT' ? 'allow' : 'deny'}"><span>${good ? '✔' : '✘'}</span><span style="flex:1">${esc(p.d)}<br><span class="muted">${p.src} → ${p.dst} ${p.proto}${p.port ? '/' + p.port : ''}</span></span>
            <span class="${good ? 'ok-txt' : 'bad-txt'}">${act}</span><span class="muted small">${idx >= 0 ? 'regla ' + (idx + 1) : 'política'}${good ? '' : ' · debía ' + p.want}</span></div>`;
        });
        const win = ok === PAQUETES.length;
        el.querySelector('#fw-res').innerHTML = `<div class="panel"><h3 style="margin-top:0">${ok}/${PAQUETES.length} paquetes tratados correctamente ${win ? '🎉' : ''}</h3>${rows.join('')}
          ${win ? '<div class="callout defensa"><b>¡Bien!</b> Fíjate en los tres principios que aplicaste: <b>denegar por defecto</b>, <b>orden de las reglas</b> (lo específico antes de lo general) y <b>mínima exposición</b> (la administración solo desde una red de confianza). En la vida real, además, el SSH iría detrás de una VPN o un bastión.</div>' : '<p class="muted small">Pistas: ¿qué pasa con un puerto que nadie mencionó si la política es ACCEPT? ¿Qué regla coincide primero con el SSH de un bot?</p>'}</div>`;
      };
      draw();
    },
  });
})();
