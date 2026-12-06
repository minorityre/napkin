'use strict';
// Voice dictation through an OpenAI-compatible /audio/transcriptions endpoint,
// with the user's own key. Model names come from each provider's public docs;
// change them here if a provider renames or retires one.
const PROVIDERS = {
  groq: {
    url: 'https://api.groq.com/openai/v1/audio/transcriptions',
    model: 'whisper-large-v3-turbo',
    name: 'Groq',
  },
  openai: {
    url: 'https://api.openai.com/v1/audio/transcriptions',
    model: 'gpt-4o-mini-transcribe',
    name: 'OpenAI',
  },
};

async function transcribe(buffer, mime, { provider, key }) {
  const p = PROVIDERS[provider];
  if (!p || !key) {
    const err = new Error('nokey');
    err.code = 'nokey';
    throw err;
  }
  const type = mime || 'audio/webm';
  const ext = type.includes('ogg') ? 'ogg' : type.includes('mp4') ? 'm4a' : 'webm';
  const form = new FormData();
  form.append('file', new Blob([Buffer.from(buffer)], { type }), `dictado.${ext}`);
  form.append('model', p.model);
  form.append('response_format', 'json');

  const res = await fetch(p.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    if (res.status === 401) throw new Error(`La clave de ${p.name} no es válida. Revísala en Ajustes.`);
    throw new Error(`${p.name} respondió ${res.status}. ${detail.slice(0, 160)}`);
  }
  const json = await res.json();
  return String(json.text || '').trim();
}

module.exports = { transcribe, PROVIDERS };
