// Peck, the Curious bird: peeks over the tabs. Tap = chirp + projector screen with the logotype and version. Hold 2 s = About.
import { html, audioCtx, resetCtx } from './dc.js';
import { Component, render } from './vendor/preact.module.js';
import { VERSION, RELEASED } from './version.js';

const BIRD = {"light": "<g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#2B2118\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#2B2118\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g>", "dark": "<g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#1F2A42\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#1F2A42\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g>"};
const ICON = {"light": "<defs><filter id=\"pkIconCut\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feMorphology in=\"SourceAlpha\" operator=\"dilate\" radius=\"1.9\" result=\"d\"/><feGaussianBlur in=\"d\" stdDeviation=\"0.7\"/><feComponentTransfer result=\"b\"><feFuncA type=\"linear\" slope=\"8\" intercept=\"-3\"/></feComponentTransfer><feFlood flood-color=\"#fff\"/><feComposite in2=\"b\" operator=\"in\" result=\"w\"/><feMerge><feMergeNode in=\"w\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter><filter id=\"pkIconSh\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feOffset dx=\"0.6\" dy=\"1.6\" in=\"SourceAlpha\"/><feGaussianBlur stdDeviation=\"1.2\"/><feFlood flood-color=\"#1D5E9E\"/><feComposite operator=\"in\" in2=\"SourceAlpha\"/></filter></defs><defs><linearGradient id=\"pkIconG\" x1=\"0.3\" y1=\"0\" x2=\"0.15\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7DC6F5\"/><stop offset=\"1\" stop-color=\"#2E86D6\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#pkIconG)\"/><g font-family=\"'Peck Baloo', 'Baloo 2'\" font-weight=\"800\" fill=\"rgba(255,255,255,0.30)\"><text x=\"44\" y=\"50\" text-anchor=\"middle\" transform=\"rotate(-12 44 50)\" font-size=\"66\" letter-spacing=\"-3\">P&amp;S</text></g><g filter=\"url(#pkIconSh)\" opacity=\"0.55\"><g filter=\"url(#pkIconCut)\"><g transform=\"translate(-32 5) scale(1.4) rotate(16 44 62)\"><g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#2B2118\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#2B2118\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g></g><g transform=\"translate(52 17) scale(1.0)\"><rect x=\"0\" y=\"0\" width=\"38\" height=\"31\" rx=\"13\" fill=\"#fff\"/><path d=\"M6 25 L0 40 L16 29 Z\" fill=\"#fff\"/><text x=\"19\" y=\"17\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-family=\"'Peck Titan', 'Titan One'\" font-size=\"26\" fill=\"#D9661C\">&amp;</text></g></g></g><g filter=\"url(#pkIconCut)\" ><g transform=\"translate(-32 5) scale(1.4) rotate(16 44 62)\"><g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#2B2118\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#2B2118\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g></g><g transform=\"translate(52 17) scale(1.0)\"><rect x=\"0\" y=\"0\" width=\"38\" height=\"31\" rx=\"13\" fill=\"#fff\"/><path d=\"M6 25 L0 40 L16 29 Z\" fill=\"#fff\"/><text x=\"19\" y=\"17\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-family=\"'Peck Titan', 'Titan One'\" font-size=\"26\" fill=\"#D9661C\">&amp;</text></g></g>", "dark": "<defs><filter id=\"pkIconCut\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feMorphology in=\"SourceAlpha\" operator=\"dilate\" radius=\"1.9\" result=\"d\"/><feGaussianBlur in=\"d\" stdDeviation=\"0.7\"/><feComponentTransfer result=\"b\"><feFuncA type=\"linear\" slope=\"8\" intercept=\"-3\"/></feComponentTransfer><feFlood flood-color=\"#fff\"/><feComposite in2=\"b\" operator=\"in\" result=\"w\"/><feMerge><feMergeNode in=\"w\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter><filter id=\"pkIconSh\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feOffset dx=\"0.6\" dy=\"1.6\" in=\"SourceAlpha\"/><feGaussianBlur stdDeviation=\"1.2\"/><feFlood flood-color=\"#1D5E9E\"/><feComposite operator=\"in\" in2=\"SourceAlpha\"/></filter></defs><defs><linearGradient id=\"pkIconG\" x1=\"0.3\" y1=\"0\" x2=\"0.15\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7DC6F5\"/><stop offset=\"1\" stop-color=\"#2E86D6\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#pkIconG)\"/><g font-family=\"'Peck Baloo', 'Baloo 2'\" font-weight=\"800\" fill=\"rgba(255,255,255,0.30)\"><text x=\"44\" y=\"50\" text-anchor=\"middle\" transform=\"rotate(-12 44 50)\" font-size=\"66\" letter-spacing=\"-3\">P&amp;S</text></g><g filter=\"url(#pkIconSh)\" opacity=\"0.55\"><g filter=\"url(#pkIconCut)\"><g transform=\"translate(-32 5) scale(1.4) rotate(16 44 62)\"><g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#2B2118\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#2B2118\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g></g><g transform=\"translate(52 17) scale(1.0)\"><rect x=\"0\" y=\"0\" width=\"38\" height=\"31\" rx=\"13\" fill=\"#fff\"/><path d=\"M6 25 L0 40 L16 29 Z\" fill=\"#fff\"/><text x=\"19\" y=\"17\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-family=\"'Peck Titan', 'Titan One'\" font-size=\"26\" fill=\"#D9661C\">&amp;</text></g></g></g><g filter=\"url(#pkIconCut)\" ><g transform=\"translate(-32 5) scale(1.4) rotate(16 44 62)\"><g transform=\"translate(-4 0) rotate(-10 44 62)\"><path d=\"M36 86 L34 93 M52 86 L54 93\" stroke=\"#D9661C\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M40 36 C37 27 44 24 47 27 C45 30 47 33 49 35 Z\" fill=\"#F2B33D\"></path><circle cx=\"44\" cy=\"62\" r=\"28\" fill=\"#F2B33D\"></circle><ellipse cx=\"49\" cy=\"72\" rx=\"16\" ry=\"13\" fill=\"#FFD98A\"></ellipse><ellipse cx=\"20\" cy=\"66\" rx=\"7\" ry=\"12\" fill=\"#D9961F\" transform=\"rotate(18 20 66)\"></ellipse><ellipse cx=\"68\" cy=\"66\" rx=\"4\" ry=\"9\" fill=\"#D9961F\" transform=\"rotate(-18 68 66)\"></ellipse><ellipse cx=\"60\" cy=\"62\" rx=\"4.5\" ry=\"3\" fill=\"#F08A6A\" opacity=\"0.7\"></ellipse><ellipse cx=\"33\" cy=\"61\" rx=\"3\" ry=\"2.4\" fill=\"#F08A6A\" opacity=\"0.6\"></ellipse><circle cx=\"38\" cy=\"52\" r=\"5.4\" fill=\"#2B2118\"></circle><circle cx=\"54\" cy=\"52\" r=\"4.2\" fill=\"#2B2118\"></circle><circle cx=\"39.9\" cy=\"50.1\" r=\"1.7\" fill=\"#FFFFFF\"></circle><circle cx=\"55.5\" cy=\"50.5\" r=\"1.3\" fill=\"#FFFFFF\"></circle><path d=\"M41 57 L53 58 L46 66 Z\" fill=\"#D9661C\" stroke=\"#D9661C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path></g></g><g transform=\"translate(52 17) scale(1.0)\"><rect x=\"0\" y=\"0\" width=\"38\" height=\"31\" rx=\"13\" fill=\"#fff\"/><path d=\"M6 25 L0 40 L16 29 Z\" fill=\"#fff\"/><text x=\"19\" y=\"17\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-family=\"'Peck Titan', 'Titan One'\" font-size=\"26\" fill=\"#D9661C\">&amp;</text></g></g>"};
const HOLD_MS = 2000, SAY_MS = 2800;

// A short two-note chirp made on the spot (no sound file).
function chirp() {
  // iOS can leave the shared player stuck after a spoken voice (Siri / iOS voices): make a fresh one inside the tap, like card taps do.
  let c = audioCtx(); if (!c) return;
  if (c.state !== 'running') c = resetCtx(); if (!c) return;
  const t = c.currentTime + 0.02;
  [[0, 2300, 3600], [0.14, 2500, 3900]].forEach(([d, f0, f1]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t + d);
    o.frequency.exponentialRampToValueAtTime(f1, t + d + 0.06);
    o.frequency.exponentialRampToValueAtTime(f0 + 300, t + d + 0.1);
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.11);
    o.connect(g); g.connect(c.destination);
    o.start(t + d); o.stop(t + d + 0.12);
  });
}

const ROT = [-3, 2, -2, 3, 0, 0, 0, -2, 3, -3], DY = [1, -2, 1, -1, 0, 0, 0, -1, 2, -2];
export function Logotype({ size, dark }) {
  const chars = 'Peck & Say'.split('');
  return html`<span role="img" aria-label="Peck & Say" style="font-family: 'Peck Baloo', 'Baloo 2', sans-serif; font-weight: 800; font-size: ${size}px; line-height: 1; display: inline-flex; align-items: center; white-space: nowrap">${chars.map((c, i) => {
    const amp = c === '&', sp = c === ' ';
    const mr = i === chars.length - 1 ? '0' : (i === 8 ? '-0.09em' : '-0.04em');
    const tf = 'translateY(' + (amp ? 0 : DY[i] * size / 84).toFixed(2) + 'px) rotate(' + (amp ? -4 : ROT[i]) + 'deg) scale(' + (amp ? 1.05 : 1) + ')';
    const col = amp ? (dark ? '#F2B33D' : '#D9661C') : 'var(--ink)';
    return html`<span aria-hidden="true" style="display: inline-block; ${sp ? 'width: 0.16em;' : ''} margin-right: ${mr}; transform: ${tf}; color: ${col}">${sp ? ' ' : c}</span>`;
  })}</span>`;
}

export function AppIcon({ size, dark }) {
  return html`<div style="width: ${size}px; height: ${size}px; flex: none; border-radius: ${Math.round(size * 0.2237)}px; overflow: hidden; background: #2E86D6; box-shadow: ${dark ? 'inset 0 0 0 1px rgba(255,255,255,0.08)' : 'none'}"><svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICON[dark ? 'dark' : 'light'] }}></svg></div>`;
}

// Quick tap: the bird grabs the cord and pulls down a projector screen (all parts share one 2.8 s clock, see .pj-* in the CSS).
const projector = (dark) => html`<div class="pj" aria-hidden="true">
<div class="pj-drop">
<div class="pj-clip"><div class="pj-sheet"><div class="pj-face"><${Logotype} size=${62} dark=${dark}/><span class="pj-ver">Version ${VERSION} · ${RELEASED}</span></div><div class="pj-bar"></div></div></div>
<div class="pj-cordclip"><div class="pj-cord"><i></i><b></b></div></div>
<div class="pj-case"></div>
</div></div>`;

export default class Peck extends Component {
  constructor(p) { super(p); this.state = { say: false, held: false, about: false }; }
  componentWillUnmount() { clearTimeout(this.hT); clearTimeout(this.sT); if (this.host) { render(null, this.host); this.host.remove(); this.host = null; } }
  down = (e) => {
    if (e && e.button > 0) return;
    clearTimeout(this.hT); this.long = false;
    this.setState({ held: true });
    this.hT = setTimeout(() => { this.long = true; this.setState({ held: false, about: true }); }, HOLD_MS);
  };
  up = () => {
    if (!this.state.held) return;
    clearTimeout(this.hT); this.setState({ held: false });
    if (!this.long) this.tap();
  };
  cancel = () => { clearTimeout(this.hT); if (this.state.held) this.setState({ held: false }); };
  tap() {
    if (this.state.say) return; // one chirp at a time
    chirp();
    this.setState({ say: true });
    clearTimeout(this.sT); this.sT = setTimeout(() => this.setState({ say: false }), SAY_MS);
  }
  close = () => this.setState({ about: false });
  // The About screen is drawn into the board's root, like the other grown-up overlays, so it covers the whole board.
  componentDidUpdate() { this.portal(); }
  componentDidMount() { this.portal(); }
  portal() {
    const root = this.base && this.base.closest('[data-font]'); if (!root) return;
    if (this.state.about) {
      if (!this.host) { this.host = document.createElement('div'); root.appendChild(this.host); }
      render(this.aboutView(), this.host);
    } else if (this.host) { render(null, this.host); this.host.remove(); this.host = null; }
  }
  aboutView() {
    const dark = this.props.dark;
    return html`<div class="pk-fade" onClick=${this.close} style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; z-index: 30; background: rgba(40,34,28,0.45); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center">
<div role="dialog" aria-modal="true" aria-label="About Peck & Say" onClick=${(e) => e.stopPropagation()} style="position: relative; width: 560px; box-sizing: border-box; padding: 40px 40px 30px; border-radius: var(--radius-xl); background: var(--sheet); color: var(--ink); box-shadow: 0 20px 50px rgba(0,0,0,0.25); display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center">
<button onClick=${this.close} aria-label="Close" style="position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="#C8402F" stroke-width="3" stroke-linecap="round"></path></svg></button>
<div style="display: flex; align-items: center; gap: 20px; margin-top: 6px"><${Logotype} size=${54} dark=${dark}/><${AppIcon} size=${96} dark=${dark}/></div>
<div style="font-size: 17px; color: var(--muted)">pick, echo, chain, say</div>
<div style="font-size: 20px; font-weight: 700">Designed by Ross A. Reyman</div>
<div style="font-size: 16px; color: var(--muted)">Version ${VERSION} · Released ${RELEASED}</div>
<div style="width: 100%; height: 1.5px; background: var(--line)"></div>
<div style="font-size: 12px; line-height: 1.55; color: var(--muted)">Symbols: OpenMoji, CC BY-SA 4.0<br/>Fonts: Baloo 2, Titan One, Jost, Nunito and Fredoka, SIL Open Font License<br/>Kokoro voices: Kokoro-82M, Apache 2.0<br/>Wow sound: “Anime WOW - Sound Effect” by ejah_music,<span style="white-space: nowrap"> Pixabay (Pixabay Content License)</span><br/>Large language models (LLMs) were used to assist development.</div>
</div></div>`;
  }
  render({ dark }, { say, held, about }) {
    const S = 112;
    return html`<div style="position: absolute; left: 50%; top: 0; width: 0; height: 100%">
<div aria-hidden="true" class=${say ? "pj-bird" : ""} style="position: absolute; left: ${-S * 0.44}px; top: ${42 - S * 0.52}px; width: ${S}px; height: ${S}px; z-index: 1; pointer-events: none; transform-origin: 50% 80%; transform: scale(${held ? 1.08 : 1}); transition: transform ${held ? HOLD_MS : 200}ms ${held ? 'linear' : 'ease'}"><svg viewBox="0 0 100 100" width="${S}" height="${S}" dangerouslySetInnerHTML=${{ __html: BIRD[dark ? 'dark' : 'light'].replace('<ellipse cx="20" cy="66" rx="7" ry="12" fill="#D9961F" transform="rotate(18 20 66)"></ellipse>','').replace('</g>','<g class="pj-wing"><ellipse cx="20" cy="66" rx="7" ry="12" fill="#D9961F" transform="rotate(18 20 66)"></ellipse></g></g>') }}></svg></div>
<button onPointerDown=${this.down} onPointerUp=${this.up} onPointerLeave=${this.cancel} onPointerCancel=${this.cancel} onContextMenu=${(e) => e.preventDefault()} aria-label="Peck & Say bird. Tap for the projector screen. Press and hold for About." style="position: absolute; left: -36px; top: 8px; width: 72px; height: 56px; z-index: 1; border-radius: 28px; background: transparent; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none"></button>
${say ? projector(dark) : null}

</div>`;
  }
}
