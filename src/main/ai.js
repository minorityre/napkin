'use strict';
// ✨ Mejorar: turns the selected fragments (text, notes, screenshots) into one
// message for a coding agent. Streams text back to the renderer.
const AnthropicModule = require('@anthropic-ai/sdk');
const { nativeImage } = require('electron');
const { getProjectContext } = require('./context');
const { numbered } = require('./clipboard');

const Anthropic = AnthropicModule.default || AnthropicModule;

// Haiku is the default because the whole point of Mejorar is to feel instant.
const MODELS = [
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (rápido)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5' },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (máxima calidad)' },
];

const SYSTEM = `Eres el editor de mensajes de Napkin. El usuario programa con agentes de IA (Claude Code, Codex, Cursor). Mientras el agente trabajaba, el usuario ha ido apuntando fragmentos: ideas sueltas, capturas con notas, respuestas a lo que el agente preguntó. Tu trabajo es convertir esos fragmentos en un único mensaje que el usuario pegará en el chat del agente. Quien lo leerá es el agente de programación, que ya tiene acceso al repositorio.

Primero decide de qué tipo es el mensaje:
- tarea: pide trabajo nuevo o cambios.
- respuesta: contesta a algo que el agente preguntó o comenta lo que acaba de hacer.
- nota: un apunte suelto sin una petición clara.

Formato de tu salida: la primera línea es exactamente "tipo: tarea", "tipo: respuesta" o "tipo: nota"; después una línea en blanco; después el mensaje. No escribas nada más: ni preámbulos, ni explicaciones, ni comillas alrededor del mensaje.

Cómo escribir el mensaje:
- Usa el mismo idioma que el usuario y la primera persona, como si lo hubiera escrito él, pero claro y ordenado.
- Junta los fragmentos que hablan de lo mismo, ordénalos por tema y quita repeticiones y muletillas.
- Conserva todos los detalles concretos: nombres, rutas, números, mensajes de error, URLs.
- No inventes requisitos, archivos ni criterios que el usuario no haya dicho o que no se deduzcan con claridad de sus fragmentos o de las imágenes. El usuario va a pegar el mensaje sin releerlo con lupa, así que un requisito inventado se convierte en trabajo equivocado del agente.
- Si es una tarea, usa solo la estructura que aporte algo: el objetivo en una frase, luego los puntos concretos, y al final cómo sabrá que está hecho si el usuario lo dio a entender. Usa listas cortas solo cuando haya varios puntos.
- Si es una respuesta o una nota, sé breve y directo, sin títulos.
- Menciona las imágenes como "Imagen 1", "Imagen 2"… (y los vídeos como "Vídeo 1"…) en el punto donde sean relevantes. Usa lo que ves en ellas para precisar, por ejemplo qué botón o qué error, sin describirlas de más.
- Usa el contexto del proyecto, si lo hay, solo para escribir bien los nombres de archivos, componentes y tecnologías, y para desambiguar. No añadas rutas que el usuario no mencionó salvo que sea evidente a qué archivo se refiere.
- Si dos fragmentos se contradicen, termina con una línea que empiece por "Ojo:" señalando la contradicción.
- Sin saludos, despedidas, roles ("Eres un experto…") ni instrucciones genéricas como "asegúrate de que todo funcione".`;

const TYPE_NAMES = { tarea: 'tarea', respuesta: 'respuesta', nota: 'nota' };

function imageBlock(absFile) {
  let img = nativeImage.createFromPath(absFile);
  if (img.isEmpty()) return null;
  const { width, height } = img.getSize();
  const longest = Math.max(width, height);
  if (longest > 1568) {
    const scale = 1568 / longest;
    img = img.resize({ width: Math.round(width * scale), height: Math.round(height * scale), quality: 'good' });
  }
  return {
    type: 'image',
    source: { type: 'base64', media_type: 'image/jpeg', data: img.toJPEG(85).toString('base64') },
  };
}

function buildContent(items, absPath) {
  const content = [];
  let images = 0;
  for (const it of numbered(items)) {
    if (it.type === 'text') {
      if ((it.text || '').trim()) content.push({ type: 'text', text: `Fragmento:\n${it.text}` });
      continue;
    }
    const note = it.note ? `\nNota del usuario: ${it.note}` : '';
    if (it.type === 'image' && images < 12) {
      const block = imageBlock(absPath(it.file));
      if (block) {
        images++;
        content.push({ type: 'text', text: `${it.label}:` });
        content.push(block);
        if (note) content.push({ type: 'text', text: note.trim() });
        continue;
      }
    }
    if (it.type === 'video' && it.thumb && images < 12) {
      const block = imageBlock(absPath(it.thumb));
      if (block) {
        images++;
        content.push({ type: 'text', text: `${it.label} (${it.name || 'vídeo'}), primer fotograma:` });
        content.push(block);
        if (note) content.push({ type: 'text', text: note.trim() });
        continue;
      }
    }
    content.push({ type: 'text', text: `${it.label}: ${it.name || 'archivo adjunto'}${note}` });
  }
  return content;
}

function requestParams(model, system, content, maxTokens) {
  const base = {
    model,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content }],
  };
  if (model.startsWith('claude-haiku')) {
    // Fastest path: no thinking, low effort.
    return { beta: false, params: { ...base, thinking: { type: 'disabled' }, output_config: { effort: 'low' } } };
  }
  // Sonnet 5.5 / Opus 5.5: low effort for speed, and server-side refusal fallbacks.
  const params = { ...base, output_config: { effort: 'low' }, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
  if (model.startsWith('claude-sonnet')) params.thinking = { type: 'between_tools' };
  return { beta: true, params };
}

// Typed SDK errors, most specific first. Guarded so a renamed class can't throw.
function is(err, name) {
  const cls = Anthropic[name];
  return typeof cls === 'function' && err instanceof cls;
}

function friendlyError(err, model) {
  if (is(err, 'AuthenticationError')) return 'La clave de Anthropic no es válida. Revísala en Ajustes.';
  if (is(err, 'PermissionDeniedError')) return 'Tu clave de Anthropic no tiene permiso para usar este modelo.';
  if (is(err, 'NotFoundError')) return `El modelo ${model} no está disponible con tu clave. Elige otro en Ajustes.`;
  if (is(err, 'RateLimitError')) return 'Demasiadas peticiones seguidas. Espera unos segundos y vuelve a probar.';
  if (is(err, 'APIConnectionError')) return 'No hay conexión con Anthropic. Revisa tu red.';
  if (is(err, 'BadRequestError')) return `Anthropic rechazó la petición: ${err.message}`;
  if (is(err, 'APIError')) return `Error de Anthropic (${err.status}): ${err.message}`;
  return `No se pudo mejorar: ${err.message}`;
}

const running = new Map(); // reqId -> AbortController

async function improve({ reqId, items, project, forceType }, { apiKey, model, absPath, emit }) {
  if (!apiKey) {
    emit('ai:error', { reqId, code: 'nokey', message: 'Añade tu clave de Anthropic en Ajustes para usar Mejorar.' });
    return;
  }
  const controller = new AbortController();
  running.set(reqId, controller);
  try {
    const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 90_000 });
    const system = [{ type: 'text', text: SYSTEM }];
    if (project && project.folder) {
      const ctx = await getProjectContext(project.folder).catch(() => null);
      if (ctx) system.push({ type: 'text', text: `Contexto del proyecto "${project.name}":\n\n${ctx}` });
    }
    const content = buildContent(items, absPath);
    if (content.length === 0) {
      emit('ai:error', { reqId, code: 'empty', message: 'No hay nada que mejorar en la selección.' });
      return;
    }
    const wanted = TYPE_NAMES[forceType];
    content.push({
      type: 'text',
      text: wanted
        ? `Convierte estos fragmentos en un único mensaje. El usuario ha indicado que el tipo es "${wanted}": úsalo en la primera línea y escribe en consecuencia.`
        : 'Convierte estos fragmentos en un único mensaje.',
    });

    const { beta, params } = requestParams(model, system, content, 4000);
    const stream = beta
      ? client.beta.messages.stream(params, { signal: controller.signal })
      : client.messages.stream(params, { signal: controller.signal });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        emit('ai:delta', { reqId, text: event.delta.text });
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === 'refusal') {
      emit('ai:error', { reqId, code: 'refusal', message: 'El modelo no quiso reescribir este contenido. Puedes copiarlo tal cual.' });
      return;
    }
    emit('ai:done', { reqId, stop: final.stop_reason, model: final.model });
  } catch (err) {
    if (controller.signal.aborted || is(err, 'APIUserAbortError')) return;
    emit('ai:error', { reqId, code: 'api', message: friendlyError(err, model) });
  } finally {
    running.delete(reqId);
  }
}

function cancel(reqId) {
  const c = running.get(reqId);
  if (c) c.abort();
}

module.exports = { improve, cancel, MODELS, buildContent, requestParams };
