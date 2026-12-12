# GRACOCC · Sitio institucional

Sitio estático en Astro para el Grupo de Investigación Consolidado en Gravitación, Cosmología, Campos y Cuerdas de la Universidad Nacional de Trujillo. Todo el HTML, CSS, JavaScript, fuentes e ilustraciones del sitio se sirve desde el hosting del proyecto. Los sitios independientes de eventos y los perfiles académicos se abren mediante enlaces.

## Revisión local en Windows

Extrae todo el ZIP en una carpeta y abre INICIAR.bat. Con Node.js 26 LTS (26.14.0 o posterior dentro de 26.x) y npm 11 instalados, instala las dependencias en el primer inicio, inicia Astro en 127.0.0.1 y abre el navegador. El primer inicio necesita conexión al registro npm.

La carpeta dist incluida contiene la compilación estática de revisión. Con las dependencias instaladas, se puede abrir con npm run preview. Montserrat y Poppins se sirven mediante los WOFF2 locales de dist. Conserva el proyecto en una carpeta antes de editarlo con Visual Studio Code.

Consulta [los permisos de los originales](migration/review-permissions.md). Para un eventual despliegue utiliza una compilación normal, con GRACOCC_REVIEW desactivado.

## Desarrollo

Instala la versión LTS de Node.js indicada en `.node-version` (incluye npm 11) y ejecuta estos comandos desde el repositorio.

```sh
npm ci --install-strategy=shallow
npm run dev
npm run validate
npm run build
npx playwright install chromium
npm test
```

El sitio compilado queda en `dist/`. Usa `npm run preview` para revisar la compilación. Configura `SCREENSHOT_DIR=capturas/final` al ejecutar las pruebas para capturar inicio, miembros y eventos en los tres tamaños. `CHECK_EXTERNAL=1` habilita la comprobación informativa de enlaces externos.

## Actualizar el contenido

Los archivos de `src/content/` son listas JSON. Añade un objeto en el archivo correspondiente y ejecuta la validación.

| Archivo | Campos editoriales |
| --- | --- |
| members.json | Identificador ASCII estable en `slug`, nombre, categoría, institución y fuente. Grado, cargo, áreas, correo y perfiles son opcionales. |
| events.json | Identificador, título, categoría, resumen, fuente y, si constan, fechas ISO AAAA-MM-DD, lugar, enlace oficial y bloques de participantes o comités. Usa fechas nulas cuando no estén disponibles. Usa `endMonth` (AAAA-MM) si solo se conoce el mes de cierre y `resources` para enlaces oficiales adicionales. |
| publications.json | Identificador, título oficial, autores, año, área, tipo y fuente. La ficha requiere afiliación explícita a GRACOCC (`affiliation`), los autores con esa afiliación (`affiliatedAuthors`) y una fuente de verificación. Revista, DOI, enlaces, resumen con permiso de reutilización y referencias a miembros son opcionales. `featured: true` activa la selección en Inicio. |
| research.json | Identificador, título, introducción y párrafos para cada línea confirmada. |
| calls.json | Identificador, título, resumen, categoría, inicio, fin, enlace de la convocatoria y fuente. Las fechas determinan la vigencia en Lima. |
| collaborations.json | Identificador, título, descripción, instituciones y fuente. `event` enlaza una ficha de evento existente. |

Las fichas de miembros y eventos se generan automáticamente. En investigación, los arreglos opcionales `projects`, `workingGroups`, `topics` y `collaborations` admiten el título, la descripción y la fuente de cada actividad verificada.

El español es el idioma predeterminado. El inglés está disponible en /en/ y el selector conserva la página o el perfil al cambiar de idioma. Las traducciones de contenido estructurado viven en `src/i18n/english.mjs`. Los nombres institucionales, los títulos bibliográficos y los documentos o afiches originales conservan su denominación o idioma de origen.

El buscador indexa las secciones, perfiles, eventos, publicaciones y datos estructurados del sitio, en el idioma seleccionado. Funciona en el navegador con un índice generado al compilar. El catálogo y los perfiles ofrecen descargas de citas en BibTeX y RIS.

Añade antiguos integrantes confirmados en `src/content/former-members.json` con `slug`, `name` y `source`. Los campos opcionales `period` y `periodEn` muestran el período documentado en español e inglés.

## Identidad y recursos

Los colores se centralizan en `src/styles/palette.css` y su procedencia figura en [el sistema visual](migration/visual.md). Montserrat y Poppins se empaquetan como WOFF2 desde Fontsource. Las licencias OFL se incluyen en `public/assets/fonts/`.

La compilación de producción sirve 35 imágenes recuperadas, incluidos el fondo, los retratos y los afiches, junto con el favicon y el logotipo nuevos. Incluye los PNG y JPG de `migration/review/` al subir el código a GitHub. Astro los copia a `dist/assets/revision/`, y las páginas usan rutas que respetan `SITE_BASE`. El inventario y el estado de los permisos están documentados en [el registro de recursos](migration/review-permissions.md).

Para reproducir la auditoría, instala Chromium y ejecuta `npm run scrape` seguido de `npm run assets`. Las capturas, copias de revisión y sus permisos se gestionan fuera de `public/`. El inventario registra la procedencia y el hash de cada archivo. Para preparar imágenes aprobadas, añade su hash y nombre ASCII a `migration/approved-assets.json` y ejecuta `npm run optimize`.

## Publicación en GitHub Pages

1. Sube el repositorio al destino institucional autorizado y usa `main` como rama de publicación.
2. En **Settings → Pages → Build and deployment**, elige **GitHub Actions**. El workflow toma el origen y subdirectorio de la configuración de Pages y publica `dist/`.
3. Para una compilación manual en subdirectorio, usa `SITE_URL=https://USUARIO.github.io` y `SITE_BASE=/REPOSITORIO`. Para un dominio propio, usa su origen HTTPS en `SITE_URL` y `SITE_BASE=/`. El origen determina los canonical y el sitemap.
4. Cuando se disponga de un dominio institucional, configúralo en **Settings → Pages → Custom domain**. Para un subdominio, configura un CNAME DNS hacia `USUARIO.github.io`. Para el dominio raíz, sigue los registros A/AAAA o ALIAS/ANAME admitidos por tu proveedor y la documentación vigente. Activa **Enforce HTTPS** cuando GitHub termine las comprobaciones. Con el workflow de Pages, el dominio se configura en GitHub. En publicación desde rama, GitHub administra el archivo `CNAME` con el nombre de host, sin protocolo.
5. Comprueba las rutas escritas en `migration/url-map.json` antes de cambiar el enlace institucional. Cualquier redirección desde el dominio de Google requiere acceso administrativo a la publicación de origen.

[Configuración oficial de dominios en GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Auditoría

Consulta [el informe de migración](migration/audit.md), [el inventario](migration/manifest.json) y [el mapa de rutas](migration/url-map.json).

## SEO y versión pública

La compilación sin `SITE_URL` sirve para revisar la versión de producción antes de conocer su URL pública. Define el origen HTTPS real con `SITE_URL` y el subdirectorio con `SITE_BASE` antes de publicar. El workflow de Pages obtiene ambos valores automáticamente. Para Search Console, configura `GOOGLE_SITE_VERIFICATION` en las variables de Actions y envía el sitemap tras verificar la propiedad. Consulta la [auditoría final](migration/auditoria-produccion.md).

La compilación pública usa los archivos de marca de `public/`. La galería de auditoría y el PDF de la resolución se conservan en el entorno de revisión local. Se puede compilar una versión sin los originales con `GRACOCC_PUBLIC_IMAGES=0`.
### Retratos de integrantes

Guarda cada foto en `public/assets/members/` con el identificador `slug` de la ficha como nombre. Se admiten `.avif`, `.webp`, `.png`, `.jpg` y `.jpeg`. La siguiente compilación de Astro la mostrará en el directorio y el perfil, con el isotipo superpuesto automáticamente. Mientras la foto esté pendiente, se mostrarán las iniciales o el retrato existente en el inventario.

### Vista previa al compartir

La imagen está en `public/og-cover.png`. Para sustituirla, conserva el nombre o actualiza la ruta y las dimensiones en `src/utils/social-cover.mjs`. El script `node scripts/make-social-card.mjs` reconstruye la tarjeta con la portada y el logotipo. Acepta opcionalmente la ruta a una versión de mayor resolución del logotipo. Astro utiliza `SITE_URL` y `SITE_BASE` para construir la URL absoluta de la imagen.
