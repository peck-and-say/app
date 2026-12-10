// Kokoro neural voices, run on the iPad itself (in a background worker, see kokoro-worker.js).
// The model (about 90 MB) downloads once and is then kept by the browser for offline use.
// Every word is rendered once to a short audio clip and saved, so taps play instantly.
import { store, audio, audioCtx, fixWords, ipadSpeak } from './dc.js';
import { showBusy, hideBusy, work } from './busy.js';

export const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
// Built-in fixes for words Kokoro gets wrong: exact sounds in IPA. Spellings people type for the same word map here too,
// so a card fixed to "moe chee" gets the smooth single-word version, not two stressed syllables.
export const KPRON = { mochi: 'mˈoʊtʃi', 'moe chee': 'mˈoʊtʃi', 'moh chee': 'mˈoʊtʃi', 'mo chee': 'mˈoʊtʃi', 'moechee': 'mˈoʊtʃi', 'moe-chee': 'mˈoʊtʃi' };
const KPRON_V = 1; // bump when KPRON changes: saved clips of those words are made again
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
  if (s.phase === 'loading') showBusy('Downloading Kokoro', 'A one-time download of about 90 MB. Please keep the app open.', (s.pct || 0) / 100, cancel);
  else if (s.phase === 'preparing') showBusy('Making Card Sounds · ' + s.done + ' of ' + s.total, 'Kokoro is making a sound for each card, so taps play instantly. Please keep the app open.', s.total ? s.done / s.total : 0, cancel);
  else hideBusy();
});
export function onStatus(f) { listeners.add(f); return () => listeners.delete(f); }

const cfg = () => store.get('settings', {});
export const enabled = () => cfg().engine === 'kokoro' && !!store.get('kokoro', {}).downloaded;
export const voiceId = () => VOICES[cfg().kvoice] || 'af_heart';
const speed = () => Math.max(0.6, Math.min(1.6, (cfg().rate || 0.85) / 0.85));
// Kokoro has no pitch setting. Pitch = play the clip faster or slower (higher or lower), and make the clip
// at a matching opposite speed, so the speech speed stays what the speed slider says.
export const pitch = () => Math.max(0.7, Math.min(1.4, cfg().pitch || 1));
const makeSpeed = () => Math.max(0.5, Math.min(2, speed() / pitch()));
const prefix = (v) => 'k:' + (v || voiceId()) + ':' + speed().toFixed(2) + ':' + pitch().toFixed(2) + ':';
const key = (text, v) => prefix(v) + text.trim().toLowerCase();

export function load(show) {
  if (ready) return Promise.resolve(true);
  if (show && !loud) { loud = true; emit({ phase: 'loading', pct: status.pct || 0, error: '' }); }
  if (loading) return loading;
  if (show) emit({ phase: 'loading', pct: 0, error: '' });
  const done = show ? null : work('Loading voice…');
  loading = call('load')
    .finally(() => { if (done) done(); })
    .then(() => { ready = true; loud = false; store.set('kokoro', Object.assign({}, store.get('kokoro', {}), { downloaded: true })); if (status.phase === 'loading') emit({ phase: 'ready', pct: 100 }); return true; })
    .catch((e) => { loading = null; const was = loud; loud = false; if (was) emit({ phase: 'error', error: (e && e.message) || String(e) }); throw e; });
  return loading;
}

async function render(text, v) {
  await load();
  const r = await call('gen', { text, voice: v || voiceId(), speed: makeSpeed(), pron: KPRON });
  await audio.put(key(text, v), r.blob);
  return r.blob;
}

// Every clip is kept decoded in memory, so a tap plays it with no delay.
const bufs = new Map();
function trim(b) {
  // drop the quiet lead-in Kokoro puts before each word
  const d = b.getChannelData(0); let i = 0;
  while (i < d.length && Math.abs(d[i]) < 0.01) i++;
  i = Math.max(0, i - Math.round(b.sampleRate * 0.01));
  if (i < b.sampleRate * 0.02) return b;
  const c = audioCtx(); const out = c.createBuffer(b.numberOfChannels, b.length - i, b.sampleRate);
  for (let ch = 0; ch < b.numberOfChannels; ch++) out.copyToChannel(b.getChannelData(ch).subarray(i), ch);
  return out;
}
async function decode(k, blob) {
  const c = audioCtx(); if (!c) return null;
  const ab = await blob.arrayBuffer();
  const b = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
  const t = trim(b); bufs.set(k, t); return t;
}
let warming = null;
export function warm() {
  if (!warming) { const done = work('Loading sounds…'); warming = audio.all().then(async (all) => {
    if (store.get('kpronV', 0) !== KPRON_V) {
      const re = new RegExp('\\b(' + Object.keys(KPRON).join('|') + ')\\b', 'i');
      for (const k of Object.keys(all)) if (k.indexOf('k:') === 0 && re.test(k.split(':').slice(4).join(':'))) { try { await audio.del(k); } catch (e) {} delete all[k]; }
      store.set('kpronV', KPRON_V);
    }
    for (const k of Object.keys(all)) if (k.indexOf('k:') === 0 && !bufs.has(k)) { try { await decode(k, all[k]); } catch (e) {} }
  }).catch(() => {}).finally(done); }
  return warming;
}
let src = null;
export function stopNow() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
// iPadOS pauses ("interrupts") the audio context whenever the iPad voice has spoken. Wake it and play as soon as it
// runs; if it won't wake within 300 ms, say the word with the iPad voice instead, so a tap is never silent.
function whenRunning(c, go, text) {
  if (c.state === 'running') { go(); return; }
  let done = false;
  c.resume().then(() => { if (!done) { done = true; go(); } }).catch(() => {});
  setTimeout(() => { if (!done) { done = true; if (text) ipadSpeak(text); } }, 300);
}
function playBuf(b, text) {
  const c = audioCtx(); if (!c) return false;
  stopNow();
  whenRunning(c, () => { src = c.createBufferSource(); src.buffer = b; src.playbackRate.value = pitch(); src.connect(c.destination); src.start(); }, text);
  return true;
}
const making = new Set();
function makeLater(text, v) {
  const k = key(text, v); if (making.has(k)) return; making.add(k);
  const done = work('Making a sound…');
  render(text, v).then((blob) => decode(k, blob)).catch(() => {}).finally(() => { making.delete(k); done(); });
}

// Instant: plays the ready clip and returns true. If there's none yet, returns false at once
// (the caller uses the iPad voice) and makes the clip in the background for next time.
export function sayNow(text, v) {
  if (!text) return true;
  const b = bufs.get(key(text, v));
  if (b) return playBuf(b, text);
  if (!bufs.size) warm();
  makeLater(text, v);
  return false;
}

// A sentence from cards: plays each card's ready clip back to back, instantly. False if any clip is missing.
export function sayParts(parts) {
  const list = parts.map((t) => (t || '').trim()).filter(Boolean);
  const bs = list.map((t) => bufs.get(key(t)));
  if (!bs.length || bs.some((b) => !b)) { list.forEach((t) => { if (!bufs.get(key(t))) makeLater(t); }); return false; }
  return playList(bs, list.join(' '));
}

// Any text from the clips we already have, longest card phrase first ("I want" + "moh chee"). Null if a piece is missing.
function fromClips(text) {
  const tok = text.trim().toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  const out = []; let i = 0;
  while (i < tok.length) {
    let hit = null, j = tok.length;
    for (; j > i; j--) { const b = bufs.get(key(tok.slice(i, j).join(' '))); if (b) { hit = b; break; } }
    if (!hit) return null;
    out.push(hit); i = j;
  }
  return out.length ? out : null;
}
function playList(bs, text) {
  const c = audioCtx(); if (!c) return false;
  stopNow();
  whenRunning(c, () => {
    const pr = pitch(); let t = c.currentTime + 0.01; const srcs = [];
    bs.forEach((b) => { const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = pr; s.connect(c.destination); s.start(t); srcs.push(s); t += b.duration / pr + 0.06; });
    src = { stop: () => srcs.forEach((s) => { try { s.stop(); } catch (e) {} }) };
  }, text);
  return true;
}

// For grown-up previews: waits for the clip if needed, then plays it.
export async function say(text, v) {
  if (!text) return true;
  text = fixWords(text);
  try {
    const k = key(text, v);
    let b = bufs.get(k);
    if (!b && (!v || v === voiceId())) { const parts = fromClips(text); if (parts) return playList(parts, text); }
    if (!b) { const done = work('Making a sound…'); try { const got = await audio.getOne(k); b = got ? await decode(k, got) : await decode(k, await render(text, v)); } finally { done(); } }
    return playBuf(b, text);
  } catch (e) { console.warn('kokoro say failed', e); return false; }
}

// Cancel: stop downloading, or stop making sounds after the current one. Sounds already made are kept;
// a card without one uses the iPad voice until its Kokoro sound is made.
let stopPrep = false;
export function cancel() {
  stopPrep = true;
  if (!ready && worker) {
    try { worker.terminate(); } catch (e) {}
    waiting.forEach((w) => w.rej(new Error('cancelled'))); waiting.clear();
    worker = null; loading = null; loud = false;
  }
  emit({ phase: ready ? 'ready' : 'idle', error: '' });
}

// Make clips for every word on the board ahead of time.
let preparing = null;
export function prepare(words) {
  if (preparing) return preparing;
  const list = Array.from(new Set(words.map((w) => (w || '').trim()).filter(Boolean)));
  preparing = (async () => {
    await load(true);
    // clips made for another voice, speed or pitch are no longer used: free the space
    try { const keep = prefix(); const all = await audio.all(); for (const k of Object.keys(all)) if (k.indexOf('k:') === 0 && k.indexOf(keep) !== 0) { await audio.del(k); bufs.delete(k); } } catch (e) {}
    emit({ phase: 'preparing', done: 0, total: list.length });
    let done = 0;
    stopPrep = false;
    for (const w of list) {
      if (stopPrep) break;
      try { const k = key(w); if (!bufs.has(k)) { const got = await audio.getOne(k); await decode(k, got || await render(w)); } } catch (e) { console.warn('kokoro prepare failed', w, e); }
      done++; if (!stopPrep) emit({ phase: 'preparing', done, total: list.length });
    }
    emit({ phase: 'ready' });
  })().finally(() => { preparing = null; });
  return preparing;
}
