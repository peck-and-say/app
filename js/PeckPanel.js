// The Peck panel: picture sets for naming and identifying (Animals, ABC 123, Colors), next to the Say board.
// Main.js draws its cards with the same grid and edit tools as the board; this file holds the sets and the parts only Peck has.
import { html, talk } from './dc.js';
import Icon from './Icon.js';

const G=[
 ['Pets','dog',['dog','cat','rabbit','hamster','mouse','parrot','turtle']],
 ['Farm','chipfarm',['cow','horse','pig','sheep','goat','chicken','duck']],
 ['Woods','chipwoods',['bear','fox','wolf','deer','squirrel','raccoon','owl']],
 ['Safari','giraffe',['lion','tiger','elephant','giraffe','zebra','hippo','monkey']],
 ['Ocean','chipocean',['fish','shark','whale','dolphin','octopus','crab','seal']],
 ['Bugs','ladybug',['bee','butterfly','ladybug','ant','spider','snail','caterpillar']],
 ['Wild Mix','panda',['frog','snake','crocodile','penguin','panda','koala','kangaroo']]
];
// Items are [id, label, group]. ids are symbol names, so a copy on the board ("dog~123") finds its picture.
export const SETS=[
 {id:'animals',label:'Animals',icon:'lion',groups:G.map(g=>[g[0],g[1]]),items:G.flatMap(g=>g[2].map(n=>[n,n,g[0]]))},
 {id:'abc',label:'ABC 123',icon:'abc123',groups:[['ABC',null],['123',null]],items:[]},
 {id:'pcolors',label:'Colors',icon:'blue',groups:[],items:['red','orange','yellow','green','blue','purple','pink','brown'].map(n=>[n,n,''])}
];

// Card grid for Peck. Big: 4 across, so a group of 7 fits with no scrolling. Medium: 7 across, one group per row.
export const grid=(keys,med,count,editing)=>{
  const cols=keys?9:med?7:4,h=keys?116:med?152:236,gap=keys||med?12:16;
  const rows=Math.ceil(count/cols);
  return {cols:'repeat('+cols+', minmax(0, 1fr))',auto:h+'px',gap:gap+'px',tile:med?'88px':'144px',tileR:med?'24px':'32px',icon:med?74:124,fs:med?18:25,room:med?118:220,cardGap:med?'7px':'10px',overflow:rows*(h+gap)-gap>(editing?408:538)};
};

// Peck | Say, in the same spot on both panels.
export function PeckSwitch({peck,dark,t,go}){
  const seg=(on,id,icon,label)=>html`<button onClick=${()=>go(id)} aria-pressed=${on?'true':'false'} aria-label=${label+' panel'} style="width: 52px; height: 48px; flex: none; border-radius: 16px; background: ${on?(dark?'#54678F':'var(--card)'):'transparent'}; box-shadow: ${on&&!dark?'0 1px 3px rgba(40,30,20,.18)':'none'}; color: ${on?t.text:t.muted}; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 13px; line-height: 1.1; font-weight: ${on?700:500}"><${Icon} icon=${icon} size="27"/><span>${label}</span></button>`;
  return html`<div role="group" aria-label="Peck or Say" style="display: flex; flex: none; gap: 2px; padding: 4px; margin: 0 8px 4px 0; border-radius: 20px; background: ${dark?'#2F3D5B':t.toggleBg}">${seg(peck,'peck','peckbird','Peck')}${seg(!peck,'say','saybubble','Say')}</div>`;
}

// Chips on top choose which cards show, one at a time.
export function Chips({chips,cur,dark,t,pick}){
  const few=chips.length<5;
  return html`<div role="radiogroup" aria-label="Cards to show" style="flex: none; display: flex; gap: 8px">${chips.map(c=>{const on=c[0]===cur;const pad=few?'0 26px':c[1]?'0 12px 0 10px':'0 12px';
    return html`<button key=${c[0]} role="radio" aria-checked=${on?'true':'false'} onClick=${()=>pick(c[0])} style="height: 52px; flex: ${few?'none':c[1]?'1 1 auto':'0 0 76px'}; padding: ${pad}; border-radius: 26px; background: ${on?'var(--ink)':dark?'#3A4867':t.tabOff}; color: ${on?'var(--inv)':t.text}; font-size: 18px; font-weight: ${on?700:600}; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 6px">${c[1]?html`<span style="width: 36px; height: 36px; flex: none; border-radius: 18px; background: ${on?(dark?'#DCE2EC':'#F8F6F3'):dark?'#50628A':'#F8F6F3'}; display: flex; align-items: center; justify-content: center"><${Icon} icon=${c[1]} size="30"/></span>`:null}<span>${c[0]}</span></button>`;})}</div>`;
}

// A tapped card, shown large while its name is said. A tap anywhere puts it away.
export function BigCard({card,dark,t,tint,close}){
  return html`<div class="pk-fade" onClick=${close} style="position: absolute; inset: -300px; z-index: 4; background: ${dark?'rgba(16,22,36,0.5)':'rgba(40,34,28,0.32)'}; display: flex; align-items: center; justify-content: center">
<div class="pk-rise" data-big="1" ref=${(el)=>{if(el&&talk.phase!=='idle')el.classList.add('pk-wait');}} style="width: 440px; height: 500px; border-radius: 40px; background: ${t.card}; color: ${t.text}; box-shadow: ${dark?'none':'0 24px 60px rgba(40,30,20,.25)'}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px">
<div style="width: 340px; height: 340px; border-radius: 40px; background: ${tint}; display: flex; align-items: center; justify-content: center"><${Icon} icon=${card.sym} size="300"/></div>
<span style="font-size: ${Math.min(52,Math.floor(400/(card.label.length*0.6)))}px; font-weight: 700; line-height: 1; white-space: nowrap">${card.label}</span>
</div></div>`;
}

// Edit Card row on Peck cards: put a copy on the board's My Things tab.
export function CopyRow({copied,copy,info,onInfo}){
  return html`<div style="position: relative; min-height: 72px; box-sizing: border-box; border-radius: var(--radius-md); background: ${copied?'var(--go-soft)':'var(--card)'}; display: flex; align-items: center; gap: 12px; padding: 8px 12px 8px 14px">
<${Icon} icon="mochi" size="40"/><span style="font-size: 17px; font-weight: 600">${copied?'In My Things':'Copy to My Things'}</span>
${copied?null:html`<button onClick=${onInfo} aria-label="About copying" aria-expanded=${info?'true':'false'} style="width: 32px; height: 32px; flex: none; border-radius: 16px; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" style="fill: none; stroke: var(--muted); stroke-width: 1.8px"></circle><path d="M12 11v6" style="fill: none; stroke: var(--muted); stroke-width: 2.2px; stroke-linecap: round"></path><circle cx="12" cy="7.6" r="1.3" style="fill: var(--muted)"></circle></svg></button>`}
<span style="flex: 1"></span>
${copied?html`<span role="status" style="height: 48px; padding: 0 16px; display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 700; color: var(--go-text)"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" style="fill: none; stroke: var(--go-text); stroke-width: 3px; stroke-linecap: round; stroke-linejoin: round"></path></svg>Copied</span>`:html`<button onClick=${copy} style="height: 48px; padding: 0 26px; border-radius: 24px; background: var(--go); color: var(--go-ink); font-size: 18px; font-weight: 700">Copy</button>`}
${info&&!copied?html`<span onClick=${onInfo} style="position: absolute; left: 14px; top: 64px; z-index: 5; width: 420px; box-sizing: border-box; padding: 16px 18px; border-radius: var(--radius-md); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 15px; font-weight: 500; line-height: 1.45">The copy works like any other card, so it can go in sentences like “I see dog.” The original stays in Peck.</span>`:null}
</div>`;
}
