/* Recursos, certificaciones y textos de la ruta de aprendizaje */
(function () {
  const { box, table, ul, ol, a } = CA.H;

  CA.routeOrder = ['bases', 'historia', 'redes', 'linux', 'python', 'servidores', 'firewall', 'ciberseguridad', 'infraestructura', 'arquitectura', 'devops', 'osint', 'iot', 'blockchain', 'darkweb', 'cuantica', 'ia'];

  CA.routeIntro = `<p class="lead">Una curva larga pero ordenada: cada fase recorre todas las secciones en su nivel, para que los conceptos se crucen (las redes explican el firewall, el firewall protege los servidores Linux, los servidores corren en la nube que DevOps automatiza…). Marca cada lección como leída y vuelve aquí para ver tu avance.</p>
    ${table(['Fase', 'Duración orientativa (5–8 h/semana)', 'Al terminar podrás…'], [
      ['1 · Cimientos (básico)', '2–3 meses', 'Moverte con soltura en Linux, entender cómo viaja un paquete, leer un script de Python, explicar los ataques más comunes y protegerte a ti mismo'],
      ['2 · Oficio (intermedio)', '4–6 meses', 'Montar y endurecer un servidor, escribir reglas de firewall, analizar registros, usar Docker, hacer OSINT de tu organización, presentar Security+ / eJPT'],
      ['3 · Especialista (experto)', '6–12 meses', 'Diseñar arquitecturas seguras, responder incidentes, automatizar detecciones, auditar la nube y contratos, construir proyectos de IA para seguridad'],
    ])}
    ${box('tip', 'Método semanal recomendado', ul(['2 sesiones de lectura (2–3 lecciones cada una) con sus preguntas.', '1 sesión de laboratorio: los de esta página o los de Python.', '1 sesión de práctica externa: OverTheWire, TryHackMe, picoCTF.', 'Toma notas en tu propio repositorio de GitHub: se convierte en tu portafolio.']))}`;

  CA.routeOutro = `<h2>🎯 Especialízate después de la fase 3</h2>
    ${table(['Camino', 'Secciones clave', 'Certificaciones / práctica', 'Puestos'], [
      ['Defensa / SOC (blue team)', 'Ciberseguridad, Linux, Python, Firewall', 'CySA+, BTL1, HTB CDSA, Splunk/Microsoft SC-200; LetsDefend, CyberDefenders', 'Analista SOC, ingeniero de detección, respuesta a incidentes'],
      ['Ofensiva (red team)', 'Redes, Linux, Servidores, Ciberseguridad', 'eJPT → PenTest+ / CPTS → OSCP; Hack The Box, bug bounty', 'Pentester, red teamer, investigador de vulnerabilidades'],
      ['Nube y DevSecOps', 'Infraestructura, DevOps, Arquitectura', 'AWS/Azure/GCP Security, CKA/CKS, Terraform Associate', 'Ingeniero de seguridad en la nube, DevSecOps, SRE'],
      ['Arquitectura y gobierno', 'Arquitectura, Infraestructura, Ciberseguridad', 'CISSP, CISM, ISO 27001 Lead Implementer/Auditor', 'Arquitecto de seguridad, CISO, auditor'],
      ['OT / IoT', 'IoT, Redes, Firewall', 'GICSP, ISA/IEC 62443', 'Seguridad industrial, seguridad de producto'],
      ['Inteligencia y OSINT', 'OSINT, Red oscura, Blockchain', 'SANS FOR578/FOR589, cursos de Bellingcat; Trace Labs', 'Analista CTI, investigador, fraude'],
      ['IA y seguridad', 'IA aplicada, Python', 'Proyectos propios, cursos de Hugging Face, OWASP LLM Top 10', 'Ingeniero de ML para seguridad, seguridad de IA'],
    ])}`;

  CA.resourcesIntro = box('info', 'Criterio de selección', '<p>Solo recursos vigentes y reconocidos. Los marcados como gratuitos lo eran al momento de escribir esto; algunos tienen niveles de pago opcionales.</p>');

  CA.resources.push(
    { cat: '🧪 Practicar legalmente (laboratorios y CTF)', items: [
      ['OverTheWire', 'https://overthewire.org/wargames/', 'Bandit (Linux), Natas (web), Leviathan… Gratis.'],
      ['TryHackMe', 'https://tryhackme.com', 'Rutas guiadas desde cero con máquinas en el navegador.'],
      ['Hack The Box', 'https://www.hackthebox.com', 'Máquinas realistas, Academy y certificaciones prácticas.'],
      ['picoCTF', 'https://picoctf.org', 'CTF educativo de Carnegie Mellon, permanente y gratuito.'],
      ['PortSwigger Web Security Academy', 'https://portswigger.net/web-security', 'La mejor formación gratuita en seguridad web, con laboratorios.'],
      ['OWASP Juice Shop', 'https://owasp.org/www-project-juice-shop/', 'Tienda vulnerable a propósito para practicar en local.'],
      ['LetsDefend', 'https://letsdefend.io', 'Simulador de SOC: alertas y casos reales.'],
      ['CyberDefenders', 'https://cyberdefenders.org', 'Retos de blue team, forense y análisis de tráfico.'],
      ['SadServers', 'https://sadservers.com', 'Servidores Linux rotos que debes arreglar.'],
      ['Ethernaut', 'https://ethernaut.openzeppelin.com', 'Retos de seguridad de contratos inteligentes.'],
    ] },
    { cat: '📚 Aprender (gratuito)', items: [
      ['Linux Journey', 'https://linuxjourney.com', 'Linux ordenado de cero.'],
      ['Professor Messer', 'https://www.professormesser.com', 'Cursos en video gratuitos para A+, Network+ y Security+.'],
      ['MITRE ATT&CK', 'https://attack.mitre.org', 'Tácticas y técnicas de atacantes.'],
      ['OWASP', 'https://owasp.org', 'Top 10, cheat sheets, guías de pruebas.'],
      ['CISA', 'https://www.cisa.gov', 'Alertas, catálogo KEV y guías #StopRansomware.'],
      ['INCIBE', 'https://www.incibe.es', 'Instituto Nacional de Ciberseguridad de España: guías y formación en español.'],
      ['Hugging Face Learn', 'https://huggingface.co/learn', 'Cursos de transformers, audio, visión y agentes.'],
      ['fast.ai', 'https://course.fast.ai', 'Deep learning práctico.'],
      ['EFF Surveillance Self-Defense', 'https://ssd.eff.org/es', 'Privacidad y seguridad digital personal, en español.'],
      ['Bellingcat', 'https://www.bellingcat.com', 'Investigación con fuentes abiertas y su guía de herramientas.'],
    ] },
    { cat: '📰 Mantenerse al día', items: [
      ['Krebs on Security', 'https://krebsonsecurity.com', 'Periodismo de investigación sobre cibercrimen.'],
      ['The Record', 'https://therecord.media', 'Noticias de ciberseguridad (Recorded Future News).'],
      ['BleepingComputer', 'https://www.bleepingcomputer.com', 'Ransomware, vulnerabilidades y malware al día.'],
      ['Risky Business', 'https://risky.biz', 'Podcast semanal de referencia.'],
      ['Darknet Diaries', 'https://darknetdiaries.com', 'Podcast narrativo sobre historias reales de hackeos.'],
      ['Una al Día (Hispasec)', 'https://unaaldia.hispasec.com', 'Noticias de seguridad en español desde 1998.'],
      ['Verizon DBIR', 'https://www.verizon.com/business/resources/reports/dbir/', 'Informe anual de brechas con datos reales.'],
    ] },
    { cat: '🛠️ Herramientas citadas', items: [
      ['Nmap', 'https://nmap.org', 'Exploración de redes.'],
      ['Wireshark', 'https://www.wireshark.org', 'Análisis de tráfico.'],
      ['Kali Linux', 'https://www.kali.org', 'Distribución para pruebas de seguridad.'],
      ['Security Onion', 'https://securityonionsolutions.com', 'Plataforma abierta de monitoreo y SOC.'],
      ['Wazuh', 'https://wazuh.com', 'SIEM/XDR abierto.'],
      ['Ghidra', 'https://ghidra-sre.org', 'Ingeniería inversa (NSA, abierto).'],
      ['CyberChef', 'https://gchq.github.io/CyberChef/', '"Navaja suiza" para codificar, decodificar y analizar datos.'],
      ['Sigma', 'https://sigmahq.io', 'Reglas de detección genéricas.'],
      ['Trivy', 'https://trivy.dev', 'Escáner de vulnerabilidades y configuraciones.'],
      ['Semgrep', 'https://semgrep.dev', 'Análisis estático de código.'],
    ] },
    { cat: '🎓 Certificaciones (de inicial a avanzado)', html: table(['Nivel', 'Certificación', 'Organismo', 'Enfoque'], [
      ['Inicial', 'Google Cybersecurity Certificate', 'Google / Coursera', 'Introducción práctica, SIEM, Python, Linux'],
      ['Inicial', 'ISC2 Certified in Cybersecurity (CC)', 'ISC2', 'Fundamentos; con opción de formación gratuita'],
      ['Inicial', 'CompTIA Network+ / Security+', 'CompTIA', 'Redes / fundamentos de seguridad; muy pedidas en empleos'],
      ['Inicial', 'eJPT', 'INE', 'Pentesting práctico inicial'],
      ['Intermedio', 'CompTIA CySA+ / PenTest+', 'CompTIA', 'Análisis de SOC / pruebas de penetración'],
      ['Intermedio', 'BTL1', 'Security Blue Team', 'SOC práctico'],
      ['Intermedio', 'CKA / CKS', 'CNCF / Linux Foundation', 'Kubernetes / seguridad de Kubernetes'],
      ['Intermedio', 'AWS Certified Security – Specialty / Azure SC-200 / AZ-500', 'AWS / Microsoft', 'Seguridad en la nube y SOC con Microsoft'],
      ['Avanzado', 'OSCP', 'OffSec', 'Pentest práctico de referencia'],
      ['Avanzado', 'HTB CPTS / CDSA', 'Hack The Box', 'Pentest / análisis de defensa muy prácticos'],
      ['Avanzado', 'GIAC (GCIH, GCFA, GREM…)', 'SANS / GIAC', 'Respuesta a incidentes, forense, malware'],
      ['Gestión', 'CISSP / CISM', 'ISC2 / ISACA', 'Gestión, arquitectura y gobierno'],
    ]) },
  );
})();
