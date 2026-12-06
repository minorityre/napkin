'use strict';
/* English mode. The interface is written in Spanish; when the language is English this
   translates every interface string in place, including text the app adds later (toasts,
   placeholders, errors from the main process), without touching app logic.
   It never translates user content: notes, project names, file names or Improve output. */
(function () {
  const EXACT = {
    // Window and composer
    'Escribe una idea…': 'Jot an idea…',
    'Escribe una idea': 'Jot an idea',
    'Escribe sobre esta imagen…': 'Write about this image…',
    'Escribe sobre esta imagen': 'Write about this image',
    'Lo que escribas irá vinculado a esta imagen': 'What you type next is linked to this image',
    'Escribe, pega una captura o arrastra un archivo.': 'Type, paste a screenshot or drop a file.',
    'mostrar u ocultar Napkin': 'show or hide Napkin',
    'mejorar lo seleccionado': 'improve the selection',
    'enviar al chat que tenías abierto': 'send to the chat you had open',
    'siguiente proyecto': 'next project',
    'Proyectos': 'Projects',
    'Nuevo proyecto': 'New project',
    'Historial': 'History',
    'Historial (Ctrl+H)': 'History (Ctrl+H)',
    'Volver al borrador': 'Back to draft',
    'Mantener visible': 'Keep visible',
    'Mantener visible al cambiar de ventana': 'Keep visible when switching windows',
    'Se queda visible al cambiar de ventana': 'Stays visible when you switch windows',
    'Se oculta al cambiar de ventana': 'Hides when you switch windows',
    'Napkin se queda visible al cambiar de ventana': 'Napkin stays visible when you switch windows',
    'Napkin se ocultará al cambiar de ventana': 'Napkin will hide when you switch windows',
    'Napkin vuelve al borde al cambiar de ventana': 'Napkin tucks back into the edge when you switch windows',
    'Fijada: se queda visible al cambiar de ventana': 'Pinned: stays visible when you switch windows',
    'Sin fijar: se oculta al cambiar de ventana': 'Not pinned: hides when you switch windows',
    'Sin fijar: vuelve al borde al cambiar de ventana': 'Not pinned: tucks back into the edge when you switch windows',
    'Ajustes': 'Settings',
    'Ajustes (Ctrl+,)': 'Settings (Ctrl+,)',
    'Dictar': 'Dictate',
    'Dictar (Ctrl+M)': 'Dictate (Ctrl+M)',
    'Transcribiendo…': 'Transcribing…',
    'Suelta para añadir': 'Drop to add',
    'Suelta para anclarla al borde': 'Release to dock it to the edge',
    'Abrir Napkin': 'Open Napkin',
    'Abrir Napkin (arrástralo para moverlo)': 'Open Napkin (drag to move it)',

    // Items
    'Borrar': 'Delete',
    'Desvincular de la imagen': 'Unlink from the image',
    'Ver en grande': 'View large',
    'Abrir el vídeo': 'Open the video',
    'Extraer fotogramas': 'Extract frames',
    'Extrayendo fotogramas…': 'Extracting frames…',
    '4 fotogramas añadidos': '4 frames added',
    'Vincular a esta imagen': 'Link to this image',
    'Vinculado a la imagen': 'Linked to the image',
    'vídeo': 'video',
    'Vídeo': 'Video',
    'Imagen': 'Image',
    'archivo': 'file',

    // Selection, copy, send
    '1 seleccionado': '1 selected',
    'Mejorar': 'Improve',
    'Mejorar (Ctrl+E)': 'Improve (Ctrl+E)',
    'Copiar': 'Copy',
    'Copiar (Ctrl+C)': 'Copy (Ctrl+C)',
    'Enviar': 'Send',
    'Enviar al chat activo (Ctrl+Enter)': 'Send to the active chat (Ctrl+Enter)',
    'Copiado. ¿Lo marcas como enviado?': 'Copied. Mark it as sent?',
    'Sí': 'Yes',
    'No': 'No',
    'Copiado': 'Copied',
    'Pegado': 'Pasted',
    'Borrado': 'Deleted',
    'Deshacer': 'Undo',
    'Deshecho': 'Undone',
    'No hay nada que deshacer': 'Nothing to undo',
    'No hay nada que copiar': 'Nothing to copy',
    'No hay nada que enviar': 'Nothing to send',
    'No se pudo enviar': "Couldn't send",
    'Elegir dónde enviar': 'Choose where to send',
    'Elegir dónde enviar (Ctrl+Shift+Enter)': 'Choose where to send (Ctrl+Shift+Enter)',
    'Enviar a': 'Send to',
    'Enviar a…': 'Send to…',
    'minimizada': 'minimized',
    'Bloc de notas': 'Notepad',
    '1 nota': '1 note',
    '1 elemento': '1 item',
    'Terminal': 'Terminal',
    'En un chat, si no aparece la imagen, usa Enviar: pega el texto y después cada imagen.':
      "In a chat, if the image doesn't show up, use Send: it pastes the text and then each image.",
    'No pude traer esa ventana al frente. Haz clic en ella y vuelve a probar.': "Couldn't bring that window to the front. Click it and try again.",

    // Improve
    'Mejorado': 'Improved',
    'Tipo de mensaje': 'Message type',
    'Tarea': 'Task',
    'Respuesta': 'Reply',
    'Nota': 'Note',
    'Descartar': 'Discard',
    'Usar este': 'Use this',
    'Escribiendo…': 'Writing…',
    'Ordenando tus notas…': 'Tidying your notes…',
    'Escribe algo antes de mejorarlo': 'Write something before improving it',
    'Abrir ajustes': 'Open settings',
    'Añade tu clave de Anthropic en Ajustes para usar Mejorar.': 'Add your Anthropic API key in Settings to use Improve.',
    'No hay nada que mejorar en la selección.': "There's nothing to improve in the selection.",
    'El modelo no quiso reescribir este contenido. Puedes copiarlo tal cual.': 'The model declined to rewrite this. You can copy it as it is.',
    'La clave de Anthropic no es válida. Revísala en Ajustes.': "Your Anthropic key isn't valid. Check it in Settings.",
    'Tu clave de Anthropic no tiene permiso para usar este modelo.': "Your Anthropic key doesn't have access to this model.",
    'Demasiadas peticiones seguidas. Espera unos segundos y vuelve a probar.': 'Too many requests in a row. Wait a few seconds and try again.',
    'No hay conexión con Anthropic. Revisa tu red.': "Can't reach Anthropic. Check your connection.",

    // Dictation
    'No tengo acceso al micrófono. Revisa los permisos del sistema.': "Napkin can't use the microphone. Check your system permissions.",
    'Añade la clave del dictado en Ajustes.': 'Add your dictation key in Settings.',

    // Sending to the active chat (main process)
    'No encontré a qué chat enviarlo. Haz clic en el chat del agente y vuelve a probar.': "Couldn't find a chat to send to. Click your agent's chat and try again.",
    'Cambiaste de ventana durante el envío, así que paré. Vuelve a intentarlo con el chat delante.': 'You switched windows while sending, so Napkin stopped. Try again with the chat in front.',
    'Cambiaste de ventana durante el envío, así que paré. Una parte ya se pegó. Vuelve a intentarlo con el chat delante.': 'You switched windows while sending, so Napkin stopped. Part of it was already pasted. Try again with the chat in front.',
    'Napkin necesita permiso de Accesibilidad para pegar. Actívalo en Ajustes del sistema → Privacidad y seguridad → Accesibilidad.': 'Napkin needs Accessibility permission to paste. Turn it on in System Settings → Privacy & Security → Accessibility.',

    // History
    'Hoy': 'Today',
    'Ayer': 'Yesterday',
    'Aquí aparecerá lo que envíes o marques como enviado.': 'What you send or mark as sent shows up here.',
    'Copiar otra vez': 'Copy again',
    'Devuelto al borrador': 'Back in the draft',
    'Borrado del historial': 'Removed from history',

    // Projects menu
    'Nombre del nuevo proyecto': 'New project name',
    'Nuevo nombre': 'New name',
    'Cambiar carpeta vinculada': 'Change linked folder',
    'Vincular carpeta del proyecto': 'Link project folder',
    'Desvincular carpeta': 'Unlink folder',
    'Renombrar': 'Rename',
    'Borrar proyecto': 'Delete project',
    'Pulsa otra vez para borrarlo': 'Click again to delete it',
    'Proyecto borrado': 'Project deleted',
    'Carpeta vinculada. Mejorar usará su contexto.': 'Folder linked. Improve will use its context.',

    // Viewer
    'Imagen en grande': 'Large image',
    'Abrir con el visor del sistema': 'Open in the system viewer',
    'Mostrar en la carpeta': 'Show in folder',
    'Cerrar': 'Close',
    'Cerrar (Esc)': 'Close (Esc)',
    'Imagen anterior': 'Previous image',
    'Imagen siguiente': 'Next image',
    'Anterior (←)': 'Previous (←)',
    'Siguiente (→)': 'Next (→)',
    'Clic para ajustar a la ventana': 'Click to fit the window',
    'Clic para verla a tamaño real': 'Click to see it at full size',
    'Clic para ajustar a la ventana · arrastra para moverte': 'Click to fit the window · drag to move around',
    'Copiar imagen': 'Copy image',
    'Copiar imagen (Ctrl+C)': 'Copy image (Ctrl+C)',
    'Imagen copiada': 'Image copied',
    'No pude copiar la imagen': "Couldn't copy the image",
    'Ruta copiada': 'Path copied',

    // Settings
    'Color': 'Color',
    'Color de la app': 'App color',
    'Azul tinta': 'Ink blue',
    'Rosa': 'Pink',
    'Violeta': 'Violet',
    'Cielo': 'Sky',
    'Turquesa': 'Turquoise',
    'Verde': 'Green',
    'Ámbar': 'Amber',
    'Naranja': 'Orange',
    'Rojo': 'Red',
    'Grafito': 'Graphite',
    'Mejorar con Claude': 'Improve with Claude',
    'Clave de API de Anthropic': 'Anthropic API key',
    'Necesaria para Mejorar. Créala en platform.claude.com.': 'Needed for Improve. Create one at platform.claude.com.',
    'Hay una clave guardada.': 'A key is saved.',
    'Quitarla': 'Remove it',
    'Guardada. Escribe otra para cambiarla': 'Saved. Type a new one to replace it',
    'Modelo': 'Model',
    'Dictado': 'Dictation',
    'Servicio': 'Service',
    'Ninguno (usa Win+H del sistema)': 'None (use Windows Win+H)',
    'Groq, Whisper turbo': 'Groq, Whisper turbo',
    'Clave del servicio': 'Service key',
    'Puedes dictar dentro del campo con Win+H, sin configurar nada.': 'You can dictate into the field with Win+H, nothing to set up.',
    'Puedes usar el dictado del sistema dentro del campo.': 'You can use your system dictation in the field.',
    'El audio se envía a este servicio solo cuando pulsas el micrófono.': 'Audio goes to this service only when you press the microphone.',
    'General': 'General',
    'Abrir Napkin al iniciar sesión': 'Open Napkin when you sign in',
    'Napkin se abre al iniciar Windows. Para quitarlo: Configuración de Windows › Aplicaciones › Inicio.': 'Napkin opens when Windows starts. To stop that: Windows Settings › Apps › Startup.',
    'Mostrar en la barra de tareas': 'Show in the taskbar',
    'Idioma': 'Language',
    'Atajo para mostrar u ocultar:': 'Shortcut to show or hide:',
    'Las claves se guardan cifradas en este equipo. Tus notas no salen de él salvo cuando usas Mejorar o el dictado.':
      'Keys are stored encrypted on this computer. Your notes never leave it, except when you use Improve or dictation.',
    'Abrir carpeta de datos': 'Open data folder',
    'Guardar': 'Save',
    'Ajustes guardados': 'Settings saved',
  };

  const PLACES = { 'la terminal': 'the terminal', 'el Bloc de notas': 'Notepad', 'el chat': 'the chat' };
  const place = (s) => PLACES[s] || s;

  const PATTERNS = [
    [/^(\d+) seleccionados$/, '$1 selected'],
    [/^(\d+) copiados\. ¿Los marcas como enviados\?$/, '$1 copied. Mark them as sent?'],
    [/^(\d+) borrados$/, '$1 deleted'],
    [/^(\d+) elementos$/, '$1 items'],
    [/^(\d+) pegados$/, '$1 pasted'],
    [/^(\d+) notas vinculadas$/, '$1 notes linked'],
    [/^Separar en (\d+) notas$/, 'Split into $1 notes'],
    [/^Separado en (\d+) notas$/, 'Split into $1 notes'],
    [/^lo separa en (\d+) notas$/, 'splits it into $1 notes'],
    [/^Imagen (\d+) de (\d+)$/, 'Image $1 of $2'],
    [/^Imagen (\d+)$/, 'Image $1'],
    [/^Historial de (.+)$/, 'History of $1'],
    [/^Pegado en (.+)$/, (m, p) => `Pasted into ${place(p)}`],
    [/^Enviar al (.+)$/, (m, p) => `Send to ${place(`el ${p}`)}`],
    [/^Enviar a (.+)$/, (m, p) => `Send to ${place(p)}`],
    [/^Movido a (.+)$/, 'Moved to $1'],
    [/^Grabando\. Pulsa (.+) para terminar$/, 'Recording. Press $1 to stop'],
    [/^Configura el dictado en Ajustes, o pulsa Win\+H para dictar con Windows\.$/, 'Set up dictation in Settings, or press Win+H to dictate with Windows.'],
    [/^Configura el dictado en Ajustes, o usa el dictado del sistema\.$/, 'Set up dictation in Settings, or use your system dictation.'],
    [/^No pude añadir (.+): (.*)$/, (m, f, e) => `Couldn't add ${f === 'el archivo' ? 'the file' : f}: ${e}`],
    [/^No pude leer el vídeo: (.*)$/, "Couldn't read the video: $1"],
    [/^No pude copiar: (.*)$/, "Couldn't copy: $1"],
    [/^No pude pegar en (.+): (.*)$/, (m, p, e) => `Couldn't paste into ${place(p)}: ${e}`],
    [/^El modelo (.+) no está disponible con tu clave\. Elige otro en Ajustes\.$/, "The model $1 isn't available with your key. Pick another in Settings."],
    [/^Anthropic rechazó la petición: (.*)$/, 'Anthropic rejected the request: $1'],
    [/^Error de Anthropic \((\d+)\): (.*)$/, 'Anthropic error ($1): $2'],
    [/^No se pudo mejorar: (.*)$/, "Couldn't improve: $1"],
    [/^La clave de (.+) no es válida\. Revísala en Ajustes\.$/, "Your $1 key isn't valid. Check it in Settings."],
    [/^(Groq|OpenAI) respondió (\d+)\. ?(.*)$/, '$1 answered $2. $3'],
    [/^(.+) \(rápido\)$/, '$1 (fast)'],
    [/^(.+) \(máxima calidad\)$/, '$1 (best quality)'],
    [/^Carpeta: (.+?)( \(.+\))?$/, (m, f, k) => `Folder: ${f}${k || ''}`],
    [/^Fotogramas de (.+) en (.+)$/, (m, v, t) => `Frames of ${v === 'el vídeo' ? 'the video' : v} at ${t}`],
  ];

  // User content never gets translated.
  // (Text boxes aren't skipped: their placeholder and title are interface text, and what the
  // user types lives in their value, which is never touched.)
  const SKIP = '.item:not(.ghost) .text, .note, .entry-text, .entry-full .text, .improve-body, .viewer-caption, .tab, .menu .sub:not(.head), .send-menu .user, .file-row, .meta .name';
  const ATTRS = ['placeholder', 'title', 'aria-label'];

  function translate(s) {
    if (!s) return s;
    const key = s.replace(/\s+/g, ' ').trim();
    if (!key) return s;
    let out = Object.prototype.hasOwnProperty.call(EXACT, key) ? EXACT[key] : undefined;
    if (out === undefined) {
      for (const [re, rep] of PATTERNS) {
        if (re.test(key)) {
          out = key.replace(re, rep);
          break;
        }
      }
    }
    if (out === undefined || out === key) return s;
    const lead = s.match(/^\s*/)[0];
    const trail = s.match(/\s*$/)[0];
    return lead + out + trail;
  }

  const skipped = (el) => Boolean(el && el.closest && el.closest(SKIP));

  function translateTree(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (skipped(node.parentElement)) return;
      const t = translate(node.nodeValue);
      if (t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || skipped(node)) return;
    for (const a of ATTRS) {
      if (!node.hasAttribute(a)) continue;
      const v = node.getAttribute(a);
      const t = translate(v);
      if (t !== v) node.setAttribute(a, t);
    }
    if (node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') return;
    for (const child of node.childNodes) translateTree(child);
  }

  function start() {
    document.documentElement.lang = 'en';
    document.title = 'Napkin';
    translateTree(document.body);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'childList') r.addedNodes.forEach(translateTree);
        else if (r.type === 'characterData') translateTree(r.target);
        else if (r.type === 'attributes') translateTree(r.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.napkinI18n = { start, translate };
})();
