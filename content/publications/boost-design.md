Podemos tener una arquitectura impecable, APIs robustas y una infraestructura preparada para casi cualquier cosa. Pero al final alguien tiene que utilizar lo que hemos construido. 🎨

Y ahí aparecen otros problemas: componentes casi iguales, valores visuales hardcodeados, estados que nadie diseñó, interfaces que funcionan con ratón pero no con teclado o un Figma que evoluciona por un lado mientras la aplicación lo hace por otro.

Ahí entra **BoostDesign**, mi Boost especializado en UX/UI para ayudarnos a transformar necesidades funcionales en experiencias consistentes, accesibles y preparadas para evolucionar con el producto.

## Del requisito funcional a UX

No siempre empezamos con un diseño. Muchas veces tenemos una historia de usuario, una tarea de Azure DevOps o Jira, o simplemente algo como:

> "Como cliente quiero ver mis pagos recurrentes y cancelar aquellos que ya no necesito."

Eso explica qué necesita hacer el producto, pero todavía tenemos que decidir qué información mostramos, cómo la organizamos, qué componentes necesitamos y qué ocurre cuando no hay datos, estamos cargando o algo falla.

`functional-to-ux-spec` transforma ese tipo de requerimientos en una especificación UX/UI sobre la que podamos trabajar. Si tenemos un conector de Azure DevOps o Jira disponible podemos incorporarlo al flujo; si no, basta con proporcionar el texto directamente.

Así reducimos la distancia entre **lo que necesita el usuario y lo que finalmente construimos**.

![Del requisito funcional a la especificación UX/UI, el wireframe y el diseño final, con sus estados y criterios de accesibilidad.](/images/publications/boost-design-functional-ux.png)

## Design System antes que colección de componentes

BoostDesign parte de un principio claro: **Design Tokens First**.

Colores, tipografía, espaciados, radios o temas deberían derivar de decisiones compartidas, no convertirse en valores independientes repartidos por toda la aplicación. Por eso el paquete incluye una base editable en `docs/design-tokens/` que podemos adaptar al producto y utilizar como punto de partida para paletas, escalas tipográficas, temas y componentes.

Este enfoque también resulta útil en aplicaciones que llevan tiempo creciendo. `component-inventory` permite catalogar los componentes existentes, detectar duplicidades y encontrar oportunidades de consolidación.

Porque a veces no necesitamos diseñar otro botón. Necesitamos descubrir por qué ya tenemos cinco. 😅

![BoostDesign transforma componentes duplicados y estilos inconsistentes en un design system con tokens y componentes reutilizables.](/images/publications/boost-design-system.png)

## Accesibilidad desde el principio

BoostDesign utiliza **WCAG 2.2 AA** y patrones **WAI-ARIA** como referencia para incorporar accesibilidad durante el diseño y la implementación, no como una auditoría cuando todo está terminado.

Semántica, navegación mediante teclado, foco, contraste, lectores de pantalla y touch targets forman parte de esas decisiones. También los diferentes estados de nuestros componentes: default, hover, focus, active, disabled, loading o error.

Si un estado va a existir en producción, deberíamos decidir cómo se comporta antes de que alguien termine improvisándolo. El mismo criterio se aplica al diseño responsive y a los temas claro y oscuro.

## Figma, componentes y código

BoostDesign puede trabajar con artefactos de Figma disponibles para revisar componentes y tokens, compararlos con nuestro sistema y proponer ajustes.

Pero **analizar Figma no significa sincronizar automáticamente Figma con nuestro código**. Las propuestas siguen necesitando revisión y el proyecto mantiene el control sobre sus design tokens. Además, Figma no es obligatorio: podemos partir de una aplicación existente, de su inventario de componentes o directamente de una especificación funcional.

Cuando esas decisiones llegan al código encontramos soporte para **Angular, React y Vue**, además de CSS/SCSS y diferentes estrategias de styling. La implementación puede variar según el proyecto, pero el lenguaje visual debería mantenerse coherente independientemente del framework.

Storybook completa el recorrido documentando componentes, variantes y estados para que ese conocimiento no termine escondido dentro del código.

## Del feedback visual a algo accionable

El feedback UX tampoco llega siempre perfectamente documentado. A veces recibimos una captura acompañada de:

> "Esto aquí se ve raro."

😅

`screenshot-reporter` ayuda a convertir ese comentario en algo sobre lo que podamos trabajar: qué elemento estamos analizando, qué problema observamos, qué criterio puede estar fallando y qué deberíamos revisar.

Las integraciones con Figma, Azure DevOps, Jira o herramientas de captura requieren que esas capacidades estén disponibles en nuestro entorno. BoostDesign aporta los procedimientos para trabajar con ellas, pero no instala esas herramientas ni necesita que compartamos credenciales en una conversación.

## Explorar primero, normalizar después

BoostDesign incorpora además un bridge opcional para **Hallmark**, pensado para separar la exploración visual de la construcción del sistema.

Podemos utilizar Hallmark para explorar una dirección visual para una landing, un hero o una composición y, después, utilizar BoostDesign para convertir esa propuesta en algo reutilizable y coherente con nuestros tokens, componentes y criterios de accesibilidad.

El recorrido sería:

**Explorar → revisar → normalizar → validar → implementar**

Hallmark es completamente opcional y solo necesitamos instalarlo si queremos incorporar esa fase de exploración:

`npx skills add nutlope/hallmark`

Así podemos experimentar visualmente sin convertir una herramienta externa en requisito para utilizar BoostDesign.

## Llevar BoostDesign a nuestro proyecto

BoostDesign incluye **4 agentes, 13 skills core y 3 instrucciones contextuales**, además del bridge opcional de Hallmark.

El paquete está disponible en npm:

`npx boost-uxdesign`

o directamente desde GitHub:

`npx github:Sertxito/boost_design-UX-with-Intent`

No necesita runtime propio ni servidor MCP, únicamente Node.js 20 o superior. El instalador prepara sus recursos para GitHub Copilot y añade una base inicial de design tokens sin sobrescribir los que ya tengamos.

A partir de ahí podemos empezar donde realmente esté nuestro proyecto: un requerimiento funcional que necesita aterrizarse, una interfaz que queremos auditar, un design system que debe evolucionar o un catálogo de componentes que empieza a crecer demasiado.

## Diseñar con intención

BoostDesign conecta **requisitos, UX, design system, accesibilidad e implementación** para evitar que cada parte del producto evolucione por su cuenta.

No se trata de crear más componentes ni de convertir cualquier tarea en un rediseño. Se trata de tomar decisiones con intención, reutilizarlas y conseguir que sigan funcionando conforme crece el producto.

Porque diseñar mejor no significa diseñar más.

**Menos improvisación visual. Más diseño con intención.**

## Recursos

- [Repositorio de BoostDesign](https://github.com/Sertxito/boost_design-UX-with-Intent)
- [Paquete BoostDesign en npm](https://www.npmjs.com/package/boost-uxdesign): `boost-uxdesign`
