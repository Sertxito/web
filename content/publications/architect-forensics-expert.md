Este proyecto no es nuevo. Llevo bastante tiempo refinándolo, probándolo en distintos escenarios y ajustando cosas. Pero entre unas cosas y otras nunca terminaba de liberarlo. Y, sinceramente, tampoco quería hacerlo hasta estar seguro de que los resultados que estaba obteniendo me convencían de verdad.

Así que ahora sí: **Architect Forensics Expert ya está disponible.**

Y nace de algo que, al menos en mi caso, me encuentro constantemente. No sé vosotros, pero yo diría que el 99 % de los proyectos en los que termino trabajando son heredados. Rara vez llegas a un repositorio que acaba de empezar, perfectamente documentado, con todas las decisiones explicadas y alguien capaz de contarte exactamente por qué cada cosa está donde está.

Lo normal es bastante menos bonito: heredas años de decisiones, cambios de equipo, prioridades que fueron cambiando, documentación que se quedó atrás y deuda técnica acumulada por el camino. Porque cuando heredas un proyecto, **no heredas solo código. Heredas también su historia, sus decisiones y sus problemas.**

Y todos sabemos cómo acaba pasando. A veces ha faltado tiempo para documentar. Otras veces el traspaso no fue todo lo bueno que debería. Hay decisiones que tenían sentido hace tres años, pero nadie recuerda por qué se tomaron; configuraciones que «siempre han estado ahí» e integraciones de las que nadie quiere tirar demasiado del hilo.

Y luego está algo parecido al **problema de los limones**. En economía describe una situación de asimetría de información: quien vende un coche usado sabe mucho más sobre sus problemas reales que quien lo compra.

En software pasa algo parecido. Cuando recibes un sistema, normalmente te cuentan bastante bien qué funciona, cómo debería funcionar y cuáles son sus piezas principales. Los problemas, las excepciones, los apaños históricos y ese componente que nadie quiere tocar suelen aparecer un poco más tarde.

Entonces abres el repositorio y empiezas a reconstruir la historia: código, configuración, dependencias, despliegues, datos, integraciones, infraestructura... Piezas que por separado cuentan algo, pero que solo cuando empiezas a conectarlas permiten entender de verdad qué sistema tienes delante.

Y ahí es donde para mí empieza lo interesante. Porque la tentación es ir directamente a la solución: cambiar de framework, separar el monolito, moverlo a la nube, modernizar el stack o directamente empezar de cero. Pero antes de decidir qué hacer hay una pregunta mucho más básica: **¿entendemos de verdad el sistema que tenemos delante?**

El código es solo una parte de la respuesta. También cuentan la configuración, las dependencias, los despliegues, los datos, las integraciones y las señales que deja la operación. Si no conectamos esas piezas, cualquier recomendación corre el riesgo de sonar convincente mientras parte de una imagen incompleta.

Por eso he creado **Architect Forensics Expert**, un boost para GitHub Copilot pensado para ayudar a reconstruir sistemas, analizar riesgos y tomar decisiones de evolución basadas en evidencias.

## Del repositorio a una decisión que se pueda explicar

No quería quedarme en otro prompt que pidiera «analiza esta arquitectura». Un análisis útil necesita un recorrido: entender qué hay, seguir los flujos importantes, separar hechos de hipótesis y explicar por qué una recomendación tiene sentido.

Architect Forensics Expert reúne instrucciones, agentes, skills y material de referencia para recorrer ese proceso desde distintos ángulos. Puede ayudar a reconstruir sistemas desconocidos a partir del código, la configuración y las evidencias de despliegue; revisar plataformas heredadas; analizar arquitectura cloud y deuda técnica; y plantear una evolución por fases.

La idea tampoco es invocar a todos los especialistas ante cada pregunta. Cuando la delegación está disponible, un agente coordinador selecciona los ámbitos que pueden aportar valor, mientras que los agentes especializados profundizan en áreas como cloud, seguridad, rendimiento, IA, recuperación de sistemas legacy, deuda técnica y due diligence.

![Flujo de Architect Forensics Expert: del repositorio y las evidencias a los hallazgos y las opciones de evolución.](/images/publications/architect-forensics-expert-flow.png)

## Evidencias primero; recomendaciones después

Una puntuación o una lista de buenas prácticas puede parecer precisa sin decir demasiado sobre el sistema que tenemos delante. Por eso el boost incorpora scorecards guiadas por evidencias, checklists y plantillas que ayudan a estructurar el análisis y, sobre todo, a hacer visibles sus límites.

Cada hallazgo sigue un formato común de nueve campos: evidencia, causa raíz, impacto de negocio, impacto técnico, riesgo, recomendación, esfuerzo estimado, valor esperado y prioridad. Así, un problema no se queda simplemente en «esto está mal»: podemos rastrear qué lo demuestra, qué consecuencias tiene y qué acción concreta proponemos.

La diferencia importa. No es lo mismo afirmar que una aplicación «tiene deuda técnica» que identificar qué acoplamiento impide desplegar una parte por separado, explicar cómo afecta a la entrega y proponer qué cambio puede reducir ese coste sin introducir más riesgo del necesario.

![Ejemplo de hallazgo forense: desde una evidencia concreta hasta una recomendación priorizada.](/images/publications/architect-forensics-expert-finding.png)

## Modernizar no siempre significa reescribir

Cuando entendemos mejor lo que tenemos delante, también podemos discutir las alternativas con más criterio. El marco de decisión contempla cinco caminos:

- **KEEP**, si el sistema sigue siendo adecuado y tiene sentido mantenerlo.
- **REFACTOR**, si necesitamos mejorar su calidad interna sin cambiar sus límites.
- **MODERNIZE**, si queremos evolucionar el stack conservando la arquitectura.
- **REPLATFORM**, si cambiar de plataforma resuelve una necesidad real.
- **REBUILD**, si el desajuste o la deuda justifican empezar de nuevo.

No son etiquetas para colocar al final de una presentación. Sirven para comparar valor, esfuerzo y riesgo entre alternativas y evitar que la respuesta por defecto sea adoptar la tecnología de moda o reescribirlo todo. Porque a veces la mejor decisión de arquitectura es modernizar.

![Cinco caminos para evolucionar un sistema, según el contexto y las evidencias disponibles.](/images/publications/architect-forensics-expert-evolution-paths.png)

## Un conjunto de herramientas, no una respuesta mágica

El boost aporta estructura al análisis, no sustituye el conocimiento del equipo ni convierte las hipótesis en hechos. **Una incógnita no debería disfrazarse de certeza.** Las decisiones siguen siendo nuestras.

Ya está disponible con licencia MIT. Puedes instalarlo en tu proyecto con:

```bash
npx boost-architect-forensics-expert
```

Tienes el código y los ejemplos en [GitHub](https://github.com/Sertxito/boost_architect-forensics-expert) y el paquete en [npm](https://www.npmjs.com/package/boost-architect-forensics-expert).

Antes de modernizar, toca entender. Y cuanto mejores sean las evidencias, mejores serán las decisiones.
