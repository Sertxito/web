Como cualquier producto con cierta complejidad, necesitamos un backend que sostenga sus APIs, datos, seguridad y operación. **Boost Backend** ayuda a arrancar uno, revisar lo que ya tenemos y decidir cómo evolucionarlo.

Si todavía no conoces cómo encajan agents, skills, prompts, instructions y specs en un Boost, tienes la explicación en [**Boost Frontend**](/articulos/boost-frontend). Aquí vamos directos al backend. 😜

## Nueve capacidades para problemas diferentes

Un backend puede necesitar análisis muy distintos: desde definir una arquitectura hasta investigar rendimiento, autorización o una modernización. Por eso Boost Backend ofrece **nueve capacidades**:

- **Architecture Review:** límites, módulos, dependencias y decisiones estructurales.
- **API Review:** contratos, compatibilidad, versionado e idempotencia.
- **Refactoring Review:** evolución incremental preservando comportamiento.
- **Performance Review:** latencia, throughput y cuellos de botella.
- **Observability Review:** logs, métricas, trazas y diagnóstico.
- **Security Review:** autenticación, autorización y límites de confianza.
- **Testing Review:** riesgos, comportamientos y estrategia de pruebas.
- **Data Access Review:** consultas, índices, transacciones y consistencia.
- **DevOps Review:** build, release, deploy, operación y recuperación.

No se trata de pasar nueve auditorías cada vez que tocamos código. Elegimos la capacidad que encaja con el problema y activamos solo los especialistas y criterios necesarios.

## Una arquitectura basada en capabilities

El núcleo se organiza alrededor de sus **capabilities**. El manifiesto `boost.json` relaciona cada una con los recursos que necesita:

Simplificando bastante:

**Capability → Especialización + Procedimientos + Criterios + Evidencias → Resultado**

Architecture Review puede apoyarse en criterios de Clean Architecture, DDD y modularidad para analizar dependencias reales. Performance Review necesita métricas, trazas y procedimientos distintos. No cambia solo el prompt: cambia **el conocimiento, los pasos y las evidencias del análisis**.

Las 18 skills incluidas convierten principios técnicos en procedimientos aplicables. No basta con decir «utiliza Clean Architecture»: hay que comprobar dependencias, límites y consecuencias.

## Dos puntos de partida: arrancar o reconducir

Boost Backend sirve tanto para iniciar un proyecto como para trabajar con uno existente. En uno nuevo, ayuda a decidir límites, contratos, acceso a datos, seguridad, observabilidad, pruebas y despliegue, entendiendo los trade-offs en vez de aplicar patrones por inercia.

En un backend que ya está en producción, primero toca descubrir sus dependencias, contratos, riesgos y restricciones. El objetivo no es rehacerlo todo: es encontrar una evolución incremental y controlada.

![Boost Backend para proyectos nuevos y existentes: decisiones iniciales y evolución incremental.](/images/publications/boost-backend-proyectos.png)

## Evidence first: primero entendemos, después tocamos

Si una API va lenta, no asumimos que la solución sea una caché, un índice o más recursos. Primero miramos latencia (incluidos P95 y P99), throughput, CPU, memoria e I/O, y separamos el tiempo de la aplicación, la base de datos y las dependencias externas. Las trazas ayudan a reconstruir el recorrido de una petición.

Optimizar también tiene trade-offs: un índice puede penalizar escrituras y una caché introduce problemas de invalidación. Las capabilities declaran mediante `providerNeeds` qué evidencias necesitan —por ejemplo, telemetría, esquemas, planes de ejecución o navegación por el código—. Si falta información, el análisis debe decirlo en vez de rellenar huecos con suposiciones.

![Análisis de rendimiento basado en métricas, trazas y evidencias antes de decidir cómo optimizar.](/images/publications/boost-backend-evidencias.png)

## ¿Cómo se traduce en decisiones?

- **API:** un `POST /orders` puede funcionar y aun así duplicar pedidos si un consumidor reintenta sin idempotencia. También importan el contrato, la compatibilidad y el versionado.
- **Arquitectura:** tener carpetas `Domain`, `Application` e `Infrastructure` no demuestra que las dependencias respeten esos límites. Hay que comprobar el código y cómo se despliega.
- **Seguridad:** validar un token identifica al usuario, pero no garantiza que pueda acceder a cualquier recurso. Hay que revisar autorización, límites de confianza y datos sensibles.
- **Operación:** logs, métricas y trazas deberían permitir seguir una petición entre servicios. Las pruebas deben proteger los riesgos reales, y build, despliegue y rollback también forman parte del backend.

## La calidad también se mide

Las capacidades se acompañan de evaluaciones que permiten comprobar aspectos como el uso correcto de evidencias, la cobertura de los criterios técnicos, la utilidad de las recomendaciones o la priorización de riesgos.

Podemos validar los recursos del propio Boost con:

`npm run quality`

Esto comprueba el Boost, no sustituye los tests, análisis de seguridad ni revisiones de nuestros proyectos.

## Instalación

Podemos instalar Boost Backend directamente desde GitHub:

`npx github:Sertxito/boost_backend`

o desde npm:

`npx boost-backend`

A partir de ahí podemos adaptarlo a la arquitectura, tecnologías, restricciones y decisiones de nuestro proyecto, igual que con el resto de Boosts.

## No nos pagan por programar

Boost Backend puede ayudarnos a generar código, pero su valor está en tomar mejores decisiones: buscar métricas antes de optimizar, entender dependencias antes de cambiar una arquitectura y proteger el comportamiento antes de refactorizar.

Y a veces la mejor recomendación es esperar: si faltan evidencias, no tocar el código también puede ser una decisión válida.

**No nos pagan por programar. Nos pagan por pensar.**

## Recursos

- [Repositorio de Boost Backend](https://github.com/Sertxito/boost_backend)
- [Paquete Boost Backend en npm](https://www.npmjs.com/package/boost-backend): `boost-backend`