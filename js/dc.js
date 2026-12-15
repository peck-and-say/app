// Small runtime shared by every screen: rendering, saved settings, saved audio, speech.
import { h, Component } from './vendor/preact.module.js';
import htm from './vendor/htm.module.js';
import * as KK from './kokoro.js';

export const html = htm.bind(h);

// ---------- saved settings (localStorage) ----------
const NS = 'peckandsay.';
export const store = {
  get(key, def) {
    try { const v = localStorage.getItem(NS + key); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
  },
  set(key, val) {
    try { localStorage.setItem(NS + key, JSON.stringify(val)); } catch (e) {}
  },
  keys() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(NS) === 0) out.push(k.slice(NS.length)); } } catch (e) {}
    return out;
  },
  remove(key) { try { localStorage.removeItem(NS + key); } catch (e) {} }
};

// ---------- saved audio (IndexedDB) ----------
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('peckandsay', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('audio');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
function tx(mode, fn) {
  return db().then((d) => new Promise((res, rej) => {
    const t = d.transaction('audio', mode); const os = t.objectStore('audio');
    const out = fn(os);
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
    t.onerror = () => rej(t.error);
  }));
}
export const audio = {
  put: (id, blob) => tx('readwrite', (os) => os.put(blob, id)),
  del: (id) => tx('readwrite', (os) => os.delete(id)),
  getOne: (id) => db().then((d) => new Promise((res, rej) => { const r = d.transaction('audio', 'readonly').objectStore('audio').get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => rej(r.error); })),
  clear: () => tx('readwrite', (os) => os.clear()),
  all() {
    return db().then((d) => new Promise((res, rej) => {
      const out = {}; const t = d.transaction('audio', 'readonly'); const c = t.objectStore('audio').openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    }));
  }
};

// ---------- one sound at a time (Ross) ----------
// A card tap starts a "talk": 'wait' until sound actually starts (the tapped card shows a small spinner),
// then 'play' until it ends. Card taps are ignored until the talk is over. Safety timers make sure it always ends.
export const talk = { phase: 'idle', tok: 0 };
const talkL = new Set();
let talkT = null;
export function onTalk(f) { talkL.add(f); return () => talkL.delete(f); }
function talkSet(phase) { talk.phase = phase; talkL.forEach((f) => { try { f(talk); } catch (e) {} }); }
export function talkBegin(maxWait) {
  const tok = ++talk.tok; clearTimeout(talkT);
  talkT = setTimeout(() => talkEnd(tok), maxWait || 10000);
  talkSet('wait'); return tok;
}
export function talkPlay(ms, tok) {
  if (tok == null) tok = talk.tok;
  if (tok !== talk.tok || talk.phase === 'idle') return;
  clearTimeout(talkT); talkT = setTimeout(() => talkEnd(tok), Math.max(200, ms || 0) + 150);
  if (talk.phase !== 'play') talkSet('play');
}
export function talkEnd(tok) {
  if (tok != null && tok !== talk.tok) return;
  if (talk.phase === 'idle') return;
  clearTimeout(talkT); talkSet('idle');
}
// A card's own recording or sound file.
export function talkAudio(a) {
  const tok = talkBegin(10000);
  a.addEventListener('playing', () => talkPlay(isFinite(a.duration) ? (a.duration - a.currentTime) * 1000 : 8000, tok));
  ['ended', 'error', 'pause'].forEach((ev) => a.addEventListener(ev, () => talkEnd(tok)));
}

// ---------- speech ----------
// Pronunciation list: every card's "what it says" spelling, applied to any text the app speaks
// (sample sentence, sentences), not only to taps on that card.
export function fixWords(text) {
  const d = store.get('pron', {}); const ks = Object.keys(d || {});
  if (!text || !ks.length) return text;
  ks.sort((a, b) => b.length - a.length);
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('\\b(' + ks.map(esc).join('|') + ')\\b', 'gi');
  return text.replace(re, (m) => d[m.toLowerCase()] || m);
}
export function speak(text, opt) {
  text = fixWords(text);
  if (text) talkBegin();
  // Kokoro voices, when a grown-up turned them on and the model is downloaded.
  // Plays a ready-made clip instantly; a word with no clip yet uses the iPad voice now (Kokoro makes its clip for next time).
  if (!opt && text && store.get('settings', {}).engine === 'kokoro' && store.get('kokoro', {}).downloaded) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (KK.sayNow(text)) return;
  }
  KK.stopNow();
  ipadSpeak(text, opt);
}
// "say it": the sentence in Kokoro from the cards' own clips when they're all ready, otherwise the iPad voice.
export function speakParts(parts) {
  parts = parts.map(fixWords);
  const text = parts.filter(Boolean).join(' ').trim();
  if (text) talkBegin();
  if (text && store.get('settings', {}).engine === 'kokoro' && store.get('kokoro', {}).downloaded) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (KK.sayParts(parts)) return;
  }
  KK.stopNow();
  ipadSpeak(text);
}
// Built-in words the iPad/Mac voices say wrong, respelled for those voices only (Kokoro has its own list, KPRON).
// A grown-up's own "what it says" spelling for a card still wins, because fixWords runs first.
export const IPAD_PRON = { mochi: 'moe chee' };
function ipadFix(text) {
  const ks = Object.keys(IPAD_PRON); if (!text) return text;
  const re = new RegExp('\\b(' + ks.join('|') + ')\\b', 'gi');
  return text.replace(re, (m) => IPAD_PRON[m.toLowerCase()] || m);
}
export function ipadSpeak(text, opt) {
  text = ipadFix(text);
  try {
    const s = window.speechSynthesis; if (!s || !text) return;
    const sv = store.get('settings', {});
    const p = Object.assign({ rate: sv.rate || 0.5, pitch: sv.pitch || 1, voice: sv.voice || null }, opt || {});
    if (s.speaking || s.pending) s.cancel(); // a cancel right before speak adds a pause on iPadOS
    const u = new SpeechSynthesisUtterance(text);
    u.rate = p.rate; u.pitch = p.pitch;
    // sound-effect voices (Bad News, Boing…) are hidden in Settings; a saved one falls back to the iPad's default
    if (p.voice) { const v = (s.getVoices() || []).find((x) => x.voiceURI === p.voice); if (v && !/^(Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Pipe Organ)\b/i.test(v.name)) { u.voice = v; u.lang = v.lang; } }
    const tok = talk.phase === 'idle' ? talkBegin() : talk.tok;
    const est = (700 + text.length * 95) / (p.rate || 1); // iPadOS sometimes never reports the end: cap it
    clearTimeout(talkT); talkT = setTimeout(() => talkEnd(tok), est + 2500);
    u.onstart = () => talkPlay(est + 1500, tok);
    u.onend = u.onerror = () => talkEnd(tok);
    s.speak(u);
  } catch (e) { talkEnd(); }
}
// One audio context for instant playback. iPadOS only lets it make sound after a touch, so wake it on every touch.
let actx = null;
export function audioCtx() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // play even with the silent switch on
    try { actx = new C(); } catch (e) { return null; }
  }
  return actx;
}
// A fresh player, made inside a tap (iPadOS lets a player made during a touch start right away).
export function resetCtx() {
  try { if (actx && actx.state !== 'closed') actx.close().catch(() => {}); } catch (e) {}
  actx = null; unlocked = false;
  const c = audioCtx(); if (c) wake();
  return c;
}
// iPadOS counts a finished touch (touchend / click) as permission, so listen for those too, and play one silent sample to unlock.
let unlocked = false;
const wake = () => {
  const c = audioCtx(); if (!c) return;
  if (c.state !== 'running') c.resume().catch(() => {});
  if (!unlocked) { try { const b = c.createBuffer(1, 1, 22050); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); unlocked = true; } catch (e) {} }
};
['pointerdown', 'touchend', 'click'].forEach((t) => document.addEventListener(t, wake, { capture: true, passive: true }));

let player = null;
export function play(url) {
  try { if (player) player.pause(); player = new Audio(url); return player.play(); } catch (e) { return Promise.reject(e); }
}

// ---------- base class for the screens ----------
// Screens were designed as "renderVals() returns values, template draws them".
// persistKey + persist: state keys saved on this iPad and restored on launch.
export class DCLogic extends Component {
  constructor(props) {
    super(props);
    const C = this.constructor;
    const saved = C.persistKey ? store.get(C.persistKey, {}) : {};
    this.state = Object.assign({}, saved);
  }
  setState(patch, cb) {
    const C = this.constructor;
    super.setState(patch, () => {
      if (C.persistKey && C.persist) {
        const keep = {}; C.persist.forEach((k) => { if (this.state[k] !== undefined) keep[k] = this.state[k]; });
        store.set(C.persistKey, keep);
      }
      if (cb) cb();
    });
  }
  render() { return this.constructor.tpl(this.renderVals(), this); }
}

// The device the app runs on, for wording ("this iPad", "this iPhone", "this device"). Same test as the rotate prompt.
export const DEVNAME=(()=>{const u=navigator.userAgent||'';return /iPhone|iPod/.test(u)?'iPhone':(/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))?'iPad':'device';})();
// Where its settings live: "iPad Settings", "iPhone Settings", or "your device’s Settings".
export const DEVSETTINGS=DEVNAME==='device'?'your device’s Settings':DEVNAME+' Settings';

// The built-in voice engine's name for this device: iOS on iPad/iPhone, macOS on a Mac, otherwise just "System".
export const OSV = (() => { try { const ua = navigator.userAgent || ''; if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iOS'; if (/Macintosh/.test(ua)) return 'macOS'; } catch (e) {} return 'System'; })();
