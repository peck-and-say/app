// Full-screen "please wait" while Kokoro downloads or makes card sounds. Blocks every tap until it's done.
let el = null, hideT = null;

function colors() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return dark
    ? { scrim: 'rgba(16,22,36,0.72)', card: '#2A3753', ink: '#EEF1F6', muted: '#B4BDD0', track: '#3A4867' }
    : { scrim: 'rgba(60,40,20,0.28)', card: '#F8F4EE', ink: '#2F2A26', muted: '#5F574F', track: '#E2D9CB' };
}

export function showBusy(title, note, frac) {
  clearTimeout(hideT);
  const c = colors();
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s ease;touch-action:none;font-family:Futura,"Futura PT",Jost,system-ui,sans-serif';
    el.innerHTML = '<div class="b-card" style="width:440px;max-width:86vw;box-sizing:border-box;padding:30px 32px;border-radius:28px;display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 50px rgba(0,0,0,.25)">'
      + '<h1 class="b-title" style="margin:0;font-size:26px;font-weight:700"></h1>'
      + '<p class="b-note" style="margin:0;font-size:16px;line-height:1.45"></p>'
      + '<div class="b-track" style="height:14px;border-radius:7px;overflow:hidden"><div class="b-bar" style="height:100%;width:0;border-radius:7px;background:#3D6B4C;transition:width .3s ease"></div></div>'
      + '</div>';
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchmove', 'contextmenu'].forEach((t) => el.addEventListener(t, (e) => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
    document.body.appendChild(el);
    requestAnimationFrame(() => { if (el) el.style.opacity = '1'; });
  }
  el.style.background = c.scrim;
  const card = el.querySelector('.b-card'); card.style.background = c.card; card.style.color = c.ink;
  el.querySelector('.b-note').style.color = c.muted;
  el.querySelector('.b-track').style.background = c.track;
  el.querySelector('.b-title').textContent = title;
  el.querySelector('.b-note').textContent = note;
  el.querySelector('.b-bar').style.width = Math.round(Math.max(0, Math.min(1, frac || 0)) * 100) + '%';
}

export function hideBusy() {
  if (!el) return;
  const e = el; el = null;
  e.style.opacity = '0';
  hideT = setTimeout(() => e.remove(), 220);
}
