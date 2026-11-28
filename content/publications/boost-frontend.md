# Boost Frontend: un equipo de especialistas frontend dentro de GitHub Copilot

**Angular, React, arquitectura, accesibilidad, rendimiento, testing y más, con agents, skills, prompts e instrucciones reutilizables.**

Repositorio: [github.com/Sertxito/boost_frontend](https://github.com/Sertxito/boost_frontend)

## No queremos empezar de cero cada vez

Trabajar con asistentes de inteligencia artificial ya forma parte de nuestro día a día como desarrolladores. GitHub Copilot nos permite generar código, resolver problemas, explorar alternativas y automatizar tareas que antes requerían bastante más tiempo.

Pero hay algo que seguimos haciendo constantemente: **explicar**.

Explicar nuestra arquitectura, las convenciones del proyecto, cómo organizamos los componentes, qué criterios de calidad aplicamos o qué esperamos exactamente de una tarea.

Y muchas veces estamos explicando algo que ya hemos explicado antes.

**¿Y si pudiéramos preparar ese conocimiento una vez y reutilizarlo?**

¿Y si además pudiéramos tener preparados especialistas, procedimientos y criterios técnicos para situaciones habituales del desarrollo frontend?

De esa idea nace **Boost Frontend**.

No es un nuevo framework ni pretende sustituir a GitHub Copilot. La idea es mucho más práctica: **convertir GitHub Copilot y sus agentes en un equipo frontend especializado y orientado a producción**, utilizando recursos que podamos incorporar, adaptar y reutilizar.

## ¿Qué encontramos dentro?

Boost Frontend incluye **10 agentes especializados, 12 skills, 13 prompts y 13 conjuntos de instrucciones**, además de especificaciones técnicas, templates, referencias, ejemplos, documentación y evaluaciones.

Pero los números son lo de menos. Lo interesante es que cada recurso tiene una responsabilidad diferente:

- **Agents:** especialistas en arquitectura, Angular, React, microfrontends, testing, accesibilidad, rendimiento, design systems, modernización y revisión de código.
- **Skills:** procedimientos reutilizables para revisiones, auditorías y decisiones técnicas.
- **Prompts:** accesos directos a tareas frecuentes como crear funcionalidades, revisar código, generar ADRs o preparar una modernización.
- **Instructions:** contexto y reglas de trabajo que no queremos repetir en cada conversación.
- **Specs:** criterios técnicos y contratos que ayudan a determinar si una solución encaja realmente en el proyecto.
- **Templates, references, examples y docs:** estructuras y documentación para mantener resultados consistentes y facilitar el uso del Boost.
- **Evals:** comprobaciones para validar los propios recursos.

![Relación entre los recursos incluidos en Boost Frontend](/images/publications/boost-frontend-recursos.png)

La filosofía del Boost intenta dejar claros varios principios desde el principio:

**Producción primero. TypeScript estricto. Accesibilidad por defecto. Rendimiento medible. Arquitectura modular. Pruebas realistas.**

Y algo especialmente importante: **sin humo**. Si una tecnología o arquitectura no encaja con el problema, el agente debería decirlo y explicar por qué.

## El valor está en combinar las piezas

No necesitamos utilizar todos los recursos en cada tarea.

Si tenemos que desarrollar una nueva funcionalidad Angular, podemos utilizar el agente especializado, aplicar el conocimiento de una skill, respetar las especificaciones del proyecto y revisar después el resultado.

**Necesidad → especialista → conocimiento → criterios → implementación → revisión**

Una decisión arquitectónica tendrá otro recorrido. Una auditoría de accesibilidad tendrá el suyo y una revisión de código probablemente necesite muchas menos piezas.

El objetivo es tener **un arsenal disponible y utilizar solo lo que aporta valor en cada momento**.

![Ejemplos de tareas que puede abordar Boost Frontend](/images/publications/boost-frontend-impulsa.png)

## Llevar Boost Frontend a un proyecto

Boost Frontend es autocontenido. No necesitamos desplegar un runtime para los agentes, instalar Angular o React ni levantar un servidor MCP.

Podemos instalarlo directamente desde GitHub:

`npx github:Sertxito/boost_frontend`

Y, una vez disponible el paquete publicado:

`npx boost-frontend`

El instalador prepara los **agents, skills, prompts e instructions** en las ubicaciones que VS Code y GitHub Copilot pueden descubrir. Las specs, templates, documentación y ejemplos permanecen disponibles en el paquete como material de consulta.

También podemos comprobar qué ocurriría antes de modificar nada:

`npx github:Sertxito/boost_frontend --dry-run`

Los archivos existentes se respetan por defecto y solo se sobrescriben explícitamente mediante `--force`.

La idea es incorporar capacidades, no sustituir la configuración que ya tenemos.

## Una base que podemos adaptar

Boost Frontend no intenta imponer una arquitectura universal.

Cada proyecto tiene su framework, versiones, gestión de estado, design system, autenticación, testing, seguridad y requisitos de rendimiento.

Por eso podemos adaptar las especificaciones, modificar las instrucciones o añadir nuestros propios agentes, skills y prompts.

**El conocimiento común se reutiliza. El conocimiento específico sigue perteneciendo al proyecto.**

## El propio Boost también necesita calidad

Si estamos creando recursos para mejorar nuestro trabajo con IA, esos recursos también necesitan controles.

Boost Frontend incorpora:

`npm run evals`

`npm run quality`

Estas comprobaciones validan los recursos del Boost. Otra cosa diferente es validar el código que producimos con ellos.

Eso sigue necesitando nuestros tests, code reviews, análisis de seguridad y quality gates habituales.

**La IA no elimina la revisión humana.**

## ¿Qué conseguimos realmente?

El valor de Boost Frontend no está en conseguir que GitHub Copilot genere más código, sino en **dejar de reconstruir continuamente el contexto que necesita para trabajar**.

Sin reutilización:

**Nueva tarea → explicar proyecto → explicar convenciones → explicar criterios → construir prompt → trabajar → revisar**

Con parte de ese conocimiento preparado:

**Nueva tarea → seleccionar lo que necesitamos → trabajar → revisar**

Seguimos pensando, proporcionando el contexto específico y revisando los resultados. Lo que reducimos es **la parte repetitiva**.

Además, ese conocimiento deja de vivir únicamente en prompts personales o conversaciones aisladas. Podemos **guardarlo, versionarlo, compartirlo y hacerlo evolucionar junto con nuestros proyectos**.

## Boost Frontend es solo uno de ellos

Frontend es solo uno de los ámbitos donde podemos aplicar esta idea.

Podemos tener Boosts especializados para backend, cloud, arquitectura, DevOps u otras áreas y combinarlos dependiendo de las necesidades de cada solución.

No se trata de construir un enorme conjunto de instrucciones que intente saber de todo, sino de tener **Boosts especializados, independientes y reutilizables**.

## Menos preparación, más ingeniería

Trabajar mejor con IA no consiste únicamente en escribir mejores prompts.

Necesitamos contexto, conocimiento, procedimientos, criterios técnicos y mecanismos de validación.

Boost Frontend convierte parte de ese conocimiento frontend en recursos que podemos **guardar, versionar, compartir, adaptar y reutilizar**.

No decide por nosotros ni elimina la revisión humana. Simplemente intenta evitar que tengamos que empezar de cero cada vez.

Porque no se trata de conseguir que la IA haga más cosas, sino de conseguir que nosotros podamos hacer mejor nuestro trabajo.

**Menos tiempo preparando a la IA. Más tiempo haciendo ingeniería.**

## Recursos

- [Repositorio de Boost Frontend](https://github.com/Sertxito/boost_frontend)
- [Paquete Boost Frontend en npm](https://www.npmjs.com/package/boost-frontend): `npm i boost-frontend`
