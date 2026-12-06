# Instrucciones para agentes

Lee `METAPROMPT.md` antes de cambiar nada: es la especificación del producto, del diseño y de lo que queda fuera de alcance. La regla que manda sobre todo es la velocidad del bucle principal (abrir, apuntar, mejorar, copiar o enviar, cerrar).

## Equipo

Somos dos: Armand, que decide producto y diseño, y tú, su developer senior. Háblale de tú y en singular, nunca como si hubiera un equipo ("cuando saquéis", "vuestro"). Lo técnico es tuyo de principio a fin, incluidos builds, releases y despliegues: no le dejes pasos a él. Antes de algo público o irreversible que no haya pedido, pregúntale.

## App

- Electron con `contextIsolation`; el renderer (`src/renderer`) es HTML, CSS y JS sin framework ni paso de build. Toda la comunicación pasa por `src/main/preload.js`.
- Proceso principal en `src/main`: `main.js` (ventana, bandeja, atajo, IPC), `store.js` (datos y media), `clipboard.js` (formatos de copia), `sender.js` (pegar en la app activa), `ai.js` (Mejorar), `context.js` (contexto de carpeta), `transcribe.js` (dictado).
- Idioma: la app arranca en inglés y el español se elige en Ajustes. Los textos se escriben en español en el código y `src/renderer/i18n.js` los traduce: un texto nuevo necesita su entrada ahí.
- Colores y tipografía: tokens al principio de `src/renderer/styles.css`.
- Antes de terminar: `npm run check`, `npx electron dev/selftest.js <carpeta>` y una captura con `NAPKIN_SHOT` en claro y en oscuro. La carpeta del selftest necesita `media/shot-login.png` y `media/shot-dash.png`; con una vacía falla la prueba de importar.

## Web (`site/`)

- `site/` es su propio repo git, privado (minorityre/napkin-landing), y el `.gitignore` de la app lo excluye. El resto del proyecto está en el repo público minorityre/napkin: ahí nunca van claves, webhooks ni nada de `site/`. `site/` está conectado a Vercel (equipo pixelwolf, plan Pro): cada push a `main` publica https://napkin-landing-one.vercel.app.
- `site/app` es una copia del renderer que hace la demo. Después de tocar `src/renderer` o `site/app-src`, ejecuta `node dev/build-site.js`. Para comprobar: `node dev/serve-site.js 4321` y `npx electron dev/site-check.js <carpeta>`, que reproduce las escenas y guarda capturas.
- Altas del formulario: `site/api/subscribe.js` (función de Vercel) las publica en el canal #napkin del servidor de Discord "Leads" mediante un webhook guardado en la variable `DISCORD_WEBHOOK_URL` de Vercel (producción). El webhook nunca va en el código ni en el navegador.
- `vercel.json` pone `noindex` hasta lanzar con dominio propio. Las etiquetas `og:` de `site/index.html` usan URLs absolutas: si cambia el dominio, cámbialas.

## Publicar una versión

1. Sube `version` en `package.json`.
2. `npm run dist` genera `release/Napkin-Setup-X.Y.Z.exe`. El empaquetado (`build` en `package.json`) deja solo los idiomas de Chromium en-US, es y es-419 y quita tipos, mapas y `.mjs` de `node_modules`; si una dependencia nueva los necesita, ajusta esos patrones.
3. Prueba la app empaquetada: `release/win-unpacked/Napkin.exe` con `NAPKIN_USER_DATA` en una carpeta temporal, `NAPKIN_SHOT` y `NAPKIN_SHOT_QUIT=1`.
4. Publícalo en el repo público de descargas: `gh release create vX.Y.Z release/Napkin-Setup-X.Y.Z.exe --repo minorityre/napkin-releases`, con notas en inglés y el SHA-256. Nunca en el repo de la web: GitHub no admite archivos de más de 100 MB.
5. Microsoft Store: `npm run dist:store`, prueba el paquete (abajo) y en Partner Center → Napkin: Prompt Notepad → "Start update" sube `release/Napkin-X.Y.Z-store.appx`, rellena "What's new" y envíalo a certificación cuando Armand dé el visto bueno. El paquete pesa más de 10 MB, así que lo arrastra Armand a la página Packages.
6. En `site/config.js` actualiza `downloadUrl` (el `.exe` de respaldo) y `version`, y haz push. Los botones de la web van a la Store (`storeUrl`), que se actualiza sola.

## Microsoft Store

- Nombre en la Store: "Napkin: Prompt Notepad" (ID 9NSB4585CFCR, https://apps.microsoft.com/detail/9NSB4585CFCR); "Napkin" a secas estaba cogido. En Windows (Inicio, barra de tareas) se llama "Napkin": lo cambia `dev/appx-manifest.js`. La ficha está solo en inglés (`build.appx.languages`).
- Napkin se publica en la Microsoft Store como paquete MSIX (cuenta de Partner Center de Armand, cuenta individual). Microsoft lo firma, así que no salen avisos de SmartScreen; el `.exe` de GitHub queda como alternativa.
- `npm run dist:store` genera `release/Napkin-X.Y.Z-store.appx` con el SDK de Windows instalado (`dev/dist-store.js`; el `makeappx` que trae electron-builder no arranca). La identidad (`identityName`, `publisher`) está en `build.appx` de `package.json` y sale de Partner Center → Identidad del producto. Las imágenes de los mosaicos se generan con `npm run store-assets` desde `assets/icon*.svg`.
- Dentro del paquete (`process.windowsStore`): Windows arranca Napkin al iniciar sesión con la tarea `NapkinStartup` (se quita en Configuración › Aplicaciones › Inicio), así que Ajustes oculta su casilla; y lo que la app escribe en AppData va a la carpeta del paquete (`dataFolder()` en `main.js`).
- La ficha (textos, palabras clave) está en `store/listing.md` y las capturas en `store/screenshots/`. Cada versión pasa la revisión de Microsoft antes de publicarse (la 0.1.0 se aprobó el 22-11-2026).
- Probar el paquete antes de subirlo (hace falta el Modo de desarrollador de Windows): descomprime el `.appx` en una carpeta, `Add-AppxPackage -Register <carpeta>\AppxManifest.xml`, y lanza la app dentro del paquete con `Invoke-CommandInDesktopPackage -PackageFamilyName ArmandPIXELWOLF.NapkinPromptNotepad_1r7tnyap803xw -AppId Napkin -Command cmd.exe -Args "/c <script>.cmd"`, donde el `.cmd` fija `NAPKIN_USER_DATA`, `NAPKIN_SHOT`, etc. y arranca `app\Napkin.exe` (las variables de entorno no pasan si se lanza la app directamente). Al acabar, `Remove-AppxPackage`.
