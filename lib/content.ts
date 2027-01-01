import techRidersTalks from "../content/tech-riders-talks.json" with { type: "json" };

export const navigation = [
  { label: "Sobre mí", id: "sobre-mi" },
  { label: "Sesiones", id: "sesiones" },
  { label: "Proyectos", id: "proyectos" },
  { label: "Contenido", id: "contenido" },
  { label: "Comunidad", id: "comunidad" },
] as const;

export const placeholders = {
  biography: "[Añadir biografía profesional verificada]",
  portrait: "[Añadir retrato, solo si se facilita y aprueba]",
  project: "[Añadir proyecto seleccionado y evidencia]",
  resource: "[Añadir artículo/caso/recurso cuando exista]",
  contact: "[Añadir vía de contacto profesional]",
} as const;

type Channel = {
  name: "LinkedIn" | "GitHub" | "YouTube" | "Instagram" | "TikTok" | "X";
  purpose: string;
  placeholder: string;
  url?: string;
};

export const channels: readonly Channel[] = [
  { name: "LinkedIn", purpose: "La conversación profesional.", placeholder: "[Añadir URL de LinkedIn]", url: "https://www.linkedin.com/in/shierroc/" },
  { name: "GitHub", purpose: "Código, herramientas y repositorios.", placeholder: "[Añadir URL de GitHub]", url: "https://github.com/Sertxito" },
  { name: "YouTube", purpose: "Canal personal de Sertxito.", placeholder: "[Añadir URL de YouTube]", url: "https://www.youtube.com/@sertxito" },
  { name: "Instagram", purpose: "Tecnología, comunidad y momentos personales.", placeholder: "[Añadir URL de Instagram]", url: "https://www.instagram.com/sertxito/" },
  { name: "TikTok", purpose: "Otras puertas de entrada.", placeholder: "[Añadir URL de TikTok]", url: "https://www.tiktok.com/@sertxito" },
  { name: "X", purpose: "Ideas y enlaces seleccionados.", placeholder: "[Añadir URL de X]", url: "https://x.com/Sertxito" },
];

export const profile = {
  role: "Consultor Full Stack en Avanade",
  location: "Madrid",
  description: "Me gusta cacharrear, construir cosas que tengan sentido y compartir lo que aprendo por el camino.",
  introduction: [
    "Más de 10 años entre código, arquitectura y nube, sobre todo con .NET y Azure.",
    "Menos perseguir lo último y más entender el problema: #NosPaganPorPensar.",
    "Consultor en Avanade, Staff Lead de Tech Riders y aprendiz a tiempo completo.",
    "Construyo, comparto y acompaño a quienes empiezan.\nPorque la tecnología va de personas.",
  ],
  biography: [
    "Soy Guayekano, mitad guadarrameño y mitad vallecano. Vamos, que vivo entre Guadarrama, calidad cercana, y esas casas tras el Bulevar de las que habla Duro Galván.",
    "Siempre digo que trabajo en tecnología porque no pagan por conocer personas. La suerte es que se me da bien: me gusta resolver problemas, entender cómo funcionan las cosas, romper alguna por el camino y buscar la forma de volver a montarla un poco mejor.",
    "Y claro, como además tengo la mala costumbre de compartir lo que aprendo en comunidad, dar ponencias, montar cosas y meterme en todos los fregados posibles, al final termino conociendo a un montón de gente.",
    "Así que… ¿me están pagando por conocer personas?",
    "No. #NosPaganPorPensar.",
    "Pero si mientras pensamos, construimos y resolvemos problemas podemos rodearnos de personas maravillosas, mucho mejor 🫶",
    "Cuando consigo despegarme del ordenador, soy de montaña, viajar, festivales, una cerveza con amigos y cualquier plan que empiece con “vamos a…” y tenga bastantes posibilidades de acabar en una buena historia.",
    "Tampoco soy demasiado de correr para llegar. Prefiero disfrutar del viaje, perderme un poco de vez en cuando y ver quién aparece por el camino. Porque, como dicen La Pegatina, “lo bonito del camino es el camino y no el destino”.",
    "Y quizá por eso, si miro hacia atrás, lo mejor que me ha dado la tecnología nunca ha sido una tecnología. Han sido todas esas personas que me he ido encontrando por el camino.",
    "Y al final, sea en Guadarrama o cantando en Payaso Fofó, solo queda decirlo como Celtas Cortos...",
    "Nos vemos en los bares.",
  ],
  sourceUrl: "https://sessionize.com/sertxito/",
  contactUrl: "https://www.linkedin.com/in/shierroc/",
} as const;

export const credentials = {
  transcriptUrl: "https://learn.microsoft.com/es-es/users/sergiohierro/transcript/d5e11cyz8lreyqy?tab=credentials-tab",
  certifications: [
    { title: "SQL AI Developer Associate", issuer: "Microsoft Certified", image: "/images/microsoft-associate.svg", href: "https://learn.microsoft.com/es-es/users/sergiohierro/credentials/923234ac896e504" },
    { title: "Azure AI Cloud Developer Associate", issuer: "Microsoft Certified", image: "/images/microsoft-associate.svg", href: "https://learn.microsoft.com/es-es/users/sergiohierro/credentials/b38abadab9473201" },
    { title: "GitHub Copilot", issuer: "GitHub Certification", image: "/images/github-copilot-certification.svg", href: "https://learn.microsoft.com/es-es/users/SergioHierro/credentials/AA7B1A7DE34AF2C5" },
    { title: "Azure AI Engineer Associate", issuer: "Microsoft Certified", image: "/images/microsoft-associate.svg", href: "https://learn.microsoft.com/es-es/users/SergioHierro/credentials/3DA3402BB8739C1A" },
    { title: "Azure Developer Associate", issuer: "Microsoft Certified", image: "/images/microsoft-associate.svg", href: "https://learn.microsoft.com/es-es/users/SergioHierro/credentials/33E0A17F24046881" },
    { title: "DevOps Engineer Expert", issuer: "Microsoft Certified", image: "/images/microsoft-expert.svg", href: "https://learn.microsoft.com/es-es/users/SergioHierro/credentials/58F88B17E8A53244" },
  ],
  earlier: [
    { title: "Microsoft Certified Solutions Developer: Web Applications", image: "/images/microsoft-mcsd.svg" },
    { title: "MCSA: Web Applications", image: "/images/credly-mcsa.png" },
    { title: "MCSD: App Builder", image: "/images/credly-mcsd.png" },
    { title: "Microsoft Specialist: Programming in HTML5 with JavaScript and CSS3", image: "/images/microsoft-general.svg" },
    { title: "Microsoft Certified Professional", image: "/images/microsoft-general.svg" },
  ],
  historical: "Azure IoT Developer Specialty",
  additional: [
    { title: "Experto en Infraestructuras Inteligentes: Smart Cities", issuer: "Certificación", image: "/images/smart-cities-expert.png", href: "/images/smart-cities-certificate.png", label: "Ver credencial" },
    { title: "Exponential Leaders", issuer: "thePower", image: "/images/thepower.png", href: "https://verified.sertifier.com/es/verify/12785031613407/", label: "Ver credencial", description: "Programa completado en abril de 2024." },
    { title: "Green Software for Practitioners · LFC131", issuer: "Linux Foundation", image: "/images/green-software-certificate.png", href: "https://ti-user-certificates.s3.amazonaws.com/e0df7fbf-a057-42af-8a1f-590912be5460/0627ad5d-96fa-44b4-9656-7947d4d86a09-sergio-hierro-c611d355-58cb-4893-8b7f-8a2a1b83da18-certificate.pdf", label: "Ver credencial", description: "Curso completado en enero de 2025." },
    { title: "Scrum Fundamentals Certified · SFC", issuer: "SCRUMstudy", image: "/images/scrum-sfc.png", href: "https://www.scrumstudy.com/certification/verify?type=SFC&number=885541", label: "Ver credencial", description: "Certificación obtenida en noviembre de 2021, sin caducidad." },
  ],
} as const;

export const projects = [
  {
    title: "MCP Efficiency Engine",
    category: "Proyecto estrella",
    description: "Harness local-first que adapta GitHub Copilot al repositorio: contexto, especialistas, especificaciones, permisos, verificación y evidencia, con aprobación para acciones sensibles. Funciona en proyectos nuevos y existentes (greenfield y brownfield).",
    href: "https://github.com/Sertxito/mcp-efficiency-engine",
  },
  {
    title: "Architect Forensics Expert",
    category: "Boost",
    description: "Agentes y skills para reconstruir la arquitectura de sistemas heredados, conectar evidencias y priorizar decisiones de evolución con contexto. Se instala solo con npx boost-architect-forensics-expert.",
    href: "https://github.com/Sertxito/boost_architect-forensics-expert",
  },
  {
    title: "boost-backend",
    category: "Boost",
    description: "Agentes, skills e instrucciones de Copilot para backend: arquitectura, APIs, seguridad, rendimiento, refactorización y pruebas. Se instala solo con npx boost-backend, sin pisar lo que ya tengas.",
    href: "https://github.com/Sertxito/boost_backend",
  },
  {
    title: "boost-frontend",
    category: "Boost",
    description: "Agentes, skills e instrucciones para Angular, React y microfrontends, con foco en arquitectura, accesibilidad, rendimiento y calidad. Se instala solo con npx boost-frontend.",
    href: "https://github.com/Sertxito/boost_frontend",
  },
  {
    title: "boost-cloud",
    category: "Boost",
    description: "Capacidades para arquitectura, operaciones, seguridad y DevOps en Azure y AWS, organizadas por proveedor y temas transversales como recuperación ante desastres. Se instala solo con npx boost-cloud.",
    href: "https://github.com/Sertxito/boost_cloud",
  },
  {
    title: "boost-dba",
    category: "Boost",
    description: "Kit para analizar y modernizar SQL Server heredado: dependencias, rendimiento y mantenimiento, con anonimización y plantillas de diagnóstico. Se instala solo con npx boost-dba.",
    href: "https://github.com/Sertxito/boost_DBA",
  },
  {
    title: "boost-uxdesign",
    category: "Boost",
    description: "UX/UI con intención para GitHub Copilot: agentes y skills que convierten criterios de accesibilidad, diseño y experiencia en prácticas reutilizables. Se instala solo con npx boost-uxdesign.",
    href: "https://github.com/Sertxito/boost_design-UX-with-Intent",
  },
  {
    title: "boost-rag-azure",
    category: "Boost",
    description: "Framework para montar un RAG en Azure: 8 agentes y 15 skills, onboarding guiado, costes controlados y telemetría. Se instala solo con npx boost-rag-azure.",
    href: "https://github.com/Sertxito/boost_RAG-Azure",
  },
  {
    title: "boost-iot-edge",
    category: "Boost",
    description: "Pipeline IoT Edge que normaliza mensajes MQTT y decide cerca del dispositivo antes de enviar telemetría a IoT Hub, con contenedores y guías de despliegue. Se instala solo con npx boost-iot-edge.",
    href: "https://github.com/Sertxito/boost_azure-iot-edge",
  },
  {
    title: "RAG Azure Builder para Spec Kit",
    category: "Extensión destacada",
    description: "Extensión de Spec Kit integrada en el catálogo comunitario oficial. Aplica la metodología Spec-Driven Development para guiar la configuración, infraestructura, indexación y chat de un RAG en Azure, con controles de coste y observabilidad.",
    href: "https://github.com/Sertxito/spec-kit-extension-rag-azure-builder",
  },
  {
    title: "NetCoreConf 2026: Tu API ya no la van a consumir personas",
    category: "Demo",
    description: "Demos de Netcoreconf 2026 que comparan una API REST y herramientas MCP con Copilot; ambas comparten casos de uso y SQLite, con observabilidad en Aspire.",
    href: "https://github.com/Sertxito/netcoreconf2026",
  },
  {
    title: "Microsoft Live: búsqueda de tutoriales",
    category: "Demo",
    description: "Tres demos de búsqueda con .NET y Azure AI Search: API REST, herramienta MCP para Postman y una integración con Copilot Studio, cuyo uso depende de las políticas DLP del entorno.",
    href: "https://github.com/Sertxito/microsoft-live",
  },
  {
    title: "Christmas Power Data Platform 2026: Science Activity Agent",
    category: "Demo",
    description: "Generación de actividades científicas a partir de un catálogo revisado, con un agente de Microsoft Agent Framework, Azure AI Search, Azure OpenAI y observabilidad con OpenTelemetry en Aspire. Es una demo técnica.",
    href: "https://github.com/Sertxito/christmas-power-data-platform-2026",
  },
] as const;

export const talks = [
  { title: "Encontré el experimento perfecto. ¿Y ahora qué?", description: "Un agente reutiliza un catálogo científico indexado en Azure AI Search para preparar propuestas de actividad, con trazas en tiempo real en OpenTelemetry y Aspire Dashboard.", href: "https://sessionize.com/s/sertxito/encontre-el-experimento-perfecto.-y-ahora-que/194660" },
  { title: "Integrando agentes en sistemas empresariales", description: "Demo en directo: agentes consultan sistemas existentes y se integran en procesos de negocio, con patrones y decisiones de arquitectura.", href: "https://sessionize.com/s/sertxito/integrando-agentes-en-sistemas-empresariales/193351" },
  { title: "Tu API ya no la van a consumir personas", description: "Evolución de una API ASP.NET Core para agentes: diseño, contratos, seguridad, observabilidad y el papel de MCP.", href: "https://sessionize.com/s/sertxito/tu-api-ya-no-la-van-a-consumir-personas/190463" },
  { title: "RAGs y agentes sin arruinarte", description: "Cuándo elegir una solución sencilla, RAG o agentes, equilibrando valor, coste, latencia y mantenimiento.", href: "https://sessionize.com/s/sertxito/rags-y-agentes-sin-arruinarte/176684" },
  { title: "DB Boost: rompiendo la dependencia de SQL legacy", description: "IA y agentes para mapear dependencias SQL Server, analizar impactos y documentar sistemas heredados sin tocar producción a ciegas.", href: "https://sessionize.com/s/sertxito/db-boost-rompiendo-la-dependencia-de-sql-legacy/176683" },
  { title: "De boost a boss", description: "Agents, instructions y skills de GitHub Copilot aplicados a un proyecto real para generar código y automatizar partes del desarrollo.", href: "https://sessionize.com/s/sertxito/de-boost-a-boss/170849" },
  { title: "Smart City AI: decisiones inteligentes en tiempo real", description: "Una demo combina telemetría urbana, gemelos digitales y agentes para generar alertas y recomendaciones en tiempo real.", href: "https://sessionize.com/s/sertxito/smart-city-ai-decisiones-inteligentes-en-tiempo-re/166516" },
  { title: "MCP-FIRST Architecture", description: "Un agente, un MCP Server y Azure Functions coordinan microservicios y ejecutan acciones reales en una arquitectura replicable.", href: "https://sessionize.com/s/sertxito/mcp-first-architecture/166515" },
  { title: "Diseñando plataformas IoT para Smart Cities con Azure", description: "Diseño de telemetría urbana en Azure: ingesta, procesamiento en tiempo real, almacenamiento histórico y visualización.", href: "https://sessionize.com/s/sertxito/disenando-plataformas-iot-para-smart-cities-con-az/166514" },
  { title: "Datos que mueven ciudades", description: "Datos e IA aplicados a movilidad, energía y seguridad urbanas, con buenas prácticas para dar los primeros pasos.", href: "https://sessionize.com/s/sertxito/datos-que-mueven-ciudades/166512" },
  { title: "Desacopla y vencerás", description: "Claves para separar responsabilidades, simplificar problemas y crear arquitecturas sólidas y adaptables a cualquier framework.", href: "https://sessionize.com/s/sertxito/desacopla-y-venceras/166511" },
] as const;

type PlaylistVideo = {
  id: string;
  title: string;
  publishedAt?: string;
  announcedAt?: string;
};

type VideoPlaylist = {
  title: string;
  id: string;
  description: string;
  videos: readonly PlaylistVideo[];
};

export const videoPlaylists: readonly VideoPlaylist[] = [
  { title: "SertxitoLab", id: "PLO-_RazBIe6M", description: "Código, demos y experimentos: aprender tecnología metiendo las manos en ella.", videos: [] },
  { title: "iaiaYo", id: "PLAwcntjsKdkk", description: "IA, tecnología, comunidad y reflexiones personales. La vida, mejor sin filtros.", videos: [] },
  { title: "Sesiones", id: "PLKhk-tC3DE3o", description: "Sesiones completas: problemas reales, decisiones y aprendizajes compartidos.", videos: [
    { id: "g6mH-qWUZxE", title: "84- Integrando agentes en sistemas empresariales", publishedAt: "2026-11-27", announcedAt: "2026-12-02" },
    { id: "gtK6PDgFV34", title: "Arquitecturas Agentic First: más IA no siempre es mejor" },
    { id: "awZdS-uaMJI", title: "DB Boost: rompiendo la dependencia de SQL legacy" },
    { id: "HboB2fEDIFA", title: "RAGs y agentes sin arruinarte" },
    { id: "vncHQDNPjEw", title: "Qué es ser Full Stack Developer en el mundo real" },
    { id: "Nuzkm3uyr40", title: "Academyverso 2025: MCP + IA, el nuevo ADN del desarrollo moderno" },
  ] },
  { title: "Tech Riders Talks", id: "PLBLphAcWtA7A", description: "Personas que trabajan en tecnología: trayectorias, errores y experiencias sin filtros.", videos: techRidersTalks },
];

export function youtubeVideoUrl(videoId: string, playlistId: string) {
  return new URL(`/watch?v=${videoId}&list=${playlistId}`, "https://www.youtube.com").toString();
}

export function youtubeThumbnailUrl(videoId: string) {
  return new URL(`/vi/${videoId}/hqdefault.jpg`, "https://i.ytimg.com").toString();
}

export const community = {
  role: "Staff Lead",
  summary: "Tech Riders conecta a quienes trabajan o empiezan en tecnología para aprender haciendo, compartir experiencia y abrir oportunidades de crecimiento. Como Staff Lead, convierto esa misión en formación, mentoría e iniciativas para la comunidad.",
  description: "Un espacio abierto donde profesionales, estudiantes y personas que empiezan en tecnología aprenden haciendo, comparten experiencia real y crean conexiones para crecer. Acercamos el sector a las aulas y las aulas al sector.",
  mission: "Acompañamos a quienes empiezan a crecer profesionalmente, combinando conocimiento técnico con actitud, responsabilidad y colaboración.",
  leadership: "Como Staff Lead de Tech Riders, impulso iniciativas que conectan tecnología, aprendizaje y personas. Me involucro especialmente en formación, eventos y nuevos formatos con los que acercamos la experiencia profesional a quienes están creciendo dentro del sector.",
  initiatives: [
    {
      title: "#FPTour",
      contribution: "35 sesiones en el último año",
      description: "Llevamos sesiones técnicas y Power Skills a centros de FP, másteres y universidades para acercar el mundo profesional al aula y compartir lo que realmente ocurre fuera de ella.",
      href: "https://www.techriders.es/fp-tour",
    },
    {
      title: "Copilot Dev Days",
      contribution: "De aprender sobre IA a construir con ella",
      description: "Un punto de encuentro en Madrid para pasar de hablar de Copilot e IA a experimentar, compartir conocimiento y construir alrededor de estas tecnologías.",
      href: "https://githubcopilotdevdaysmadrid.techriders.es/",
    },
    {
      title: "Tech Riders League",
      contribution: "4 eventos · Hackathon final · 5 comunidades",
      description: "Una experiencia práctica que conecta talento, tecnología y comunidad a través de cuatro jornadas y un hackathon final, colaborando con otras cinco comunidades tecnológicas.",
      href: null,
    },
  ],
  origin: "Tech Riders nace de la relación con Tajamar para acercar la realidad profesional a las aulas. No pertenece a Tajamar: está impulsada por Tajamar Tech y abierta a todas las personas. Todo el mundo puede ser Tech Rider.",
  philosophy: "Empezamos donde tú estás. Crecer no es competir, es colaborar. Aquí se viene a aprender, compartir y construir: sin promesas de empleo inmediato ni atajos sin esfuerzo. El camino es real y no se recorre en solitario.",
  pillars: [
    { title: "Aprender haciendo", description: "Sesiones, talleres y #FPTour con profesionales en activo, conectados con retos reales." },
    { title: "Orientación y mentoría", description: "Acompañamiento, entrevistas, habilidades profesionales y orientación de carrera." },
    { title: "Conectar y crecer", description: "Eventos, pódcast y colaboración para compartir experiencias y oportunidades." },
  ],
  activities: "En el programa Arquitectura Moderna trabajamos desde C4 y decisiones arquitectónicas hasta un producto mínimo viable y la comunicación de las decisiones técnicas. También colaboro en mentoría para FP y universidad y en el pódcast de Tech Riders.",
  volunteering: "Colaboro como voluntario con Junior Achievement España en ORIENTA-T y Emprende por el Clima: orientación académica y profesional, emprendimiento y sostenibilidad.",
  support: [
    {
      title: "Banco de Alimentos de Madrid",
      href: "https://bamadrid.org/",
      logo: "/images/banco-alimentos-madrid.png",
      initiative: "A través de Academyverso",
      collaboration: "Colaboración",
      description: "Distribuye ayuda alimentaria a personas en situación de pobreza o riesgo de exclusión social.",
    },
    {
      title: "Fundación Amigos de Monkole",
      href: "https://fundacionamigosdemonkole.org/",
      logo: "/images/fundacion-amigos-monkole.png",
      initiative: "A través del Trofeo FP Tajamar-Monkole · Campeonato solidario de fútbol",
      collaboration: "Participación solidaria",
      description: "Trabaja para acercar la atención sanitaria a mujeres y niños en situación de exclusión social.",
    },
    {
      title: "Fundación Cienciaterapia",
      href: "https://cienciaterapia.org/",
      logo: "/images/cienciaterapia.svg",
      initiative: "A través de Christmas Power Data Platform 2026",
      collaboration: "Patrocinio personal",
      description: "Realiza talleres de ciencia y experimentos en hospitales para hacer más llevadero el ingreso de niños y niñas y ofrecer un respiro a sus familias.",
      context: "El 100 % del patrocinio se destina a la Fundación.",
    },
  ],
  resources: [
    { title: "Tutoriales de la comunidad", description: "Recursos técnicos gratuitos sobre Azure, .NET, C#, Docker, Kubernetes y seguridad, escritos por la comunidad y organizados por tecnologías.", label: "Explorar tutoriales", href: "https://www.techriders.es/#tutoriales" },
    { title: "Eventos con nombres propios", description: "Global Azure Madrid, GitHub Copilot Dev Days, APIAddicts: From API to Agent y EmpleaTech son algunos de los encuentros que recoge la web de Tech Riders.", label: "Ver eventos de Tech Riders", href: "https://www.techriders.es/#eventos" },
    { title: "Pódcast Tech Riders", description: "Entrevistas con profesionales sobre sus trayectorias, referentes y consejos para quienes empiezan. Disponible en YouTube.", label: "Ver el pódcast en YouTube", href: "https://www.youtube.com/playlist?list=PLBLphAcWtA7A" },
  ],
  links: [
    { label: "Tech Riders", href: "https://www.techriders.es/" },
    { label: "YouTube de Tech Riders", href: "https://www.youtube.com/@TechRidersMedia" },
    { label: "GitHub de Tech Riders", href: "https://github.com/TechRiders-Community" },
  ],
} as const;

export const impactMetrics = [
  { value: "+10", label: "Años de experiencia", icon: "graduation" },
  { value: "+75", label: "Sesiones impartidas", icon: "microphone" },
  { value: "+2,3k", label: "Seguidores", icon: "chart" },
  { value: "+60", label: "Sesiones organizadas", icon: "calendar" },
  { value: "+15", label: "Eventos al año", icon: "people" },
  { value: "∞", label: "Ganas de seguir aprendiendo", icon: "heart" },
] as const;

export const speakerCommunities: readonly {
  title: string;
  href: string;
  logo?: string;
}[] = [
  { title: "Fabric User Group ESP", href: "https://community.fabric.microsoft.com/group/FabricUserGroupESP", logo: "/images/fabric-user-group-esp.png" },
  { title: "Microsoft 365 Live", href: "https://microsoft365live.github.io/26/", logo: "/images/m365-live.png" },
  { title: "NetCoreConf", href: "https://www.netcoreconf.com/", logo: "/images/netcoreconf.png" },
  { title: "Christmas Power Data Platform", href: "https://christmaspowerdataplatform.com/", logo: "/images/christmas-power-data-platform.jpg" },
  { title: "Guarandinga TECH · Tenerife Summer Sessions", href: "https://www.youtube.com/@GuarandingaTECH", logo: "/images/guarandinga.png" },
  { title: "SQL Server en Español", href: "https://www.youtube.com/@SQLServerEspanol", logo: "/images/sql-server-espanol.jpg" },
  { title: "Global Azure", href: "https://globalazure.es/", logo: "/images/global-azure.png" },
  { title: "GitHub Copilot Dev Days · Madrid", href: "https://githubcopilotdevdaysmadrid.techriders.es/", logo: "/images/copilot-dev-days.png" },
  { title: "Global AI · AgentCamp Madrid", href: "https://globalai.es/", logo: "/images/global-ai.png" },
  { title: "EmpleaTech", href: "https://empleatech.es/", logo: "/images/empleatech.png" },
  { title: "Academyverso", href: "https://www.academyverso.com/", logo: "/images/academyverso.png" },
  { title: "GitHub Copilot Spain", href: "https://githubcommunity.es/", logo: "/images/github-spain.png" },
];

export const volunteeringPrograms = [
  {
    title: "Emprende por el Clima",
    focus: "Emprendimiento y sostenibilidad",
    audience: "De 12 a 15 años · Secundaria y FP Básica",
    description: "El alumnado identifica retos ambientales y crea ideas emprendedoras con impacto positivo, desarrollando creatividad, colaboración y compromiso sostenible.",
    note: "Evoluciona como InnoVERT por el Clima: economía circular, agricultura regenerativa, turismo sostenible y cooperativismo.",
    href: "https://fundacionjaes.org/programas-educativos/educacion-emprendedora/emprende-por-el-clima/",
  },
  {
    title: "ORIENTA-T",
    focus: "Orientación académica y profesional",
    audience: "De 13 a 17 años · ESO y Bachillerato",
    description: "Ayuda a jóvenes a reconocer sus intereses y decidir su futuro con talleres sobre habilidades personales y profesiones STEM, visibilizando el papel de la mujer.",
    href: "https://fundacionjaes.org/programas-educativos/orientacion-laboral/orienta-t/",
  },
] as const;

export type Publication = {
  slug: string;
  title: string;
  description?: string;
  category: string;
  date: string;
  sourceUrl?: string;
  image: string;
};

type UpcomingEventDetails = {
  title: string;
  description: string;
  dateDetails?: string;
  href: string;
  theme: "organizer" | "speaker" | "youtube";
};

export type UpcomingEvent = UpcomingEventDetails & (
  | { date: string; dateLabel?: never }
  | { date?: never; dateLabel: string }
);

export const publications: readonly Publication[] = [
  {
    slug: "microsoft-mvp-el-regalo-fue-el-camino",
    title: "Microsoft MVP: la ilusión de conseguirlo, la suerte de haber compartido el camino",
    description: "Una sorpresa de Año Nuevo, un reconocimiento como Microsoft MVP en Azure y las personas que han hecho especial el camino.",
    category: "Microsoft MVP · Azure · Comunidad",
    date: "2027-01-01",
    image: "/images/publications/microsoft-mvp-el-regalo-fue-el-camino.png",
  },
  {
    slug: "cerrando-2026",
    title: "Se nos acaba 2026… ¡y menudo añito!",
    description: "Un año de aprendizaje, comunidad y crecimiento personal, y un deseo para 2027: seguir siendo feliz.",
    category: "Reflexiones · Comunidad · Aprendizaje",
    date: "2026-12-31",
    image: "/images/publications/cerrando-2026.png",
  },
  {
    slug: "merge-programado-sin-runner",
    title: "Un merge programado que me costó 2.100 minutos de Actions",
    description: "Cómo pasé de esperar en un runner de GitHub Actions a un temporizador durable de Azure Functions, y qué aprendí por el camino.",
    category: "GitHub Actions · Azure Functions · Open source",
    date: "2026-12-16",
    image: "/images/publications/merge-programado-sin-runner.png",
  },
  {
    slug: "boost-design",
    title: "BoostDesign: del requisito funcional a una experiencia que alguien quiera usar",
    description: "BoostDesign conecta requisitos, UX, design systems y accesibilidad para crear experiencias coherentes y preparadas para evolucionar.",
    category: "GitHub Copilot · UX/UI · Accesibilidad",
    date: "2026-12-13",
    image: "/images/publications/boost-design.png",
  },
  {
    slug: "boost-cloud",
    title: "Boost Cloud: arquitectura cloud con criterio, no por catálogo",
    description: "Boost Cloud combina conocimiento cloud actualizado y contexto de proyecto para analizar arquitectura, seguridad, resiliencia, costes, operación e IaC en Azure y AWS.",
    category: "Cloud · Azure · AWS · GitHub Copilot",
    date: "2026-12-09",
    image: "/images/publications/boost-cloud.png",
  },
  {
    slug: "boost-backend",
    title: "¡No hay front sin back! Boost Backend: especialistas para arrancar, revisar y evolucionar nuestros backends",
    description: "Boost Backend reúne especialistas y capacidades para arrancar, revisar y evolucionar backends con decisiones basadas en evidencias.",
    category: "GitHub Copilot · Backend · IA",
    date: "2026-12-05",
    image: "/images/publications/boost-backend.png",
  },
  {
    slug: "boost-frontend",
    title: "Boost Frontend: un equipo de especialistas frontend dentro de GitHub Copilot",
    description: "Boost Frontend reúne agentes, skills, prompts e instrucciones reutilizables para acelerar el desarrollo frontend con GitHub Copilot.",
    category: "GitHub Copilot · Frontend · IA",
    date: "2026-11-28",
    image: "/images/publications/boost-frontend.png",
  },
  {
    slug: "architect-forensics-expert",
    title: "Antes de modernizar, toca entender",
    description: "Architect Forensics Expert ayuda a reconstruir sistemas heredados, conectar evidencias y tomar decisiones de evolución con contexto.",
    category: "GitHub Copilot · Arquitectura · Sistemas heredados",
    date: "2026-11-10",
    image: "/images/publications/boost-architect-forensics-expert.png",
  },
  {
    slug: "mi-web-mis-reglas",
    title: "Del «estaría guapo hacer esto» al «vamos a probarlo»",
    category: "Desarrollo con IA · Next.js · MCPEE",
    date: "2026-10-29",
    image: "/images/publications/mi-web-mis-reglas.png",
  },
  {
    slug: "legacy-sql-server",
    title: "No soy DBA, pero sí arquitecto de lo que heredé",
    category: "SQL Server · Arquitectura · Sistemas heredados",
    date: "2026-08-06",
    sourceUrl: "https://es.linkedin.com/pulse/soy-dba-pero-s%C3%AD-arquitecto-de-lo-que-hered%C3%A9-sergio-hierro-sertxito--lfbye",
    image: "/images/publications/legacy-sql-server.png",
  },
  {
    slug: "coste-ia",
    title: "La IA me cuesta 185 €... y nunca me había salido tan barata.",
    category: "IA · GitHub Copilot · Costes",
    date: "2026-07-22",
    sourceUrl: "https://es.linkedin.com/pulse/la-ia-me-cuesta-185-y-nunca-hab%C3%ADa-salido-tan-barata-sertxito--fcche",
    image: "/images/publications/coste-ia.png",
  },
  {
    slug: "agentes-mcp",
    title: "Eficiencia Real En Sistemas De Agentes MCP",
    category: "Agentes · MCP · Arquitectura",
    date: "2026-07-16",
    sourceUrl: "https://es.linkedin.com/pulse/eficiencia-real-en-sistemas-de-agentes-mcp-sergio-hierro-sertxito--uwtje",
    image: "/images/publications/agentes-mcp.png",
  },
  {
    slug: "rag-azure-builder",
    title: "RAG Azure Builder: por qué la arquitectura de tu RAG importa más que el modelo",
    category: "RAG · Azure · Arquitectura",
    date: "2026-06-03",
    sourceUrl: "https://es.linkedin.com/pulse/rag-azure-builder-por-qu%C3%A9-la-arquitectura-de-tu-m%C3%A1s-que-sertxito--mrgwe",
    image: "/images/publications/rag-azure-builder.png",
  },
  {
    slug: "telemetria-iot",
    title: "Más telemetría no es mejor IoT. Decidir qué hacer con ella sí.",
    category: "IoT · Edge · Azure",
    date: "2026-05-04",
    sourceUrl: "https://es.linkedin.com/pulse/m%C3%A1s-telemetr%C3%ADa-es-mejor-iot-decidir-qu%C3%A9-hacer-con-ella-sertxito--wcdve",
    image: "/images/publications/telemetria-iot.png",
  },
];
export const upcomingEvents: readonly UpcomingEvent[] = [
  {
    title: "Estreno · SertxitoLab",
    description: "Código, demos y experimentos para aprender haciendo.",
    dateLabel: "Próximamente",
    href: "https://www.youtube.com/@sertxito",
    theme: "youtube",
  },
  {
    title: "Estreno · iaiaYo",
    description: "IA, tecnología, comunidad y reflexiones sin filtros.",
    dateLabel: "Próximamente",
    href: "https://www.youtube.com/@sertxito",
    theme: "youtube",
  },
  {
    title: "Del dato a la decisión: construyendo soluciones de Business Intelligence con Power BI Pro",
    description: "Fabric User Group ESP · En línea",
    dateDetails: "26 dic 2026 – 5 ene 2027",
    date: "2026-12-26",
    href: "https://community.fabric.microsoft.com/group/FabricUserGroupESP",
    theme: "speaker",
  },
];

export const principles = [
  {
    number: "01",
    title: "Entender antes de elegir.",
    text: "El problema primero. Después, las alternativas, las decisiones y sus consecuencias. La arquitectura no empieza en un catálogo de servicios.",
    label: "Criterio arquitectónico",
  },
  {
    number: "02",
    title: "De la idea a la práctica.",
    text: "Implementar, contrastar con la documentación y comprobar qué ocurre. El código y las pruebas aportan evidencia, no solo una explicación convincente.",
    label: "Implementación",
  },
  {
    number: "03",
    title: "Mirar más allá del código.",
    text: "Seguridad, operación, coste y mantenimiento también forman parte de la decisión. Una solución tiene sentido dentro de su contexto de negocio.",
    label: "Visión de negocio",
  },
] as const;
