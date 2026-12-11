// Full-screen "please wait" while Kokoro downloads or makes card sounds. Blocks every tap until it's done.
let el = null, fading = null, hideT = null;

function colors() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return dark
    ? { scrim: 'rgba(16,22,36,0.72)', card: '#2A3753', ink: '#EEF1F6', muted: '#B4BDD0', track: '#3A4867' }
    : { scrim: 'rgba(60,40,20,0.28)', card: '#F8F4EE', ink: '#2F2A26', muted: '#5F574F', track: '#E2D9CB' };
}

export function showBusy(title, note, frac, onCancel) {
  const c = colors();
  if (!el && fading) { clearTimeout(hideT); el = fading; fading = null; el.style.opacity = '1'; } // came back while fading out: reuse it
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.style.cssText = 'position:absolute;left:-50px;right:-50px;top:-100px;height:calc(100lvh + 300px);box-sizing:border-box;padding:100px 50px 200px;z-index:60;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s ease;touch-action:none;font-family:Futura,"Futura PT",Jost,system-ui,sans-serif';
    el.innerHTML = '<div class="b-card" style="width:500px;max-width:86vw;box-sizing:border-box;padding:30px 32px;border-radius:28px;display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 50px rgba(0,0,0,.25)">'
      + '<h1 class="b-title" style="margin:0;font-size:26px;font-weight:700"></h1>'
      + '<p class="b-note" style="margin:0;font-size:16px;line-height:1.45"></p>'
      + '<div class="b-track" style="height:14px;border-radius:7px;overflow:hidden"><div class="b-bar" style="height:100%;width:0;border-radius:7px;background:#3D6B4C;transition:width .3s ease"></div></div>'
      + '<button class="b-cancel" style="align-self:flex-end;margin-top:4px;height:44px;padding:0 20px;border-radius:22px;font-size:16px;font-weight:600;font-family:inherit;border:0;cursor:pointer">Cancel</button>'
      + '</div>';
    // swallow every touch except on the cancel button
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchmove', 'contextmenu'].forEach((t) => el.addEventListener(t, (e) => {
      if (e.target.closest && e.target.closest('.b-cancel')) { if (t === 'click' && el && el._cancel) el._cancel(); return; }
      e.preventDefault(); e.stopPropagation();
    }, { passive: false }));
    document.body.appendChild(el);
    requestAnimationFrame(() => { if (el) el.style.opacity = '1'; });
  }
  el.style.background = c.scrim;
  const card = el.querySelector('.b-card'); card.style.background = c.card; card.style.color = c.ink;
  el.querySelector('.b-note').style.color = c.muted;
  el.querySelector('.b-track').style.background = c.track;
  const cb = el.querySelector('.b-cancel'); cb.style.background = c.track; cb.style.color = c.ink; cb.style.display = onCancel ? '' : 'none';
  el._cancel = onCancel || null;
  el.querySelector('.b-title').textContent = title;
  el.querySelector('.b-note').textContent = note;
  el.querySelector('.b-bar').style.width = Math.round(Math.max(0, Math.min(1, frac || 0)) * 100) + '%';
}

export function hideBusy() {
  if (!el) return;
  const e = el; el = null; fading = e;
  e.style.opacity = '0';
  hideT = setTimeout(() => { e.remove(); if (fading === e) fading = null; }, 220);
}

// Small "working…" pill in the board header for quiet background work (loading voices, making a sound),
// so the app never looks frozen. It doesn't block anything.
const jobs = new Map(); let pill = null, pillT = null, seqJ = 0;
export function work(label) {
  const id = ++seqJ; jobs.set(id, label); renderPill();
  return () => { jobs.delete(id); renderPill(); };
}
function renderPill() {
  clearTimeout(pillT);
  if (!jobs.size) { pillT = setTimeout(() => { if (pill && !jobs.size) pill.style.opacity = '0'; }, 250); return; }
  const stage = document.getElementById('stage'); if (!stage) return;
  if (!pill || !pill.isConnected) {
    pill = document.createElement('div');
    pill.setAttribute('role', 'status');
    pill.style.cssText = 'position:absolute;left:600px;top:647px;transform:translateX(-50%);z-index:30;height:30px;padding:0 12px 0 8px;border-radius:15px;display:flex;align-items:center;gap:8px;font:600 13px Futura,"Futura PT",Jost,system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .2s ease';
    pill.innerHTML = '<span class="pk-spin" style="width:14px;height:14px;box-sizing:border-box;border-radius:7px;border:2px solid currentColor;border-right-color:transparent"></span><span class="p-label"></span>';
    stage.appendChild(pill);
  }
  const dark = document.documentElement.dataset.theme === 'dark';
  pill.style.background = dark ? '#34425F' : '#F3EEE6'; pill.style.color = dark ? '#EEF1F6' : '#5F574F';
  pill.style.boxShadow = dark ? 'none' : '0 1px 0 rgba(60,40,20,0.06), 0 4px 12px rgba(60,40,20,0.08)';
  pill.querySelector('.p-label').textContent = Array.from(jobs.values()).pop();
  requestAnimationFrame(() => { if (pill && jobs.size) pill.style.opacity = '1'; });
}
