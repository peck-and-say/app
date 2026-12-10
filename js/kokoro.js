// Kokoro neural voices, run on the iPad itself.
// The model (about 90 MB) downloads once and is then kept by the browser for offline use.
// Every word is rendered once to a short audio clip and saved, so taps play instantly.
import { store, audio, play } from './dc.js';

export const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
export const VOICES = {
  Heart: 'af_heart', Bella: 'af_bella', Eric: 'am_eric', Liam: 'am_liam', Nicole: 'af_nicole', Sarah: 'af_sarah',
  Michael: 'am_michael', Adam: 'am_adam', Emma: 'bf_emma', Isabella: 'bf_isabella', George: 'bm_george'
};

let tts = null;
let loading = null;
const listeners = new Set();
export const status = { phase: 'idle', pct: 0, done: 0, total: 0, error: '' }; // idle | loading | ready | preparing | error
function emit(p) { Object.assign(status, p); listeners.forEach((f) => { try { f(status); } catch (e) {} }); }
export function onStatus(f) { listeners.add(f); return () => listeners.delete(f); }

const cfg = () => store.get('settings', {});
export const enabled = () => cfg().engine === 'kokoro' && !!store.get('kokoro', {}).downloaded;
export const voiceId = () => VOICES[cfg().kvoice] || 'af_heart';
const speed = () => Math.max(0.7, Math.min(1.4, (cfg().rate || 0.85) / 0.85));
const key = (text, v) => 'k:' + (v || voiceId()) + ':' + speed().toFixed(2) + ':' + text.trim().toLowerCase();

export function load() {
  if (tts) return Promise.resolve(tts);
  if (loading) return loading;
  emit({ phase: 'loading', pct: 0, error: '' });
  const seen = {};
  loading = import('./vendor/kokoro.web.js')
    .then(({ KokoroTTS }) => KokoroTTS.from_pretrained(MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: (p) => {
        if (p && p.status === 'progress' && p.file) {
          seen[p.file] = [p.loaded || 0, p.total || 0];
          let a = 0, b = 0; Object.values(seen).forEach(([l, t]) => { a += l; b += t; });
          if (b) emit({ phase: 'loading', pct: Math.round((a / b) * 100) });
        }
      }
    }))
    .then((m) => { tts = m; store.set('kokoro', Object.assign({}, store.get('kokoro', {}), { downloaded: true })); emit({ phase: 'ready', pct: 100 }); return m; })
    .catch((e) => { loading = null; emit({ phase: 'error', error: (e && e.message) || String(e) }); throw e; });
  return loading;
}

async function render(text, v) {
  const m = await load();
  const out = await m.generate(text, { voice: v || voiceId(), speed: speed() });
  const blob = out.toBlob();
  await audio.put(key(text, v), blob);
  return blob;
}

const urls = new Map();
async function clip(text, v) {
  const k = key(text, v);
  if (urls.has(k)) return urls.get(k);
  const all = await audio.getOne(k);
  if (!all) return null;
  const u = URL.createObjectURL(all); urls.set(k, u); return u;
}

// Speak with Kokoro. Plays the saved clip; if there is none yet, makes it now (a second or two) and saves it.
// Returns false when Kokoro can't be used, so the caller can fall back to the iPad voice.
export async function say(text, v) {
  if (!text) return true;
  try {
    let u = await clip(text, v);
    if (!u) { const b = await render(text, v); u = URL.createObjectURL(b); urls.set(key(text, v), u); }
    await play(u);
    return true;
  } catch (e) { console.warn('kokoro say failed', e); return false; }
}

// Make clips for every word on the board ahead of time.
let preparing = null;
export function prepare(words) {
  if (preparing) return preparing;
  const list = Array.from(new Set(words.map((w) => (w || '').trim()).filter(Boolean)));
  preparing = (async () => {
    await load();
    emit({ phase: 'preparing', done: 0, total: list.length });
    let done = 0;
    for (const w of list) {
      try { if (!(await audio.getOne(key(w)))) await render(w); } catch (e) { console.warn('kokoro prepare failed', w, e); }
      done++; emit({ phase: 'preparing', done, total: list.length });
    }
    emit({ phase: 'ready' });
  })().finally(() => { preparing = null; });
  return preparing;
}
