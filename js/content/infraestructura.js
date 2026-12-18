/* Sección: Infraestructura (centros de datos, nube, IaC, identidad en la nube) */
(function () {
  const { code, box, table, cmds, cards, x, a, ul, ol, diagram, tl } = CA.H;
  CA.section({
    id: 'infraestructura', icon: '🏗️', title: 'Infraestructura y nube', short: 'Infraestructura', group: 'Sistemas', color: '#34d399',
    desc: 'Centros de datos, almacenamiento, nube pública (AWS, Azure, GCP), redes virtuales, identidad e IAM, infraestructura como código y errores de configuración que causan filtraciones.',
    lessons: [
      {
        id: 'in-dc', lvl: 1, era: 'medio', t: 'Del cuarto de servidores al centro de datos',
        html: `<p>La <b>infraestructura</b> es todo lo que hace posible que el software funcione: energía, refrigeración, cómputo, almacenamiento, red e identidad.</p>
        ${cards([['Rack', 'Armario estándar de 19 pulgadas, medido en unidades (1U = 4,45 cm).'], ['Energía', 'Dos fuentes de alimentación, UPS y generadores.'], ['Refrigeración', 'Pasillos fríos y calientes; cada vez más refrigeración líquida por la IA.'], ['Tiers (Uptime Institute)', 'Tier I a IV: de 99,671 % a 99,995 % de disponibilidad diseñada.'], ['Colocation', 'Rentas espacio en un centro de datos ajeno (Equinix, KIO, Digital Realty).'], ['Edge', 'Cómputo cerca del usuario o del dispositivo (CDN, 5G, fábricas).']])}
        ${table(['Almacenamiento', 'Qué es', 'Ejemplo'], [['DAS', 'Disco conectado directamente', 'SSD NVMe del servidor'], ['NAS', 'Almacenamiento de archivos por red (SMB/NFS)', 'Synology, TrueNAS, NetApp'], ['SAN', 'Bloques por red dedicada (iSCSI, Fibre Channel)', 'Para bases de datos y VMs'], ['Objetos', 'Archivos con metadatos vía API HTTP, escalabilidad casi infinita', 'Amazon S3, Azure Blob, MinIO'], ['RAID', 'Combinar discos para rendimiento o redundancia', 'RAID 1 (espejo), 5/6 (paridad), 10']])}
        ${box('warn', 'RAID no es copia de seguridad', '<p>RAID te protege si falla un disco, no si borras un archivo, si el ransomware lo cifra o si se quema el edificio.</p>')}
        ${box('noticia', 'La IA cambia los centros de datos', '<p>Los entrenamientos de modelos de IA requieren decenas de miles de GPU. Entre 2024 y 2026 los grandes proveedores anunciaron inversiones de cientos de miles de millones de dólares en centros de datos y contratos de energía (incluida nuclear). La seguridad física y de la cadena de suministro de hardware vuelve a ser estratégica.</p>')}`,
        q: { p: '¿Por qué RAID no sustituye a una copia de seguridad?', o: ['Porque es caro', 'Porque no protege contra borrado, ransomware o desastres del sitio', 'Porque es lento', 'Sí la sustituye'], a: 1, e: 'RAID replica al instante lo que hagas, incluido borrar o cifrar.' },
      },
      {
        id: 'in-nube', lvl: 1, era: 'ahora', t: 'La nube pública: modelos y servicios esenciales',
        html: `${table(['Modelo', 'Tú gestionas', 'Ejemplo'], [['IaaS', 'SO, apps, datos, red virtual', 'EC2, Azure VM, Compute Engine'], ['PaaS', 'Código y datos', 'App Service, Cloud Run, Elastic Beanstalk, RDS'], ['SaaS', 'Usuarios, datos y configuración', 'Microsoft 365, Google Workspace, Salesforce'], ['FaaS (serverless)', 'Funciones', 'Lambda, Azure Functions, Cloud Functions']])}
        ${table(['Necesidad', 'AWS', 'Azure', 'Google Cloud'], [
          ['Máquinas virtuales', 'EC2', 'Virtual Machines', 'Compute Engine'], ['Objetos', 'S3', 'Blob Storage', 'Cloud Storage'], ['Red virtual', 'VPC', 'VNet', 'VPC'],
          ['Identidad y permisos', 'IAM, Identity Center', 'Entra ID, RBAC', 'Cloud IAM'], ['Kubernetes', 'EKS', 'AKS', 'GKE'], ['Base de datos gestionada', 'RDS, Aurora, DynamoDB', 'Azure SQL, Cosmos DB', 'Cloud SQL, Spanner, Firestore'],
          ['Registros de auditoría', 'CloudTrail', 'Activity Log', 'Cloud Audit Logs'], ['Detección de amenazas', 'GuardDuty, Security Hub', 'Defender for Cloud, Sentinel', 'Security Command Center'],
          ['Secretos / llaves', 'Secrets Manager, KMS', 'Key Vault', 'Secret Manager, Cloud KMS'],
        ])}
        ${cards([['Región', 'Ubicación geográfica (ej. us-east-1, mx-central-1). Hay regiones en México desde 2024–2025.'], ['Zona de disponibilidad', 'Centros de datos independientes dentro de una región: despliega en al menos dos.'], ['Cuenta / suscripción / proyecto', 'Frontera de facturación y de seguridad: separa producción de desarrollo.']])}
        ${box('cruce', 'Cruce', `<p>Las redes virtuales usan las subredes de ${x('redes', 'Redes')}; los security groups son los firewalls de ${x('firewall', 'Firewall')}.</p>`)}`,
        q: { p: 'En SaaS (por ejemplo Microsoft 365), ¿qué sigue siendo responsabilidad del cliente?', o: ['Los servidores', 'El sistema operativo', 'Usuarios, configuración de seguridad y datos', 'Nada'], a: 2, e: 'MFA, permisos de compartición, retención y quién tiene acceso son configuración del cliente.' },
      },
      {
        id: 'in-iam', lvl: 2, era: 'ahora', t: 'Identidad e IAM: el nuevo perímetro',
        html: `<p>En la nube no hay "red interna" que proteger: todo es una llamada a una API autenticada. Por eso se dice que <b>la identidad es el nuevo perímetro</b>. La mayoría de incidentes en la nube empiezan con una credencial robada o un permiso excesivo.</p>
        ${code('json', `{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "SoloLeerFacturasDelBucket",
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::empresa-facturas/*",
    "Condition": { "Bool": { "aws:SecureTransport": "true" } }
  }]
}`, 'Una política IAM de mínimo privilegio (AWS)')}
        ${table(['Mala práctica', 'Mejor práctica'], [['Usar la cuenta raíz para el día a día', 'Raíz con MFA físico, guardada; usuarios federados con SSO'], ['Llaves de acceso de larga duración en código o laptops', 'Roles con credenciales temporales; OIDC para CI/CD'], ['"Action": "*" y "Resource": "*"', 'Permisos mínimos, revisados con IAM Access Analyzer'], ['Cuentas compartidas', 'Una identidad por persona y por servicio'], ['MFA por SMS', 'Passkeys / FIDO2 resistentes a phishing']])}
        ${box('noticia', 'Snowflake (2024): sin MFA, sin perímetro', '<p>Atacantes usaron credenciales robadas por malware "infostealer" de computadoras de empleados y contratistas para entrar en cuentas de clientes de Snowflake que no tenían MFA. Se extrajeron datos de unas 160 organizaciones, entre ellas AT&amp;T y Ticketmaster. Snowflake no fue "hackeado" en su plataforma: fue un problema de identidad. Después obligó a usar MFA.</p>')}
        ${box('noticia', 'Tokens OAuth robados (2025)', '<p>En agosto de 2025, atacantes robaron tokens OAuth de la integración de chat Salesloft Drift y los usaron para extraer datos de cientos de instancias de Salesforce de empresas, incluidas varias de ciberseguridad. Lección: las integraciones entre aplicaciones SaaS son identidades con permisos y hay que inventariarlas y vigilarlas.</p>')}
        ${box('defensa', 'Higiene de identidad', ul(['SSO central + MFA resistente a phishing para todas las personas.', 'Credenciales temporales y rotación automática.', 'Revisiones de acceso trimestrales; quitar cuentas huérfanas.', 'Acceso privilegiado "justo a tiempo" (PIM/PAM).', 'Detección de inicios de sesión imposibles (dos países en minutos) y de uso de tokens desde IP nuevas.']))}`,
        q: { p: '¿Por qué se dice que la identidad es el nuevo perímetro?', o: ['Porque ya no hay firewalls', 'Porque en la nube todo acceso es una API autenticada; quien tiene la credencial tiene el acceso', 'Porque es más barato', 'Por moda'], a: 1, e: 'Una credencial válida con permisos amplios atraviesa cualquier control de red.' },
      },
      {
        id: 'in-misconfig', lvl: 2, t: 'Errores de configuración que causan filtraciones',
        html: `<p>Gartner llegó a estimar que la gran mayoría de fallas de seguridad en la nube son culpa del cliente. Los errores se repiten:</p>
        ${table(['Error', 'Consecuencia', 'Caso conocido'], [
          ['Bucket de almacenamiento público', 'Cualquiera descarga los archivos', 'Decenas de filtraciones de datos de votantes, clientes y militares (2017–2024)'],
          ['Metadatos de instancia accesibles por SSRF', 'Robo de credenciales del rol de la máquina', 'Capital One 2019: ~106 millones de personas afectadas por un WAF mal configurado'],
          ['Base de datos con IP pública y sin contraseña', 'Borrado y extorsión automatizados', 'Olas contra MongoDB/Elasticsearch'],
          ['Secretos en repositorios públicos', 'Bots los encuentran en minutos y crean recursos para minar criptomonedas', 'Casos diarios; GitHub ahora bloquea por defecto el push de secretos detectados'],
          ['Registro de auditoría desactivado', 'No se puede investigar', '—'],
          ['Token de almacenamiento con permisos excesivos', 'Exposición masiva', 'Microsoft AI 2023: un enlace SAS compartido en GitHub exponía 38 TB internos'],
        ])}
        ${code('bash', `# AWS: impedir buckets públicos en toda la cuenta
aws s3control put-public-access-block --account-id 123456789012 \\
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
# Forzar IMDSv2 (mitiga robo de credenciales vía SSRF)
aws ec2 modify-instance-metadata-options --instance-id i-0abc --http-tokens required
# Auditoría de postura con herramientas abiertas
prowler aws --compliance cis_3.0_aws      # también: ScoutSuite, Steampipe, Trivy`, 'Prevenir y auditar')}
        ${box('defensa', 'CSPM y CNAPP', '<p>Las plataformas de gestión de postura (CSPM) revisan continuamente la configuración contra buenas prácticas (CIS) y alertan de buckets públicos, puertos abiertos o MFA desactivada. Las CNAPP (Wiz, Prisma Cloud, Defender for Cloud) unen postura, vulnerabilidades, identidad y protección en tiempo de ejecución, y muestran "rutas de ataque": por ejemplo, una VM expuesta con una vulnerabilidad crítica y un rol con acceso a datos sensibles.</p>')}`,
        q: { p: 'En el caso de Capital One (2019), ¿qué permitió robar credenciales de la nube?', o: ['Un correo de phishing', 'Una SSRF que alcanzó el servicio de metadatos de la instancia', 'Un USB infectado', 'Un DDoS'], a: 1, e: 'Una configuración del WAF permitió hacer peticiones al servicio de metadatos y obtener credenciales del rol. IMDSv2 se diseñó para mitigar esto.' },
      },
      {
        id: 'in-iac', lvl: 2, era: 'ahora', t: 'Infraestructura como código: Terraform y Ansible',
        html: `<p><b>IaC</b> = describir la infraestructura en archivos de texto versionados en Git. Ventajas: repetible, revisable, auditable y reconstruible en minutos tras un desastre.</p>
        ${table(['Herramienta', 'Tipo', 'Para qué'], [['Terraform / OpenTofu', 'Declarativa, multi-nube', 'Crear redes, VMs, bases de datos, DNS, permisos'], ['Pulumi', 'IaC con lenguajes de programación', 'Lo mismo con Python, TypeScript, Go'], ['CloudFormation / Bicep', 'Nativas de AWS / Azure', '—'], ['Ansible', 'Gestión de configuración, sin agente (SSH)', 'Instalar paquetes, aplicar hardening, desplegar en servidores'], ['Packer', 'Imágenes', 'Crear imágenes de VM "doradas" ya endurecidas']])}
        ${code('hcl', `terraform {
  required_providers { aws = { source = "hashicorp/aws", version = "~> 5.0" } }
  backend "s3" { bucket = "tf-estado-empresa", key = "prod/red.tfstate", region = "us-east-1", encrypt = true }
}
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags = { Name = "prod" }
}
resource "aws_subnet" "privada_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.1.0/24"
  availability_zone = "us-east-1a"
}
resource "aws_s3_bucket" "logs" { bucket = "empresa-logs-prod" }
resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`, 'Terraform: red y bucket privado')}
        ${code('bash', `terraform init && terraform fmt && terraform validate
terraform plan -out plan.tfplan      # ver qué cambiaría (¡revísalo siempre!)
terraform apply plan.tfplan
checkov -d .                          # escanear errores de seguridad en el código IaC
trivy config .`, 'Flujo de trabajo')}
        ${code('yaml', `# hardening.yml — aplica lo básico a todos los servidores del inventario
- hosts: linux
  become: true
  tasks:
    - name: Paquetes actualizados
      ansible.builtin.apt: { update_cache: true, upgrade: dist }
    - name: SSH sin contraseña ni root
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config.d/50-seguro.conf
        create: true
        line: "{{ item }}"
      loop: ["PermitRootLogin no", "PasswordAuthentication no"]
      notify: recargar ssh
    - name: UFW activo y denegando entrante
      community.general.ufw: { state: enabled, policy: deny, direction: incoming }
  handlers:
    - name: recargar ssh
      ansible.builtin.service: { name: ssh, state: reloaded }`, 'Ansible: hardening en 1 o en 1 000 servidores')}
        ${box('warn', 'El archivo de estado es un secreto', '<p>El <code>terraform.tfstate</code> puede contener contraseñas y llaves en texto claro. Guárdalo en un backend remoto cifrado con acceso restringido y nunca lo subas a Git.</p>')}`,
        q: { p: '¿Qué comando de Terraform muestra los cambios antes de aplicarlos?', o: ['terraform destroy', 'terraform plan', 'terraform fmt', 'terraform login'], a: 1, e: 'plan calcula la diferencia entre el código y la realidad; revisarlo evita borrar recursos por error.' },
      },
      {
        id: 'in-red-nube', lvl: 3, t: 'Diseño de red en la nube y zonas de aterrizaje',
        html: `${diagram(`                       ┌──────────── Cuenta de seguridad (logs, GuardDuty, SIEM)
Organización ──────────┼──────────── Cuenta de red (Transit Gateway, firewall central, DNS)
 (SCP / políticas)     ├──────────── Cuenta prod  ── VPC 10.10.0.0/16
                       │                ├─ Subred pública  (ALB, NAT)      AZ-a / AZ-b
                       │                ├─ Subred privada  (apps, EKS)     AZ-a / AZ-b
                       │                └─ Subred de datos (RDS, sin ruta a internet)
                       └──────────── Cuenta dev   ── VPC 10.20.0.0/16 (sin conexión a prod)`, 'Zona de aterrizaje (landing zone) multicuenta')}
        ${ul(['<b>Separación por cuentas</b>: el límite más fuerte en la nube. Si comprometen desarrollo, no alcanzan producción.', '<b>Políticas a nivel de organización</b> (SCP en AWS, Azure Policy, Org Policies en GCP): prohibir desactivar CloudTrail, crear recursos fuera de regiones aprobadas o hacer buckets públicos.', '<b>Subredes por capa</b>: pública solo para balanceadores; apps y datos en privadas.', '<b>Endpoints privados</b> (PrivateLink): acceder a servicios del proveedor sin pasar por internet.', '<b>Registros centralizados e inmutables</b> en una cuenta de seguridad aparte.', '<b>Sin llaves de acceso</b>: SSO para personas y roles federados para máquinas.'])}
        ${box('cruce', 'Cruce', `<p>Este es el patrón de "defensa en profundidad" y "segmentación" de ${x('arquitectura', 'Arquitectura')}, aplicado a la nube. La guía de referencia gratuita es el <b>AWS Security Reference Architecture</b>, el <b>Microsoft Cloud Adoption Framework</b> y los CIS Benchmarks de cada nube.</p>`)}`,
        q: { p: '¿Cuál es el límite de aislamiento más fuerte entre entornos en la nube?', o: ['Una etiqueta', 'Cuentas/suscripciones separadas', 'Un nombre distinto', 'Otra zona horaria'], a: 1, e: 'Las cuentas separan identidad, facturación y recursos; los permisos no cruzan sin una relación de confianza explícita.' },
      },
      {
        id: 'in-detect', lvl: 3, era: 'ahora', t: 'Detección y respuesta en la nube',
        html: `<p>En la nube, la evidencia está en los <b>registros de la API de control</b>: quién creó, borró o cambió qué, desde dónde y con qué identidad.</p>
        ${table(['Señal sospechosa', 'Por qué'], [['DeleteTrail / StopLogging / desactivar Defender', 'El atacante borra huellas'], ['CreateAccessKey para otro usuario', 'Persistencia'], ['Uso de credenciales de un rol desde fuera de la nube', 'Credenciales robadas de una instancia'], ['Muchas llamadas List/Describe/Get en poco tiempo', 'Reconocimiento'], ['Instancias GPU nuevas en regiones que no usas', 'Criptominería con tu factura'], ['GetObject masivo / snapshots compartidos con otra cuenta', 'Exfiltración'], ['Inicio de sesión de la cuenta raíz', 'Casi nunca debería ocurrir']])}
        ${code('bash', `# ¿Quién desactivó el registro de auditoría en los últimos 7 días?
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=StopLogging \\
  --start-time $(date -u -d '7 days ago' +%FT%TZ) --query 'Events[].{t:EventTime,u:Username}'
# ¿Qué llaves de acceso no se han rotado en 90 días?
aws iam generate-credential-report >/dev/null; sleep 5
aws iam get-credential-report --query Content --output text | base64 -d | cut -d, -f1,9,10 | column -t -s,`, 'Consultas útiles (AWS CLI)')}
        ${box('defensa', 'Respuesta a incidentes en la nube', ol(['Revocar sesiones y llaves comprometidas (no solo cambiar la contraseña).', 'Aislar recursos con un security group sin reglas, sin borrarlos (evidencia).', 'Tomar snapshots de discos para forense.', 'Revisar qué hizo la identidad: CloudTrail / Activity Log.', 'Buscar persistencia: usuarios, llaves, roles, funciones Lambda o reglas nuevas.', 'Restaurar desde IaC limpio.']))}`,
        q: { p: '¿Qué evento en los registros de la nube debería disparar una alerta inmediata?', o: ['Leer un archivo propio', 'Que alguien desactive el registro de auditoría', 'Un inicio de sesión normal', 'Consultar la factura'], a: 1, e: 'Desactivar CloudTrail o equivalentes es una técnica clásica para ocultar el resto del ataque.' },
      },
    ],
  });
})();
