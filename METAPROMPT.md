# Napkin — metaprompt de construcción

> Pega este documento entero a un agente de código (Claude Code, Codex, Cursor) para construir o seguir iterando la app. Está escrito para que alguien sin contexto pueda hacer un trabajo excelente sin preguntar nada.

---

## 1. Qué construyes y por qué

Construye **Napkin**, una app de escritorio (Windows 10/11 y macOS) con una sola ventana pequeña y flotante que sirve para **preparar el siguiente mensaje a un agente de IA mientras el agente está trabajando**.

El problema que resuelve es concreto. Quien programa con agentes (Claude Code, Codex, Cursor) tiene ideas mientras el agente trabaja. Si las escribe en el chat del agente, se encolan: cinco o seis mensajes seguidos entierran la respuesta del agente, sus preguntas y sus resultados, y el usuario pierde el control de la conversación. Abrir otro chat para apuntar cosas es lento y pesado. Napkin es el sitio donde esas ideas esperan (texto, capturas, vídeos, links, voz) hasta que el agente termina; entonces el usuario las selecciona, las convierte en **un solo mensaje bueno** y lo pega o lo envía de una vez.

El principio que manda sobre todas las decisiones es la **velocidad**: abrir, apuntar y cerrar en dos segundos. Si una función añade fricción a ese bucle, no entra. La app debe sentirse como una servilleta: siempre a mano, ligera y silenciosa.

## 2. Para quién

Desarrolladores que trabajan con uno a seis agentes en paralelo y usan sobre todo el teclado. Escriben en español o en inglés (la app respeta el idioma en que escribe el usuario; la interfaz arranca en inglés y se puede cambiar a español en Ajustes). Pagan ya por varias herramientas de IA y no toleran apps pesadas, pantallas llenas de paneles ni pasos de configuración.

## 3. El bucle principal

1. **Ctrl+Shift+D** (Cmd+Shift+D en macOS) muestra u oculta la ventana encima de cualquier app, con el cursor ya en el campo de escritura.
2. El usuario escribe y pulsa **Enter**: se crea un ítem de texto y el campo queda vacío para el siguiente. **Shift+Enter** hace salto de línea.
3. Si **pega o arrastra una imagen**, se crea un ítem de imagen y el campo pasa a "Escribe sobre esta imagen…": lo siguiente que escriba y confirme con Enter queda **vinculado como nota de esa imagen** (no es un ítem aparte). Enter con el campo vacío sale de ese modo.
4. Selecciona ítems: clic, Shift+clic (rango), Ctrl+clic (sumar), **arrastrar un rectángulo con el ratón** como en Figma, o Ctrl+A.
5. Opcional: **✨ Mejorar** (Ctrl+E) convierte la selección en un mensaje limpio.
6. **Ctrl+C** copia texto e imágenes juntos, o **Ctrl+Enter** lo envía directamente al chat que dice el botón ("Enviar a Claude": el que estaba activo, o el que elijas en su lista).
7. Tras copiar aparece "¿Lo marcas como enviado?": **Enter** sí, **Esc** no. Lo enviado pasa al historial del proyecto y el borrador queda limpio. Si solo se envió una parte, el resto se queda.

## 4. Funciones y criterios de aceptación

### 4.1 Ventana
- Sin marco, esquinas redondeadas, siempre encima, fuera de la barra de tareas, redimensionable (por defecto unos 420×600, mínimo 360×420). Recuerda posición y tamaño.
- Aparece en la pantalla donde está el ratón. **Esc** limpia la selección y, si no hay selección, oculta la ventana.
- Un botón de chincheta controla si se oculta al perder el foco (por defecto fijada: no se oculta, para poder tenerla al lado del agente). Su estado se ve de un vistazo: fijada es una chincheta en el color de acento; sin fijar, una chincheta tachada en gris. La chincheta manda también cuando está anclada al borde: fijada, el panel se queda abierto junto al borde; sin fijar, vuelve a ser cuadradito.
- Aparece en la barra de tareas mientras está abierta (para poder anclarla ahí) y además vive en la bandeja; Ajustes → "Mostrar en la barra de tareas" lo desactiva. Windows no deja que una app se ancle sola a la barra: se hace con clic derecho en su botón → "Anclar a la barra de tareas".
- **Anclar al borde**: si arrastras la ventana hasta el borde izquierdo, derecho o superior de la pantalla (mientras arrastras aparece "Suelta para anclarla al borde"), se queda como un cuadradito pegado al borde, a media altura, con el número de notas pendientes. Clic o el atajo la abren pegada a ese borde; con Esc (o al cambiar de ventana si no está fijada) vuelve a ser cuadradito. El cuadradito se arrastra a lo largo del borde para cambiarlo de altura; si lo sueltas lejos del borde, la ventana se suelta y se abre ahí.
- Se redimensiona desde las dos esquinas inferiores y desde los bordes izquierdo, derecho e inferior.
- Para distinguirse encima de editores y terminales oscuros, el panel tiene un brillo azul muy suave que se intensifica cuando la ventana está activa. El margen transparente alrededor del panel deja pasar los clics a la app de debajo.
- Icono en la bandeja del sistema con: Mostrar, Iniciar con el sistema, Ajustes, Salir. Cerrar la ventana la oculta; la app sigue viva en la bandeja.

### 4.2 Ítems
- Tipos: texto, imagen (con nota opcional) y vídeo (con nota opcional).
- Las URLs dentro del texto se muestran como enlaces discretos y se copian tal cual.
- Doble clic sobre un ítem lo edita en su sitio. **Supr** borra lo seleccionado. **Alt+↑/↓** mueve lo seleccionado. **Ctrl+Z** deshace la última acción destructiva (borrar, mejorar, marcar enviado).
- Vídeos: se muestra la primera imagen y la duración. Acción "Extraer fotogramas" crea 4 ítems de imagen a partes iguales del vídeo (se puede hacer en el renderer con `<video>` + `<canvas>`, sin ffmpeg). Casi ningún agente de programación ve vídeo, por eso existe esta acción.
- Los archivos que entran (pegados o arrastrados) se copian a la carpeta de datos de la app; nunca se depende del archivo original.
- **Ver en grande**: al pasar el ratón por una imagen aparece un ojo de cristal en su esquina superior izquierda. Abre un visor dentro del panel (la imagen tan grande como quepa, sobre cristal esmerilado, con sus notas vinculadas debajo), con ← → para pasar entre las imágenes del borrador, clic para verla a tamaño real (arrastrando se mueve por ella; otro clic la ajusta), y botones para copiarla, abrirla en el visor del sistema o mostrarla en su carpeta. Esc o un clic en el cristal fuera de la imagen cierran, con o sin zoom. Ctrl+C copia la imagen. Clic derecho sobre una imagen (en el visor, en la lista o en el historial) abre un menú nativo: copiar imagen, copiar ruta del archivo, abrir con el visor del sistema, mostrar en la carpeta (y "Ver en grande" fuera del visor). En los vídeos, el ojo los abre en el reproductor del sistema. Las imágenes del historial y las miniaturas del panel de Mejorar también abren el visor.

### 4.2 bis Notas vinculadas, arrastrar y separar
- Un texto puede estar **vinculado a una imagen** (o vídeo/archivo): se dibuja debajo, con sangría y una línea azul curva que sale de la imagen; con varias notas, una línea por nota, ordenadas. Internamente es un ítem de texto con `parentId`, siempre colocado justo después de su imagen.
- Formas de vincular: pegar una imagen y escribir lo siguiente; doble clic en una imagen; **arrastrar un texto encima de una imagen** (resalta "Vincular a esta imagen"). Desvincular desde la barrita del ítem o arrastrándolo fuera.
- Arrastrar funciona como en Figma: arrastrar un ítem lo mueve (si está seleccionado, se mueve toda la selección; una imagen arrastra sus notas); arrastrar en un hueco dibuja el rectángulo de selección. Soltar entre ítems reordena (una línea azul indica dónde, con sangría si quedará como nota). Soltar sobre la pestaña de otro proyecto lo mueve allí.
- Seleccionar una imagen con un clic selecciona también sus notas.
- Un texto con varios párrafos se puede **separar en notas** (botón de tijeras en la barrita del ítem, o Ctrl+Shift+Enter al escribirlo).
- La barrita del ítem (separar, desvincular, borrar) flota sobre la esquina al pasar el ratón y no ocupa espacio.

### 4.2 ter Pestañas de proyectos
Los proyectos son pestañas en la cabecera: un clic cambia de proyecto, Ctrl+Tab / Ctrl+Shift+Tab los recorre, Ctrl+1…9 salta, y las pestañas inactivas muestran cuántas notas pendientes tienen. Clic en la pestaña activa (o clic derecho) abre su menú: vincular carpeta, renombrar, nuevo, borrar.

### 4.3 Copiar (el corazón de la app)
Al copiar, escribe **varios formatos a la vez** en el portapapeles, en el orden visual de los ítems, porque cada destino lee uno distinto:
- **Texto plano**: los textos tal cual; cada imagen como `[Imagen N] <ruta absoluta del archivo>` y su nota en la línea siguiente. Así un agente en terminal (Claude Code, Codex CLI) puede leer las imágenes por su ruta.
- **HTML**: el mismo orden que el texto plano: párrafos para el texto y, por cada imagen, "**[Imagen N]** ruta", el `<img>` con la imagen embebida y su nota. El `<img>` lleva `alt` vacío: ChatGPT, Codex y otros chats descartan las imágenes embebidas y escriben su `alt` en su lugar, lo que dejaba "Imagen 1" dos veces y la imagen perdida. Con la ruta en el texto, un agente local aún puede abrir el archivo.
- **Imagen**: el bitmap solo cuando la selección es una imagen sola sin texto. Muchas apps de chat, al ver una imagen en el portapapeles, la adjuntan y descartan el texto; por eso, si hay texto, gana el texto. Para meter texto e imágenes juntos en un chat existe Enviar (4.4).
- El HTML lleva una marca (`data-napkin`) con los ítems en JSON: al pegar dentro de Napkin, en cualquier proyecto, se reconstruyen exactos (texto, imágenes y notas vinculadas por separado).

Criterio: pegar en el Bloc de notas da texto legible con rutas válidas; pegar en un chat nunca pierde el texto ni repite etiquetas; pegar en otro proyecto de Napkin reconstruye los ítems. La primera vez en cada sesión que se copia texto con imágenes, un aviso recuerda que en un chat, si no aparece la imagen, Enviar pega el texto y después cada imagen.

### 4.4 Enviar a un chat (Ctrl+Enter)
- **El botón dice a dónde va**: "Enviar a Claude", "Enviar a ChatGPT", "Enviar al Bloc de notas". Por defecto es la ventana en la que estaba el usuario antes de venir a Napkin (la primera ventana normal detrás de ella), recalculada cada vez que Napkin pasa al frente. En una pestaña de navegador se usa el título de la pestaña ("Claude", "ChatGPT") en vez de "Chrome".
- Una flecha junto al botón (o **Ctrl+Shift+Enter** con el campo vacío) abre "Enviar a…": las ventanas abiertas que ofrecería Alt+Tab, de la más reciente a la más antigua, con la de por defecto marcada; ↑ ↓ y Enter, o clic, envían a esa. Nunca se ofrecen Napkin ni el Explorador.
- En Windows, Napkin trae esa ventana al frente ella misma (restaurándola si está minimizada) y pega; no hace falta ocultarse, así que si está fijada sigue visible, sin quitarle el foco al chat. Si Windows no deja traerla al frente, Napkin se oculta y solo sigue si la ventana que queda delante es la elegida; si no, lo explica. Si no hay lista (macOS), oculta la ventana para que el foco vuelva a la app anterior y detecta qué proceso es.
- Si es una terminal (Windows Terminal, PowerShell, cmd, WezTerm, Alacritty, Terminal.app, iTerm2, Warp, Ghostty): un único pegado del texto plano con rutas.
- Si es otra app: pega primero todo el texto (que menciona "Imagen 1", "Imagen 2"…) y después cada imagen una a una (bitmap en el portapapeles + pegar), con pausas cortas entre pasos.
- **No pulsa Enter en la app destino**: el usuario revisa y envía. Al terminar, marca como enviado automáticamente y muestra "Enviado · Deshacer". Sin fijar, Napkin se oculta (o vuelve al borde) después de enviar.
- Antes de cada pegado comprueba que la ventana de delante sigue siendo la misma (la misma ventana, no solo la misma app); si el usuario cambió de ventana, para y lo explica. Nunca pegues en una ventana que el usuario no eligió.
- En Windows, un proceso de PowerShell persistente hace todo: lista las ventanas (`EnumWindows`, con el filtro de Alt+Tab: visibles, sin dueño, sin ventanas de herramienta ni ocultas en otro escritorio), trae una al frente (`SetForegroundWindow` con `AttachThreadInput`, y `SwitchToThisWindow` si hace falta), comprueba cuál está delante (`GetForegroundWindow`) y pega (`SendKeys`). En macOS, `osascript`/System Events (requiere permiso de Accesibilidad: detéctalo y explícalo con un mensaje claro).
- Ojo con la versión de Electron: desde Electron 45 el portapapeles del proceso principal es asíncrono y al estilo W3C (`clipboard.write([new ClipboardItem({...})])`, `readText()` devuelve una promesa); `readImage`, `writeImage` y `availableFormats` ya no existen. Comprueba la API de la versión instalada en `node_modules/electron/electron.d.ts`.

### 4.5 ✨ Mejorar (Ctrl+E)
- Envía a Claude los ítems seleccionados (textos, notas e imágenes como bloques de imagen) y, si el proyecto tiene carpeta vinculada, un contexto ligero: nombre de la carpeta, árbol de archivos (profundidad 3, máximo ~250 entradas, ignorando `node_modules`, `.git`, `dist`, `build`, `.next`, `target`, `venv`) y el contenido de `AGENTS.md`, `CLAUDE.md` o `README.md` si existen (recortado a unos 4.000 caracteres en total). No leas el código fuente: el agente ya tiene el repo; el contexto solo sirve para usar los nombres correctos y desambiguar.
- El modelo decide el tipo y lo indica en la primera línea (`tipo: tarea`, `tipo: respuesta` o `tipo: nota`):
  - **tarea**: estructura solo lo que haga falta (objetivo, contexto, qué hacer, cuándo está hecho).
  - **respuesta** (contestar a una pregunta del agente) o **nota**: solo ordena y aclara, corto y directo.
- Reglas del texto mejorado: mismo idioma que el usuario; primera persona; junta fragmentos, ordena por tema y quita repeticiones; si hay contradicciones, las señala en una línea al final; menciona las imágenes como "Imagen 1", "Imagen 2"… en su orden; **no inventa requisitos ni añade relleno** (nada de "Eres un experto…").
- El resultado aparece **en streaming** en una tarjeta de vista previa con la etiqueta del tipo (que el usuario puede cambiar y regenerar). **Enter** acepta: los textos seleccionados se sustituyen por un único ítem de texto en la posición del primero, las imágenes quedan justo después en su orden y sus notas se vacían (ya están dentro del texto). **Esc** descarta. Ctrl+Z restaura el original.
- Debe sentirse inmediato: modelo rápido por defecto (`claude-haiku-5-5`), configurable en ajustes. Usa el SDK oficial `@anthropic-ai/sdk` en el proceso principal. Sin clave, el botón explica en una línea cómo añadirla.

### 4.6 Dictado (Ctrl+M o botón de micrófono)
- Pulsar empieza a grabar (indicador sutil con nivel de audio); pulsar otra vez para y transcribe; el texto se inserta en el campo de escritura para revisarlo antes de Enter.
- Proveedores con la clave del usuario: Groq (`whisper-large-v3-turbo`) u OpenAI (`gpt-4o-mini-transcribe`), por la API compatible `/audio/transcriptions`. Confirma en la documentación actual del proveedor los nombres de modelo y el endpoint.
- Sin clave: el botón recuerda que en Windows se puede dictar con Win+H dentro del propio campo.

### 4.7 Proyectos e historial
- Cada proyecto tiene nombre, carpeta opcional, borrador e historial. Una píldora en la cabecera muestra el proyecto actual; su menú permite cambiar, crear, renombrar y **vincular carpeta** (el nombre por defecto es el de la carpeta). **Ctrl+1…9** cambia de proyecto.
- Historial (**Ctrl+H** o icono de reloj): mensajes enviados agrupados por día, cada uno plegado con su primera línea, miniaturas y hora. Acciones: copiar otra vez, devolver al borrador, borrar.

### 4.8 Ajustes (Ctrl+,)
**Color** (10 muestras: azul tinta, rosa, violeta, cielo, turquesa, verde, ámbar, naranja, rojo y grafito; se aplica al momento), clave de Anthropic, modelo para Mejorar, proveedor y clave de dictado, iniciar con el sistema, mostrar en la barra de tareas. El color elegido cambia todo lo que lleva acento: botones, selección, líneas de notas, enlaces, el brillo de la ventana, el cuadradito anclado y la gota de los iconos de bandeja y de ventana (se repintan en el renderer desde `assets/icon.svg` y `assets/tray.svg`). Toda la interfaz deriva sus tintes de `--accent`; no escribas colores de acento a mano. Las claves se guardan cifradas con `safeStorage` y nunca se escriben en texto plano ni en logs.

## 5. Diseño: sutil, bonito y minimalista

La interfaz tiene que parecer papel bueno: tranquila, con mucho aire y sin nada que grite. Referencias de tono: Things, Linear, Raycast, las notas de Apple. Nada de degradados, sombras pesadas, emojis decorativos ni colores saturados.

- **Color**: papel y tinta de bolígrafo. Claro: papel `#FAFAF8`, superficie `#FFFFFF`, tinta `#1D1D1B`, lápiz `#6B6A65`, tenue `#A3A29C`, bordes `rgba(29,29,27,.08)`. Oscuro: papel `#171716`, superficie `#1F1F1E`, tinta `#ECECE8`, lápiz `#A09F99`, bordes `rgba(255,255,255,.07)`. Un solo acento, azul de bolígrafo (`#2D4FD6`; `#8EA3FF` en oscuro), usado solo en selección, foco, la acción principal y las líneas de texto mejorado. Sigue el modo claro u oscuro del sistema.
- **Tipografía**: Figtree (variable, incluida en la app para no depender de la red), 13,5 px, interlineado 1,5, dos pesos (400 y 500). Atajos como pequeñas teclas con borde fino, en la misma familia.
- **Forma**: rejilla de 4 px, radio de 14 px en la ventana y 9 px en los ítems, bordes de 1 px casi invisibles. Ítems como filas con un hover muy leve, no como tarjetas pesadas. Imágenes como miniaturas redondeadas (alto máximo ~160 px) con la nota debajo junto a una línea vertical fina.
- **Selección**: una lámina de cristal tintado de lado a lado de la fila (acento al 10–15 %), sin bordes ni esquinas redondeadas; las filas seleccionadas seguidas forman un solo bloque, con un brillo de 1 px solo arriba del bloque. Las líneas de las notas vinculadas pasan por encima del cristal. El rectángulo de arrastre, acento al 8 % con borde al 40 %.
- **Movimiento**: 120–160 ms, ease-out. La ventana aparece con fundido y escala de 0,98 a 1. La barra de acciones sube suavemente cuando hay selección. El único momento memorable: al marcar como enviado, los ítems se pliegan como una servilleta y el icono del historial late una vez. Respeta `prefers-reduced-motion`.
- **Iconos**: trazo fino de 1,5 px, estilo Lucide, en SVG en línea.
- **Icono de la app** (`assets/icon.svg`, y `assets/icon-small.svg` para 16–40 px): 3D y minimalista. Una servilleta de papel blanca con grosor, iluminada desde arriba a la izquierda, con la esquina doblada que proyecta su sombra y un pliegue abajo que la convierte en bocadillo de mensaje; encima, una sola gota de tinta azul brillante. Sobre un cuadrado grafito, nada más. En la bandeja (`assets/tray.svg`) es plano y monocromo como los iconos del sistema: el contorno de la servilleta en blanco o negro según la barra, con el punto azul. `npm run icons` genera el `.ico`, el PNG y los iconos de la bandeja.
- **Composición**: cabecera mínima (píldora de proyecto a la izquierda; historial, chincheta y ajustes a la derecha, en gris tenue), lista de ítems, y abajo el campo de escritura. Con selección, una barra fina encima del campo: "3 seleccionados · ✨ Mejorar · Copiar · Enviar", con los atajos en gris tenue.
- **Vacío**: una sola línea, "Escribe, pega una captura o arrastra un archivo", y debajo dos o tres atajos en gris muy tenue.
- **Accesibilidad**: foco visible, contraste AA, todos los botones de icono con etiqueta.

## 6. Arquitectura y restricciones

- **Electron** (versión estable actual) con `contextIsolation: true`, `nodeIntegration: false` y un `preload` que expone una API mínima en `window.napkin`. El renderer en HTML, CSS y JavaScript sin framework ni paso de build: es una ventana pequeña y así arranca al instante.
- Módulos del proceso principal: ventana/bandeja/atajo global, almacenamiento, portapapeles, envío al chat activo, IA, dictado y contexto del proyecto. Lee el repo para ver cómo está organizado antes de cambiar nada.
- **Local primero**: los datos viven en la carpeta de datos de usuario de la app (`napkin.json` + `media/`), con escritura atómica. Sin cuentas, sin servidor y sin telemetría. Las únicas llamadas de red son a Anthropic y al proveedor de dictado, con las claves del propio usuario.
- Los archivos de un mensaje enviado se conservan mientras exista en el historial; borrar del historial borra sus archivos.
- Arranca con `npm start`.

## 7. Fuera de alcance en esta versión

Sincronización y cuentas, app móvil, canvas libre, carpetas o etiquetas, editor de texto enriquecido, detectar el proyecto por la ventana activa, anotar capturas, cobros y licencias. No los empieces aunque parezcan fáciles: cada uno compite con la velocidad del bucle principal.

## 8. Cómo comprobar que está hecho

Antes de dar nada por terminado:
1. `npm start` arranca sin errores en consola y Ctrl+Shift+D muestra y oculta la ventana.
2. Escribir, pegar una captura (Win+Shift+S y Ctrl+V), vincular una nota, seleccionar arrastrando, copiar y pegar en el Bloc de notas (texto con rutas válidas) y en una app enriquecida (aparecen las imágenes).
3. Confirmar enviado lleva los ítems al historial; reiniciar la app conserva borrador, historial y archivos.
4. Mejorar con clave hace streaming y aceptar sustituye bien los ítems; sin clave o sin red muestra un mensaje claro y no rompe nada.
5. Enviar funciona contra el Bloc de notas y contra una terminal, también eligiendo una ventana que no estaba delante (`dev/sendtest.js` lo prueba con ventanas propias).

Lo que no puedas comprobar (por ejemplo macOS desde Windows, o Mejorar sin clave real), dilo explícitamente.

## 9. Qué entregar

Haz los cambios directamente en el repo. Al terminar, informa en español: qué funciona y cómo lo comprobaste, qué no pudiste comprobar, limitaciones conocidas y el siguiente paso que recomiendas.
