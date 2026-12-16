# Sertxito

Web personal de Sergio Hierro para presentar su perfil, trayectoria, proyectos,
sesiones, actividad comunitaria y contenido. Además de servir como portfolio,
publica artículos completos en Markdown y mantiene una agenda de próximos
eventos.

El repositorio contiene la aplicación web y su infraestructura de producción.
No contiene un backend de negocio separado: el contenido se mantiene junto al
código y se compila con la aplicación.

## Arquitectura

La solución es una aplicación Next.js con App Router, prerenderizada durante el
build y ejecutada como paquete `standalone` en Azure App Service. La mayoría de
las páginas se generan estáticamente; las interacciones de cabecera y carrusel
son componentes cliente acotados. No hay API propia, base de datos, CMS,
autenticación de usuarios ni almacenamiento mutable.

```mermaid
flowchart LR
    author["Desarrollo editorial<br/>lib/content.ts · content/ · public/"]
    repo["Repositorio GitHub"]
    youtube["Páginas públicas de YouTube"]
    sync["GitHub Actions<br/>sincronización semanal"]
    youtube --> sync --> repo

    subgraph ci["GitHub Actions · aplicación"]
        checks["CI: lint · tipos · tests · build"]
        package["Montaje standalone<br/>public/ · .next/static · content/"]
        artifact["Artefacto webapp · app.zip"]
        checks --> package --> artifact
    end

    subgraph azure["Azure"]
        app["App Service Linux<br/>Node.js 24 · Next standalone"]
        insights["Application Insights"]
        logs["Log Analytics"]
        app -->|"connection string y extensión"| insights
        insights --> logs
    end

    browser["Navegador"]
    author --> repo --> checks
    artifact -->|"deploy ZIP · OIDC"| app
    browser -->|"HTTPS · HTML, CSS, JS e imágenes locales"| app
    browser -->|"enlaces externos"| external["YouTube · LinkedIn · GitHub<br/>Sessionize · comunidades y eventos"]

    subgraph infraWorkflow["GitHub Actions · infraestructura"]
        infraCI["PR: validación Bicep"]
        whatif["main: what-if"]
        provision["main: despliegue de recursos"]
        infraCI --> whatif --> provision
    end
    repo --> infraCI
    provision -->|"OIDC"| azure
```

### Componentes y responsabilidades

- **`app/`** contiene las rutas, layouts, componentes de interfaz y estilos
  globales. Los componentes son Server Components por defecto; `StickyHeader`
  y `ContentCarousel` son islas cliente para la medición del encabezado y el
  desplazamiento del carrusel.
- **`lib/content.ts`** es el catálogo tipado de perfil, navegación, proyectos,
  sesiones, eventos, enlaces sociales, playlists y publicaciones.
- **`content/tech-riders-talks.json`** contiene los episodios sincronizados de
  Tech Riders Talks, que el catálogo incorpora durante el build.
- **`content/publications/`** guarda el cuerpo de los artículos en Markdown.
  `lib/publications.ts` lee el archivo asociado al slug; la ruta
  `app/articulos/[slug]/page.tsx` construye las páginas conocidas durante el
  build.
- **`public/`** contiene imágenes, logotipos y otros recursos
  estáticos. No se descargan imágenes de un CMS ni de una API en tiempo de
  ejecución.
- **`infra/`** declara en Bicep App Service, el plan, Application Insights,
  Log Analytics y la identidad federada del pipeline.
- **`.github/workflows/`** separa validación/despliegue de la aplicación de
  validación/provisión de infraestructura.

### Flujo de una página

1. El contenido estructurado y los archivos Markdown se leen desde el
   repositorio durante `next build`.
2. Next genera las rutas estáticas, metadatos y HTML; los artículos se limitan
   a los slugs enumerados en `publications`.
3. El workflow ensambla el resultado standalone con los recursos estáticos y
   lo publica como ZIP.
4. Azure App Service ejecuta `node server.js`. El navegador recibe páginas y
   recursos locales; las acciones de carrusel y medición de cabecera se
   hidratan en el cliente.
5. Los botones a YouTube, LinkedIn, GitHub, Sessionize y otras comunidades son
   enlaces a esos servicios. La sincronización semanal consulta YouTube desde
   GitHub Actions, no desde el servidor de la web.

No existe el flujo habitual `Frontend → API → base de datos`. La web es de
lectura y sus datos editoriales se versionan con la propia aplicación.

## Stack tecnológico

| Tecnología | Responsabilidad en este proyecto |
|---|---|
| Next.js 16 App Router | Rutas, layouts, metadatos, generación estática, optimización de imágenes y servidor standalone. |
| React 19 | Composición de la interfaz y componentes de servidor/cliente. |
| TypeScript 5, modo estricto | Tipado de componentes y del catálogo editorial compartido. |
| `react-markdown` | Conversión del Markdown local de cada artículo a contenido renderizado; se desactiva HTML embebido. |
| CSS global | Sistema visual responsive, sin framework CSS adicional. Incluye estilos de foco y preferencia de movimiento reducido. |
| Node.js 24 y npm | Build, pruebas y servidor de producción. La versión mayor está acotada en `package.json`. |
| Node test runner | Pruebas de contenido y pruebas HTTP, sin framework de tests adicional. |
| ESLint | Lint de `app/`, `lib/`, `tests/` y configuración del proyecto. |
| Azure App Service (Linux) | Ejecución de Node y del servidor Next standalone sobre un plan B1 de una instancia. |
| Bicep | Declaración y actualización repetible de los recursos Azure. |
| GitHub Actions | CI, empaquetado, despliegue de la aplicación y despliegue de infraestructura. |
| GitHub OIDC / Microsoft Entra | Inicio de sesión del pipeline en Azure mediante identidad federada, sin secreto de service principal almacenado en GitHub. |
| Application Insights y Log Analytics | Recursos de observabilidad declarados por infraestructura; el workspace configura 30 días de retención. |

Las versiones exactas de dependencias npm están fijadas en `package-lock.json`.

## Estructura del repositorio

```text
app/
  (secciones)/          Rutas de Sobre mí, Sesiones, Proyectos, Contenido y Comunidad
  articulos/            Archivo y páginas estáticas por slug
  page.tsx              Portada
  layout.tsx            Layout raíz, idioma y metadatos generales
  site-chrome.tsx       Cabecera, pie, marca, iconos y redes
  sticky-header.tsx     Medición cliente de la altura de cabecera
  content-carousel.tsx  Carrusel cliente accesible
  video-playlist.tsx    Composición reutilizable de playlists y vídeos
  globals.css           Estilos y breakpoints globales
lib/
  content.ts            Catálogo y modelos editoriales tipados
  publications.ts       Lectura validada de Markdown por slug
content/
  publications/         Cuerpo Markdown de los artículos
  tech-riders-talks.json Episodios de la playlist
public/
  images/               Marca, contenido y eventos
tests/
  content.test.mjs      Pruebas de datos y contratos de contenido
  http.test.mjs         Pruebas HTTP contra el servidor local
  sync-talks.test.mjs   Pruebas de sincronización de vídeos
infra/
  main.bicep            Composición de recursos a nivel de resource group
  main.parameters.json  Parámetros del entorno desplegado
  modules/              Módulos Bicep por recurso
.github/workflows/
  ci.yml                Validación, build y prueba del paquete
  deploy.yml            Despliegue de la aplicación
  infra.yml             Validación y despliegue de infraestructura
  sync-tech-riders-talks.yml Sincronización semanal de la playlist
scripts/
  sync-tech-riders-talks.mjs Actualización de episodios
  setup-azure-auth-for-pipeline.ps1
functions/
  scheduled-merge/      Function App del merge programado (webhook, orquestación y merge)
.azure/
  pipeline-setup.md     Procedimiento de bootstrap, OIDC y dominio
```

## Rutas principales

| Ruta | Contenido |
|---|---|
| `/` | Presentación, indicadores, accesos, publicaciones recientes y agenda. |
| `/sobre-mi` | Biografía y credenciales. |
| `/sesiones` | Sesiones y grabaciones. |
| `/proyectos` | Repositorios y demos enlazados. |
| `/contenido` | Artículos y playlists de vídeo. |
| `/comunidad` | Iniciativas, encuentros, comunidades y voluntariado. |
| `/articulos` | Archivo de artículos publicados localmente. |
| `/articulos/:slug` | Artículo prerenderizado desde el catálogo y su Markdown. |
| `/publicaciones/:path*` | Redirección permanente 308 a `/articulos/:path*` para conservar enlaces anteriores. |

Las rutas no encontradas muestran una página 404 en español con destinos de
navegación útiles.

## Configuración local

### Requisitos

- Node.js `>=24.0.0 <25`, según `package.json`.
- npm.
- No se necesita Azure, base de datos, servicio externo ni archivo `.env` para
  desarrollo local.

### Instalar y ejecutar

Desde la raíz del repositorio:

```powershell
npm ci
npm run dev
```

La web queda disponible en `http://localhost:3000`.

Para validar el build y ejecutar el servidor de producción:

```powershell
npm run build
npm start
```

El build prepara el paquete standalone, incluyendo `public/`, `.next/static/`
y `content/`. `npm start` arranca el `server.js` de ese paquete; no uses
`next start` directamente con esta configuración.

### Variables de entorno

La aplicación no lee variables propias de negocio ni requiere secretos locales.
`TEST_URL` es opcional para `test:http`; por seguridad, esa suite solo acepta
hosts loopback (`127.0.0.1`, `localhost` o `::1`) y por defecto prueba
`http://127.0.0.1:3000`.

En producción:

- App Service configura `NODE_ENV=production`, `HOSTNAME=0.0.0.0` y el comando
  `node server.js`; el puerto lo proporciona el entorno de App Service.
- Bicep establece la connection string de Application Insights y habilita su
  extensión para App Service.
- GitHub Actions usa estas **variables de entorno del Environment `production`**:
  `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`,
  `AZURE_RESOURCE_GROUP` y `AZURE_WEBAPP_NAME`. Son identificadores y nombres
  de recursos; el workflow no almacena un secreto de inicio de sesión.
- GitHub emite un token OIDC efímero al workflow con permiso `id-token: write`.
  La identidad federada de Azure debe confiar en el subject correspondiente al
  repositorio y al Environment `production`.

No se deben copiar credenciales reales a `.env`, parámetros Bicep ni al código.

### Pruebas y calidad

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

`npm run test:http` requiere que haya un servidor local escuchando en el host y
puerto de `TEST_URL`:

```powershell
# En otra terminal, desde la raíz:
npm run dev

# Ejecutar después:
npm run test:http
```

Las pruebas HTTP verifican las páginas, estado 404, redirecciones, artículos
completos, enlaces, recursos estáticos y hoja CSS. En CI se ejecutan además
contra el paquete standalone ensamblado, no solo contra el servidor de
desarrollo.

## Datos y almacenamiento

- **Persistencia editorial:** Git es la fuente de verdad. Los metadatos y
  listados están en `lib/content.ts`, salvo los episodios de Tech Riders Talks
  en `content/tech-riders-talks.json`; los artículos completos, en
  `content/publications/*.md`; las imágenes se versionan bajo `public/`.
- **Generación:** `generateStaticParams()` obtiene los slugs de la lista
  tipada de publicaciones. `dynamicParams = false` evita aceptar slugs que no
  estén en ese catálogo.
- **Validación del contenido:** el lector comprueba el formato del slug y que
  el Markdown no esté vacío. El renderizador desactiva HTML; las imágenes
  Markdown deben apuntar a la ruta local `/images/publications/` y a formatos
  permitidos.
- **Datos operativos:** Application Insights envía al workspace de Log
  Analytics configurado por Bicep; la retención del workspace es 30 días.
- **No hay** base de datos, Blob Storage, CMS, almacenamiento de sesiones,
  formularios de envío ni datos de usuario persistidos por la aplicación.

Para publicar o corregir contenido se cambia el catálogo, el Markdown o los
recursos del repositorio y se despliega una nueva versión.

## Seguridad y autenticación

- La web es pública. No hay inicio de sesión de usuario, autorización de
  contenido ni gestión de cuentas.
- GitHub Actions se autentica en Azure mediante OIDC con una identidad
  administrada asignada por el usuario y una credencial federada. El subject
  se fija en los parámetros Bicep; no se guarda un client secret en GitHub.
- El script `scripts/setup-azure-auth-for-pipeline.ps1` asigna **Contributor**
  al principal del pipeline en el resource group y configura las variables del
  Environment. Es el permiso que declara el procedimiento actual; no es una
  asignación de mínimo privilegio.
- App Service fuerza HTTPS, TLS mínimo 1.2, deshabilita FTPS y autenticación
  básica de publicación SCM/FTP, y ejecuta Node 24 sobre Linux.
- Los enlaces externos usan `noopener noreferrer`; el Markdown no permite HTML
  arbitrario y las imágenes de artículos se limitan a recursos locales con
  nombre/extensión permitidos.
- No hay llamadas desde el navegador a una API propia; por ello el repositorio
  no configura CORS. Tampoco se observan políticas CSP, WAF ni autenticación
  para rutas de usuario en el código revisado.

## CI/CD y despliegue

### Aplicación

`.github/workflows/ci.yml` corre en PRs hacia `main`, llamadas reutilizables y
ejecución manual. Usa Ubuntu y Node 24, y realiza:

1. `npm ci`, lint, TypeScript, pruebas de contenido y build. El build ensambla
   `.next/standalone` con `public/`, `.next/static/` y `content/`, necesarios
   para servir imágenes, estilos, JavaScript y artículos.
2. Inicio de `server.js` y `npm run test:http` contra el paquete ya montado.
3. Creación de `app.zip` y publicación del artefacto `webapp` durante siete días.

`.github/workflows/deploy.yml` se ejecuta en cada push a `main` salvo cambios
exclusivamente de infraestructura; también permite ejecución manual. Los merges
hechos con un token de usuario disparan ese push. Los hechos con `GITHUB_TOKEN`
no lo disparan, así que no deben usarse para fusionar.
Invoca el workflow CI, descarga el artefacto generado, inicia sesión con OIDC,
despliega el ZIP mediante `az webapp deploy` y reintenta una petición a `/`
hasta obtener HTTP 200 (30 intentos, 10 segundos entre ellos).

### Actualización de Tech Riders Talks

`.github/workflows/sync-tech-riders-talks.yml` consulta la playlist pública
de Tech Riders Talks los lunes a las 14:05 en `Europe/Madrid` y también se puede
ejecutar manualmente desde `main`. GitHub Actions puede iniciar una ejecución
programada con retraso.

No necesita clave ni API. El workflow debe estar en la rama predeterminada;
su token necesita permisos de escritura de contenido, PR y Actions, y la
configuración de Actions debe permitir que el bot cree pull requests. `main` no
admite push directo, así que el bot publica por PR.

El script lee las páginas públicas de YouTube y comprueba los primeros tres
vídeos de la playlist, que debe mantenerse ordenada con los más recientes
primero. Añade los nuevos desde la fecha del último episodio catalogado,
conserva los anteriores. Las miniaturas se enlazan directamente desde YouTube,
sin copiarlas al repo. Así aparecen
en la playlist de `/contenido` y, según su fecha, en «Últimas publicaciones».
Si no hay novedades no crea rama ni PR ni despliega. Si hay cambios, crea una
rama `sync/tech-riders-talks-<run>`, abre una PR, ejecuta lint, tipos, pruebas
y build, espera a la CI y mergea con el SHA revisado; después solicita el
workflow de despliegue. YouTube puede cambiar el formato de sus páginas o bloquear
el acceso automatizado: en ese caso la ejecución falla sin ocultar el error. Si la
PR se creó pero no se mergeó, revísala en GitHub; si el merge tuvo éxito pero falló
la solicitud de despliegue, ejecuta **Deploy** manualmente desde `main`.

### Merge programado de una PR

El merge programado lo ejecuta una Azure Function (`functions/scheduled-merge`)
con un durable timer: no consulta nada mientras espera y se dispara a la hora
exacta. Recibe los eventos de la PR por un webhook del repositorio.

1. Abre una PR hacia `main`, espera a que pase la CI y añade una línea
   independiente a su descripción, por ejemplo:

   ```text
   Merge programado: 2026-12-07T14:05:00+01:00
   ```

   Usa la hora de Madrid con segundos y el offset correcto: `+01:00` en
   invierno o `+02:00` en verano. Las fechas inválidas o ambiguas se rechazan
   con un comentario en la PR.
2. Añade la etiqueta `merge-programado`. El webhook arranca la orquestación de
   esa PR. Si cambias la hora, vuelve a quitar y añadir la etiqueta.
3. Quitar la etiqueta cancela la espera de inmediato. Si la PR se cierra antes
   de la hora, la espera termina sin fusionar.
4. A la hora programada la función vuelve a comprobar la PR: no es borrador, la
   CI y el resto de checks están en verde, no hay conflictos y ninguna revisión
   bloquea. Si no está lista, comenta el motivo y quita la etiqueta. Si está
   lista, fusiona con el SHA revisado, así que no entra ningún commit nuevo, y
   el push resultante en `main` dispara `deploy.yml`, sin un segundo despliegue.
   Una vez por hora, un temporizador arranca de nuevo las PR etiquetadas que
   no tengan orquestación en marcha, por si un webhook se perdió.
5. Si falla el merge o la solicitud de despliegue, la función comenta el error en
   la PR. Si el merge se completó pero el despliegue no, ejecuta **Deploy**
   manualmente desde `main`. Cada fallo queda como comentario en la PR. Las
   trazas de ejecución llegan a `appi-sertxito-prod-a96f`, filtrando por el rol
   `func-sertxito-merge-a96f`, y el estado de cada orquestación (`merge-pr-<n>`)
   se consulta en la API de Durable de la Function App.

Infraestructura: el merge programado se despliega con su propio fichero, no con
`main.bicep`, para no tocar la web:

```powershell
az deployment group create -g sertxito -f infra/scheduled-merge.bicep `
  -p sessionId=<id> deployedBy="<nombre>" createdAt=<fecha ISO> environmentName=sertxito-prod-a96f
```

Los secretos `github-merge-token` y `github-webhook-secret` están en el Key
Vault `kv-sertxito-merge-a96f`. El webhook del repositorio apunta a
`https://func-sertxito-merge-a96f.azurewebsites.net/api/github-webhook` y
envía solo eventos `pull_request`.

### Infraestructura

`.github/workflows/infra.yml` se activa en PRs y pushes a `main` que cambian
`infra/` o el propio workflow, y también admite ejecución manual:

- En PR ejecuta `az bicep build`; no aprovisiona recursos.
- En pushes a `main` y ejecuciones manuales ejecuta `what-if` y después
  `az deployment group create`.
- Utiliza el Environment `production` y OIDC para autenticarse.

El aprovisionamiento está definido en `infra/main.bicep` y sus módulos:

- App Service Linux con plan Basic B1, una instancia, Node 24, `node server.js`,
  HTTPS, HTTP/2 y health check en `/`.
- Application Insights conectado a un workspace de Log Analytics de 30 días.
- Identidad administrada user-assigned para GitHub Actions y credencial
  federada.
- Identidad system-assigned en App Service, sin permisos de aplicación
  adicionales declarados en los módulos revisados.

### Bootstrap y dominio

El procedimiento completo está en [`.azure/pipeline-setup.md`](./.azure/pipeline-setup.md).
En resumen, después de aprovisionar Bicep una primera vez con permisos Azure
adecuados, se configura GitHub con:

```powershell
./scripts/setup-azure-auth-for-pipeline.ps1 -ProtectMain
```

El script crea/configura el Environment `production`, variables, asignación de
rol y, si GitHub lo permite, protección de `main` exigiendo CI. La protección
de rama en repositorios privados puede depender del plan GitHub. La guía
también documenta el procedimiento manual para DNS y certificado del dominio
personal; el dominio no se declara en los módulos Bicep actuales.

## Decisiones arquitectónicas relevantes

| Contexto comprobable | Decisión visible | Consecuencia |
|---|---|---|
| El sitio publica información de lectura, artículos y enlaces, sin flujos de usuario. | Mantener frontend y contenido en una aplicación Next; no incorporar API ni base de datos. | Menos servicios que operar y contenido revisable en Git; cualquier cambio editorial pasa por build y despliegue. El motivo original de esta elección no consta en un ADR. |
| Los artículos deben leerse en la web y conservar una URL propia. | Markdown local, catálogo tipado, slugs generados estáticamente y redirecciones desde `/publicaciones`. | No se depende de LinkedIn para entregar el texto; los enlaces originales sirven como referencia. El contenido no se edita mediante un CMS. |
| Azure debe recibir un artefacto reproducible de Next standalone. | CI copia los recursos que el paquete standalone no trae de forma automática, prueba el paquete y despliega ese ZIP. | El smoke test se acerca al entorno publicado y descubre errores de empaquetado que un build por sí solo no detecta. |
| GitHub Actions necesita administrar App Service e infraestructura. | Federación OIDC con identidad administrada, en vez de un secreto de service principal. | Evita guardar credenciales duraderas; requiere que el subject federado coincida exactamente con los claims de GitHub. |
| El contenido publicado está en español. | `<html lang="es">`, metadatos en español y rutas con nombres españoles. | Semántica y SEO coherentes con el idioma publicado; no existe sistema de traducciones. |
| Navegación fija, encabezados de altura variable y contenido responsive. | Cabecera sticky medida con `ResizeObserver`; su altura se refleja en `--header-height` para el scroll. | Los anclajes y el salto al contenido pueden evitar quedar ocultos cuando cambia la altura. La implementación cliente se limita al encabezado. |

No hay ADRs formales en el repositorio. La tabla describe decisiones inferibles
del código/configuración y, cuando no hay evidencia del motivo, lo dice
expresamente.

## Evolución técnica

El historial disponible empieza el **28 de octubre de 2026** con la web ya
implementada; no conserva un brief, prototipo anterior ni una arquitectura
previa con backend. Por tanto, no es posible afirmar cuáles fueron todas las
opciones consideradas al principio.

1. **Publicación inicial (`e20ce36`, 28 oct.)**: aparece la aplicación personal
   Next.js. El commit es un punto de partida del repositorio, no evidencia de
   cómo se diseñó antes de publicarla.
2. **Operación desde GitHub Actions (`0348c46`, PR #1)**: se incorporan CI,
   paquete standalone, pruebas HTTP del paquete, App Service y módulos Bicep.
   La solución pasa de ser solo código web a incluir su camino de despliegue.
3. **Corrección federación (`13abe96`, PR #2)**: el inicio Azure fallaba con
   `AADSTS700213` porque el subject presentado por GitHub usaba IDs inmutables,
   distintos del formato configurado. Tras corregir la credencial manualmente
   en Azure, el cambio se guardó también en Bicep para que infraestructura no
   revirtiera la corrección.
4. **Evolución editorial (`a31e2b3`, PR #3)**: se amplían biografía, agenda y
   contenido comunitario; el PR registra comprobaciones responsive en
   navegador y añade regresiones.
5. **Navegación y accesibilidad (`04d40e2`, PR #4)**: se añade cabecera sticky
   compartida, medición dinámica de altura y mejoras para 404 y navegación por
   teclado.
6. **Ajuste visual (`cf08d04`, PR #5)**: se amplían a 28 px los espacios
   vertical y horizontal de la portada a partir de feedback UX.

Los cambios de producto se han realizado dentro del frontend. La evolución
operativa más significativa fue conectar el build con Azure y alinear la
identidad federada con el subject real de GitHub.

## Mejoras futuras — propuesta

Estas son oportunidades de mejora, no funcionalidades existentes ni decisiones
ya aprobadas:

- **Reducir privilegios:** sustituir Contributor a nivel de resource group por
  los permisos mínimos necesarios y revisar si el pipeline de infraestructura
  y el de aplicación necesitan identidades separadas.
- **Reforzar el cambio de infraestructura:** hacer visible/revisable el
  resultado de `what-if` antes de aprovisionar y comprobar que el Environment
  `production` exige aprobación cuando el riesgo lo requiera.
- **Mejorar salud operativa:** añadir un endpoint de health dedicado si `/`
  deja de representar salud suficiente; definir alertas y verificar
  explícitamente qué telemetría llega a Application Insights. El repositorio
  configura el recurso/extensión, pero no documenta alertas ni paneles.
- **Proteger la cadena de suministro:** fijar acciones de GitHub por SHA
  completo, automatizar actualización de dependencias y añadir análisis de
  dependencias al pipeline.
- **Escalar el modelo editorial solo si hace falta:** validar el esquema
  editorial en un único punto y valorar un CMS únicamente si la frecuencia o
  el número de editores justifican introducir otro servicio y su operación.
- **Pruebas de accesibilidad y visuales:** automatizar comprobaciones de
  accesibilidad y viewport. El historial de PR registra pruebas manuales de
  navegador, pero no hay una suite visual automatizada en el repositorio.
- **Dominio como infraestructura:** incorporar DNS/binding/certificado al
  proceso gestionado si se quiere eliminar el paso manual, evaluando antes el
  soporte y el ciclo de vida de esos recursos.

## Documentación de despliegue

- [Configuración del pipeline y dominio](./.azure/pipeline-setup.md)
- [Infraestructura Bicep](./infra/)
- [Workflows](./.github/workflows/)

## Licencia

- El código se publica bajo la [licencia MIT](./LICENSE).
- El contenido, la marca y el dominio no están cubiertos por esa licencia; ver [CONTENIDO.md](./CONTENIDO.md).
