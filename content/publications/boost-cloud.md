*Arquitectura y operación cloud con criterio, no por catálogo.*

Después de Frontend y Backend, tocaba subir un poco el nivel. Literalmente. ☁️

Diseñar una arquitectura cloud no consiste en elegir servicios, unirlos con flechas y terminar con un diagrama bonito. Tenemos que pensar en seguridad, resiliencia, costes, identidad, redes, observabilidad, operación y las consecuencias de cada decisión.

Además, tenemos otro pequeño problema: **cloud cambia constantemente**. Servicios que evolucionan, nuevas capacidades, APIs, módulos de infraestructura y recomendaciones que pueden quedarse obsoletas.

Ahí entra **Boost Cloud**, otro de mis aceleradores, esta vez centrado en arquitectura y operación sobre Azure y AWS.

Como el funcionamiento general de los Boosts ya lo hemos visto en los artículos anteriores, aquí vamos directamente a Cloud.

## Multicloud sin fingir que Azure y AWS son lo mismo

Boost Cloud cuenta actualmente con **36 capacidades**: 4 transversales, 15 especializadas en Azure y 17 en AWS.

Las transversales cubren áreas que tienen sentido independientemente del proveedor: **Well-Architected, Security y Threat Modeling, Reliability y Disaster Recovery, y DevOps/CI/CD**.

Después llega la especialización. En Azure encontramos capacidades relacionadas con identidad, redes, gobierno, AKS, Functions, almacenamiento, messaging, observabilidad, costes o API Management. En AWS aparecen IAM, VPC, EC2, EKS, RDS, DynamoDB, S3, CloudWatch, API Gateway y arquitecturas serverless o event-driven, entre otras.

La intención no es construir una falsa abstracción en la que ambas plataformas parezcan iguales. Podemos compartir principios como mínimo privilegio, segmentación, resiliencia, observabilidad o gobierno del coste, pero su implementación necesita conocer las particularidades de cada proveedor.

**Reutilizamos el criterio, no borramos las diferencias.**

## Primero el problema, después el servicio

Boost Cloud incorpora también **42 patrones** relacionados con reliability, performance, messaging, arquitectura, deployment, seguridad y event-driven.

Circuit Breaker, Bulkhead, Saga, CQRS, Cache-Aside, Rate Limiting, Strangler Fig o Event Sourcing son algunos ejemplos. Pero disponer de un catálogo de patrones sirve de poco si terminamos aplicándolos simplemente porque conocemos su nombre.

Cada patrón responde a un problema y trae consigo sus propios trade-offs. Cache-Aside puede reducir latencia, pero introduce decisiones sobre invalidación y consistencia. Saga puede ayudarnos a coordinar procesos distribuidos, pero añade complejidad alrededor de las compensaciones.

Por eso prefiero partir de **qué problema tenemos, cuáles son nuestras restricciones y qué patrón encaja** antes de empezar a seleccionar servicios.

La tecnología viene después del problema.

![Del problema al patrón y del patrón a ejemplos de implementación en Azure y AWS.](/images/publications/boost-cloud-patrones.png)

## Well-Architected: entender los trade-offs

Una de las capacidades que mejor representa este enfoque es **Well-Architected Review**.

La intención no es comprobar cuántos servicios administrados utilizamos, sino analizar una arquitectura desde diferentes perspectivas, encontrar riesgos y entender las consecuencias de nuestras decisiones.

Una arquitectura más resiliente puede aumentar el coste. Una mayor separación puede introducir complejidad operativa. Una estrategia multi-región puede reducir determinados riesgos mientras complica consistencia, despliegues y observabilidad.

No buscamos conseguir todos los checks en verde. Buscamos **entender qué ganamos, qué sacrificamos y por qué**.

## De la arquitectura al IaC

En algún momento el diagrama tiene que convertirse en infraestructura.

Boost Cloud contempla generación y revisión de IaC utilizando herramientas como Bicep y Terraform, pero que una plantilla sea válida no significa automáticamente que debamos desplegarla.

Antes necesitamos validar sintaxis, dependencias e impacto. En Bicep, por ejemplo, podemos utilizar `what-if` para comprobar previamente los cambios que produciría un despliegue.

Una plantilla perfectamente válida puede seguir introduciendo permisos excesivos, exposición de red, recursos sobredimensionados o costes inesperados.

**Infraestructura como código no significa infraestructura sin revisión.**

## El conocimiento cloud también caduca

Esta es probablemente mi parte favorita de Boost Cloud.

Podemos preparar unas instrucciones fantásticas hoy y descubrir dentro de varios meses que una recomendación ha cambiado, que un servicio ha evolucionado o que su documentación oficial se ha actualizado.

Y una recomendación obsoleta puede ser peor que no tener ninguna.

Por eso Boost Cloud mantiene un registro de fuentes oficiales y un proceso que vigila periódicamente posibles cambios en la documentación de Azure y AWS.

El mecanismo realiza comprobaciones sobre las fuentes registradas y puede detectar enlaces que dejan de responder correctamente o cambios en señales como `ETag` y `Last-Modified`. Una ejecución semanal se encarga de realizar esta vigilancia y puede avisarnos cuando una referencia necesita revisión.

Pero hay una diferencia importante: **detectar un cambio no significa que sepamos automáticamente qué ha cambiado ni que debamos modificar nuestro criterio**.

La automatización nos ayuda a saber dónde tenemos que volver a mirar. Después seguimos necesitando revisar la documentación, comprobar si afecta a nuestros criterios y actualizar el conocimiento del Boost cuando realmente proceda.

Podemos lanzar esta comprobación mediante:

`npm run check:docs`

y, una vez revisados los cambios, actualizar la línea base con:

`npm run check:docs:update`

Automatizamos la vigilancia, no el criterio.

## ¿Y cómo ayuda todo esto a nuestro proyecto?

Aquí es donde este mecanismo empieza a tener realmente sentido.

Una vez instalado, Boost Cloud nos proporciona una base que podemos adaptar a nuestro proyecto. Los recursos instalados son archivos locales, por lo que podemos ajustarlos para reflejar nuestra arquitectura, restricciones, decisiones, requisitos de seguridad o estrategia cloud.

A partir de ahí conviven dos capas: **el conocimiento cloud del Boost y el contexto específico de nuestra solución**.

Nuestro proyecto puede utilizar, por ejemplo, Azure Functions, Service Bus, Cosmos DB y Bicep, además de tener determinadas restricciones de seguridad, coste, disponibilidad o SLOs. Boost Cloud puede combinar ese contexto con sus patrones, criterios Well-Architected, seguridad, resiliencia, observabilidad e IaC para analizar nuestra solución concreta.

Si posteriormente una fuente oficial cambia, eso no provoca ninguna modificación automática en nuestra infraestructura. El Boost detecta que su conocimiento puede necesitar revisión; nosotros comprobamos si el cambio afecta de verdad a nuestros criterios y, en una siguiente revisión del proyecto, podemos identificar qué parte de nuestra solución podría verse afectada.

El flujo sería:

**Documentación oficial → revisión del conocimiento → Boost actualizado → análisis sobre nuestro proyecto → decisión → posible evolución**

No:

**Documentación oficial → cambio automático en producción.** 😅

La decisión final sigue perteneciendo al proyecto.

![Boost Cloud combina conocimiento cloud actualizado con el contexto y las restricciones del proyecto.](/images/publications/boost-cloud-proyecto.png)

## Diseñar también para cuando algo falle

Una arquitectura cloud tampoco termina cuando conseguimos desplegarla.

Boost Cloud contempla observabilidad, incident triage, resiliencia y disaster recovery porque necesitamos saber qué ocurre en producción y cómo vamos a responder cuando algo deje de funcionar.

Tener Azure Monitor o Amazon CloudWatch no significa automáticamente tener observabilidad, igual que disponer de backups no garantiza una buena estrategia de recuperación. Necesitamos decidir qué señales importan, cómo las correlacionamos y cuáles son realmente nuestros objetivos de RTO y RPO.

**Diseñar cloud también significa diseñar cómo vamos a operarlo y recuperarlo.**

## Instalación

Boost Cloud ya está publicado en npm y podemos incorporarlo desde la raíz de nuestro proyecto con:

`npx boost-cloud`

También podemos utilizar directamente el repositorio:

`npx github:Sertxito/boost_cloud`

El paquete es autocontenido y no necesita desplegar ningún runtime, plugin o servidor MCP. El instalador coloca agents, skills, prompts e instructions en las ubicaciones que GitHub Copilot y VS Code pueden descubrir automáticamente.

Además, respeta por defecto los archivos que ya existan en nuestro proyecto, por lo que podemos utilizar Boost Cloud junto con otros Boosts o con nuestros propios recursos sin tener que sustituir nuestra configuración.

Una vez instalado podemos comprobar su estado mediante:

`npx boost-cloud --check`

A partir de ahí, los recursos son archivos normales de nuestro proyecto y podemos modificarlos para adaptarlos a nuestra realidad.

## Cloud no va de acumular servicios

Hoy podemos diseñar arquitecturas y generar infraestructura en cuestión de minutos. La parte difícil sigue siendo decidir **qué necesitamos realmente, qué consecuencias tiene y por qué estamos eligiendo una solución frente a otra**.

Boost Cloud intenta aportar criterio alrededor de esas decisiones: compartir principios sin borrar las diferencias entre Azure y AWS, utilizar patrones desde el problema, analizar trade-offs, revisar la infraestructura antes de desplegarla y mantener vigilado un conocimiento que inevitablemente va cambiando.

Y, una vez instalado, combinar todo ese conocimiento con la realidad de nuestro proyecto para que las recomendaciones no se queden en buenas prácticas genéricas.

Porque una buena arquitectura cloud no es la que utiliza más servicios ni la que tiene el diagrama más espectacular.

Es la que podemos justificar, operar y evolucionar.

**La nube cambia. Nuestro criterio también tiene que evolucionar.**

## Recursos

- [Repositorio de Boost Cloud](https://github.com/Sertxito/boost_cloud)
- [Paquete Boost Cloud en npm](https://www.npmjs.com/package/boost-cloud): `boost-cloud`
