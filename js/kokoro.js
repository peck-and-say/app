// Kokoro neural voices, run on the iPad itself (in a background worker, see kokoro-worker.js).
// The model (about 90 MB) downloads once and is then kept by the browser for offline use.
// Every word is rendered once to a short audio clip and saved, so taps play instantly.
import { store, audio, audioCtx, resetCtx, fixWords, talkPlay, talkEnd } from './dc.js';
import { showBusy, hideBusy, work } from './busy.js';

export const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
// Built-in fixes for words Kokoro gets wrong: exact sounds in IPA. Spellings people type for the same word map here too,
// so a card fixed to "moe chee" gets the smooth single-word version, not two stressed syllables.
export const KPRON = { ay: 'ˈeɪ', mochi: 'mˈoʊtʃi', 'moe chee': 'mˈoʊtʃi', 'moh chee': 'mˈoʊtʃi', 'mo chee': 'mˈoʊtʃi', 'moechee': 'mˈoʊtʃi', 'moe-chee': 'mˈoʊtʃi' };
const KPRON_V = 2; // bump when KPRON changes: saved clips of those words are made again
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
  else if (s.phase === 'preparing') showBusy('Making Card Sounds · ' + s.done + ' of ' + s.total, 'Kokoro is making a sound for each card, so cards play instantly. Please keep the app open.', s.total ? s.done / s.total : 0, cancel);
  else hideBusy();
});
export function onStatus(f) { listeners.add(f); return () => listeners.delete(f); }

// Can this device run Kokoro at all? Its engine needs WebAssembly SIMD and its text rules need RegExp lookbehind.
// Safari has both from 16.4 (iPadOS/iOS 16.4). The bytes are the smallest program that uses a SIMD instruction.
export const supported = (() => {
  try {
    new RegExp('(?<=a)b');
    return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 30, 1, 28, 0, 65, 0, 253, 15, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 253, 186, 1, 26, 11]));
  } catch (e) { return false; }
})();
// Downloaded and able to run here. (A backup from a newer iPad can say "downloaded" on one that can't run it.)
export const downloaded = () => supported && !!store.get('kokoro', {}).downloaded;

const cfg = () => store.get('settings', {});
export const enabled = () => cfg().engine === 'kokoro' && downloaded();
export const voiceId = () => VOICES[cfg().kvoice] || 'af_heart';
const speed = () => Math.max(0.6, Math.min(1.6, (cfg().krate || 0.5) / 0.5));
// Kokoro has no pitch setting. Pitch = play the clip faster or slower (higher or lower), and make the clip
// at a matching opposite speed, so the speech speed stays what the speed slider says.
// Some voices get a built-in pitch (Ross: Nicole at 1.3, same speed); the Pitch slider adjusts on top of it.
export const VOICE_PITCH = { Nicole: 1.3 };
export const pitch = () => Math.max(0.7, Math.min(1.8, (cfg().kpitch || 1) * (VOICE_PITCH[cfg().kvoice] || 1)));
const makeSpeed = () => Math.max(0.5, Math.min(2, speed() / pitch()));
const CLIP_V = 'e1'; // how clips are made; a change means every card sound is made again
export const stale = () => store.get('kclipV', '') !== CLIP_V;
const prefix = (v) => 'k:' + CLIP_V + (v || voiceId()) + ':' + speed().toFixed(2) + ':' + pitch().toFixed(2) + ':';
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

// Ready-made Heart sounds for the built-in cards ship with the app (kclips/), so they never need making (Ross).
// Made here with the same model, settings and pronunciation list as on the iPad; any other voice, speed or pitch is made on the iPad.
let shipMan = null;
const shipList = () => shipMan || (shipMan = fetch('kclips/heart.json').then((r) => (r.ok ? r.json() : null)).catch(() => null));
async function shipped(k) {
  const m = await shipList();
  if (!m || k.indexOf(m.prefix) !== 0) return null;
  const f = m.clips[k.slice(m.prefix.length)]; if (!f) return null;
  const r = await fetch('kclips/heart/' + f); if (!r.ok) return null;
  const blob = await r.blob();
  try { await audio.put(k, blob); } catch (e) {}
  return blob;
}
async function seed() {
  const m = await shipList(); if (!m || prefix() !== m.prefix) return;
  for (const t of Object.keys(m.clips)) {
    const k = m.prefix + t; if (bufs.has(k)) continue;
    try { const got = await audio.getOne(k); const blob = got || await shipped(k); if (blob) await decode(k, blob); } catch (e) {}
  }
}

async function render(text, v) {
  { const s = await shipped(key(text, v)); if (s) return s; }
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
    const cur = prefix();
    for (const k of Object.keys(all)) if (k.indexOf(cur) === 0 && !bufs.has(k)) { try { await decode(k, all[k]); } catch (e) {} }
    await seed();
  }).catch(() => {}).finally(done); }
  return warming;
}
let src = null;
export function stopNow() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
// One sound path only: once Kokoro is on, every word plays through Kokoro clips, never the iPad voice.
// (Mixing the two jams iPad audio: the iPad voice pauses the player Kokoro clips go through.)
// A tap that finds the player paused or stuck replaces it with a fresh one right inside the tap, which iPadOS always allows.
let tapCount = 0;
function tapCtx() {
  let c = audioCtx(); if (!c) return null;
  if (c.state !== 'running') c = resetCtx() || c;
  if (c.state !== 'running') c.resume().catch(() => {});
  return c;
}
function laterCtx() {
  const c = audioCtx(); if (c && c.state !== 'running') c.resume().catch(() => {});
  return c;
}
function schedule(c, bs) {
  stopNow();
  const pr = pitch(); let t = c.currentTime + 0.01; const srcs = [];
  bs.forEach((b) => { const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = pr; s.connect(c.destination); s.start(t); srcs.push(s); t += b.duration / pr + 0.06; });
  src = { stop: () => srcs.forEach((s) => { try { s.stop(); } catch (e) {} }) };
  talkPlay((t - c.currentTime) * 1000);
  return true;
}
function playList(bs) { const c = tapCtx(); return c ? schedule(c, bs) : false; }
function playLate(bs) { const c = laterCtx(); return c ? schedule(c, bs) : false; }

const making = new Map();
function make(text, v) {
  const k = key(text, v);
  if (bufs.get(k)) return Promise.resolve(bufs.get(k));
  if (making.has(k)) return making.get(k);
  const done = work('Making a sound…');
  const pr = render(text, v).then((blob) => decode(k, blob)).finally(() => { making.delete(k); done(); });
  making.set(k, pr); return pr;
}

// A tap: plays the ready clip right away. A word with no clip yet is made now (about a second, with the
// "making a sound" pill showing) and plays as soon as it's ready, unless another tap came in meanwhile.
export function sayNow(text, v) {
  if (!text) return true;
  const my = ++tapCount;
  const b = bufs.get(key(text, v));
  if (b) return playList([b]);
  if (!bufs.size) warm();
  // Voice engine not loaded yet (just opened, or a download was cancelled): the iPad voice says it right now,
  // and Kokoro makes the sound in the background for next time. Never a silent tap.
  if (!ready) { make(text, v).catch(() => {}); return false; }
  tapCtx(); stopNow();
  make(text, v).then((nb) => { if (my === tapCount && nb) playLate([nb]); else talkEnd(); }).catch(() => talkEnd());
  return true;
}

// "Say It": each card's clip back to back. Missing clips are made first, then the sentence plays.
export function sayParts(parts) {
  const list = parts.map((t) => (t || '').trim()).filter(Boolean);
  if (!list.length) return true;
  const my = ++tapCount;
  const bs = list.map((t) => bufs.get(key(t)));
  if (bs.every(Boolean)) return playList(bs);
  if (!ready) { list.forEach((t) => { if (!bufs.get(key(t))) make(t).catch(() => {}); }); return false; }
  tapCtx(); stopNow();
  (async () => { const out = []; for (const t of list) out.push(await make(t)); if (my === tapCount) playLate(out); else talkEnd(); })().catch(() => talkEnd());
  return true;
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
// For grown-up previews: waits for the clip if needed, then plays it.
export async function say(text, v) {
  if (!text) return true;
  text = fixWords(text);
  try {
    const k = key(text, v);
    let b = bufs.get(k);
    if (!b && (!v || v === voiceId())) { const parts = fromClips(text); if (parts) return playList(parts); }
    if (b) return playList([b]);
    { const done = work('Making a sound…'); try { const got = await audio.getOne(k); b = got ? await decode(k, got) : await decode(k, await render(text, v)); } finally { done(); } }
    return playLate([b]);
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
// What making sounds for these words would take at the current settings (for the grown-up gate).
// match: the settings are the ready-made Heart ones. toMake: sounds this iPad would have to make.
export async function plan(words) {
  const list = Array.from(new Set(words.map((w) => (w || '').trim()).filter(Boolean)));
  const m = await shipList();
  let have = {}; try { have = await audio.all(); } catch (e) {}
  const has = (k) => bufs.has(k) || !!have[k];
  const cur = prefix();
  const match = !!m && cur === m.prefix;
  const inShip = (w) => !!m && !!m.clips[w.toLowerCase()];
  const toMake = list.filter((w) => !has(cur + w.toLowerCase()) && !(match && inShip(w))).length;
  const hp = m ? m.prefix : '';
  const heartToMake = list.filter((w) => !has(hp + w.toLowerCase()) && !inShip(w)).length;
  return { match, total: list.length, toMake, heartToMake, heartReady: list.length - heartToMake };
}

export function prepare(words) {
  if (preparing) return preparing;
  const list = Array.from(new Set(words.map((w) => (w || '').trim()).filter(Boolean)));
  preparing = (async () => {
    store.set('kclipV', CLIP_V);
    await load(true);
    // Sounds for other voices, speeds and pitches are kept, so switching back is instant. Only sounds made the old way are removed.
    try { const keep = 'k:' + CLIP_V; const all = await audio.all(); for (const k of Object.keys(all)) if (k.indexOf('k:') === 0 && k.indexOf(keep) !== 0) { await audio.del(k); bufs.delete(k); } } catch (e) {}
    // free memory: only the current voice's sounds stay loaded
    { const cur = prefix(); for (const k of Array.from(bufs.keys())) if (k.indexOf(cur) !== 0) bufs.delete(k); }
    // First load what is already here or ready-made (quick, small pill), so the progress screen counts only sounds really being made.
    const missing = [];
    { const done = work('Loading sounds…');
      try { for (const w of list) { const k = key(w); if (bufs.has(k)) continue;
        try { const got = await audio.getOne(k) || await shipped(k); if (got) await decode(k, got); else missing.push(w); } catch (e) { missing.push(w); } }
      } finally { done(); } }
    if (!missing.length) { emit({ phase: 'ready' }); return; }
    emit({ phase: 'preparing', done: 0, total: missing.length });
    let done = 0;
    stopPrep = false;
    for (const w of missing) {
      if (stopPrep) break;
      try { const k = key(w); if (!bufs.has(k)) await decode(k, await render(w)); } catch (e) { console.warn('kokoro prepare failed', w, e); }
      done++; if (!stopPrep) emit({ phase: 'preparing', done, total: missing.length });
    }
    emit({ phase: 'ready' });
  })().finally(() => { preparing = null; });
  return preparing;
}
