// Kokoro neural voices, run on the iPad itself (in a background worker, see kokoro-worker.js).
// The model (about 90 MB) downloads once and is then kept by the browser for offline use.
// Every word is rendered once to a short audio clip and saved, so taps play instantly.
import { store, audio, play } from './dc.js';
import { showBusy, hideBusy } from './busy.js';

export const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
export const VOICES = {
  Heart: 'af_heart', Bella: 'af_bella', Eric: 'am_eric', Liam: 'am_liam', Nicole: 'af_nicole', Sarah: 'af_sarah',
  Michael: 'am_michael', Adam: 'am_adam', Emma: 'bf_emma', Isabella: 'bf_isabella', George: 'bm_george'
};

let worker = null;
let ready = false;
let loading = null;
let loud = false; // show the full-screen progress only when a grown-up started it
let seq = 0;
const waiting = new Map();
function call(op, args) {
  if (!worker) {
    worker = new Worker(new URL('./kokoro-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const d = e.data || {};
      if (d.type === 'progress') { if (loud) emit({ phase: 'loading', pct: d.pct }); return; }
      const w = waiting.get(d.id); if (!w) return; waiting.delete(d.id);
      if (d.ok) w.res(d); else w.rej(new Error(d.error || 'Kokoro failed'));
    };
    worker.onerror = (e) => { waiting.forEach((w) => w.rej(new Error((e && e.message) || 'Kokoro stopped'))); waiting.clear(); worker = null; ready = false; loading = null; };
  }
  const id = ++seq;
  return new Promise((res, rej) => { waiting.set(id, { res, rej }); worker.postMessage(Object.assign({ id, op }, args || {})); });
}
const listeners = new Set();
export const status = { phase: 'idle', pct: 0, done: 0, total: 0, error: '' }; // idle | loading | ready | preparing | error
function emit(p) { Object.assign(status, p); listeners.forEach((f) => { try { f(status); } catch (e) {} }); }
// While downloading or making sounds, a full-screen progress card blocks taps (Ross: no half-working board).
onStatus((s) => {
  if (s.phase === 'loading') showBusy('downloading Kokoro', 'A one-time download of about 90 MB. Please keep the app open.', (s.pct || 0) / 100);
  else if (s.phase === 'preparing') showBusy('making card sounds · ' + s.done + ' of ' + s.total, 'Kokoro is making a sound for each card, so taps play instantly. Please keep the app open.', s.total ? s.done / s.total : 0);
  else hideBusy();
});
export function onStatus(f) { listeners.add(f); return () => listeners.delete(f); }

const cfg = () => store.get('settings', {});
export const enabled = () => cfg().engine === 'kokoro' && !!store.get('kokoro', {}).downloaded;
export const voiceId = () => VOICES[cfg().kvoice] || 'af_heart';
const speed = () => Math.max(0.7, Math.min(1.4, (cfg().rate || 0.85) / 0.85));
const key = (text, v) => 'k:' + (v || voiceId()) + ':' + speed().toFixed(2) + ':' + text.trim().toLowerCase();

export function load(show) {
  if (ready) return Promise.resolve(true);
  if (show && !loud) { loud = true; emit({ phase: 'loading', pct: status.pct || 0, error: '' }); }
  if (loading) return loading;
  if (show) emit({ phase: 'loading', pct: 0, error: '' });
  loading = call('load')
    .then(() => { ready = true; loud = false; store.set('kokoro', Object.assign({}, store.get('kokoro', {}), { downloaded: true })); if (status.phase === 'loading') emit({ phase: 'ready', pct: 100 }); return true; })
    .catch((e) => { loading = null; const was = loud; loud = false; if (was) emit({ phase: 'error', error: (e && e.message) || String(e) }); throw e; });
  return loading;
}

async function render(text, v) {
  await load();
  const r = await call('gen', { text, voice: v || voiceId(), speed: speed() });
  await audio.put(key(text, v), r.blob);
  return r.blob;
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
    await load(true);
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
