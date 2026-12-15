// Grown-up gate before Kokoro makes sounds, when the settings don't match the ready-made Heart sounds (Ross).
import { html, OSV, DEVNAME } from './dc.js';
import { Component } from './vendor/preact.module.js';

const mins = (n) => {
  // Ross: all ~80 card sounds take about 3 to 5 minutes on his iPad
  const lo = Math.max(1, Math.round(n * 2.3 / 60)), hi = Math.max(1, Math.round(n * 3.8 / 60));
  if (hi <= 1) return 'about a minute';
  return lo === hi ? 'about ' + hi + ' minutes' : 'about ' + lo + ' to ' + hi + ' minutes';
};
const btn = 'min-height: 72px; width: 100%; box-sizing: border-box; border-radius: var(--radius-md); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 10px';

export default class KGate extends Component {
  render({ plan, cur, onPick }, { info }) {
    const p = plan || {};
    const ready = p.heartToMake ? p.heartReady + ' ready, ' + p.heartToMake + ' to make' : 'all ' + p.total + ' ready';
    return html`<div class="pk-fade" onClick=${() => onPick('cancel')} style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; z-index: 30; background: rgba(40,34,28,0.45); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center">
<div role="dialog" aria-modal="true" aria-label="Make Kokoro Sounds" onClick=${(e) => e.stopPropagation()} style="position: relative; width: 520px; box-sizing: border-box; padding: 32px; border-radius: var(--radius-xl); background: var(--sheet); color: var(--ink); box-shadow: 0 20px 50px rgba(0,0,0,0.25); display: flex; flex-direction: column; gap: 16px">
<div style="position: relative; display: flex; align-items: center; justify-content: center; gap: 10px">
<div style="font-size: 28px; font-weight: 700">Make Kokoro Sounds</div>
<button onClick=${() => this.setState({ info: !info })} aria-label="About ready-made sounds" aria-expanded=${info ? 'true' : 'false'} style="width: 44px; height: 44px; margin: -9px; display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" style="fill: none; stroke: var(--muted); stroke-width: 2px"></circle><path d="M12 11v6M12 7.5v.5" style="fill: none; stroke: var(--muted); stroke-width: 2.4px; stroke-linecap: round"></path></svg></button>
<span onClick=${() => this.setState({ info: false })} style="position: absolute; left: 50%; top: 44px; z-index: 6; width: 400px; margin-left: -200px; box-sizing: border-box; padding: 14px 16px; border-radius: var(--radius-sm); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,0.22); font-size: 14px; line-height: 1.45; text-align: left; opacity: ${info ? 1 : 0}; visibility: ${info ? 'visible' : 'hidden'}; transition: opacity .18s ease, visibility .18s">Kokoro Heart sounds for the built-in cards come with the app, made at Speed 0.50 and Pitch 1.00. Any other voice, speed or pitch means each card's sound is made once on this ${DEVNAME}. Settings you used before stay saved, so switching back is instant.</span>
</div>
<div style="text-align: center; font-size: 16px; color: var(--muted)">Your settings: ${cur.voice} · Speed ${cur.rate} · Pitch ${cur.pitch}</div>
<button onClick=${() => onPick('ready')} style="${btn}; background: #3D6B4C; color: #FFFFFF"><span style="font-size: 20px; font-weight: 700">Use Ready-Made Sounds</span><span style="font-size: 14px; opacity: 0.9">Heart · Speed 0.50 · Pitch 1.00 · ${ready}</span></button>
<button onClick=${() => onPick('keep')} style="${btn}; background: var(--soft); color: var(--ink)"><span style="font-size: 20px; font-weight: 700">Keep My Settings</span><span style="font-size: 14px; color: var(--muted)">Make ${p.toMake} ${p.toMake === 1 ? 'sound' : 'sounds'} · ${mins(p.toMake)}</span></button>
<button onClick=${() => onPick('ios')} style="${btn}; background: var(--soft); color: var(--ink)"><span style="font-size: 20px; font-weight: 700">Switch to ${OSV} Voices</span><span style="font-size: 14px; color: var(--muted)">Siri and the built-in voices · no wait</span></button>
<button onClick=${() => onPick('cancel')} style="height: 44px; font-size: 17px; font-weight: 600; color: var(--muted)">Cancel</button>
</div></div>`;
  }
}
