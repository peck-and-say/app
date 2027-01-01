// The on-screen keyboard: the screens keep their size while it is open, and the field being typed in moves above it.
// From Super Solver js/keyboard.js (0.4.7), changed for several fields in one window: only the field in use moves (data-kb-on), and the window's buttons stay put.
// iPadOS and iOS shrink the visual viewport for the keyboard, and fit() in app.js would shrink the whole stage with it.
// Markup: data-kb-sheet = the window that moves; data-kb-field="Name" = the field's own block, with the name iPhone shows above it;
// data-kb-show = a larger block to keep in view with it (optional); data-kb-keep = a button that works without closing the keyboard.
const TEXT = 'input:not([type]),input[type=text],input[type=search],textarea';
const root = document.documentElement, vv = window.visualViewport;
// Devices where the field leaves its window while typing and sits, wide, just above the keyboard (.kb-bar rules in css/app.css), and the height the keyboard
// takes there with the bar iOS puts on it. Measured on Ross's iPhone (12-26): it never said the keyboard was up, so the window stayed and the field was hidden.
// To turn it on for another device add its class from index.html: 'dev-ipad' or 'dev-other', with the height measured there.
const BAR = { 'dev-iphone': 282 };
const taken = () => BAR[Object.keys(BAR).find((d) => root.classList.contains(d))] || 0;
const SHUT = 80;   // a smaller loss of height than this is not a keyboard
let field = null, timer = 0, guess = 0, later = [], watch = 0;
// The screen as it was before the keyboard: its width and height, and whether the keyboard took some of it (cut).
let was = null;
const height = () => Math.min(window.innerHeight, vv && vv.height ? vv.height : Infinity);
const shown = () => !!(vv && was && was.h - vv.height > SHUT);

export const typing = () => !!field;
// fit() keeps the size it had while typing, and afterwards until the full height is back: a home screen app on iPadOS can go on reporting the smaller
// height after the keyboard has closed (Ross 12-23: the layout stayed wrong). A turned device or a new window width always gets a new size.
export const keepSize = () => {
  if (!was) return false;
  if (window.innerWidth !== was.w) { was = null; return false; }
  if (field) return true;
  if (was.cut && height() < was.h - 1) return true;
  was = null; return false;
};

// All sizes in real pixels, then turned into the stage's own (it is scaled).
const placeBar = (block) => {
  const top = vv ? vv.offsetTop : 0, w = Math.min(800, window.innerWidth - 156), h = 52;
  const line = Math.min(was.h - taken(), shown() ? top + vv.height : Infinity), y = Math.max(30, line - 12 - h);
  if (!root.classList.contains('kb-bar')) { root.style.setProperty('--nf-gap', block.offsetHeight + 'px'); root.style.setProperty('--nf-gapw', block.offsetWidth + 'px'); }
  const b = block.getBoundingClientRect(), s = b.width / block.offsetWidth || 1, set = (k, v) => root.style.setProperty('--nf-' + k, (v / s).toFixed(1) + 'px');
  set('x', (window.innerWidth - w) / 2 - b.left); set('y', y - b.top); set('w', w); set('dx', -b.left); set('dy', -b.top); set('dw', window.innerWidth); set('dh', window.innerHeight);
  root.style.setProperty('--nf-px', (1 / s).toFixed(4) + 'px'); root.classList.add('kb-bar');
};

const place = () => {
  if (!field) return;
  const sheet = field.closest('[data-kb-sheet]'); if (!sheet) return;
  if (!was) was = { w: window.innerWidth, h: window.innerHeight, cut: false };   // turned while typing: fit() has let go of the old size
  if (taken()) { placeBar(field.closest('[data-kb-field]')); return; }
  const top = vv ? vv.offsetTop : 0, open = shown();
  // before the keyboard is up, move for the tallest one, so the system has no reason to scroll the page
  const bottom = open ? top + vv.height : guess ? was.h * .42 : 0;
  if (!bottom) { root.classList.remove('kb'); return; }
  const block = field.closest('[data-kb-show]') || field.closest('[data-kb-field]');
  root.classList.add('kb');
  const scale = sheet.getBoundingClientRect().height / sheet.offsetHeight || 1, now = parseFloat((getComputedStyle(sheet).translate || '').split(' ')[1]) || 0;
  const down = block.getBoundingClientRect().bottom - now * scale, up = block.getBoundingClientRect().top - now * scale;
  // the block ends 12 px above the keyboard; if that is too tight, its top wins
  const move = Math.max(Math.min(0, bottom - 12 - down), Math.min(0, top + 6 - up));
  root.style.setProperty('--kb-y', (move / scale).toFixed(1) + 'px');
};

// The page itself never scrolls; Safari moves it for the keyboard and can leave it there.
const top0 = () => {
  const d = document.scrollingElement || root;
  if (vv && vv.offsetTop > 0 && !window.scrollY) window.scrollTo(0, 1);   // shifted without a scroll: a real move makes Safari work out its position again
  if (window.scrollY || window.scrollX || d.scrollTop || document.body.scrollTop) { window.scrollTo(0, 0); d.scrollTop = 0; document.body.scrollTop = 0; }
};

// Marks the field's block and its window, so the css moves only those (a window can have several fields).
const mark = (el) => {
  const on = el ? [el.closest('[data-kb-field]'), el.closest('[data-kb-sheet]')].filter(Boolean) : [];
  document.querySelectorAll('[data-kb-on]').forEach((e) => { if (!on.includes(e)) e.removeAttribute('data-kb-on'); });
  on.forEach((e) => e.setAttribute('data-kb-on', ''));
};

export function watchKeyboard(fit) {
  const clear = () => { clearTimeout(timer); later.forEach(clearTimeout); later = []; };
  const cut = () => { if (was && window.innerWidth === was.w && navigator.maxTouchPoints > 0 && height() < was.h - 1) was.cut = true; };
  // Put everything back. Checked again for 2 seconds, because Safari reports the closed keyboard late and in any order.
  const back = () => { root.classList.remove('kb', 'kb-bar'); if (!field) mark(null); top0(); fit(); };
  const settle = () => { clear(); back(); later = [60, 200, 500, 1000, 2000].map((ms) => setTimeout(() => { if (!field || (!shown() && !taken())) back(); }, ms)); };
  const done = () => { cut(); field = null; guess = 0; clearInterval(watch); settle(); };
  const start = (el) => {
    clear();
    if (!keepSize()) { fit(); was = { w: window.innerWidth, h: height(), cut: false }; }
    root.classList.remove('kb', 'kb-bar'); mark(el);   // from one field straight to another: measure from rest
    field = el; guess = navigator.maxTouchPoints > 0 ? 1 : 0; place();
    timer = setTimeout(() => { guess = 0; if (shown() || taken()) place(); else settle(); }, 900);   // no keyboard came up (one is attached): back to normal
    // Safari sends no blur for a field that is taken away while in use (the window closes)
    clearInterval(watch); watch = setInterval(() => { if (field && (!field.isConnected || document.activeElement !== field) && !leaving) done(); }, 250);
  };
  let leaving = false;
  document.addEventListener('focusin', (e) => { if (e.target.matches && e.target.matches(TEXT)) { leaving = false; start(e.target); } });
  document.addEventListener('focusout', (e) => {
    if (e.target !== field) return;
    clear(); leaving = true;
    // wait for a tap on Save to land and for the keyboard to slide away, so nothing jumps
    const t0 = Date.now(), wait = () => { cut(); if (shown() && window.innerWidth === was.w && field.isConnected && Date.now() - t0 < 1200) timer = setTimeout(wait, 60); else { leaving = false; done(); } };
    timer = setTimeout(wait, 250);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === field && field.tagName === 'INPUT') field.blur(); });
  // A tap anywhere else ends the typing; iPadOS keeps the field in use for most taps. Only a tap that began elsewhere while typing counts: the window
  // moves as soon as the field is touched, so that first tap can end next to the field.
  let outside = false;
  document.addEventListener('pointerdown', (e) => { outside = !!field && e.target !== field && !e.target.closest('[data-kb-keep]'); }, true);
  document.addEventListener('click', () => { if (outside && field && document.activeElement === field) field.blur(); outside = false; });
  const move = () => {
    if (!field) { if (later.length || (was && was.cut)) back(); return; }
    if (!was || window.innerWidth !== was.w) { was = null; fit(); was = { w: window.innerWidth, h: window.innerHeight, cut: false }; }   // turned while typing
    cut();
    if (shown() || guess || taken()) place(); else if (!leaving) settle();   // closed with its hide key: the field is still in use, the screen goes back
  };
  if (vv) { vv.addEventListener('resize', move); vv.addEventListener('scroll', move); }
  window.addEventListener('scroll', () => { if (!field || (!shown() && !guess)) top0(); });
  window.addEventListener('orientationchange', () => setTimeout(move, 350));
}
