Hay semanas en las que no tengo tiempo ni para sentarme a escribir y otras en las que, por alguna extraña alineación de los planetas, encuentro un par de huecos y me da por sacar varios artículos del tirón. También me pasa que empiezo escribiendo algo sencillo y termina siendo tan largo que prefiero dividirlo en varias publicaciones.

El problema es que tener tiempo para escribir no significa que quiera publicarlo todo de golpe.

Así que empecé a programar las publicaciones. Dejaba los artículos preparados en sus Pull Requests, con una fecha y hora para incorporarlos a `main`, y programaba también su difusión en LinkedIn. En teoría, todo perfectamente sincronizado. En la práctica, más de una vez LinkedIn anunciaba un artículo que todavía no existía porque el merge programado había fallado.

Y como la idea era precisamente despreocuparme de las publicaciones, no tenía mucho sentido estar pendiente de si GitHub había hecho su trabajo. Que sí, que puedo comprobarlo desde el móvil, pero entonces ¿para qué demonios lo había automatizado?

Así que decidí darle una vuelta al merge programado y terminé montando una solución que, sobre el papel, parecía bastante razonable.

Además, cuando empecé a utilizar GitHub Actions con el repositorio privado, vi que tenía 2.000 minutos mensuales incluidos en el plan gratuito y pensé: «¡Buah! ¿Cómo voy a gastar yo todo eso con una web personal?».

Pues resulta que sí podía.

Una mañana abrí GitHub y descubrí que me había quedado sin minutos de Actions. De los 2.166 consumidos en diciembre, **2.106 se los había llevado el workflow de merge programado**.

Mi reacción fue un «¿¡Pero qué!?» bastante merecido. Después de revisar las condiciones de GitHub, vi que los runners estándar eran gratuitos en repositorios públicos y pensé que, como no tenía inconveniente en compartir el código de mi web, podía hacerla open source y olvidarme del límite.

Y durante un momento parecía que el problema estaba resuelto.

Pero, como me suele pasar cuando construyo algo, enseguida empecé a darle una vuelta desde el punto de vista de arquitectura. ¿Y si mañana necesitara implementar algo parecido para un cliente con un repositorio privado? ¿Tendría sentido una solución que consume miles de minutos para programar un merge?

La respuesta estaba bastante clara. Hacer público el repositorio resolvía el problema económico en mi caso, pero no explicaba por qué estaba consumiendo tantos minutos. Así que tocaba entender qué estaba pasando realmente.

## Cómo gastar 2.106 minutos esperando

La implementación original era sencilla. Añadía a la Pull Request una línea con la fecha programada:

`Merge programado: 2026-12-15T09:00:00+01:00`

Después aplicaba la etiqueta `merge-programado` y el workflow `scheduled-merge.yml` se encargaba del resto.

El problema era cómo esperaba. Si faltaban más de cinco horas, mantenía un runner ocupado durante ese tiempo y después lanzaba otra ejecución para continuar. Si faltaba menos, esperaba directamente hasta la hora indicada.

El resultado de diciembre fue bastante revelador:

| Workflow | Minutos |
|---|---:|
| Scheduled merge | 2.106 |
| Resto de workflows | 60 |
| **Total** | **2.166** |

El **97 % del consumo** correspondía a una automatización que, durante la mayor parte del tiempo, no hacía absolutamente nada.

![Flujo anterior: el runner esperaba hasta cinco horas por ejecución, y cada espera se facturaba.](/images/publications/merge-programado-sin-runner-1.png)

Cada bloque de cinco horas suponía 300 minutos de ejecución. GitHub Actions contabiliza el tiempo durante el que un runner está ocupado, independientemente de que esté compilando código o esperando.

La configuración lo permitía: `maxWaitMs` limitaba cada espera a cinco horas y `timeout-minutes: 340` daba margen suficiente para completarla.

Cuando la cuenta alcanzó el límite, GitHub dejó de arrancar jobs y empezó a mostrar un error de facturación:

*The job was not started because recent account payments have failed…*

Había conseguido que una automatización pensada para publicar artículos terminara dejando sin CI al repositorio.

## El repositorio público era una salida, no la solución

Hacer público el repositorio tenía ventajas. Los runners estándar de GitHub Actions son gratuitos en repositorios públicos y, además, pude configurar las protecciones de `main` que antes me devolvían un `403` bajo las condiciones de mi cuenta gratuita.

Pero aquello no arreglaba el diseño. Si necesitara algo parecido en un repositorio privado de un cliente, seguiría teniendo exactamente el mismo problema.

La cuestión era separar el tiempo de espera del tiempo de ejecución.

Valoré varias alternativas:

| Alternativa | Consideración |
|---|---|
| Actions cada 30 minutos | Sencillo, pero con ejecuciones recurrentes y poca precisión |
| Actions cada 5 minutos | Más frecuencia, pero también más ejecuciones |
| Azure Function con timer | Económica, aunque necesita sondear las PR |
| Logic Apps con Delay until | Buena opción para una espera sencilla |
| Durable Functions | Timer persistente y reutilización de código y pruebas |
| Merge manual | Perfectamente válido si apenas necesitas programarlos |

Un cron cada 30 minutos supondría unas 1.440 ejecuciones mensuales. Si cada una consumiera un minuto facturable, serían aproximadamente 1.440 minutos al mes. Es una estimación, no una factura real.

Finalmente elegí **Azure Durable Functions**, porque permitía conservar el estado de una espera sin mantener una ejecución activa y aprovechar parte de la lógica que ya tenía implementada.

## Esperar sin ocupar un runner

Ahora, cuando añado `merge-programado` a una Pull Request, GitHub envía un webhook firmado mediante HMAC.

Una Azure Function valida la firma e inicia una orquestación identificada por la PR. Durable Functions crea un temporizador hasta la fecha indicada y conserva su estado sin ejecutar código continuamente.

Cuando llega la hora, vuelve a comprobar que la PR sigue abierta, mantiene la etiqueta, está lista para fusionarse y conserva tanto la fecha como el SHA esperados. Si todo es correcto, realiza el merge y lanza `deploy.yml` con el SHA fusionado. Si falla alguna validación, comenta el motivo y elimina la etiqueta.

También puedo cancelar la programación retirando la etiqueta. La terminación de la orquestación no es instantánea, por lo que la comprobación de la etiqueta al despertar evita que una cancelación perdida o tardía termine autorizando un merge.

![Flujo actual: webhook firmado, temporizador durable, merge con el SHA revisado y reconciliador horario.](/images/publications/merge-programado-sin-runner-2.png)

Para cubrir otro escenario, el de un webhook `labeled` que no llegue, añadí un reconciliador horario. Su trabajo es detectar Pull Requests etiquetadas que no tengan una orquestación activa e iniciarlas. Está desplegado y probado manualmente.

También he probado una programación a cinco meses vista: la orquestación permanece en `Running` y termina al retirar la etiqueta. Lo que todavía no he comprobado es que una espera tan larga llegue a ejecutarse a su hora.

Durable Functions no es completamente gratuito: mantener el estado y reanudar las orquestaciones implica operaciones y almacenamiento. Pero **el coste ya no depende de mantener un runner ocupado durante horas**.

Para desplegarlo elegí Azure Functions Flex Consumption en `northeurope`, porque permitía utilizar identidad gestionada y mantener deshabilitadas las claves compartidas del almacenamiento.

El token de GitHub y el secreto del webhook están en Key Vault, al que la Function accede mediante su identidad. También sustituí el token OAuth de `gh`, con permisos demasiado amplios, por un fine-grained PAT limitado a `Sertxito/web`.

## Ya que estaba, también arreglé Tech Riders Talks

La revisión me llevó a otra automatización: la sincronización semanal de Tech Riders Talks con YouTube.

Antes actualizaba directamente `main` sin pasar por una PR, así que ni la revisión ni los checks de la CI podían frenarlo. Ahora, cuando detecta cambios en `content/tech-riders-talks.json`, ejecuta las comprobaciones, crea una rama y abre una Pull Request.

Aquí también hubo que corregir el diseño. Inicialmente lanzaba `ci.yml` mediante `workflow_dispatch`, pero comprobé que esa ejecución no aparecía como check de la PR y GitHub mantenía el merge en estado `BLOCKED`.

La solución fue crear la Pull Request utilizando un token dedicado, `SYNC_TOKEN`, para que los checks de CI se disparen normalmente. El sync espera a que terminen y solo intenta fusionar cuando GitHub devuelve el estado `CLEAN`.

Lo he comprobado con un workflow específico: los checks aparecen en `SUCCESS` y la PR alcanza el estado `CLEAN`.

![Sincronización semanal de Tech Riders Talks: la PR solo se fusiona si los checks pasan y GitHub la deja CLEAN.](/images/publications/merge-programado-sin-runner-3.png)

La validación de los checks y de la protección de `main` ya está hecha. Lo que queda pendiente es observar la primera fusión real desde el sync, que llegará cuando aparezca un vídeo nuevo.

## Los errores que me encontré por el camino

Como suele pasar, el diseño era bastante más sencillo que conseguir que todo funcionara.

Estos fueron algunos de los problemas más interesantes:

- **ZIP de Windows en Linux.** El paquete contenía rutas como `src\...`, que el host Linux no interpretaba correctamente. Las funciones no aparecían hasta que generé el ZIP con `tar -a -c`.
- **GraphQL.** Intenté consultar `workflowName` directamente desde `CheckRun`, pero la información estaba en `checkSuite.workflowRun.workflow.name`.
- **Infraestructura.** `what-if` mostraba diferencias inesperadas porque propiedades como `appCommandLine`, `healthCheckPath` y `ftpsState` debían declararse en `sites/config/web`.
- **Key Vault.** Crear el recurso con RBAC no concede automáticamente permisos sobre sus secretos. Además, `az role assignment create` devolvía `MissingSubscription`, así que resolví la asignación mediante REST.
- **Git Bash.** Como `pkill` no estaba disponible en Windows, un fallback con `taskkill /IM node.exe` terminó cerrando todos los procesos Node. Funcionó, quizá demasiado bien.

También tuve que ajustar la observabilidad. Application Insights registraba correctamente las operaciones, pero el sondeo de Durable Functions generaba unas 1.700 trazas de `Azure.Core` en cinco minutos de actividad. Reduje esa categoría a `Warning` para evitar llenar la telemetría de ruido.

Y al hacer público el repositorio aproveché para aclarar las licencias: el código está bajo MIT, mientras que el contenido, la marca y el dominio quedan fuera, tal como recoge `CONTENIDO.md`.

Quedan un par de tareas de mantenimiento: renovar el token antes de que caduque, tanto en Key Vault como en el secreto `SYNC_TOKEN`, y corregir la configuración de correo para futuros merges. Los tres merges antiguos de `main` seguirán mostrando mi dirección personal, porque no voy a reescribir el historial por eso.

## ¿Y funciona?

Después de todos estos cambios, he podido validar bastante más que los componentes por separado.

La sincronización de Tech Riders Talks ya crea sus Pull Requests con un token dedicado, ejecuta los checks habituales y comprueba que GitHub devuelve el estado `CLEAN` antes de intentar fusionar.

También he probado la creación y cancelación de una programación a cinco meses vista, el reconciliador horario que recupera PR etiquetadas cuyo webhook no haya llegado y la validación del SHA.

De hecho, al probar un SHA incorrecto, el despliegue se detuvo antes de publicar nada y la PR recibió un comentario con el motivo.

El despliegue recibe el SHA fusionado, aunque he aceptado una limitación: un merge realizado con el token del usuario puede provocar un segundo despliegue del mismo commit. La concurrencia evita que se ejecuten simultáneamente, pero no elimina necesariamente esa duplicación.

Todavía quedan dos pruebas reales: el primer merge automático de Tech Riders Talks cuando aparezca un vídeo nuevo y, sobre todo, **el primer merge programado seguido de su despliegue**.

Y precisamente este artículo será la primera prueba completa del segundo.

Si estás leyéndolo en la web, al menos sabemos que ha llegado a publicarse. Si además lo ha hecho automáticamente a la hora prevista, habremos cerrado el círculo.

Y si no, seguramente tenga material para otro artículo.

## Al final, no era cuestión de conseguir más minutos

Todo empezó intentando organizar mejor las publicaciones de mi web y terminó obligándome a revisar cómo utilizaba GitHub Actions, las protecciones del repositorio, la gestión de secretos y parte de las automatizaciones.

Hacer público el código eliminaba buena parte del problema económico, pero no justificaba mantener un runner ocupado durante horas. Y mucho menos si mañana necesitara implementar algo parecido en un repositorio privado de un cliente.

La solución no era conseguir más minutos gratuitos, sino entender por qué los estaba consumiendo y cómo evitar que una automatización aparentemente sencilla dependiera de ellos.

**Un job de CI no es un temporizador. Y si necesitas mantener una máquina esperando cinco horas para ejecutar una operación de unos segundos, probablemente el problema no esté en el precio de la máquina, sino en cómo has diseñado la solución.**

Ahora solo queda comprobar que este artículo se publica cuando toca.

Y, a ser posible, sin volver a levantarme una mañana sin CI.
