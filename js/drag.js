// Press and hold a picture card, then drag it.
// On the board: drop it on the sentence strip to add it at that spot; the strip cards after it slide over to make room.
// In edit mode: drop it on another card to move it to that spot.
// On the strip: hold a strip card, then drop it on another slot to move it there. While it is held, the other
// strip cards slide calmly into the places they will take, so the new order shows before the drop.
// A quick swipe still scrolls the cards; only a held finger picks a card up.
const HOLD = 280, SLOP = 10;

export function attachDrag(root, comp) {
  let st = null;
  let blockClick = 0;

  const clear = () => {
    if (!st) return;
    clearTimeout(st.timer);
    if (st.over) st.over.style.outline = st.over._pkO || '';
    if (st.ghost) st.ghost.remove();
    if (st.el) st.el.style.opacity = st.op || '';
    [st.strip, st.ins].forEach((S) => { if (S) S.items.forEach((it) => { it.style.transition = 'none'; it.style.transform = ''; }); });
    st = null;
  };

  function down(e) {
    if (e.button) return;
    const el = e.target.closest && e.target.closest('[data-di],[data-si]');
    if (!el || !root.contains(el) || el.dataset.di === '') return;
    clear();
    st = { el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, active: false };
    st.timer = setTimeout(start, HOLD);
  }

  function start() {
    if (!st) return;
    const R = root.getBoundingClientRect();
    const r = st.el.getBoundingClientRect();
    const sc = R.width / root.offsetWidth || 1;
    const g = st.el.cloneNode(true);
    g.removeAttribute('data-di'); g.removeAttribute('data-si');
    g.setAttribute('aria-hidden', 'true');
    st.gx = (r.left - R.left) / sc; st.gy = (r.top - R.top) / sc; st.sc = sc;
    Object.assign(g.style, {
      position: 'absolute', left: st.gx + 'px', top: st.gy + 'px', width: r.width / sc + 'px', height: r.height / sc + 'px',
      margin: '0', zIndex: '40', pointerEvents: 'none', transform: 'scale(1.06)', opacity: '0.96',
      boxShadow: '0 16px 34px rgba(0,0,0,.28)', transition: 'transform .12s ease'
    });
    root.appendChild(g);
    st.ghost = g; st.active = true; st.op = st.el.style.opacity; st.el.style.opacity = '0.35';
    const stripEl = st.el.dataset.edit === '1' ? null : root.querySelector('[data-drop="strip"]');
    if (stripEl) {
      const items = [...root.querySelectorAll('[data-si]')].sort((p, q) => p.dataset.si - q.dataset.si);
      const slots = [...root.querySelectorAll('[data-si],[data-st]')].map((n) => ({ i: +(n.dataset.si != null ? n.dataset.si : n.dataset.st), r: n.getBoundingClientRect() })).sort((p, q) => p.i - q.i);
      const centers = slots.map((o) => o.r.left + o.r.width / 2);
      const pitch = centers.length > 1 ? (centers[1] - centers[0]) / sc : 0;
      items.forEach((it) => { it.style.transition = 'transform .22s ease'; });
      const S = { items, centers, strip: stripEl.getBoundingClientRect(), pitch };
      // Reorder a strip card (a = where it was), or insert a new card (a = -1; only while the strip has room).
      if (st.el.dataset.si != null) { S.a = S.b = +st.el.dataset.si; st.strip = S; }
      else if (items.length < centers.length) { S.a = -1; S.b = -1; st.ins = S; }
    }
    move({ clientX: st.x, clientY: st.y });
  }

  function target(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    if (st.el.dataset.edit === '1') {
      const c = el.closest('[data-di]');
      return c && c !== st.el && c.dataset.edit === '1' && c.dataset.di !== '' ? c : null;
    }
    return el.closest('[data-drop="strip"]');
  }

  // Strip reorder: pick the nearest slot (by where the slots were at pickup, so shifting cards never
  // change the answer), then slide each card to the spot it will take.
  function preview(S, x, y) {
    const n = S.items.length, R = S.strip, a = S.a;
    let b = a;
    if (y > R.top - 60 && y < R.bottom + 60 && x > R.left && x < R.right) {
      let best = Infinity;
      S.centers.forEach((c, i) => { const d = Math.abs(x - c); if (d < best) { best = d; b = i; } });
      b = Math.min(b, a < 0 ? n : n - 1);
    }
    if (b === S.b) return;
    S.b = b;
    S.items.forEach((it, i) => {
      const k = a < 0 ? (b >= 0 && i >= b ? 1 : 0)
        : i === a ? b - a : (a < b && i > a && i <= b) ? -1 : (a > b && i >= b && i < a) ? 1 : 0;
      it.style.transform = k ? 'translateX(' + k * S.pitch + 'px)' : '';
    });
  }

  function move(e) {
    if (!st) return;
    st.x = e.clientX; st.y = e.clientY;
    const dx = e.clientX - st.x0, dy = e.clientY - st.y0;
    if (!st.active) { if (Math.hypot(dx, dy) > SLOP) clear(); return; }
    st.ghost.style.left = st.gx + dx / st.sc + 'px';
    st.ghost.style.top = st.gy + dy / st.sc + 'px';
    if (st.strip) { preview(st.strip, e.clientX, e.clientY); return; }
    if (st.ins) preview(st.ins, e.clientX, e.clientY);
    const t = target(e.clientX, e.clientY);
    if (t !== st.over) {
      if (st.over) st.over.style.outline = st.over._pkO || '';
      st.over = t;
      if (t) { t._pkO = t.style.outline; t.style.outline = '4px solid #3D6B4C'; }
    }
  }

  function up() {
    if (!st) return;
    if (!st.active) { clear(); return; }
    const el = st.el, t = st.over, S = st.strip, I = st.ins;
    clear();
    blockClick = Date.now();
    if (S) { if (S.b !== S.a) comp.stripMove(S.a, S.b); return; }
    if (!t) return;
    if (el.dataset.edit === '1') comp.dragMove(parseInt(el.dataset.di, 10), parseInt(t.dataset.di, 10));
    else comp.add(el.dataset.did, el.dataset.dl, false, I && I.b >= 0 ? I.b : undefined);
  }

  const noScroll = (e) => { if (st && st.active) e.preventDefault(); };
  const noClick = (e) => { if (Date.now() - blockClick < 400) { e.preventDefault(); e.stopPropagation(); } };
  const noMenu = (e) => { if (st) e.preventDefault(); };
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', clear);
  document.addEventListener('touchmove', noScroll, { passive: false });
  root.addEventListener('click', noClick, true);
  root.addEventListener('contextmenu', noMenu);
  return () => {
    clear();
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', clear);
    document.removeEventListener('touchmove', noScroll);
    root.removeEventListener('click', noClick, true);
    root.removeEventListener('contextmenu', noMenu);
  };
}
