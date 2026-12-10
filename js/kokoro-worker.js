// Runs Kokoro off the main thread, so the board stays smooth while sounds are being made.
import { KokoroTTS } from './vendor/kokoro.web.js';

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

// One job at a time: the model can only speak one thing at once.
self.onmessage = (e) => {
  const { id, op, text, voice, speed } = e.data || {};
  queue = queue.then(async () => {
    try {
      if (op === 'load') { await load(); self.postMessage({ id, ok: true }); return; }
      const m = await load();
      const out = await m.generate(text, { voice, speed });
      self.postMessage({ id, ok: true, blob: out.toBlob() });
    } catch (err) {
      self.postMessage({ id, ok: false, error: (err && err.message) || String(err) });
    }
  });
};
