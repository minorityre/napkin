# Napkin

[English](README.md) · **Español**

Una ventana flotante para preparar el siguiente mensaje a tus agentes de IA mientras trabajan, sin enterrar su respuesta con mensajes encolados.

## Instalar

- **[Microsoft Store](https://apps.microsoft.com/detail/9NSB4585CFCR)** (recomendado): la firma Microsoft y se actualiza sola.
- **[GitHub Releases](https://github.com/minorityre/napkin-releases/releases/latest)**: `Napkin-Setup-<versión>.exe`, instalador de un clic (se instala para tu usuario, crea accesos en el escritorio y el menú Inicio, y se abre al terminar). No está firmado, así que la primera vez Windows SmartScreen puede avisar: "Más información" y luego "Ejecutar de todas formas".

La app arranca en inglés; el español se elige en Ajustes.

## Desarrollo

```
npm install
npm start          # la app desde el código
npm run icons      # regenera los iconos desde assets/icon.svg, assets/icon-small.svg y assets/tray.svg
npm run dist       # crea el instalador y el portable en release/
```

La app vive en la bandeja del sistema. **Ctrl+Shift+D** la muestra u oculta.

## Cómo se usa

| Acción | Atajo |
|---|---|
| Mostrar u ocultar | Ctrl+Shift+D |
| Anclar al borde como cuadradito | arrastrar la ventana contra el borde izquierdo, derecho o superior; clic en el cuadradito para abrirla, arrastrarlo lejos del borde para soltarla |
| Tenerla en la barra de tareas | con Napkin abierta, clic derecho en su botón de la barra → "Anclar a la barra de tareas" |
| Redimensionar | cualquiera de las dos esquinas inferiores o los bordes |
| Añadir lo escrito | Enter (Shift+Enter: salto de línea) |
| Pegar o arrastrar captura | Ctrl+V / arrastrar; lo siguiente que escribas queda vinculado a esa imagen |
| Ver una imagen en grande | pasa el ratón por la imagen y pulsa el ojo; ← → para pasar, clic para tamaño real (arrastra para moverte), clic fuera de la imagen o Esc para cerrar, Ctrl+C o clic derecho para copiarla |
| Copiar una imagen o su ruta | clic derecho en la imagen (en la lista, en el visor o en el historial) |
| Que no se oculte al cambiar de ventana | la chincheta (azul: fijada; tachada: se oculta, o vuelve al borde si está anclada) |
| Vincular un texto a una imagen | arrastrar el texto encima de la imagen, o doble clic en la imagen |
| Reordenar / mover a otro proyecto | arrastrar el ítem entre otros, o encima de una pestaña |
| Seleccionar | clic, Shift+clic, Ctrl+clic, arrastrar un rectángulo desde un hueco (o Shift+arrastrar sobre los ítems), Ctrl+A, flechas |
| Separar un texto en párrafos | tijeras en la barrita del ítem, o Ctrl+Shift+Enter al escribir |
| Cambiar de proyecto | clic en su pestaña, Ctrl+Tab, Ctrl+1…9 |
| Mejorar con Claude | Ctrl+E (Enter para usar el resultado) |
| Copiar texto e imágenes | Ctrl+C, y luego Enter para marcarlo como enviado |
| Pegar en un chat | Ctrl+Enter pega en la ventana que dice el botón ("Enviar a Claude": la última en la que estabas); Ctrl+Shift+Enter o la flecha del botón para elegir otra ventana abierta |
| Dictar | Ctrl+M (o Win+H sin configurar nada) |
| Historial | Ctrl+H |
| Nuevo proyecto | Ctrl+T o el + junto a las pestañas |
| Editar un texto | doble clic |
| Mover / borrar / deshacer | Alt+↑↓ / Supr / Ctrl+Z |
| Ajustes | Ctrl+, |

Para **Mejorar** hace falta una clave de API de Anthropic (Ajustes). Para el **dictado** propio, una clave de Groq u OpenAI; sin ella, Win+H funciona dentro del campo.

## Dónde están tus datos

En la carpeta de datos de la app (Ajustes → Abrir carpeta de datos): `napkin.json`, `settings.json` (claves cifradas) y `media/`. Nada sale del equipo salvo las peticiones a Anthropic y al servicio de dictado.

## Más para desarrollo

- `METAPROMPT.md`: la especificación completa del producto y del diseño. Pásasela a tu agente para seguir iterando.
- `npm run check`: comprueba la sintaxis de los módulos.
- `build/installer.nsh`: hace que el instalador abra Napkin desde su `.exe` al terminar. Sin él, lo abre por el acceso directo del menú Inicio recién creado y Windows a veces responde "no puede encontrar el archivo ...Napkin.lnk". No lo borres.
- `npx electron dev/selftest.js <carpeta-de-prueba>`: prueba de humo del proceso principal (toca el portapapeles y lo restaura).
- `npx electron dev/sendtest.js <carpeta-de-prueba>`: prueba "Enviar" contra dos ventanas de chat falsas y un Bloc de notas que abre y cierra ella misma (ventana elegida aunque otra esté delante, minimizada, inexistente). Solo pega en sus propias ventanas.
- Variables de desarrollo: `NAPKIN_USER_DATA`, `NAPKIN_THEME=light|dark`, `NAPKIN_SHOT=<png>`, `NAPKIN_EVAL=<js>`, `NAPKIN_MAIN_EVAL=<js>` (en el proceso principal; sirve para simular ratón y teclado con `win.webContents.sendInputEvent`), `NAPKIN_SHOT_QUIT=1`.

## Licencia

[MIT](LICENSE). La fuente Figtree de `src/renderer/fonts` tiene su propia licencia, la [SIL Open Font License](src/renderer/fonts/Figtree-LICENSE.txt).
