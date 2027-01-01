import { h, render } from './vendor/preact.module.js';
import Main from './Main.js';
import { typing, keepSize, watchKeyboard } from './keyboard.js';

// The board is designed at 1133x744, the iPad mini's landscape size. Scale to fit anything else.
const stage = document.getElementById('stage');
// iPadOS always shows the status bar (clock, battery) over home screen web apps.
// Keep the board below it, and let the page color behind it match the theme.
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;height:env(safe-area-inset-top,0px);width:0;visibility:hidden';
document.body.appendChild(probe);
function fit() {
  if (keepSize()) return;   // the on-screen keyboard is open, or closed without giving the height back
  const top = probe.getBoundingClientRect().height || 0;
  const W = window.innerWidth;
  // Smallest height the browser reports: innerHeight alone can be too tall (bottom cut off on iPhone 16 Pro Max).
  let vh = window.innerHeight;
  const vv = window.visualViewport;
  if (vv && vv.height && !typing()) vh = Math.min(vh, vv.height);
  if (W > vh && screen.width && screen.height) vh = Math.min(vh, Math.min(screen.width, screen.height));
  const H = vh - top;
  const s = Math.min(W / 1133, H / 744);
  stage.style.top = (top + H / 2) + 'px';
  stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
}
window.addEventListener('resize', fit);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
// iOS can report the old size when orientationchange fires: fit again once it settles.
window.addEventListener('orientationchange', () => { fit(); setTimeout(fit, 300); });
watchKeyboard(fit);
fit();

render(h(Main, {}), stage);

// Kokoro: load every card's ready-made sound into memory now, so taps play instantly.
// Also start the voice engine in the background, so a card without a sound yet can be made in about a second.
import('./kokoro.js').then((k) => { if (k.enabled()) { k.warm(); setTimeout(() => k.load().catch(() => {}), 1500); } }).catch(() => {});

// Ask Safari to keep our storage even when the iPad runs low on space.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Offline + updates. A new version waits until a grown-up taps "update ready" in settings.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const ready = (w) => {
      window.PK_UPDATE = () => { w.postMessage('skipWaiting'); };
      window.dispatchEvent(new Event('pk-update'));
    };
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    // Check now; if a new version is found, wait until it has finished downloading before saying anything.
    window.PK_CHECK = () => reg.update().then(() => new Promise((res) => {
      const w = reg.installing; if (!w) { res(); return; }
      w.addEventListener('statechange', () => { if (w.state !== 'installing') res(); });
    }));
    // check once at launch too, and every 30 minutes while open
    reg.update().catch(() => {});
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); });
    });
    // look for a new version when the app comes back to the front
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloading) { reloading = true; location.reload(); } });
}

// No pinch-zoom or double-tap zoom on the board.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// One sound at a time (Ross): while a card's sound is coming or playing, more card taps are ignored.
// The tapped card shows a small spinner until its sound is done.
import { talk, onTalk } from './dc.js';
let tapEl = null;
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-snd]');
  if (!b) return;
  if (talk.phase !== 'idle') { e.preventDefault(); e.stopPropagation(); return; }
  tapEl = b;
  // A tap that makes no sound (e.g. the starter after a hold) must not leave its spinner waiting for the next sound.
  setTimeout(() => { if (tapEl === b && talk.phase === 'idle') tapEl = null; }, 400);
}, true);
onTalk((s) => {
  // iOS reports a voice as started before its sound comes out, so the spinner stays until the sound has finished.
  document.querySelectorAll('.pk-wait').forEach((el) => { if ((el !== tapEl && !el.dataset.big) || s.phase === 'idle') el.classList.remove('pk-wait'); });
  if (s.phase !== 'idle' && tapEl) tapEl.classList.add('pk-wait');
  if (s.phase === 'idle') tapEl = null;
});
