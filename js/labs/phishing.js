/* Laboratorio: ¿es phishing? Entrenamiento defensivo con mensajes ficticios (marcas y dominios inventados) */
(function () {
  'use strict';
  const esc = CA.esc;
  // [canal, de, asunto, cuerpo, enlace mostrado, enlace real, ¿phishing?, señales]
  const M = [
    ['Correo', 'Seguridad BancoNorte <alertas@banconorte-verificacion.example>', 'Su cuenta será bloqueada en 24 horas', 'Detectamos actividad inusual. Para evitar el bloqueo, confirme sus datos y su clave dinámica en el siguiente enlace.', 'banconorte.example/seguridad', 'banconorte-verificacion.example/login', true,
      ['Dominio del remitente distinto del oficial (banconorte-verificacion ≠ banconorte).', 'Urgencia y amenaza (bloqueo en 24 horas).', 'Pide la clave dinámica: ningún banco la solicita por correo.', 'El texto del enlace no coincide con el destino real.']],
    ['SMS', '+52 55 0000 0000', '', 'PaqueExpress: su envío está retenido por falta de pago de 18,50 MXN. Pague aquí para liberarlo: paqexp-entregas.example/p', '', 'paqexp-entregas.example/p', true,
      ['Cobro pequeño para que no lo pienses (smishing de paquetería, muy común).', 'Dominio que imita a la empresa.', 'Número personal, no un remitente corporativo.']],
    ['Correo', 'Equipo de TI <ti@tuempresa.example>', 'Mantenimiento programado del correo el sábado', 'El sábado de 22:00 a 23:00 el correo estará en mantenimiento. No necesitas hacer nada. Dudas: extensión 4400 o el portal interno de siempre.', '', '', false,
      ['Dominio correcto de la empresa.', 'No pide credenciales, pagos ni abrir archivos.', 'Ofrece verificar por canales conocidos.', 'Aun así: ante la duda, confirma por la extensión o el portal habitual.']],
    ['Correo', 'Dirección General <director.general@tuempresa-corp.example>', 'Urgente y confidencial', 'Estoy en una reunión y no puedo hablar. Necesito que hagas hoy una transferencia a un proveedor nuevo. No lo comentes con nadie todavía, te mando los datos.', '', '', true,
      ['Fraude del CEO (BEC): autoridad + urgencia + secreto.', 'Dominio parecido pero distinto (tuempresa-corp).', 'Pide saltarse los procesos normales de pago.', 'Defensa: verificar por teléfono a un número conocido y doble aprobación para pagos.']],
    ['Correo', 'Nube Docs <no-reply@nubedocs.example>', 'Ana compartió "Nómina_2026.xlsx" contigo', 'Ana Pérez compartió un archivo contigo. Para verlo, inicia sesión con tu cuenta corporativa.', 'nubedocs.example/archivo/8812', 'nubedocs-share.example.ru/auth', true,
      ['Archivo con nombre tentador (nómina).', 'El enlace real va a otro dominio que pide tu contraseña corporativa.', 'Comprueba con Ana por otro medio si te compartió algo.', 'Las passkeys evitan este robo: no funcionan en dominios falsos.']],
    ['Correo', 'Tienda Lumen <pedidos@tiendalumen.example>', 'Tu pedido #48213 fue enviado', 'Hola, tu pedido salió del almacén. Puedes seguirlo desde tu cuenta en la app o en la web.', 'tiendalumen.example/pedidos', 'tiendalumen.example/pedidos', false,
      ['Dominio y enlace coinciden.', 'No hay urgencia ni petición de datos.', 'Mejor práctica: abre la app o escribe la dirección tú mismo en lugar de hacer clic.']],
    ['Llamada', 'Soporte técnico (número oculto)', '', '"Hola, le llamamos del área de soporte. Su equipo envía virus; para arreglarlo instale esta aplicación de acceso remoto y díganos el código que le aparece."', '', '', true,
      ['Vishing: nadie de soporte llama sin que lo pidas.', 'Pide instalar acceso remoto: entrega el control de tu equipo.', 'Pide un código: suele ser de MFA o de la herramienta remota.', 'Cuelga y llama tú al número oficial.']],
    ['Mensajería', 'Contacto: "Mamá" (número nuevo)', '', 'Hola hijo, se me cayó el teléfono al agua y este es mi número nuevo. ¿Me puedes hacer un favor urgente? Tengo que pagar algo hoy.', '', '', true,
      ['Estafa del "número nuevo": suplanta a un familiar.', 'Urgencia y petición de dinero.', 'Verifica llamando al número de siempre o con una pregunta que solo ella sabría.', 'Con clonación de voz por IA, acordar una palabra clave familiar es buena idea.']],
    ['Correo', 'Plataforma de Pagos <service@pagos-seguros.example>', 'Recibo de su suscripción: 2 499 MXN', 'Se cobró su renovación anual. Si no reconoce este cargo, llame a nuestro centro de atención: 800 000 0000.', '', '', true,
      ['"Phishing de devolución de llamada": no hay enlace, te hacen llamar tú.', 'Cargo alto para alarmarte.', 'En la llamada piden instalar software o datos bancarios.', 'Revisa tus movimientos en la app oficial, nunca con el número del correo.']],
    ['Correo', 'GitCode <noreply@gitcode.example>', '[GitCode] Un token de acceso personal fue creado', 'Se agregó un nuevo token de acceso a tu cuenta. Si no fuiste tú, revisa la configuración de seguridad desde tu cuenta.', '', '', false,
      ['Notificación de seguridad legítima típica: informa sin pedir datos.', 'No incluye enlace para "iniciar sesión aquí".', 'Si no fuiste tú: entra escribiendo la dirección, revoca el token y cambia credenciales.']],
  ];

  CA.lab('phishing', {
    title: '¿Es phishing? Entrena el ojo', icon: '🎣',
    desc: 'Diez mensajes ficticios por correo, SMS, llamada y mensajería. Decide si son legítimos o un engaño y aprende las señales que delatan cada uno.',
    run(el) {
      let i = 0, ok = 0; const orden = M.map((_, k) => k).sort(() => Math.random() - 0.5);
      const draw = () => {
        if (i >= orden.length) {
          el.innerHTML = `<div class="panel"><h2 style="margin-top:0">Resultado: ${ok}/${M.length}</h2><p>${ok >= 9 ? '¡Excelente ojo!' : ok >= 7 ? 'Muy bien; repasa las señales de los que fallaste.' : 'Repasa las señales: urgencia, dominio, petición inusual y verificación por otro canal.'}</p>
            ${CA.H.box('defensa', 'Las 5 preguntas antes de actuar', CA.H.ol(['¿Esperaba este mensaje?', '¿El remitente y el dominio son exactamente los oficiales?', '¿Me presionan con urgencia, miedo, secreto o premio?', '¿Me piden contraseña, código, pago, instalar algo o abrir un archivo?', '¿Puedo verificarlo por otro canal que yo elija?']))}
            <button class="btn primary" id="ph-r">Repetir</button> <a class="btn" href="#/l/cs-social">Leer: Ingeniería social</a></div>`;
          el.querySelector('#ph-r').onclick = () => { i = 0; ok = 0; orden.sort(() => Math.random() - 0.5); draw(); };
          return;
        }
        const [canal, de, asunto, cuerpo, visto, real, phish, senales] = M[orden[i]];
        el.innerHTML = `<p class="muted small">Mensaje ${i + 1} de ${M.length} · aciertos ${ok}</p>
          <div class="panel mail"><div class="kv"><b>Canal</b><span>${canal}</span><b>De</b><span class="mono small">${esc(de)}</span>${asunto ? `<b>Asunto</b><span><b>${esc(asunto)}</b></span>` : ''}</div>
          <p style="margin-top:12px">${esc(cuerpo)}</p>
          ${visto || real ? `<p class="small">Enlace: <span class="linkfake" tabindex="0" data-tip="Al pasar el ratón el destino real es: ${esc(real)}">${esc(visto || real)}</span> <span class="muted">(pasa el cursor o enfócalo para ver el destino real)</span></p>` : ''}</div>
          <div class="row"><button class="btn" data-v="0">✅ Parece legítimo</button><button class="btn danger" data-v="1">🎣 Es phishing</button></div><div id="ph-fb"></div>`;
        el.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
          const good = (b.dataset.v === '1') === phish; if (good) ok++;
          el.querySelectorAll('[data-v]').forEach((x) => (x.disabled = true));
          el.querySelector('#ph-fb').innerHTML = `<div class="callout ${phish ? 'ataque' : 'defensa'}"><b>${good ? '✔ Correcto' : '✘ No'}: ${phish ? 'es un engaño' : 'es legítimo'}.</b>${CA.H.ul(senales.map(esc))}</div><button class="btn primary" id="ph-n">Siguiente →</button>`;
          el.querySelector('#ph-n').onclick = () => { i++; draw(); };
        }));
      };
      draw();
    },
  });
})();
