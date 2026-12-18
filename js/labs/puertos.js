/* Laboratorio: entrenador de puertos y servicios */
(function () {
  'use strict';
  const esc = CA.esc;
  // [puerto, proto, servicio, riesgo si se expone a Internet, nota]
  const P = [
    [20, 'tcp', 'FTP (datos)', 'alto', 'FTP viaja sin cifrar; usa SFTP.'], [21, 'tcp', 'FTP (control)', 'alto', 'Credenciales en claro. Reemplazar por SFTP/FTPS.'],
    [22, 'tcp', 'SSH', 'medio', 'Seguro si usa solo llaves y está detrás de VPN; objetivo nº 1 de fuerza bruta.'], [23, 'tcp', 'Telnet', 'crítico', 'Sin cifrado. Puerta de entrada de Mirai en IoT.'],
    [25, 'tcp', 'SMTP', 'medio', 'Correo entre servidores. Un relay abierto se usa para spam.'], [53, 'udp', 'DNS', 'medio', 'Un resolvedor abierto sirve para ataques de amplificación.'],
    [67, 'udp', 'DHCP (servidor)', 'bajo', 'Solo en la red local. Un DHCP falso redirige tráfico.'], [69, 'udp', 'TFTP', 'alto', 'Sin autenticación: filtra configuraciones de equipos de red.'],
    [80, 'tcp', 'HTTP', 'bajo', 'Debería solo redirigir a HTTPS.'], [88, 'tcp', 'Kerberos', 'alto', 'Autenticación de Active Directory: nunca a Internet.'],
    [110, 'tcp', 'POP3', 'medio', 'Correo sin cifrar; usar 995.'], [123, 'udp', 'NTP', 'medio', 'Hora de la red. Versiones viejas sirvieron para amplificación DDoS.'],
    [135, 'tcp', 'MS-RPC', 'crítico', 'Servicios internos de Windows.'], [137, 'udp', 'NetBIOS', 'alto', 'Nombres de Windows antiguos: revela información.'],
    [143, 'tcp', 'IMAP', 'medio', 'Correo sin cifrar; usar 993.'], [161, 'udp', 'SNMP', 'alto', 'Con la comunidad “public” revela toda la configuración.'],
    [389, 'tcp', 'LDAP', 'alto', 'Directorio (AD). Sin cifrar y nunca hacia Internet.'], [443, 'tcp', 'HTTPS', 'bajo', 'La web cifrada. Lo normal en un servidor público.'],
    [445, 'tcp', 'SMB', 'crítico', 'Compartición de Windows. Vía de WannaCry y NotPetya.'], [465, 'tcp', 'SMTPS', 'bajo', 'Envío de correo cifrado.'],
    [500, 'udp', 'IKE (VPN IPsec)', 'bajo', 'Negociación de VPN. Expuesto a propósito; mantener parcheado.'], [514, 'udp', 'Syslog', 'medio', 'Registros sin cifrar ni autenticar.'],
    [587, 'tcp', 'SMTP envío', 'bajo', 'Envío autenticado de correo.'], [636, 'tcp', 'LDAPS', 'alto', 'LDAP cifrado; igual, solo interno.'],
    [993, 'tcp', 'IMAPS', 'bajo', 'Correo cifrado.'], [995, 'tcp', 'POP3S', 'bajo', 'Correo cifrado.'],
    [1194, 'udp', 'OpenVPN', 'bajo', 'VPN.'], [1433, 'tcp', 'Microsoft SQL Server', 'crítico', 'Base de datos: nunca a Internet.'],
    [1883, 'tcp', 'MQTT', 'alto', 'Mensajería IoT; sin TLS ni auth deja leer y mandar órdenes a sensores. Usar 8883.'], [2049, 'tcp', 'NFS', 'alto', 'Archivos compartidos de Unix.'],
    [2375, 'tcp', 'API de Docker sin TLS', 'crítico', 'Control total del host. Muy buscado para criptominería.'], [3306, 'tcp', 'MySQL/MariaDB', 'crítico', 'Base de datos: solo red interna.'],
    [3389, 'tcp', 'RDP', 'crítico', 'Escritorio remoto de Windows: vía nº 1 de ransomware. Detrás de VPN y con MFA.'], [5060, 'udp', 'SIP (VoIP)', 'medio', 'Telefonía IP; fraude de llamadas si se expone.'],
    [5432, 'tcp', 'PostgreSQL', 'crítico', 'Base de datos: solo red interna.'], [5900, 'tcp', 'VNC', 'crítico', 'Escritorio remoto, a menudo sin contraseña fuerte.'],
    [6379, 'tcp', 'Redis', 'crítico', 'Por defecto sin contraseña: miles comprometidos.'], [6443, 'tcp', 'API de Kubernetes', 'crítico', 'El cerebro del clúster.'],
    [8080, 'tcp', 'HTTP alternativo / proxies', 'medio', 'Paneles de administración y apps de desarrollo olvidadas.'], [8443, 'tcp', 'HTTPS alternativo', 'medio', 'Paneles de administración (firewalls, hipervisores).'],
    [8883, 'tcp', 'MQTT sobre TLS', 'bajo', 'MQTT cifrado.'], [9200, 'tcp', 'Elasticsearch', 'crítico', 'Fuente de cientos de filtraciones masivas.'],
    [10250, 'tcp', 'Kubelet', 'crítico', 'Agente de nodo de Kubernetes.'], [27017, 'tcp', 'MongoDB', 'crítico', 'Hubo campañas de secuestro de miles de bases sin contraseña.'],
    [51820, 'udp', 'WireGuard', 'bajo', 'VPN moderna; solo responde a llaves válidas.'],
  ];
  const col = { bajo: 'ok-txt', medio: 'warn-txt', alto: 'bad-txt', 'crítico': 'bad-txt' };

  CA.lab('puertos', {
    title: 'Entrenador de puertos', icon: '🚪',
    desc: 'Memoriza los puertos que importan con tarjetas rápidas, y aprende qué riesgo supone exponer cada servicio a Internet.',
    run(el) {
      el.innerHTML = `<div class="grid2"><div class="panel"><h3 style="margin-top:0">⚡ Tarjetas rápidas</h3>
          <div class="row"><label class="small"><input type="radio" name="pm" value="p" checked> me dan el puerto</label><label class="small"><input type="radio" name="pm" value="s"> me dan el servicio</label></div>
          <div id="pq" style="font-size:1.3rem;margin:14px 0"></div>
          <div class="row"><input class="input mono" id="pa" style="flex:1" aria-label="Respuesta"><button class="btn primary small" id="pok">Comprobar</button><button class="btn small" id="pskip">Saltar</button></div>
          <p id="pr" class="small"></p><p class="small muted" id="psc"></p></div>
        <div class="panel"><h3 style="margin-top:0">🧭 ¿Lo expongo a Internet?</h3><p class="small">Un escaneo externo (como los de Shodan o Censys) encontró estos puertos abiertos en un servidor. Marca los que <b>no</b> deberían estar expuestos.</p><div id="px"></div><button class="btn small primary" id="pxok">Evaluar</button><div id="pxr"></div></div></div>
        <div class="panel"><h3 style="margin-top:0">📖 Tabla de referencia</h3><input class="input" id="pf" placeholder="Filtrar por puerto o servicio…" style="width:100%" aria-label="Filtrar tabla">
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Puerto</th><th>Proto</th><th>Servicio</th><th>Riesgo expuesto</th><th>Nota</th></tr></thead><tbody id="pt"></tbody></table></div></div>`;
      const $ = (s) => el.querySelector(s);
      let cur, ok = 0, tot = 0;
      const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
      const mode = () => el.querySelector('input[name=pm]:checked').value;
      const next = () => { cur = P[Math.floor(Math.random() * P.length)]; $('#pq').innerHTML = mode() === 'p' ? `¿Qué servicio usa <b class="mono">${cur[0]}/${cur[1]}</b>?` : `¿Qué puerto usa <b>${esc(cur[2])}</b>?`; $('#pa').value = ''; $('#pa').focus(); };
      const check = () => {
        const v = $('#pa').value.trim(); if (!v) return; tot++;
        const good = mode() === 'p' ? norm(cur[2]).includes(norm(v)) && norm(v).length >= 3 : +v === cur[0];
        if (good) ok++;
        $('#pr').innerHTML = `${good ? '<span class="ok-txt">✔</span>' : '<span class="bad-txt">✘</span>'} <b class="mono">${cur[0]}/${cur[1]}</b> = ${esc(cur[2])}. <span class="${col[cur[3]]}">Riesgo si se expone: ${cur[3]}.</span> ${esc(cur[4])}`;
        $('#psc').textContent = `Aciertos: ${ok}/${tot}`; next();
      };
      $('#pok').onclick = check; $('#pskip').onclick = next; $('#pa').onkeydown = (e) => { if (e.key === 'Enter') check(); };
      el.querySelectorAll('input[name=pm]').forEach((r) => (r.onchange = next)); next();
      // Exposición
      const escen = [443, 80, 22, 3389, 3306, 6379, 9200, 51820, 445, 2375].map((n) => P.find((p) => p[0] === n));
      $('#px').innerHTML = escen.map((p) => `<label class="pkt"><input type="checkbox" value="${p[0]}"> <b>${p[0]}/${p[1]}</b> <span class="muted">${esc(p[2])}</span></label>`).join('');
      $('#pxok').onclick = () => {
        let bien = 0;
        const res = escen.map((p) => { const marcado = el.querySelector(`#px input[value="${p[0]}"]`).checked, debe = p[3] === 'crítico' || p[3] === 'alto'; const okk = marcado === debe; if (okk) bien++; return `<li>${okk ? '✔' : '✘'} <b>${p[0]}</b> ${esc(p[2])}: ${debe ? '<span class="bad-txt">no exponer</span>' : p[0] === 22 ? '<span class="warn-txt">aceptable con llaves, aunque mejor detrás de VPN</span>' : '<span class="ok-txt">normal expuesto</span>'} — ${esc(p[4])}</li>`; });
        $('#pxr').innerHTML = `<p><b>${bien}/${escen.length}</b></p><ul class="small">${res.join('')}</ul><p class="small muted">Regla: lo público es la puerta (443, VPN). Bases de datos, escritorios remotos, APIs de administración y caches van detrás. Revisa el <a href="#/lab/firewall">simulador de firewall</a>.</p>`;
      };
      const tbl = () => { const f = norm($('#pf').value); $('#pt').innerHTML = P.filter((p) => !f || norm(p.join(' ')).includes(f)).map((p) => `<tr><td class="mono">${p[0]}</td><td>${p[1]}</td><td>${esc(p[2])}</td><td class="${col[p[3]]}">${p[3]}</td><td class="small">${esc(p[4])}</td></tr>`).join(''); };
      $('#pf').oninput = tbl; tbl();
    },
  });
})();
