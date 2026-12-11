// Runs Kokoro off the main thread, so the board stays smooth while sounds are being made.
import { KokoroTTS, phonemize } from './vendor/kokoro.web.js?v=c6cc255b';

const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let tts = null;
let loading = null;
let queue = Promise.resolve();

function load() {
  if (tts) return Promise.resolve(tts);
  if (!loading) {
    const seen = {};
    loading = KokoroTTS.from_pretrained(MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: (p) => {
        if (p && p.status === 'progress' && p.file) {
          seen[p.file] = [p.loaded || 0, p.total || 0];
          let a = 0, b = 0; Object.values(seen).forEach(([l, t]) => { a += l; b += t; });
          if (b) self.postMessage({ type: 'progress', pct: Math.round((a / b) * 100) });
        }
      }
    }).then((m) => { tts = m; return m; }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}

// Words Kokoro says wrong get exact sounds (IPA) from the app's list; the rest is read normally.
async function gen(m, text, voice, speed, pron) {
  const ks = Object.keys(pron || {});
  ks.sort((a, b) => b.length - a.length);
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('\\b(' + ks.map(esc).join('|') + ')\\b', 'gi');
  if (!ks.length || !re.test(text)) return fromPh(m, await phonemize(text, voice[0]), voice, speed);
  re.lastIndex = 0;
  const bits = []; let at = 0, hit;
  while ((hit = re.exec(text))) {
    const before = text.slice(at, hit.index);
    if (before.trim()) bits.push(await phonemize(before, voice[0]));
    bits.push(pron[hit[0].toLowerCase()]); at = hit.index + hit[0].length;
  }
  const rest = text.slice(at); if (rest.trim()) bits.push(await phonemize(rest, voice[0]));
  return fromPh(m, bits.join(' '), voice, speed);
}
// Every sound ends like a sentence ("ball." not "ball"): without it Kokoro clips short words or adds a stray "eh" (Ross picked this by ear).
function fromPh(m, ph, voice, speed) {
  ph = ph.trim(); if (!/[.!?…]$/.test(ph)) ph += '.';
  const { input_ids } = m.tokenizer(ph, { truncation: true });
  return m.generate_from_ids(input_ids, { voice, speed });
}

// One job at a time: the model can only speak one thing at once.
self.onmessage = (e) => {
  const { id, op, text, voice, speed } = e.data || {};
  queue = queue.then(async () => {
    try {
      if (op === 'load') { await load(); self.postMessage({ id, ok: true }); return; }
      const m = await load();
      const out = await gen(m, text, voice, speed, e.data.pron);
      self.postMessage({ id, ok: true, blob: out.toBlob() });
    } catch (err) {
      self.postMessage({ id, ok: false, error: (err && err.message) || String(err) });
    }
  });
};
