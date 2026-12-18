/* Sección: DevOps y DevSecOps */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'devops', icon: '♾️', title: 'DevOps y DevSecOps', short: 'DevOps', group: 'Sistemas', color: '#38bdf8',
    desc: 'Cultura y práctica para publicar software rápido y seguro: Git, Docker, Kubernetes, CI/CD, seguridad de la cadena de suministro, SRE y lecciones de grandes caídas.',
    lessons: [
      {
        id: 'do-intro', lvl: 1, era: 'ahora', t: 'Qué es DevOps (y por qué "Sec" en medio)',
        html: `<p><b>DevOps</b> (2009, Patrick Debois) une desarrollo y operaciones para entregar cambios pequeños, frecuentes y confiables. <b>DevSecOps</b> integra la seguridad en cada paso en lugar de dejarla al final ("shift left").</p>
        ${diagram(`  Planear → Codificar → Construir → Probar → Publicar → Desplegar → Operar → Monitorear ─┐
     ▲   amenazas   SAST,    SBOM,    DAST,   firmas   políticas  runtime   SIEM,     │
     │   (diseño)   secretos SCA      fuzzing          admisión   (Falco)   alertas   │
     └────────────────────────────── retroalimentación ─────────────────────────────┘`, 'El ciclo infinito con controles de seguridad en cada fase')}
        ${table(['Métrica DORA', 'Qué mide', 'Equipos de élite'], [['Frecuencia de despliegue', '¿Cada cuánto publicas?', 'Varias veces al día'], ['Tiempo de entrega de cambios', 'Del commit a producción', 'Menos de un día'], ['Tasa de fallos por cambio', '% de despliegues que causan problemas', 'Baja'], ['Tiempo de recuperación', 'Cuánto tardas en restaurar el servicio', 'Menos de una hora']])}
        ${box('tip', 'CALMS', '<p><b>C</b>ultura (colaboración sin culpas), <b>A</b>utomatización, <b>L</b>ean (lotes pequeños), <b>M</b>edición, <b>S</b>haring (compartir conocimiento). Las herramientas sin la cultura no funcionan.</p>')}`,
        q: { p: '¿Qué significa "shift left" en DevSecOps?', o: ['Mover servidores', 'Llevar las pruebas de seguridad a las primeras fases del desarrollo', 'Usar la mano izquierda', 'Desplegar menos'], a: 1, e: 'Encontrar un fallo en el diseño o en el código cuesta mucho menos que en producción.' },
      },
      {
        id: 'do-git', lvl: 1, t: 'Git: control de versiones y secretos que nunca deben subirse',
        html: `${cmds([
          ['git init · git clone URL', 'Crear o copiar un repositorio'], ['git status · git diff', 'Qué cambió'], ['git add archivo · git commit -m "mensaje"', 'Guardar una versión'],
          ['git log --oneline --graph', 'Historial'], ['git switch -c rama-nueva', 'Crear rama'], ['git merge rama · git rebase main', 'Integrar cambios'],
          ['git push · git pull', 'Subir / bajar del remoto'], ['git revert HASH', 'Deshacer un commit creando otro (seguro)'], ['git blame archivo', 'Quién cambió cada línea'],
          ['git commit -S', 'Commit firmado (GPG o SSH): prueba de autoría'],
        ])}
        ${box('ataque', 'Secretos en el historial', '<p>Borrar un archivo con contraseñas en un commit nuevo <b>no</b> lo elimina: sigue en el historial y cualquiera que clone el repositorio lo ve. Bots escanean GitHub en tiempo real buscando llaves de nube; una llave de AWS publicada suele usarse en minutos. Si se filtra un secreto: <b>revócalo y rótalo primero</b>, limpia el historial después.</p>')}
        ${code('bash', `# Detectar secretos antes de que salgan de tu equipo
pip install pre-commit
cat > .pre-commit-config.yaml <<'EOF'
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.21.2
    hooks: [ { id: gitleaks } ]
EOF
pre-commit install
gitleaks detect --source . -v        # escanear todo el historial
# .gitignore mínimo
printf ".env\\n*.pem\\n*.key\\nterraform.tfstate*\\n__pycache__/\\nnode_modules/\\n" >> .gitignore`, 'Prevenir con gitleaks')}
        ${box('defensa', 'Proteger el repositorio', ul(['Ramas protegidas: revisión obligatoria antes de fusionar a main.', 'Commits firmados y verificados.', 'Secret scanning y push protection (GitHub, GitLab).', 'MFA obligatoria para todos los miembros de la organización.', 'Tokens personales con permisos mínimos y caducidad.']))}`,
        q: { p: 'Si subiste por error una llave de AWS a un repositorio público, ¿qué es lo primero?', o: ['Borrar el archivo en un nuevo commit', 'Revocar y rotar la llave de inmediato', 'Hacer el repositorio privado y olvidarlo', 'Nada'], a: 1, e: 'La llave ya debe considerarse comprometida. Revocarla corta el abuso; limpiar el historial es secundario.' },
      },
      {
        id: 'do-docker', lvl: 2, era: 'ahora', t: 'Contenedores con Docker, de forma segura',
        html: `<p>Un <b>contenedor</b> es un proceso aislado con su propio sistema de archivos, creado a partir de una <b>imagen</b>. Usa funciones del kernel Linux: <b>namespaces</b> (qué ve) y <b>cgroups</b> (cuánto consume).</p>
        ${cmds([['docker run --rm -it ubuntu bash', 'Contenedor interactivo temporal'], ['docker ps -a · docker images', 'Contenedores e imágenes'], ['docker build -t miapp:1.0 .', 'Construir imagen'], ['docker logs -f ID · docker exec -it ID sh', 'Ver registros · entrar'], ['docker compose up -d', 'Levantar varios servicios definidos en compose.yaml'], ['docker inspect ID', 'Configuración completa'], ['docker scout cves miapp:1.0 · trivy image miapp:1.0', 'Buscar vulnerabilidades en la imagen']])}
        ${code('dockerfile', `# Etapa 1: construir
FROM python:3.13-slim AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# Etapa 2: imagen final mínima
FROM python:3.13-slim
RUN useradd --create-home --uid 10001 app          # usuario sin privilegios
WORKDIR /app
COPY --from=build /install /usr/local
COPY --chown=app:app . .
USER app                                            # nunca correr como root
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request;urllib.request.urlopen('http://localhost:8000/health')"
CMD ["python", "-m", "gunicorn", "-b", "0.0.0.0:8000", "app:app"]`, 'Dockerfile seguro: multi-etapa y sin root')}
        ${code('bash', `docker run -d --name api \\
  --read-only --tmpfs /tmp \\
  --cap-drop ALL --security-opt no-new-privileges \\
  --memory 512m --cpus 1 --pids-limit 200 \\
  -p 127.0.0.1:8000:8000 miapp:1.0      # publicar solo en localhost; el proxy hace el resto`, 'Ejecutar con mínimos privilegios')}
        ${box('ataque', 'Errores que llevan a escapar del contenedor', ul(['<code>--privileged</code> o montar <code>/var/run/docker.sock</code>: equivale a dar root del anfitrión.', 'Montar <code>/</code> del anfitrión dentro del contenedor.', 'Imágenes de origen desconocido en Docker Hub (algunas incluyen criptomineros).', 'Secretos horneados en la imagen (quedan en sus capas).', 'Kernel del anfitrión sin parchear (los contenedores comparten kernel).']))}`,
        q: { p: '¿Por qué montar /var/run/docker.sock dentro de un contenedor es peligroso?', o: ['Porque es lento', 'Porque permite controlar Docker del anfitrión y, en la práctica, obtener root en él', 'Porque borra la imagen', 'No lo es'], a: 1, e: 'Con acceso al socket se pueden crear contenedores privilegiados que montan el disco del anfitrión.' },
      },
      {
        id: 'do-k8s', lvl: 2, era: 'ahora', t: 'Kubernetes y su seguridad',
        html: `${cards([['Clúster', 'Plano de control (API server, etcd, scheduler) + nodos trabajadores.'], ['Pod', 'Uno o más contenedores que comparten red; la unidad mínima.'], ['Deployment', 'Mantiene N réplicas de un pod y gestiona actualizaciones.'], ['Service / Ingress', 'Dirección estable y entrada HTTP desde fuera.'], ['Namespace', 'Separación lógica (equipos, entornos).'], ['Secret / ConfigMap', 'Configuración y secretos (¡los Secret solo están en base64 si no activas cifrado en etcd!).']])}
        ${cmds([['kubectl get pods -A', 'Todos los pods'], ['kubectl describe pod NOMBRE', 'Detalle y eventos'], ['kubectl logs -f NOMBRE', 'Registros'], ['kubectl auth can-i --list', 'Qué puedo hacer con mi identidad'], ['kubectl get networkpolicy -A', 'Políticas de red'], ['kube-bench · kubescape scan', 'Auditar contra CIS y NSA/CISA']])}
        ${code('yaml', `apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: prod }
spec:
  replicas: 3
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      automountServiceAccountToken: false
      securityContext: { runAsNonRoot: true, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: api
          image: registry.empresa.com/api@sha256:3f1c...   # fijada por digest
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
          resources: { limits: { cpu: "500m", memory: "256Mi" } }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api-solo-desde-ingress, namespace: prod }
spec:
  podSelector: { matchLabels: { app: api } }
  policyTypes: [Ingress]
  ingress:
    - from: [ { namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: ingress-nginx } } } ]
      ports: [ { port: 8000 } ]`, 'Deployment endurecido + NetworkPolicy')}
        ${box('noticia', 'Tesla (2018) y los paneles expuestos', '<p>Investigadores de RedLock encontraron una consola de Kubernetes de Tesla sin contraseña; atacantes la usaban para minar criptomonedas y había credenciales de la nube visibles. Desde entonces, los paneles y APIs de Kubernetes expuestos son objetivo constante de bots de criptominería.</p>')}
        ${box('defensa', 'Controles esenciales', ul(['API server privado; acceso con identidad federada.', 'RBAC mínimo; nada de cluster-admin para aplicaciones.', 'Pod Security Standards en nivel "restricted".', 'NetworkPolicy de denegación por defecto por namespace.', 'Políticas de admisión (Kyverno, OPA Gatekeeper): solo imágenes firmadas de tu registro.', 'Detección en tiempo de ejecución con Falco o Tetragon (eBPF).']))}`,
        q: { p: 'En Kubernetes, ¿qué limita con qué otros pods puede comunicarse un pod?', o: ['ConfigMap', 'NetworkPolicy', 'Deployment', 'kubectl logs'], a: 1, e: 'Las NetworkPolicy son el firewall entre pods; sin ellas, por defecto todo habla con todo.' },
      },
      {
        id: 'do-cicd', lvl: 2, era: 'ahora', t: 'CI/CD seguro con GitHub Actions',
        html: `<p>La <b>integración continua</b> (CI) compila y prueba cada cambio; la <b>entrega/despliegue continuo</b> (CD) lo publica. El sistema de CI/CD tiene llaves de producción: es uno de los objetivos más valiosos para un atacante.</p>
        ${code('yaml', `name: ci
on: [push, pull_request]
permissions: { contents: read }              # mínimo por defecto
jobs:
  seguridad:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683   # v4.2.2 fijada por SHA, no por etiqueta
      - name: Secretos
        uses: gitleaks/gitleaks-action@v2          # en producción, reemplaza por el SHA del release
      - name: Dependencias y configuración (SCA + IaC)
        run: |
          curl -sSfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
          trivy fs --exit-code 1 --severity HIGH,CRITICAL .
      - name: Código (SAST)
        run: pipx run semgrep scan --config auto --error
  desplegar:
    needs: seguridad
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: produccion                   # requiere aprobación manual
    permissions: { id-token: write, contents: read }   # OIDC: sin llaves guardadas
    steps:
      - uses: aws-actions/configure-aws-credentials@v4
        with: { role-to-assume: "arn:aws:iam::123456789012:role/gha-deploy", aws-region: us-east-1 }
      - run: ./desplegar.sh`, 'Pipeline con controles de seguridad (ilustrativo)')}
        ${box('noticia', 'Ataques a la cadena de CI/CD', ul(['<b>Codecov (2021)</b>: modificaron su script de subida para robar variables de entorno (secretos) de los CI de miles de clientes durante dos meses.', '<b>CircleCI (2023)</b>: malware en la laptop de un ingeniero robó una sesión válida; la empresa pidió a todos sus clientes rotar sus secretos.', '<b>tj-actions/changed-files (marzo de 2025)</b>: una acción de GitHub usada por más de 20 000 repositorios fue modificada para imprimir secretos en los registros de los workflows. Quien fijaba por SHA no se vio afectado; quien usaba etiquetas sí.']))}
        ${box('defensa', 'Reglas de oro', ul(['Fijar acciones y dependencias por <b>hash</b>, no por etiqueta.', '<code>permissions</code> mínimos en cada workflow.', 'OIDC para nube en lugar de secretos de larga duración.', 'No ejecutar código de pull requests de forks con secretos (<code>pull_request_target</code> con cuidado).', 'Entornos protegidos con aprobación humana para producción.', 'Runners efímeros.']))}`,
        q: { p: '¿Por qué conviene fijar una GitHub Action por su hash SHA en lugar de por etiqueta (v4)?', o: ['Es más corto', 'Porque una etiqueta puede moverse a un código malicioso; un hash es inmutable', 'Por estética', 'Para que sea más rápido'], a: 1, e: 'En el caso tj-actions (2025) se movieron etiquetas a un commit malicioso; los repos fijados por SHA no ejecutaron ese código.' },
      },
      {
        id: 'do-devsecops', lvl: 3, era: 'ahora', t: 'Caja de herramientas DevSecOps y la cadena de suministro',
        html: `${table(['Práctica', 'Qué detecta', 'Herramientas abiertas', 'Comerciales'], [
          ['SAST (análisis estático)', 'Errores en tu código: inyecciones, criptografía débil', 'Semgrep, CodeQL, Bandit (Python), gosec', 'Checkmarx, Veracode, Snyk Code'],
          ['SCA (composición)', 'Dependencias con CVE conocidos o licencias problemáticas', 'OSV-Scanner, Trivy, Grype, Dependabot, pip-audit, npm audit', 'Snyk, Mend, Black Duck'],
          ['Secretos', 'Llaves y contraseñas en código', 'gitleaks, TruffleHog', 'GitGuardian, GitHub Advanced Security'],
          ['IaC', 'Configuración insegura de Terraform, Kubernetes, Docker', 'Checkov, tfsec/Trivy, KICS, kube-linter', 'Prisma Cloud, Wiz'],
          ['DAST (dinámico)', 'Vulnerabilidades en la app en ejecución', 'OWASP ZAP, Nuclei', 'Burp Suite Enterprise, Invicti'],
          ['Fuzzing', 'Entradas inesperadas que rompen el programa', 'AFL++, libFuzzer, OSS-Fuzz, Atheris', '—'],
          ['SBOM', 'Inventario de componentes', 'Syft, CycloneDX, SPDX tools', '—'],
          ['Firma y procedencia', 'Que el artefacto sea el que construiste', 'Sigstore cosign, SLSA, in-toto', '—'],
          ['Runtime', 'Comportamiento anómalo en producción', 'Falco, Tetragon', 'CrowdStrike, SentinelOne, Sysdig'],
        ])}
        ${code('bash', `syft miapp:1.0 -o cyclonedx-json > sbom.json            # generar SBOM
grype sbom:sbom.json --fail-on high                     # vulnerabilidades del SBOM
cosign sign --yes registry.empresa.com/miapp@sha256:...  # firmar la imagen (sin llaves, con OIDC)
cosign verify registry.empresa.com/miapp@sha256:... \\
  --certificate-identity-regexp "https://github.com/empresa/.*" \\
  --certificate-oidc-issuer https://token.actions.githubusercontent.com`, 'SBOM, escaneo y firma')}
        ${table(['Nivel SLSA (construcción)', 'Garantía'], [['L1', 'Existe procedencia (cómo se construyó)'], ['L2', 'Procedencia firmada por una plataforma de construcción alojada'], ['L3', 'Construcción aislada y resistente a manipulación']])}
        ${box('cruce', 'Cruce', `<p>La historia de por qué esto importa (Heartbleed, Log4Shell, xz, SolarWinds) está en ${x('historia', 'Historia')} y en la <a href="#/linea">línea de tiempo de incidentes</a>.</p>`)}`,
        q: { p: '¿Qué herramienta encuentra dependencias con vulnerabilidades conocidas?', o: ['SAST', 'SCA', 'DAST', 'Fuzzing'], a: 1, e: 'El análisis de composición de software compara tus dependencias con bases de vulnerabilidades (OSV, NVD, GitHub Advisories).' },
      },
      {
        id: 'do-sre', lvl: 3, era: 'ahora', t: 'SRE, incidentes y la lección de CrowdStrike (2024)',
        html: `<p><b>SRE</b> (Site Reliability Engineering, Google, 2003) aplica ingeniería de software a la operación: SLO, presupuestos de error, automatización y postmortems sin culpables.</p>
        ${box('noticia', '19 de julio de 2024: la mayor caída informática de la historia', '<p>Una actualización de contenido defectuosa del sensor Falcon de CrowdStrike para Windows provocó pantallas azules en unos <b>8,5 millones</b> de equipos. Se detuvieron aerolíneas, hospitales, bancos y televisoras; Delta Air Lines canceló miles de vuelos. No fue un ataque, pero tuvo el impacto de uno. Lecciones: el software de seguridad corre con máximos privilegios (en el kernel), las actualizaciones deben desplegarse <b>por etapas</b> (canarios) con posibilidad de retroceso, y la recuperación manual de miles de equipos con BitLocker exige tener las llaves de recuperación accesibles. Microsoft impulsó después que los productos de seguridad salgan del kernel.</p>')}
        ${table(['Práctica', 'Para qué'], [['Despliegue canario / por anillos', 'Publicar al 1 %, luego 10 %, luego todos, vigilando métricas'], ['Feature flags', 'Activar o desactivar funciones sin desplegar'], ['Rollback automático', 'Volver atrás si suben los errores'], ['Postmortem sin culpas', 'Aprender del sistema, no castigar personas'], ['Chaos engineering', 'Provocar fallos controlados para comprobar la resiliencia (Netflix Chaos Monkey)'], ['Runbooks', 'Procedimientos escritos para incidentes frecuentes']])}
        ${code('text', `POSTMORTEM — Caída de la API de pagos (plantilla)
Resumen: qué pasó, impacto (usuarios, duración, dinero) y estado actual.
Línea de tiempo (UTC): detección → escalamiento → mitigación → resolución.
Causa raíz y factores contribuyentes (técnicos y de proceso).
Qué salió bien / qué salió mal / dónde tuvimos suerte.
Acciones: [responsable] [fecha] [prioridad] — prevenir, detectar antes, recuperar más rápido.`, 'Plantilla de postmortem')}`,
        q: { p: '¿Qué práctica habría limitado el impacto de una actualización defectuosa como la de julio de 2024?', o: ['Publicar a todos a la vez', 'Despliegue por etapas (canarios) con monitoreo y retroceso', 'Desactivar los registros', 'Actualizar solo los viernes'], a: 1, e: 'Publicar primero a una fracción pequeña permite detectar el fallo antes de que afecte a millones.' },
      },
    ],
  });
})();
