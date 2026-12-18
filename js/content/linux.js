/* Sección: Linux de cero a experto */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, lab } = CA.H;
  CA.section({
    id: 'linux', icon: '🐧', title: 'Linux: comandos, administración y hardening', short: 'Linux', group: 'Fundamentos', color: '#fbbf24',
    desc: 'El sistema operativo de internet. Navegación, permisos, procesos, systemd, redes, Bash, registros, forense básico, hardening y retos en una terminal simulada.',
    labs: ['terminal', 'chmod', 'regex'],
    intro: box('reto', 'Practica mientras lees', `<p>Abre la ${CA.H.x('lab/terminal', 'terminal Linux simulada')} en otra pestaña: tiene un sistema de archivos con pistas escondidas y 20 retos que se corrigen solos. Para practicar con un Linux real en Windows: <code>wsl --install</code> en PowerShell como administrador instala Ubuntu.</p>`),
    lessons: [
      {
        id: 'lx-intro', lvl: 1, era: 'medio', t: 'Qué es Linux y qué distribución usar',
        html: `<p><b>Linux</b> es, estrictamente, el <b>kernel</b> (núcleo) que Linus Torvalds publicó en 1991: el programa que controla CPU, memoria, discos y red. Junto con las herramientas GNU y miles de programas forma una <b>distribución</b>.</p>
        ${diagram(`  Aplicaciones (nginx, Python, Docker, tu script)
  ───────────────────────────────────────────────
  Shell (bash, zsh)  ·  Bibliotecas (glibc)  ·  systemd
  ───────────────────────────────────────────────   ← espacio de usuario
  KERNEL: procesos · memoria · sistemas de archivos · red · drivers
  ───────────────────────────────────────────────   ← espacio del kernel
  Hardware: CPU · RAM · disco · tarjeta de red`)}
        ${table(['Distribución', 'Familia / paquetes', 'Para qué'], [
          ['Ubuntu Server / Desktop (LTS)', 'Debian · apt (.deb)', 'La más usada en la nube y para aprender. LTS = 5 años de soporte'],
          ['Debian', 'Debian · apt', 'Estable y conservadora; base de Ubuntu, Kali, Raspberry Pi OS'],
          ['RHEL, Rocky Linux, AlmaLinux', 'Red Hat · dnf (.rpm)', 'Empresas, bancos, gobierno. Certificaciones RHCSA/RHCE'],
          ['Fedora', 'Red Hat · dnf', 'Lo más nuevo de Red Hat'],
          ['Alpine', 'apk', 'Mínima (~5 MB): imágenes de contenedores'],
          ['Arch', 'pacman', 'Para aprender a fondo armando todo a mano'],
          ['Kali Linux / Parrot', 'Debian · apt', 'Distribuciones con cientos de herramientas de pruebas de penetración y forense'],
          ['Amazon Linux, Azure Linux, Container-Optimized OS', 'Varias', 'Optimizadas para cada nube'],
        ])}
        ${box('tip', 'Cómo practicar sin riesgo', ul(['<b>WSL2</b> en Windows: <code>wsl --install -d Ubuntu</code>.', '<b>VirtualBox / VMware / Hyper-V</b>: máquinas virtuales con instantáneas (snapshots) para volver atrás si rompes algo.', '<b>Contenedor</b>: <code>docker run -it --rm ubuntu bash</code>.', 'Una Raspberry Pi como servidor casero.']))}
        ${box('cruce', 'Dato', `<p>Linux corre en la gran mayoría de los servidores web, en el 100 % de los 500 supercomputadores más rápidos, en Android, en routers, televisores, autos y en la Estación Espacial. Por eso es el centro de ${x('servidores', 'Servidores')}, ${x('devops', 'DevOps')} e ${x('iot', 'IoT')}.</p>`)}`,
        q: { p: 'Estrictamente, "Linux" es…', o: ['Una empresa', 'El kernel del sistema operativo', 'Un lenguaje', 'Una interfaz gráfica'], a: 1, e: 'Linux es el núcleo. Ubuntu, Debian o Fedora son distribuciones que lo combinan con herramientas y programas.' },
      },
      {
        id: 'lx-navegar', lvl: 1, t: 'Sistema de archivos y navegación',
        html: `<p>En Linux "todo es un archivo" y todo cuelga de una sola raíz <code>/</code> (no hay C: ni D:).</p>
        ${table(['Ruta', 'Contenido', 'Interés de seguridad'], [
          ['/etc', 'Configuración del sistema', 'passwd, shadow, ssh/sshd_config, sudoers'], ['/home/usuario', 'Archivos de cada usuario', '.ssh/authorized_keys, .bash_history'],
          ['/root', 'Carpeta del superusuario', '—'], ['/var/log', 'Registros', 'auth.log / secure, syslog, journal'],
          ['/tmp, /dev/shm', 'Temporales, escribibles por todos', 'Lugar clásico donde el malware deja archivos'], ['/bin, /usr/bin, /sbin', 'Programas', 'Binarios con permisos especiales (SUID)'],
          ['/proc, /sys', 'Archivos virtuales con información del kernel y procesos', '/proc/PID/cmdline revela qué ejecuta un proceso'], ['/opt, /srv, /var/www', 'Software adicional, datos de servicios, web', '—'],
        ])}
        ${cmds([
          ['pwd', 'En qué carpeta estoy'], ['ls -la', 'Listar todo, incluidos ocultos (empiezan con punto), con permisos'],
          ['cd /var/log · cd .. · cd ~ · cd -', 'Ir a una ruta · subir · ir a tu home · volver a la anterior'], ['mkdir -p proyectos/lab1', 'Crear carpetas (con padres)'],
          ['touch notas.txt', 'Crear archivo vacío'], ['cp -r origen destino', 'Copiar (recursivo para carpetas)'],
          ['mv viejo nuevo', 'Mover o renombrar'], ['rm archivo · rm -r carpeta', 'Borrar (¡sin papelera!)'],
          ['tree -L 2', 'Árbol de carpetas'], ['file desconocido', 'Qué tipo de archivo es realmente (no se fía de la extensión)'],
          ['stat archivo', 'Fechas de acceso, modificación y cambio (útil en forense)'], ['man ls · ls --help', 'Manual de cualquier comando'],
        ])}
        ${box('warn', 'Cuidado', '<p><code>rm -rf /</code> o <code>rm -rf *</code> en la carpeta equivocada borra todo sin preguntar. Nunca copies comandos de internet con <code>sudo</code> sin entender cada parte.</p>')}
        ${box('tip', 'Atajos de la terminal', ul(['<kbd>Tab</kbd> autocompleta; dos veces muestra opciones.', '<kbd>↑</kbd> historial; <kbd>Ctrl</kbd>+<kbd>R</kbd> buscar en el historial.', '<kbd>Ctrl</kbd>+<kbd>C</kbd> cancela; <kbd>Ctrl</kbd>+<kbd>L</kbd> limpia; <kbd>Ctrl</kbd>+<kbd>D</kbd> sale.']))}`,
        q: { p: '¿Qué comando muestra también los archivos ocultos?', o: ['ls', 'ls -la', 'pwd', 'cd -h'], a: 1, e: '-a incluye los que empiezan por punto y -l muestra el detalle con permisos.' },
      },
      {
        id: 'lx-texto', lvl: 1, t: 'Leer, buscar y combinar: tuberías y redirecciones',
        html: `<p>La filosofía Unix: comandos pequeños que se encadenan con <code>|</code> (la salida de uno es la entrada del siguiente). Con esto se analizan registros de millones de líneas en segundos.</p>
        ${cmds([
          ['cat archivo', 'Mostrar todo'], ['less archivo', 'Leer con scroll (q para salir, / para buscar)'], ['head -n 20 · tail -n 20', 'Primeras / últimas líneas'],
          ['tail -f /var/log/syslog', 'Seguir un registro en vivo'], ['grep -i "error" archivo', 'Buscar texto (sin distinguir mayúsculas)'],
          ['grep -rn "password" /etc 2>/dev/null', 'Buscar recursivamente con número de línea'], ['grep -v "^#" config', 'Excluir comentarios'],
          ['wc -l', 'Contar líneas'], ['sort · sort -n · sort -rn', 'Ordenar (alfabético, numérico, inverso)'], ['uniq -c', 'Contar repetidos consecutivos (usar tras sort)'],
          ['cut -d: -f1 /etc/passwd', 'Cortar columnas por separador'], ['awk \'{print $1}\'', 'Procesar columnas'], ['sed \'s/viejo/nuevo/g\'', 'Reemplazar texto'],
          ['find / -name "*.conf" 2>/dev/null', 'Buscar archivos por nombre'], ['find / -perm -4000 -type f 2>/dev/null', 'Buscar binarios SUID (auditoría)'],
          ['find /home -mtime -1', 'Modificados en el último día'], ['xargs', 'Pasar resultados como argumentos'],
        ])}
        ${table(['Símbolo', 'Qué hace'], [['<code>&gt;</code>', 'Envía la salida a un archivo (sobrescribe)'], ['<code>&gt;&gt;</code>', 'Añade al final'], ['<code>2&gt;</code>', 'Envía los errores (2&gt;/dev/null los descarta)'], ['<code>&amp;&gt;</code>', 'Salida y errores juntos'], ['<code>&lt;</code>', 'Lee la entrada desde un archivo'], ['<code>|</code>', 'Tubería'], ['<code>&amp;&amp;</code> / <code>||</code>', 'Ejecuta lo siguiente si lo anterior tuvo éxito / falló']])}
        ${code('bash', `# ¿Qué IP intentaron más veces entrar por SSH con contraseña incorrecta?
grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head
# ¿Qué usuarios tienen una shell de inicio de sesión?
grep -vE "nologin|false" /etc/passwd | cut -d: -f1
# Las 10 URLs más pedidas en un servidor web
awk '{print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head`, 'Tres análisis reales de una línea')}
        ${box('cruce', 'Cruce', `<p>Este mismo análisis lo automatizarás en ${x('python', 'Python')} y lo practicas en el ${CA.H.x('lab/logs', 'laboratorio de análisis de logs')}.</p>`)}`,
        q: { p: '¿Qué hace "sort | uniq -c | sort -rn"?', o: ['Borra duplicados', 'Cuenta cuántas veces aparece cada línea y lo ordena de mayor a menor', 'Comprime', 'Cifra'], a: 1, e: 'Es el patrón clásico para hacer un "top" de cualquier cosa: IPs, usuarios, URLs.' },
      },
      {
        id: 'lx-permisos', lvl: 1, t: 'Usuarios, grupos y permisos',
        html: `<p>Cada archivo tiene <b>dueño</b>, <b>grupo</b> y permisos para tres clases: <b>u</b>suario dueño, <b>g</b>rupo y <b>o</b>tros. Cada clase puede tener <b>r</b>ead (4), <b>w</b>rite (2) y e<b>x</b>ecute (1).</p>
        ${diagram(`-rwxr-x---  1  ana  devs  2048  ene 10  deploy.sh
│└┬┘└┬┘└┬┘      │    │
│ │  │  └ otros: ---  = 0      dueño: ana
│ │  └─── grupo: r-x  = 4+0+1 = 5   grupo: devs
│ └────── dueño: rwx  = 4+2+1 = 7
└──────── tipo: - archivo, d carpeta, l enlace          → chmod 750 deploy.sh`)}
        ${cmds([
          ['chmod 640 secreto.txt', 'Dueño lee/escribe, grupo lee, otros nada'], ['chmod u+x script.sh', 'Dar ejecución al dueño'], ['chown ana:devs archivo', 'Cambiar dueño y grupo'],
          ['id · whoami · groups', 'Quién soy y a qué grupos pertenezco'], ['sudo comando', 'Ejecutar como root (queda registrado)'], ['sudo -l', 'Qué puedo ejecutar con sudo'],
          ['adduser maria · usermod -aG sudo maria', 'Crear usuario · añadirlo a un grupo'], ['passwd', 'Cambiar contraseña'], ['umask', 'Permisos por defecto de archivos nuevos'],
        ])}
        ${table(['Archivo', 'Qué guarda'], [['/etc/passwd', 'Usuarios (nombre:x:UID:GID:info:home:shell). Legible por todos; ya no contiene contraseñas'], ['/etc/shadow', 'Hashes de contraseñas (yescrypt o SHA-512 con sal). Solo root'], ['/etc/group', 'Grupos y miembros'], ['/etc/sudoers (editar con visudo)', 'Quién puede usar sudo y para qué']])}
        <h3>Permisos especiales</h3>
        ${table(['Permiso', 'Efecto', 'Riesgo'], [['SUID (4xxx, una "s" en el dueño)', 'El programa se ejecuta con los permisos del dueño (a menudo root). Ej.: /usr/bin/passwd', 'Un SUID mal elegido es una vía clásica de escalada de privilegios'], ['SGID (2xxx)', 'Se ejecuta con el grupo del archivo; en carpetas, lo nuevo hereda el grupo', '—'], ['Sticky bit (1xxx, "t")', 'En /tmp: solo el dueño puede borrar sus archivos', '—']])}
        ${box('defensa', 'Principio de menor privilegio', '<p>Cada usuario y cada servicio debe tener <b>solo</b> los permisos que necesita. Los servicios (nginx, PostgreSQL) corren con su propio usuario sin shell. Nunca uses root para el trabajo diario; usa sudo. Revisa periódicamente <code>find / -perm -4000</code>.</p>')}`,
        q: { p: '¿Qué permisos da chmod 750?', o: ['Todos a todos', 'Dueño todo, grupo leer y ejecutar, otros nada', 'Solo lectura', 'Dueño leer, grupo escribir'], a: 1, e: '7 = rwx, 5 = r-x, 0 = ---.' },
      },
      {
        id: 'lx-procesos', lvl: 2, t: 'Procesos, servicios con systemd y tareas programadas',
        html: `<p>Un <b>proceso</b> es un programa en ejecución, con un número único (PID). El proceso 1 es <b>systemd</b>, que arranca y vigila los servicios.</p>
        ${cmds([
          ['ps aux', 'Todos los procesos'], ['ps -ef --forest', 'Árbol padre → hijo (útil para ver qué lanzó un proceso sospechoso)'], ['top / htop', 'Monitor en vivo (CPU, memoria)'],
          ['pgrep -a nginx', 'Buscar procesos por nombre'], ['kill PID · kill -9 PID', 'Pedir que termine · forzar'], ['ls -l /proc/PID/exe', 'Qué binario es realmente ese proceso'],
          ['systemctl status nginx', 'Estado de un servicio'], ['systemctl start|stop|restart|enable nginx', 'Controlar y activar al arranque'], ['systemctl list-units --type=service --state=running', 'Servicios activos'],
          ['journalctl -u ssh --since "1 hour ago"', 'Registros de un servicio'], ['journalctl -p err -b', 'Errores desde el último arranque'], ['crontab -l · crontab -e', 'Ver/editar tareas programadas del usuario'],
          ['systemctl list-timers', 'Temporizadores de systemd'], ['nohup comando & · jobs · fg', 'Procesos en segundo plano'],
        ])}
        ${code('ini', `# /etc/systemd/system/miapp.service
[Unit]
Description=Mi API en Python
After=network.target

[Service]
User=miapp
WorkingDirectory=/opt/miapp
ExecStart=/opt/miapp/venv/bin/python app.py
Restart=on-failure
# Endurecimiento: limita lo que el servicio puede tocar
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/opt/miapp/data

[Install]
WantedBy=multi-user.target`, 'Crear un servicio propio y endurecido')}
        ${code('bash', `sudo systemctl daemon-reload && sudo systemctl enable --now miapp
systemd-analyze security miapp   # puntúa qué tan expuesto está el servicio`, 'Activar y auditar')}
        ${code('text', `# min hora día mes día_semana  comando
  0   3    *   *   *           /usr/local/bin/backup.sh     # cada día a las 3:00
 */5  *    *   *   *           /usr/local/bin/monitor.sh    # cada 5 minutos`, 'Formato de cron')}
        ${box('ataque', 'Persistencia: dónde se esconde un intruso', '<p>Un atacante que entra quiere sobrevivir a reinicios. Los lugares típicos son exactamente los de esta lección: <b>crontab</b>, nuevos <b>servicios o timers de systemd</b>, <code>~/.bashrc</code>, <code>~/.ssh/authorized_keys</code> y usuarios nuevos. MITRE ATT&amp;CK los cataloga en la táctica <i>Persistence</i> (T1053, T1543, T1098). Revisarlos es parte de toda respuesta a incidentes.</p>')}`,
        q: { p: '¿Qué comando muestra los registros del servicio SSH de la última hora?', o: ['ps aux', 'journalctl -u ssh --since "1 hour ago"', 'crontab -l', 'kill -9 ssh'], a: 1, e: 'journalctl consulta el diario de systemd; -u filtra por unidad.' },
      },
      {
        id: 'lx-paquetes', lvl: 2, t: 'Paquetes, actualizaciones y repositorios firmados',
        html: `<p>En Linux el software se instala desde <b>repositorios</b> firmados criptográficamente por la distribución. Es una de sus mayores ventajas de seguridad: no descargas ejecutables al azar.</p>
        ${table(['Tarea', 'Debian/Ubuntu (apt)', 'RHEL/Rocky/Fedora (dnf)', 'Alpine (apk)'], [
          ['Actualizar índice', '<code>sudo apt update</code>', '(automático)', '<code>apk update</code>'], ['Actualizar todo', '<code>sudo apt upgrade</code>', '<code>sudo dnf upgrade</code>', '<code>apk upgrade</code>'],
          ['Instalar', '<code>sudo apt install nginx</code>', '<code>sudo dnf install nginx</code>', '<code>apk add nginx</code>'], ['Buscar', '<code>apt search nmap</code>', '<code>dnf search nmap</code>', '<code>apk search nmap</code>'],
          ['Quitar', '<code>sudo apt remove pkg</code>', '<code>sudo dnf remove pkg</code>', '<code>apk del pkg</code>'], ['Ver instalados', '<code>apt list --installed</code>', '<code>dnf list installed</code>', '<code>apk info</code>'],
          ['Solo parches de seguridad', '<code>unattended-upgrades</code>', '<code>dnf upgrade --security</code>', '—'],
        ])}
        ${code('bash', `# Ubuntu: activar parches de seguridad automáticos
sudo apt install unattended-upgrades && sudo dpkg-reconfigure -plow unattended-upgrades
# ¿Hace falta reiniciar tras actualizar el kernel?
[ -f /var/run/reboot-required ] && echo "Reinicio pendiente"
# Otros formatos: snap, flatpak (escritorio) y pip/npm (lenguajes: ¡cuidado con paquetes falsos!)`, 'Parches automáticos')}
        ${box('warn', 'Typosquatting', '<p>En PyPI y npm aparecen a diario paquetes con nombres parecidos a los populares (<code>reqeusts</code> en vez de <code>requests</code>) que roban credenciales. Revisa el nombre exacto, la cantidad de descargas y el repositorio antes de instalar.</p>')}
        ${box('cruce', 'Cruce', `<p>La gestión de parches es el control número uno contra la explotación de vulnerabilidades conocidas (como las del catálogo <b>KEV</b> de CISA). Ver ${x('ciberseguridad', 'Ciberseguridad')}.</p>`)}`,
        q: { p: '¿Por qué instalar desde los repositorios oficiales es más seguro que descargar binarios de internet?', o: ['Porque es más rápido', 'Porque los paquetes están firmados y verificados por la distribución', 'Porque son gratis', 'No hay diferencia'], a: 1, e: 'apt/dnf verifican firmas GPG de los repositorios; un paquete alterado sería rechazado.' },
      },
      {
        id: 'lx-red', lvl: 2, t: 'Redes y SSH desde Linux',
        html: `${cmds([
          ['ip a · ip r · ip -br link', 'Direcciones, rutas, estado de interfaces'], ['ss -tulpn', 'Puertos que escuchan y qué proceso'], ['nmcli device status', 'NetworkManager'],
          ['cat /etc/resolv.conf · resolvectl status', 'Qué DNS uso'], ['cat /etc/hosts', 'Resolución local (también usada por malware para bloquear antivirus)'],
          ['curl -sS https://api.ejemplo.com | jq .', 'Probar APIs y formatear JSON'], ['wget URL', 'Descargar'],
          ['ssh usuario@servidor', 'Conectarse de forma segura'], ['scp archivo usuario@srv:/ruta', 'Copiar por SSH'], ['rsync -avz carpeta/ usuario@srv:/backup/', 'Sincronizar eficiente'],
          ['ssh -L 8080:localhost:80 usuario@srv', 'Túnel: tu puerto 8080 → puerto 80 del servidor'],
        ])}
        <h3>SSH con llaves (siempre)</h3>
        ${code('bash', `ssh-keygen -t ed25519 -C "mi-laptop"        # crea ~/.ssh/id_ed25519 (privada) y .pub (pública)
ssh-copy-id usuario@servidor                 # copia la pública a ~/.ssh/authorized_keys del servidor
ssh usuario@servidor                         # ya entra sin contraseña`, 'Crear y usar llaves')}
        ${code('text', `# /etc/ssh/sshd_config.d/50-seguro.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowUsers ana deploy
MaxAuthTries 3
LoginGraceTime 20
X11Forwarding no`, 'Endurecer el servidor SSH')}
        ${code('bash', `sudo sshd -t && sudo systemctl reload ssh   # validar ANTES de recargar (no te quedes fuera)`, 'Aplicar')}
        ${box('warn', 'Regla de oro', '<p>Antes de desactivar contraseñas, comprueba en <b>otra</b> terminal que entras con llave. Mantén abierta la sesión actual hasta verificarlo.</p>')}
        ${box('cruce', 'Cruce', `<p>Un servidor con SSH expuesto recibe miles de intentos al día. Combina esto con ${x('firewall', 'Firewall')} (limitar quién llega al 22) y fail2ban (lección de hardening). Los registros de esos intentos los analizas en ${x('python', 'Python')}.</p>`)}`,
        q: { p: '¿Qué dos líneas de sshd_config eliminan las dos causas más comunes de intrusión por SSH?', o: ['Port 2222 y Banner', 'PermitRootLogin no y PasswordAuthentication no', 'X11Forwarding yes', 'UseDNS no'], a: 1, e: 'Sin login de root y sin contraseñas, la fuerza bruta deja de ser viable. Cambiar el puerto solo reduce ruido.' },
      },
      {
        id: 'lx-bash', lvl: 2, t: 'Bash scripting para automatizar',
        html: `${code('bash', `#!/usr/bin/env bash
# monitor_ssh.sh — avisa de IPs con muchos fallos de SSH
set -euo pipefail                 # para ante errores y variables no definidas

LOG="/var/log/auth.log"
UMBRAL="10"

if [[ ! -r "$LOG" ]]; then
  echo "No puedo leer $LOG (¿sudo?)" >&2
  exit 1
fi

echo "== IPs con más de $UMBRAL fallos =="
grep "Failed password" "$LOG" \\
  | grep -oE "from [0-9.]+" | awk '{print $2}' \\
  | sort | uniq -c | sort -rn \\
  | while read -r cuenta ip; do
      if (( cuenta > UMBRAL )); then
        printf "%-16s %5d intentos\\n" "$ip" "$cuenta"
      fi
    done`, 'Un script real, comentado')}
        ${table(['Concepto', 'Sintaxis'], [
          ['Variable', '<code>NOMBRE="ana"</code> y se usa <code>"$NOMBRE"</code> (siempre entre comillas)'], ['Salida de un comando', '<code>HOY=$(date +%F)</code>'],
          ['Argumentos', '<code>$1 $2</code>, todos: <code>"$@"</code>, cuántos: <code>$#</code>'], ['Código de salida', '<code>$?</code> (0 = éxito)'],
          ['Condición', '<code>if [[ -f archivo ]]; then … elif …; else …; fi</code>'], ['Pruebas', '<code>-f</code> archivo, <code>-d</code> carpeta, <code>-z</code> vacío, <code>==</code>, <code>-eq -gt -lt</code>'],
          ['Bucle for', '<code>for ip in 10.0.0.{1..5}; do ping -c1 -W1 "$ip"; done</code>'], ['Bucle while', '<code>while read -r linea; do …; done &lt; archivo</code>'],
          ['Función', '<code>saludar() { echo "Hola $1"; }</code>'], ['Caso', '<code>case "$1" in start) …;; stop) …;; esac</code>'],
        ])}
        ${code('bash', `#!/usr/bin/env bash
set -euo pipefail
ORIGEN="/var/www"; DESTINO="/backup"; FECHA=$(date +%F_%H%M)
tar -czf "$DESTINO/web_$FECHA.tar.gz" "$ORIGEN"
sha256sum "$DESTINO/web_$FECHA.tar.gz" > "$DESTINO/web_$FECHA.sha256"   # para verificar integridad
find "$DESTINO" -name "web_*.tar.gz" -mtime +14 -delete                  # conserva 14 días
echo "Respaldo listo: web_$FECHA.tar.gz"`, 'Respaldo con verificación y rotación')}
        ${box('tip', 'Buenas prácticas', ul(['Empieza con <code>set -euo pipefail</code>.', 'Comillas en todas las variables.', 'Revisa tus scripts con <b>ShellCheck</b> (<code>shellcheck script.sh</code>).', 'Nunca pongas contraseñas en scripts; usa variables de entorno o un gestor de secretos.']))}`,
        q: { p: '¿Qué hace "set -euo pipefail" al inicio de un script?', o: ['Lo hace más rápido', 'Hace que el script se detenga ante errores, variables no definidas o fallos dentro de tuberías', 'Activa el modo gráfico', 'Lo cifra'], a: 1, e: 'Es el "modo estricto" de Bash: evita que un error silencioso continúe y cause daños.' },
      },
      {
        id: 'lx-logs', lvl: 3, t: 'Registros y forense básico: ¿me hackearon?',
        html: `<p>Ante la sospecha de intrusión, el orden importa: <b>no apagues</b> la máquina de inmediato (pierdes la memoria), <b>no instales</b> cosas en ella y <b>documenta</b> todo con fecha y hora. Si es un incidente real en una organización, sigue su plan de respuesta.</p>
        ${table(['Registro', 'Qué buscar'], [
          ['/var/log/auth.log (Debian) · /var/log/secure (RHEL)', 'Inicios de sesión, sudo, SSH aceptado/fallido'], ['journalctl', 'Todo lo de systemd, con filtros por tiempo y servicio'],
          ['/var/log/syslog · messages', 'Eventos generales'], ['last · lastb · lastlog', 'Historial de sesiones, fallidas y último acceso por usuario'],
          ['/var/log/nginx/ · apache2/', 'Peticiones web: escaneos, inyecciones, web shells'], ['~/.bash_history', 'Comandos ejecutados (se puede borrar: su ausencia también es señal)'],
          ['/var/log/audit/audit.log', 'auditd: registro detallado si está configurado'],
        ])}
        ${code('bash', `who; w                                   # quién está conectado ahora
last -a | head -20                        # últimas sesiones y desde dónde
grep "Accepted" /var/log/auth.log | tail  # accesos exitosos por SSH (¿IP desconocida?)
sudo grep -h "sudo:" /var/log/auth.log | tail -20
awk -F: '$3 == 0 {print $1}' /etc/passwd  # usuarios con UID 0 (solo debería salir root)
ls -la /tmp /var/tmp /dev/shm             # binarios o scripts raros
ss -tunap | grep ESTAB                    # conexiones establecidas: ¿hacia dónde?
ps -ef --forest | less                    # procesos colgando de servicios web (www-data lanzando sh = mala señal)
for u in $(cut -d: -f1 /etc/passwd); do sudo crontab -l -u "$u" 2>/dev/null | sed "s/^/$u: /"; done
find / -xdev -newer /etc/hostname -type f -mtime -2 2>/dev/null | grep -vE "^/(proc|sys)" | head -50
sudo debsums -c 2>/dev/null || sudo rpm -Va   # binarios del sistema modificados`, 'Lista de comprobación rápida (triage)')}
        ${box('ataque', 'Indicadores típicos de compromiso en Linux', ul(['Un proceso con nombre de sistema (<code>kworker</code>, <code>systemd-x</code>) pero cuyo binario está en /tmp.', 'CPU al 100 % por un proceso desconocido: <b>criptominero</b> (el malware más común en servidores Linux expuestos).', 'Llaves nuevas en <code>authorized_keys</code>.', 'El usuario del servidor web ejecutando <code>bash</code>, <code>curl</code> o <code>wget</code>.', 'Registros borrados o con huecos de tiempo.']))}
        ${box('defensa', 'Herramientas', ul(['<b>auditd</b> y <b>osquery</b>: consultar el sistema como si fuera una base de datos SQL.', '<b>Wazuh</b> (SIEM/XDR abierto), <b>Falco</b> (detección en contenedores con eBPF).', '<b>rkhunter</b>, <b>chkrootkit</b>, <b>Lynis</b>.', 'Para forense serio: imagen de memoria con LiME/AVML y análisis con Volatility 3; imagen de disco y línea de tiempo con Plaso.']))}
        ${box('cruce', 'Cruce', `<p>La respuesta a incidentes completa (NIST SP 800-61) se explica en ${x('ciberseguridad', 'Ciberseguridad')}.</p>`)}`,
        q: { p: 'Si ves al usuario "www-data" (el del servidor web) lanzando /bin/bash, ¿qué sugiere?', o: ['Nada, es normal', 'Posible web shell o ejecución remota de código a través de la aplicación web', 'Que falta memoria', 'Una actualización'], a: 1, e: 'Un servidor web casi nunca necesita abrir una shell; es una señal clásica de compromiso de la aplicación.' },
      },
      {
        id: 'lx-hardening', lvl: 3, era: 'ahora', t: 'Hardening: endurecer un servidor Linux',
        html: `<p>Endurecer = reducir la superficie de ataque. La referencia profesional son los <b>CIS Benchmarks</b> y las guías STIG. Esta es la versión esencial, en orden de impacto:</p>
        ${ol(['<b>Parches automáticos</b> de seguridad.', '<b>SSH solo con llaves</b>, sin root (lección de redes).', '<b>Firewall</b> que niega todo lo entrante salvo lo necesario.', '<b>Fail2ban</b> o CrowdSec para bloquear fuerza bruta.', '<b>Quitar lo que no uses</b>: paquetes y servicios.', '<b>MAC</b>: SELinux (RHEL) o AppArmor (Ubuntu) en modo enforcing.', '<b>Registros centralizados</b> fuera del servidor (si lo comprometen, los borran).', '<b>Copias de seguridad</b> probadas y fuera de línea.'])}
        ${code('bash', `# Firewall básico con UFW (Ubuntu)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 203.0.113.0/24 to any port 22 proto tcp   # SSH solo desde tu oficina/VPN
sudo ufw allow 80,443/tcp
sudo ufw enable && sudo ufw status verbose

# Fail2ban
sudo apt install fail2ban
sudo tee /etc/fail2ban/jail.local >/dev/null <<'EOF'
[sshd]
enabled = true
maxretry = 5
findtime = 10m
bantime = 1h
EOF
sudo systemctl restart fail2ban && sudo fail2ban-client status sshd

# Servicios y puertos innecesarios
systemctl list-unit-files --state=enabled
sudo systemctl disable --now cups avahi-daemon 2>/dev/null

# AppArmor / SELinux
sudo aa-status          # Ubuntu
getenforce              # RHEL: debe decir Enforcing

# Auditoría automática con puntuación
sudo apt install lynis && sudo lynis audit system`, 'Endurecimiento práctico')}
        ${code('text', `# /etc/sysctl.d/99-seguro.conf  (aplicar con: sudo sysctl --system)
net.ipv4.tcp_syncookies = 1            # resiste SYN flood
net.ipv4.conf.all.rp_filter = 1        # descarta IP de origen falsificadas
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.icmp_echo_ignore_broadcasts = 1
kernel.kptr_restrict = 2
kernel.dmesg_restrict = 1
fs.protected_symlinks = 1
fs.suid_dumpable = 0`, 'Parámetros del kernel recomendados')}
        ${box('cruce', 'Cruce', `<p>Las reglas de firewall a fondo (iptables, nftables) están en ${x('firewall', 'Firewall')}; aplicar este hardening a cientos de servidores de forma automática con Ansible está en ${x('devops', 'DevOps')}.</p>`)}`,
        q: { p: '¿Por qué conviene enviar los registros a un servidor externo?', o: ['Para ahorrar disco', 'Porque un intruso con root puede borrar los registros locales', 'Porque es obligatorio', 'Para que vayan más rápido'], a: 1, e: 'Los registros centralizados (syslog remoto, SIEM) conservan la evidencia aunque el servidor sea comprometido.' },
      },
      {
        id: 'lx-retos', lvl: 3, t: 'Retos de Linux: entrena como en un CTF',
        html: `<p>La mejor forma de dominar la terminal es resolver retos. Esta enciclopedia incluye una <b>terminal simulada</b> con 20 retos progresivos (encontrar archivos ocultos, decodificar base64, buscar por permisos, analizar un registro de ataques, etc.). Se ejecuta en tu navegador y guarda tu avance.</p>
        ${lab('terminal', 'Abrir la terminal con retos')}
        <h3>Plataformas legales para seguir</h3>
        ${table(['Plataforma', 'Qué ofrece', 'Nivel'], [
          [a('https://overthewire.org/wargames/bandit/', 'OverTheWire: Bandit'), '34 niveles por SSH. El clásico para aprender Linux. Gratis.', 'Básico → intermedio'],
          [a('https://overthewire.org/wargames/', 'OverTheWire: Natas, Leviathan, Narnia'), 'Web, binarios y explotación.', 'Intermedio → experto'],
          [a('https://tryhackme.com', 'TryHackMe'), 'Rutas guiadas (Pre-Security, Linux Fundamentals, SOC Level 1) con máquinas en el navegador.', 'Básico → intermedio'],
          [a('https://www.hackthebox.com', 'Hack The Box'), 'Máquinas realistas, Academy con módulos de Linux y Pro Labs.', 'Intermedio → experto'],
          [a('https://picoctf.org', 'picoCTF'), 'CTF educativo de Carnegie Mellon, permanente.', 'Básico → intermedio'],
          [a('https://linuxjourney.com', 'Linux Journey'), 'Teoría ordenada y gratuita.', 'Básico'],
          [a('https://cmdchallenge.com', 'cmdchallenge'), 'Retos de una sola línea de Bash.', 'Intermedio'],
          [a('https://sadservers.com', 'SadServers'), 'Servidores rotos de verdad que debes arreglar (estilo entrevista de SRE).', 'Intermedio → experto'],
          [a('https://underthewire.tech', 'Under The Wire'), 'Lo mismo que Bandit pero con PowerShell.', 'Básico → intermedio'],
        ])}
        ${box('tip', 'Método para cualquier reto', ol(['Lee el enunciado dos veces y anota qué se pide exactamente.', 'Explora: <code>ls -la</code>, <code>file</code>, <code>cat</code>.', 'Busca: <code>find</code> por nombre, tamaño, permisos, dueño; <code>grep -r</code>.', 'Si ves texto raro, identifica la codificación (base64 termina a menudo en =, hex solo tiene 0-9a-f).', 'Usa <code>man</code> antes que buscar la solución.', 'Escribe tus notas: te servirán en entrevistas y certificaciones.']))}`,
        q: { p: '¿Cuál es la plataforma gratuita clásica para aprender Linux resolviendo niveles por SSH?', o: ['OverTheWire Bandit', 'Netflix', 'Kaggle', 'Duolingo'], a: 0, e: 'Bandit es el punto de partida recomendado por casi toda la comunidad.' },
      },
    ],
  });
})();
