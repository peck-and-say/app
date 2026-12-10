import { h, render } from './vendor/preact.module.js';
import Main from './Main.js';

// The board is designed at 1133x744, the iPad mini's landscape size. Scale to fit anything else.
const stage = document.getElementById('stage');
function fit() {
  const s = Math.min(window.innerWidth / 1133, window.innerHeight / 744);
  stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
}
window.addEventListener('resize', fit);
fit();

render(h(Main, {}), stage);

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
