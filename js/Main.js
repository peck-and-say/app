import { html, DCLogic, store, audio, speak, play } from './dc.js';
import Icon from './Icon.js';
import Settings from './Settings.js';
import AddForm from './AddForm.js';
import Peck from './peck.js';
import KGate from './kgate.js';
import { SETS, grid, PeckSwitch, Chips, BigCard, CopyRow } from './PeckPanel.js';
import { talk } from './dc.js';
import { downloaded as kokoroHere } from './kokoro.js';
import { attachDrag } from './drag.js';
import { speakParts, talkAudio, DEVNAME } from './dc.js';
const CORE=[['iwant','I want'],['isee','I see'],['ihear','I hear'],['ifeel','I feel'],['more','more'],['help','help'],['stop','stop'],['go','go'],['eat','eat'],['drink','drink'],['play','play'],['open','open'],['like','like'],['big','big'],['little','little'],['alldone','all done'],['yes','yes'],['no','no']];
const STARTERS={iwant:1,isee:1,ihear:1,ifeel:1};
const PAGES=[
 {id:'food',label:'Food',icon:'apple',items:[['apple','apple'],['orangefruit','orange'],['raisins','raisins'],['crackers','crackers'],['nuggets','nuggets'],['meatballs','meatballs'],['cereal','cereal'],['toast','toast'],['pb','peanut butter'],['jelly','jelly'],['peas','peas'],['corn','corn']]},
 {id:'drinks',label:'Drinks',icon:'juice',items:[['juice','juice'],['water','water'],['milk','milk']]},
 {id:'play',label:'Play',icon:'puzzle',items:[['puzzle','puzzle'],['tablet','iPad'],['tv','cartoons'],['ball','ball'],['blocks','blocks'],['bubbles','bubbles'],['book','book'],['drum','music']]},
 {id:'feel',label:'Feelings',icon:'happy',items:[['happy','happy'],['sad','sad'],['mad','mad'],['tired','tired'],['hurt','hurt'],['scared','scared'],['wow','wow']]},
 {id:'colors',label:'Colors',icon:'blue',items:[['red','red'],['orange','orange'],['yellow','yellow'],['green','green'],['blue','blue'],['purple','purple'],['pink','pink'],['brown','brown']]},
 {id:'places',label:'Places',icon:'home',items:[['home','home'],['outside','outside'],['park','park'],['car','car'],['shower','shower'],['toilet','toilet'],['diaper','diaper'],['bed','bed'],['school','school']]},
 {id:'house',label:'My Things',icon:'mochi',items:[['mochi','mochi'],['stickers','stickers'],['stuffies','stuffies'],['waffles','waffles'],['toycars','toy cars'],['minipets','mini pets'],['blocks','blocks'],['lego','lego'],['figures','figures']]}
];
// Built-in Wow card sound (Ross, 15-Dec-2026): Pixabay "Anime WOW - Sound Effect" by ejah_music, credited in About.
// A file chosen in Settings replaces it; Say It still speaks "wow" with the voice engine.
const WOW_DEFAULT='sounds/wow.mp3';
const CLS={iwant:'pron',isee:'pron',ihear:'pron',ifeel:'pron',more:'desc',big:'desc',little:'desc',help:'imp',stop:'imp',go:'verb',eat:'verb',drink:'verb',play:'verb',open:'verb',like:'verb',alldone:'soc',yes:'soc',no:'soc',wow:'soc'};
PAGES[3].items.forEach(it=>{CLS[it[0]]='desc';});PAGES[4].items.forEach(it=>{CLS[it[0]]='desc';});
const KEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch=>({ch:ch,shown:ch+ch.toLowerCase(),kind:'key'})).concat('0123456789'.split('').map(n=>({ch:n,shown:n,kind:'desc'})));
const cls=(id)=>CLS[id]||'noun';
// card colors. tier (default, 'bright' in settings): gray, green, blue, purple, red, gold by word type. classic: soft Fitzgerald Key.
const PALS={
 tier:{light:{fill:{noun:'#E1E3E8',verb:'#CDEDC7',desc:'#CCE0F8',soc:'#E0D3F7',imp:'#F8CFCA',pron:'#F8E08C'},edge:{noun:'#7E8594',verb:'#3E9B4F',desc:'#3D7BD0',soc:'#8456D1',imp:'#CC4A42',pron:'#A27606'}},
       dark:{fill:{noun:'#596277',verb:'#2E7A47',desc:'#2F63B5',soc:'#6A44B5',imp:'#AE3A37',pron:'#D9A62A'},edge:{noun:'#9AA3B5',verb:'#6FD08A',desc:'#7FB1FF',soc:'#B794FF',imp:'#FF8A80',pron:'#FFE08A'}}},
 classic:{light:{fill:{noun:'#F3E3D3',verb:'#D3EDCB',desc:'#CFE1F8',soc:'#EED4EE',imp:'#F8CCC6',pron:'#FCE29A'}},
       dark:{fill:{noun:'#D2B9A2',verb:'#ABD3A0',desc:'#A6C2EA',soc:'#D6AEDC',imp:'#E6A096',pron:'#EBC970'}}}
};
const hex2=(h)=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16)/255);};
const lum=(h)=>{const c=hex2(h).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];};
const shade=(h,amt)=>{const c=hex2(h).map(v=>Math.max(0,Math.min(255,Math.round(v*255+amt))));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');};
const look=(pal,theme,k,w)=>{const P=PALS[pal][theme];const f=P.fill[k];const ink=lum(f)>0.18?'#2A2622':'#FFFFFF';if(!P.edge)return {flat:f,bg:f,ring:'none',ink:'#2A2622'};
  const glow=k==='pron'?(theme==='dark'?', 0 0 14px rgba(255,214,102,0.4)':', 0 0 10px rgba(214,160,20,0.3)'):'';
  return {flat:f,bg:'linear-gradient(180deg, '+shade(f,theme==='dark'?22:16)+' 0%, '+f+' 70%)',ring:'inset 0 0 0 '+(w||2)+'px '+P.edge[k]+glow,ink:ink};};
// shrink long labels so they stay on one line: about 0.6em per character in Futura
const fit=(l,max,room)=>Math.max(11,Math.min(max,Math.floor(room/((l||'').length*0.6))))+'px';
const LABEL={};CORE.forEach(it=>{LABEL[it[0]]=it[1];});
const THEMES={
 light:{bg:'var(--bg)',text:'var(--ink)',muted:'var(--muted)',tabOff:'var(--tab)',tabOffText:'var(--muted)',page:'var(--sheet)',pageShadow:'0 1px 0 rgba(40,30,20,0.05)',card:'var(--card)',cardShadow:'0 1px 0 rgba(40,30,20,0.06), 0 8px 20px rgba(40,30,20,0.07)',core:'var(--soft)',strip:'var(--card)',stripSpeak:'var(--go-soft)',ringSpeak:'0 0 0 4px #9CC5A8',stripShadow:'0 1px 0 rgba(40,30,20,0.06), 0 8px 20px rgba(40,30,20,0.05)',track:'#F3F1ED',dash:'#D3CDC4',say:'var(--go)',sayText:'var(--go-ink)',toggleBg:'var(--tab)',keySlot:'#F3F1ED',shade:'rgba(40,30,20,0.16)',fade0:'rgba(40,30,20,0)',knob:'#FFFFFF',knobSide:'flex-start',ring:'inset 0 0 0 3px #2D2A27',
  pal:{pron:'#FFEDB0',verb:'#D5EDCD',desc:'#D5E5F8',noun:'#FDE0C4',soc:'#F8D7E3',imp:'#F7D0CB'}},
 dark:{bg:'radial-gradient(120% 90% at 50% 0%, var(--bg-glow) 0%, var(--bg) 60%, var(--bg-deep) 100%)',text:'var(--ink)',muted:'var(--muted)',tabOff:'var(--tab)',tabOffText:'var(--muted)',page:'var(--sheet)',pageShadow:'none',card:'var(--card)',cardShadow:'none',core:'#24304A',strip:'var(--sheet)',stripSpeak:'var(--go-soft)',ringSpeak:'0 0 0 3px #8ED0C3',stripShadow:'none',track:'#222D45',dash:'#4A5A7A',say:'var(--go)',sayText:'var(--go-ink)',toggleBg:'var(--card)',keySlot:'#D9DEE8',shade:'rgba(5,8,18,0.5)',fade0:'rgba(5,8,18,0)',knob:'#1F2A42',knobSide:'flex-end',tileBg:'#46577C',ring:'0 0 0 3px #EEF1F6',
  pal:{pron:'#E3D08E',verb:'#B3D3AA',desc:'#AEC5E6',noun:'#E5BF9B',soc:'#E2B5C6',imp:'#E0AAA2'}}
};
class Component extends DCLogic {
  setTheme(v){v=v==='dark'?'dark':v==='auto'?'auto':'light';const cur=(this.state&&this.state.theme)||this.props.theme||'light';if(v===cur)return;const res=v==='auto'?(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):v;clearTimeout(this._v1);clearTimeout(this._v2);if(document.startViewTransition){try{document.startViewTransition(()=>new Promise(r=>this.setState({theme:v},r)));return;}catch(e){}}const de0=document.documentElement;de0.classList.add('pk-tfade');this.setState({theme:v});this._v2=setTimeout(()=>de0.classList.remove('pk-tfade'),500);}
  say(t){speak(t);}
  spoken(id,label){if(id&&id.indexOf('key:')===0&&/^[A-Za-z]$/.test(label)){const l=label.toLowerCase();return l==='a'?'A.':l;}return label;}
  editDone(c){const s0=this.state||{};const e=c.editOf;const o=Object.assign({},s0.ov||{});const listOf=(pid)=>{const pg=PAGES.find(p=>p.id===pid);return (o[pid]||(pg?pg.items.map(it=>({id:it[0],label:it[1],hidden:false})):[])).slice();};const src=listOf(e.page);const old=src[e.idx];if(!old)return;const same=c.cat===e.page;const dst=same?src:listOf(c.cat);let nid=c.id===e.sym?old.id:(dst.some(x=>x.id===c.id)?c.id+'~'+Date.now():c.id);const item={id:nid,label:c.label,hidden:!!old.hidden};if(same){src[e.idx]=item;o[e.page]=src;}else{src.splice(e.idx,1);o[e.page]=src;dst.push(item);o[c.cat]=dst;}const xcl=Object.assign({},s0.xcls||{});delete xcl[old.id];xcl[nid]=c.type;const sn=Object.assign({},s0.snd||{});const oldUrl=old.id==='wow'?null:sn[old.id];delete sn[old.id];delete sn['say:'+old.id];delete sn['nm:'+old.id];if(c.url&&old.id!=='wow'){sn[nid]=c.url;if(c.sndName)sn['nm:'+nid]=c.sndKind+'|'+c.sndName;if(c.url!==oldUrl||nid!==old.id)fetch(c.url).then(r=>r.blob()).then(b=>audio.put(nid,b)).catch(()=>{});}if(old.id!=='wow'&&(nid!==old.id||!c.url))audio.del(old.id).catch(()=>{});if(c.say)sn['say:'+nid]=c.say;this.setState({ov:o,xcls:xcl,snd:sn,editCard:null,page:c.cat});setTimeout(()=>this.kokoroPrepare(),300);}
  dragMove(a,b){if(this._move)this._move(a,b);}
  stripMove(a,b){const cur=this.cur().slice();if(!cur[a])return;b=Math.min(b,cur.length-1);if(a===b)return;const x=cur.splice(a,1)[0];cur.splice(b,0,x);this.setState({strip:cur});}
  kokoroWords(){const st=this.state||{};const ov=st.ov||{};const sn=st.snd||{};const w=CORE.map(c=>c[1]);PAGES.concat(SETS).forEach(p=>(ov[p.id]||p.items.map(it=>({id:it[0],label:it[1]}))).forEach(it=>{if(it.hidden||sn[it.id]||(it.id==='wow'&&st.wowUrl))return;w.push(sn['say:'+it.id]||it.label);}));return w;}
  kokoroGate(){const s=store.get('settings',{});if(s.engine!=='kokoro'||!kokoroHere())return;const words=this.kokoroWords();import('./kokoro.js').then(k=>k.plan(words).then(p=>{if(p.match||!p.toMake){k.prepare(words);return;}this.setState({kgate:p});})).catch(()=>{});}
  kSet(patch){store.set('settings',Object.assign({},store.get('settings',{}),patch));try{window.dispatchEvent(new CustomEvent('pk-kset',{detail:patch}));}catch(e){}}
  kgatePick(c){this.setState({kgate:null});if(c==='ready'){this.kSet({kvoice:'Heart',krate:0.5,kpitch:1});this.kokoroPrepare();}else if(c==='keep')this.kokoroPrepare();else if(c==='ios')this.kSet({engine:'system'});}
  kokoroPrepare(){const s=store.get('settings',{});if(s.engine!=='kokoro'||!kokoroHere())return;import('./kokoro.js').then(k=>k.prepare(this.kokoroWords())).catch(()=>{});}
  stripN(){return Math.max(3,Math.min(5,parseInt(store.get('settings',{}).strip||'3',10)||3));}
  inboxNew(){const ib=this._inbox||[];const done=store.get('inboxDone',[])||[];const seen=store.get('inboxSeen',[])||[];return ib.filter(c=>done.indexOf(c.id)<0&&seen.indexOf(c.id)<0);}
  inboxAdd(c,hidden){const fin=(symId)=>{const s0=this.state||{};const pg=PAGES.find(p=>p.id===c.cat)||PAGES[PAGES.length-1];const o=Object.assign({},s0.ov||{});const base=o[pg.id]||pg.items.map(it=>({id:it[0],label:it[1],hidden:false}));const nid=base.some(x=>x.id===symId)?symId+'~'+Date.now():symId;o[pg.id]=base.concat([{id:nid,label:c.label,hidden:!!hidden}]);const xcl=Object.assign({},s0.xcls||{});xcl[nid]=c.type||'noun';const d=store.get('inboxDone',[])||[];if(d.indexOf(c.id)<0)store.set('inboxDone',d.concat([c.id]));this.setState({ov:o,xcls:xcl});this.wizNext();setTimeout(()=>this.kokoroPrepare(),300);};this.setState({wizBusy:true});fetch(c.svg).then(r=>{if(!r.ok)throw new Error(r.status);return r.text();}).then(txt=>{const id='u'+Date.now();const all=Object.assign({},store.get('syms',{}));all[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);store.set('syms',all);this.setState({wizBusy:false});fin(id);}).catch(()=>{this.setState({wizBusy:false});window.alert('Could not get that card just now. Check Wi-Fi and try again.');});}
  wizNext(){const w=this.state.wiz;if(!w)return;const s=store.get('inboxSeen',[])||[];const c=w.items[w.i];if(c&&s.indexOf(c.id)<0)store.set('inboxSeen',s.concat([c.id]));if(w.i+1>=w.items.length)this.setState({wiz:null,edit:true,panel:'say',page:w.items[w.i]?w.items[w.i].cat:this.state.page});else this.setState({wiz:{i:w.i+1,items:w.items}});}
  componentDidMount(){try{const s0=store.get('settings',{});if(s0.engine==='kokoro'&&s0.krate==null&&(s0.rate!=null||s0.pitch!=null))store.set('settings',Object.assign({},s0,{krate:s0.rate||0.5,kpitch:s0.pitch||1}));}catch(e){}/* 0.3.0: Kokoro got its own Speed/Pitch; keep a Kokoro user's old values so their sounds still match */fetch('cards/inbox.json').then(r=>r.ok?r.json():[]).then(d=>{this._inbox=Array.isArray(d)?d:[];this.forceUpdate();}).catch(()=>{});setTimeout(()=>import('./kokoro.js').then(k=>{if(k.enabled()&&k.stale())this.kokoroPrepare();}).catch(()=>{}),2500);try{const au=+sessionStorage.getItem('pk-after-update')||0;sessionStorage.removeItem('pk-after-update');if(au&&Date.now()-au<60000)this.setState({settingsOpen:true});}catch(e){}
    const sn=Object.assign({},this.state.snd||{});Object.keys(sn).forEach(k=>{if(typeof sn[k]==='string'&&sn[k].indexOf('blob:')===0)delete sn[k];});
    audio.all().then(all=>{const extra={};Object.keys(all).forEach(id=>{if(id.indexOf('k:')===0)return;const u=URL.createObjectURL(all[id]);if(id==='wow')extra.wowUrl=u;else sn[id]=u;});this.setState(Object.assign({snd:sn},extra));}).catch(()=>this.setState({snd:sn}));
    try{this._mq=window.matchMedia('(prefers-color-scheme: dark)');this._mqf=()=>this.forceUpdate();this._mq.addEventListener('change',this._mqf);}catch(e){}
    try{this._dd=attachDrag(this.base,this);}catch(e){}
  }
  cur(){return (this.state&&this.state.strip)||[];}
  componentWillUnmount(){try{this._mq.removeEventListener('change',this._mqf);}catch(e){}if(this._dd)this._dd();clearTimeout(this._v1);clearTimeout(this._v2);clearTimeout(this._tf);clearTimeout(this._sc);clearTimeout(this._ac);clearTimeout(this._t);clearInterval(this._g);clearInterval(this._bg);clearTimeout(this._pt);}
  add(id,label,tap,at){const sn=(this.state&&this.state.snd)||{};const w=sn[id]||(id==='wow'&&((this.state&&this.state.wowUrl)||WOW_DEFAULT));if(w){try{if(this._au)this._au.pause();this._au=new Audio(w);talkAudio(this._au);const pr=this._au.play();if(pr&&pr.catch)pr.catch(er=>{console.warn('Card sound failed',er);this.say(sn['say:'+id]||label);});}catch(e){this.say(label);}}else if(id.indexOf('key:')===0){speak(this.spoken(id,label),{});}else{this.say(sn['say:'+id]||this.spoken(id,label));}if(tap&&store.get('settings',{}).addMode==='drag')return;const cur=this.cur().slice();if(cur.length<this.stripN()){cur.splice(at==null?cur.length:Math.min(at,cur.length),0,{id:id,label:label});this.setState({strip:cur});}}
  // Peck: say the card's name and show it large until the name has been said (at least 1.3 s, never stuck past 8 s).
  peckTap(id,label){this.say(label);clearInterval(this._bg);const t0=Date.now();this.setState({big:{id:id,sym:id.split('~')[0],label:label}});this._bg=setInterval(()=>{const d=Date.now()-t0;if(d>1300&&(talk.phase==='idle'||d>8000))this.closeBig();},100);}
  closeBig(){clearInterval(this._bg);if(this.state&&this.state.big)this.setState({big:null});}
  // Grown-ups: put a copy of a Peck card on My Things. It is its own card; changing or deleting it leaves Peck alone.
  copyToBoard(it,label){if(!it)return;const s0=this.state||{};const sid=it.id.split('~')[0];const o=Object.assign({},s0.ov||{});const base=o.house||PAGES.find(p=>p.id==='house').items.map(x=>({id:x[0],label:x[1],hidden:false}));const nid=sid+'~'+Date.now();o.house=base.concat([{id:nid,label:label,hidden:false}]);const xcl=Object.assign({},s0.xcls||{});xcl[nid]=cls(sid);this.setState({ov:o,xcls:xcl});}
  renderVals() {
    const st=this.state||{};
    const themePref=st.theme||this.props.theme||'light';const themeId=themePref==='auto'?(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):themePref;
    const t=THEMES[themeId]||THEMES.light;
    try{const ov0=st.ov||{},sn0=st.snd||{},pd={};PAGES.forEach(p=>(ov0[p.id]||p.items.map(it=>({id:it[0],label:it[1]}))).forEach(it=>{const sy=(sn0['say:'+it.id]||'').trim();if(sy&&it.label&&sy.toLowerCase()!==it.label.trim().toLowerCase())pd[it.label.trim().toLowerCase()]=sy;}));const pj=JSON.stringify(pd);if(pj!==this._pj){this._pj=pj;store.set('pron',pd);}}catch(e){}
    try{const de=document.documentElement;if(de.dataset.theme!==themeId){de.dataset.theme=themeId;const mc=getComputedStyle(de).getPropertyValue(themeId==='dark'?'--page-dark':'--page-light').trim()||(themeId==='dark'?'#1F2A42':'#EDEAE5');de.style.background=mc;document.body.style.background=mc;const m=document.querySelector('meta[name=theme-color]');if(m)setTimeout(()=>m.setAttribute('content',mc),150);}}catch(e){}
    const palId=st.pal||'tier';
    const xc=st.xcls||{};const LK=(id,w)=>look(palId,themeId==='dark'?'dark':'light',xc[id]||cls(id),w);
    const P=PALS[palId][themeId==='dark'?'dark':'light'].fill;
    // Two panels: Say (the board) and Peck (naming). Each remembers its own tab, and Peck its chip, between sessions.
    const peckOn=store.get('settings',{}).peck!==false;const peck=peckOn&&st.panel==='peck';
    const ALL=peck?SETS:PAGES;const want=peck?st.ptab:st.page;
    const page=ALL.find(p=>p.id===want)||ALL[0];const pageId=page.id;
    const starter=st.starter||(pageId==='feel'?'ifeel':'iwant');const noS=!!st.noStarter;
    
    const strip=st.strip||[];
    const isKeys=pageId==='abc';const med=!isKeys&&store.get('settings',{}).size==='medium';
    const editing=st.edit!==undefined?!!st.edit:this.props.mode==='edit';
    const ov=st.ov||{};
    const demoHid=this.props.mode==='edit'?{lego:1}:{};
    const list=ov[page.id]||page.items.map(it=>Object.assign({id:it[0],label:it[1],hidden:!!demoHid[it[0]]},peck?{g:it[2]}:{}));
    // Chips: only groups that have a card to show. Say has none.
    const groups=peck?(page.groups||[]).filter(g=>isKeys||editing||list.some(x=>x.g===g[0]&&!x.hidden)):[];
    const chip0=(st.chips||{})[pageId];const chip=groups.some(g=>g[0]===chip0)?chip0:'All';
    const inChip=(x)=>chip==='All'||x.g===chip;
    // Places in the full list that the chip shows: Move Earlier / Later step through these.
    const vis=list.map((x,i)=>i).filter(i=>inChip(list[i]));
    const setList=(nl,extra)=>{const o=Object.assign({},(this.state&&this.state.ov)||{});o[page.id]=nl;this.setState(Object.assign({ov:o},extra||{}));};
    this._move=(a,b)=>{if(a===b||a<0||b<0||a>=list.length||b>=list.length)return;const nl=list.slice();const x=nl.splice(a,1)[0];nl.splice(b,0,x);setList(nl);};
    const sh=st.sheet&&st.sheet.page===page.id?st.sheet:null;
    const shItem=sh?list[sh.idx]:null;
    const tabs=ALL.map(p=>{const on=p.id===page.id;return {id:p.id,label:p.label,icon:p.icon,iconSize:26,pressed:on?'true':'false',h:on?'64px':'56px',bg:on?t.page:t.tabOff,fg:on?t.text:t.tabOffText,weight:on?700:500,pick:()=>{if(p.id===page.id)return;clearTimeout(this._tf);this.setState({fadeG:true});this._tf=setTimeout(()=>{if(this._grid)this._grid.scrollTop=0;if(peck){this.setState({ptab:p.id,scr:null,fadeG:false});return;}this.setState(Object.assign({page:p.id,scr:null,fadeG:false},(store.get('settings',{}).starter===false||(this.state&&this.state.noStarter))?{}:{starter:p.id==='feel'?'ifeel':'iwant'}));},140);}};});
    const core=CORE.map(it=>{const id=it[0],label=it[1];const isS=!!STARTERS[id];const on=isS&&id===starter&&!noS;const L=LK(id);return {id:id,label:label,bg:L.bg,ink:L.ink,ring:on?(LK(id,3).ring!=='none'?LK(id,3).ring:t.ring):'none',drag:!isS,tap:isS?()=>{this.say(label);this.setState({starter:id,noStarter:false});}:()=>this.add(id,label,true)};});
    const keyList=chip==='All'?KEYS:KEYS.filter(k=>(k.kind==='key')===(chip==='ABC'));
    const pg=peck?grid(isKeys,med,isKeys?keyList.length:list.filter(x=>inChip(x)&&(editing||!x.hidden)).length,editing):null;
    const cards=isKeys?keyList.map(k=>({id:'key',label:k.shown,say:k.ch,isPic:false,isKey:true,bg:k.kind==='desc'?P.desc:t.card,fg:k.kind==='desc'?'#2A2622':t.text,radius:'18px',pad:'0',tint:'none',di:'',did:'key:'+k.kind,dl:k.ch,editFlag:'0',aria:k.ch,tap:()=>speak(this.spoken('key:'+k.kind,k.ch),{})})):list.map((it,i)=>({it:it,i:i})).filter(x=>(editing||!x.it.hidden)&&(!peck||inChip(x.it))).map(x=>{const id=x.it.id,label=x.it.label,hid=!!x.it.hidden;return {id:id,sym:id.split('~')[0],label:label,say:label,aria:editing?('Edit '+label):label,isPic:true,isKey:false,isEdit:editing,fs:pg?fit(label,pg.fs,pg.room):med?fit(label,18,112):fit(label,22,148),op:editing&&hid?0.45:1,outline:editing&&hid?('3px dashed '+t.dash):'none',badgeBg:hid?t.track:t.say,badgeFg:hid?t.text:t.sayText,badgePad:'10px',badgeText:hid?'hidden':'edit',badgeIcon:hid?'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.4 2.9M6.2 7.6C4.2 9.2 3 12 3 12s4 6 9 6a8.6 8.6 0 0 0 4-1':'M21.17 6.81a2.83 2.83 0 0 0-4-4L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4',bg:t.card,fg:t.text,radius:'24px',pad:'12px',tint:t.tileBg||LK(id).bg,tileRing:t.tileBg?'none':(PALS[palId].light.edge?('inset 0 0 0 1.5px '+PALS[palId].light.edge[xc[id]||cls(id)]+'59'):'none'),di:peck&&!editing?'':String(x.i),editFlag:editing?'1':'0',tap:editing?()=>this.setState({sheet:{page:page.id,idx:x.i,label:label,hidden:hid,confirm:false}}):peck?()=>this.peckTap(id,label):()=>this.add(id,label,true)};});
    const slots=Array.from({length:this.stripN()},(_,i)=>i).map(i=>{const it=strip[i];const key=it&&it.id.indexOf('key:')===0;return it?{si:i,filled:true,empty:false,isPic:!key,isKey:key,id:it.id,sym:it.id.split('~')[0],label:it.label,fs:fit(it.label,12,74),bg:key?(it.id==='key:desc'?P.desc:t.keySlot):LK(it.id).bg,ring:key?'none':LK(it.id).ring,ink:key?'#2A2622':LK(it.id).ink,remove:()=>{const cur=this.cur().slice();cur.splice(i,1);this.setState({strip:cur});}}:{si:i,filled:false,empty:true,isPic:false,isKey:false,id:'blank',label:'',bg:'transparent',remove:null};});
    const showAdd=!peck&&(editing||page.id==='house');
    const overflow=pg?pg.overflow:(cards.length+(showAdd?1:0))>(med?15:8);
    const gk=page.id+'|'+chip+'|'+(peck&&editing?1:0);
    const sc=(st.scr&&st.scr.page===gk)?st.scr:{top:false,bot:overflow};
    const speaking=!!st.speaking;
    const fontId=st.font||({Geometric:'geo',Rounded:'round',Friendly:'friendly'}[this.props.labelFont||'Geometric']||'geo');
    const pin=st.pin||'';
    const digits=['1','2','3','4','5','6','7','8','9','','0','del'];
    return {
      tv:(themeId==='dark')?{'ink': '#EEF1F6', 'inv': '#1F2A42', 'muted': '#B4BDD0', 'faint': '#8E99B2', 'sheet': '#2A3753', 'bg': '#1F2A42', 'soft': '#3A4867', 'line': '#4A5A7A', 'card': '#34425F', 's05': 'transparent', 's06': 'transparent', 's07': 'transparent', 's08': 'transparent', 's25': 'transparent', 's08b': 'transparent', 's20': 'transparent', 'muted2': '#A3ADC2'}:{'ink': '#2D2A27', 'inv': '#FFFFFF', 'muted': '#615C56', 'faint': '#8B867F', 'sheet': '#F8F6F3', 'bg': '#EDEAE5', 'soft': '#EEEBE6', 'line': '#D9D4CC', 'card': '#FFFFFF', 's05': 'rgba(40,30,20,0.05)', 's06': 'rgba(40,30,20,0.06)', 's07': 'rgba(40,30,20,0.07)', 's08': 'rgba(40,30,20,0.08)', 's25': 'rgba(40,30,20,0.25)', 's08b': 'rgba(0,0,0,0.08)', 's20': 'rgba(0,0,0,0.2)', 'muted2': '#67625C'},
      themeId:themeId,themePref:themePref,peck:peck,peckOn:peckOn,goPanel:(id)=>{if((id==='peck')===peck)return;if(this._grid)this._grid.scrollTop=0;this.setState({panel:id,scr:null,sheet:null,fadeG:false});},
      chips:groups.length?[['All',null]].concat(groups):null,chip:chip,pickChip:(c)=>{if(this._grid)this._grid.scrollTop=0;const m=Object.assign({},(this.state&&this.state.chips)||{});m[pageId]=c;this.setState({chips:m,scr:null});},
      big:st.big||null,bigTint:st.big?(t.tileBg||LK(st.big.id).bg):'',closeBig:()=>this.closeBig(),cardGap:pg?pg.cardGap:'10px',
      sheetPeck:peck,sheetInfo:!!(sh&&sh.info),sheetInfoTap:()=>this.setState({sheet:Object.assign({},this.state.sheet,{info:!this.state.sheet.info})}),
      sheetCopied:!!(peck&&shItem)&&(ov.house||[]).some(x=>x.id.split('~')[0]===shItem.id.split('~')[0]),sheetCopy:()=>this.copyToBoard(shItem,(sh.label||'').trim()||shItem.label),
      fontVal:fontId,fontId:fontId,wowName:st.wowName||'',
      gearOffset:(135.1*(1-(st.gprog||0))).toFixed(1),
      editDown:()=>{clearInterval(this._g);const t0=Date.now();this._g=setInterval(()=>{const p=Math.min(1,(Date.now()-t0)/(1000*parseFloat(store.get('settings',{}).hold||'2')));if(p>=1){clearInterval(this._g);this.setState({eprog:0,pinOpen:true,pin:'',pinFor:'edit'});}else{this.setState({eprog:p});}},40);},
      editUp:()=>{clearInterval(this._g);if(this.state&&this.state.eprog)this.setState({eprog:0});},
      newCount:this.inboxNew().length,hasNew:this.inboxNew().length>0,
      wizOn:!!st.wiz,wiz:(()=>{const w=st.wiz;if(!w)return {};const c=w.items[w.i]||{};const P=PALS[palId][themeId];const k=c.type||'noun';return {step:'Card '+(w.i+1)+' of '+w.items.length,title:w.items.length===1?'1 New Card from Claude':w.items.length+' New Cards from Claude',sym:'c:'+c.id,label:c.label||'',tint:(P.fill||{})[k]||'var(--soft)',busy:!!st.wizBusy,word:c.label||'',onWord:(e)=>{const it=w.items.slice();it[w.i]=Object.assign({},it[w.i],{label:e.target.value});this.setState({wiz:{i:w.i,items:it}});},cats:PAGES.filter(p=>p.id!=='abc').map(p=>({label:p.label,pressed:p.id===c.cat?'true':'false',bg:p.id===c.cat?'var(--ink)':'var(--card)',fg:p.id===c.cat?'var(--inv)':'var(--ink)',pick:()=>{const it=w.items.slice();it[w.i]=Object.assign({},it[w.i],{cat:p.id});this.setState({wiz:{i:w.i,items:it}});}})),hear:()=>this.say(c.label||''),add:()=>this.inboxAdd(c,false),addHidden:()=>this.inboxAdd(c,true),skip:()=>this.wizNext(),close:()=>this.setState({wiz:null})};})(),
      editOffset:(135.1*(1-(st.eprog||0))).toFixed(1),
      gearDown:()=>{clearInterval(this._g);const t0=Date.now();this._g=setInterval(()=>{const p=Math.min(1,(Date.now()-t0)/(1000*parseFloat(store.get('settings',{}).hold||'2')));if(p>=1){clearInterval(this._g);this.setState({gprog:0,pinOpen:true,pin:'',pinFor:'settings'});}else{this.setState({gprog:p});}},40);},
      gearUp:()=>{clearInterval(this._g);if(this.state&&this.state.gprog)this.setState({gprog:0});},
      pinOpen:!!st.pinOpen,settingsOpen:!!st.settingsOpen,
      pinDots:[0,1,2,3].map(i=>({bg:i<pin.length?'var(--ink)':'transparent'})),
      pinKeys:digits.map(d=>({label:d==='del'?'Delete':d,aria:d==='del'?'Delete':d,vis:d===''?'hidden':'visible',bg:d==='del'?'transparent':'var(--card)',fs:d==='del'?'16px':'28px',tap:()=>{if(d==='')return;let cur='';this.setState(s=>{cur=s.pin||'';return null;});if(d==='del'){this.setState({pin:cur.slice(0,-1)});return;}if(cur.length>=4)return;const nx=cur+d;this.setState({pin:nx,pinWrong:false});if(nx.length===4){clearTimeout(this._pt);this._pt=setTimeout(()=>this.setState(nx===store.get('pin','1234')?Object.assign({pinOpen:false,pin:'',pinWrong:false},(this.state&&this.state.pinFor)==='edit'?(this.inboxNew().length?{wiz:{i:0,items:this.inboxNew().map(c=>Object.assign({},c))},settingsOpen:false,sheet:null}:{edit:true,settingsOpen:false,sheet:null}):{settingsOpen:true}):{pin:'',pinWrong:true}),280);}}})),
      closePin:()=>this.setState({pinOpen:false,pin:'',pinWrong:false}),
      pinTitle:st.pinWrong?'Try Again':'Enter Your PIN',
      closeSettings:()=>{this.setState({setClosing:true});clearTimeout(this._sc);this._sc=setTimeout(()=>this.setState({settingsOpen:false,setClosing:false}),200);},
      addOpen:st.addOpen!==undefined?!!st.addOpen:this.props.addOpen==='1',
      openAdd:()=>this.setState({addOpen:true}),
      closeAdd:()=>{this.setState({addClosing:true,editCard:null});clearTimeout(this._ac);this._ac=setTimeout(()=>this.setState({addOpen:false,addClosing:false}),200);},
      addOp:st.addClosing?0:1,setOp:st.setClosing?0:1,gridOp:st.fadeG?0:1,gridY:st.fadeG?'6px':'0px',
      onAdd:(c)=>{if(c.editOf){this.editDone(c);return;}const s0=this.state||{};const pg=PAGES.find(p=>p.id===c.cat)||PAGES[PAGES.length-1];const o=Object.assign({},s0.ov||{});const base=o[pg.id]||pg.items.map(it=>({id:it[0],label:it[1],hidden:false}));const nid=base.some(x=>x.id===c.id)?c.id+'~'+Date.now():c.id;o[pg.id]=base.concat([{id:nid,label:c.label,hidden:false}]);const xcl=Object.assign({},s0.xcls||{});xcl[nid]=c.type;const sn=Object.assign({},s0.snd||{});if(c.url){sn[nid]=c.url;if(c.sndName)sn['nm:'+nid]=c.sndKind+'|'+c.sndName;fetch(c.url).then(r=>r.blob()).then(b=>audio.put(nid,b)).catch(()=>{});}if(c.say)sn['say:'+nid]=c.say;this.setState({ov:o,xcls:xcl,snd:sn,panel:'say',page:pg.id,starter:pg.id==='feel'?'ifeel':'iwant',scr:null});setTimeout(()=>this.kokoroPrepare(),300);},
      onSet:(k,v)=>{if(k==='kokoroPrepare'){this.kokoroGate();return;}if(k==='theme')this.setTheme(v);else if(k==='font')this.setState({font:v});else if(k==='wowAudio'){this.setState({wowUrl:v});fetch(v).then(r=>r.blob()).then(b=>audio.put('wow',b)).catch(()=>{});}else if(k==='wowName')this.setState({wowName:v});else if(k==='pal')this.setState({pal:v==='classic'?'classic':'tier'});else if(k==='edit')this.setState({edit:true,settingsOpen:false,sheet:null});else if(k==='factory'){this.setState({ov:{},strip:[],xcls:{},snd:{}});audio.all().then(all=>Promise.all(Object.keys(all).filter(id=>id!=='wow').map(id=>audio.del(id)))).catch(()=>{});}else if(k==='size'){store.set('settings',Object.assign({},store.get('settings',{}),{size:v}));this.forceUpdate();}else if(k==='strip'||k==='hold'||k==='starter'){this.forceUpdate();}else if(k==='peck'){this.setState(v?{}:{panel:'say',scr:null});}},
      kgate:(this.state||{}).kgate||null,kgatePick:(c)=>this.kgatePick(c),kcur:(()=>{const ks=store.get('settings',{});return {voice:ks.kvoice||'Heart',rate:(ks.krate||0.5).toFixed(2),pitch:(ks.kpitch||1).toFixed(2)};})(),
      t:t,isLight:themeId!=='dark',isDark:themeId==='dark',
      themeLabel:themeId==='dark'?'Switch to light theme':'Switch to dark theme',
      toggleTheme:()=>this.setTheme(themeId==='dark'?'light':'dark'),
      veilOp:st.veil?1:0,veilBg:st.veilBg||'transparent',
      darkOn:themeId==='dark'?'true':'false',knobX:themeId==='dark'?'44px':'4px',sunFill:themeId==='dark'?'none':'#F2C14E',sunInk:themeId==='dark'?'#8E99B2':'#A27606',moonFill:themeId==='dark'?'#F8E7A6':'none',moonInk:themeId==='dark'?'#D9B85A':'#8B867F',
      tabs:tabs,core:core,cards:cards,slots:slots,showAdd:showAdd,addHint:editing?'Goes at the end':'Grown-Ups Only',
      editing:editing,notEditing:!editing,coreOp:editing?0.4:1,corePe:editing?'none':'auto',doneEdit:()=>this.setState({edit:false,sheet:null}),
      sheetOpen:!!(sh&&shItem),sheetMain:!!(sh&&!sh.confirm),sheetConfirm:!!(sh&&sh.confirm),
      sheetId:shItem?shItem.id.split('~')[0]:'blank',sheetLabel:sh?sh.label:'',sheetTint:shItem?P[cls(shItem.id)]:'#FFFFFF',iconSheet:80,sheetOp:sh&&sh.hidden?0.5:1,
      sheetHidden:sh&&sh.hidden?'true':'false',sheetTrack:sh&&sh.hidden?'#3D6B4C':'#CFC6B8',sheetSide:sh&&sh.hidden?'flex-end':'flex-start',
      sheetPos:sh?('Card '+(vis.indexOf(sh.idx)+1)+' of '+vis.length):'',sheetFirst:sh&&sh.idx===vis[0]?'true':'false',sheetLast:sh&&sh.idx===vis[vis.length-1]?'true':'false',
      sheetEarlierOp:sh&&sh.idx===vis[0]?0.4:1,sheetLaterOp:sh&&sh.idx===vis[vis.length-1]?0.4:1,
      sheetWord:(e)=>this.setState({sheet:Object.assign({},this.state.sheet,{label:e.target.value})}),
      sheetHide:()=>this.setState({sheet:Object.assign({},this.state.sheet,{hidden:!this.state.sheet.hidden})}),
      sheetEarlier:()=>{const s2=this.state.sheet;const to=vis[vis.indexOf(s2.idx)-1];if(to==null)return;const nl=list.slice();nl.splice(to,0,nl.splice(s2.idx,1)[0]);setList(nl,{sheet:Object.assign({},s2,{idx:to})});},
      sheetLater:()=>{const s2=this.state.sheet;const to=vis[vis.indexOf(s2.idx)+1];if(to==null)return;const nl=list.slice();nl.splice(to,0,nl.splice(s2.idx,1)[0]);setList(nl,{sheet:Object.assign({},s2,{idx:to})});},
      sheetClose:()=>this.setState({sheet:null}),
      sheetChange:()=>{const s2=this.state.sheet;const it=list[s2.idx];if(!it)return;const sn=st.snd||{};const sid=it.id.split('~')[0];this.setState({sheet:null,addOpen:true,editCard:{page:page.id,idx:s2.idx,id:it.id,sym:sid,label:(s2.label||'').trim()||it.label,cat:page.id,type:xc[it.id]||cls(sid),say:sn['say:'+it.id]||'',url:(it.id==='wow'?(st.wowUrl||WOW_DEFAULT):sn[it.id])||null,sndKind:(sn['nm:'+it.id]||'').split('|')[0]||(it.id==='wow'?'file':''),sndName:(sn['nm:'+it.id]||'').split('|').slice(1).join('|')||(it.id==='wow'?(st.wowName||'Anime WOW'):'')}});},
      editCard:st.editCard||null,redInk:themeId==='dark'?'#F4A79E':'#B23A33',
      sheetSave:()=>{const s2=this.state.sheet;const nl=list.slice();nl[s2.idx]=Object.assign({},nl[s2.idx],{label:(s2.label||'').trim()||nl[s2.idx].label,hidden:!!s2.hidden});setList(nl,{sheet:null});},
      sheetAskDelete:()=>this.setState({sheet:Object.assign({},this.state.sheet,{confirm:true})}),
      sheetBack:()=>this.setState({sheet:Object.assign({},this.state.sheet,{confirm:false})}),
      sheetDelete:()=>{const s2=this.state.sheet;const nl=list.slice();nl.splice(s2.idx,1);setList(nl,{sheet:null});},
      sheetDeleteNote:shItem&&page.items.some(it=>it[0]===shItem.id)?'This is one of the starting cards. Hiding it keeps it handy; if you delete it, “reset to factory” in settings brings it back.':'This removes the card, its symbol and its sound from this '+DEVNAME+'. Hiding it instead keeps it for later.',
      gridCols:pg?pg.cols:med?'repeat(5, minmax(0, 1fr))':'repeat(4, minmax(0, 1fr))',gridRows:'none',gridAuto:pg?pg.auto:med?'134px':'208px',
      fadeTop:sc.top?1:0,fadeBot:sc.bot?1:0,
      gridRef:(el)=>{this._grid=el;},
      onGridScroll:(e)=>{const el=e.currentTarget;const top=el.scrollTop>4;const bot=el.scrollTop+el.clientHeight<el.scrollHeight-4;const cur=this.state&&this.state.scr;if(!cur||cur.page!==gk||cur.top!==top||cur.bot!==bot)this.setState({scr:{page:gk,top:top,bot:bot}});},gridGap:pg?pg.gap:'14px',
      starterId:starter,starterLabel:LABEL[starter],starterBg:LK(starter).bg,starterRing:LK(starter).ring,starterInk:LK(starter).ink,palId:palId,
      font:{geo:"Futura, 'Futura PT', 'Jost', 'Century Gothic', sans-serif",round:"'Nunito', system-ui, sans-serif",friendly:"'Fredoka', 'Nunito', system-ui, sans-serif"}[fontId]||"Futura, 'Futura PT', 'Jost', sans-serif",
      iconL:pg?pg.icon:med?62:88,tileSz:pg?pg.tile:med?'84px':'116px',tileR:pg?pg.tileR:med?'22px':'30px',addLabelFs:med?'16px':'19px',iconS:42,iconC:36,iconAdd:48,
      stripBg:speaking?t.stripSpeak:t.strip,
      stripRing:speaking?t.ringSpeak:t.stripShadow,
      noStarter:noS,starterHold:!!st.sHold,sayStarter:()=>{if(Date.now()-(this._sDone||0)<700)return;this.say(LABEL[starter]);},sHoldStart:(e)=>{if(e.button)return;clearTimeout(this._sh);this.setState({sHold:true});this._sh=setTimeout(()=>{this._sDone=Date.now();this.setState({sHold:false,noStarter:true});},1000);},sHoldEnd:()=>{clearTimeout(this._sh);if(this.state&&this.state.sHold)this.setState({sHold:false});},
      speak:()=>{const snd0=(this.state&&this.state.snd)||{};const parts=(noS?[]:[LABEL[starter]]).concat(this.cur().map(x=>snd0['say:'+x.id]||this.spoken(x.id,x.label)));if(!parts.length)return;speakParts(parts);this.setState({speaking:true});clearTimeout(this._t);this._t=setTimeout(()=>this.setState({speaking:false}),1800);},
      clear:()=>this.setState({strip:[]})
    };
  }
}
const MEDC=()=>store.get('settings',{}).size==='medium';
Component.tpl = (v, self) => html`<div data-font="${v.fontId}" style="isolation: isolate; --s05: ${v.tv.s05}; --s06: ${v.tv.s06}; --s07: ${v.tv.s07}; --s08: ${v.tv.s08}; --s25: ${v.tv.s25}; --s08b: ${v.tv.s08b}; --s20: ${v.tv.s20}; --muted2: ${v.tv.muted2}; width: 1133px; height: 744px; position: relative; box-sizing: border-box; padding: 20px 24px 24px; display: flex; flex-direction: column; background: transparent; font-family: ${v.font}; color: ${v.t.text}; overflow: visible">

<div style="height: 64px; flex: none; display: flex; align-items: flex-end; gap: 8px; padding: 0 16px 0 0">
${(v.tabs||[]).map((tab)=>html`
<button onClick="${tab.pick}" aria-label="${tab.label}" aria-pressed="${tab.pressed}" style="position: relative; z-index: 2; flex: 0 1 108px; min-width: 0; white-space: nowrap; height: ${tab.h}; border-radius: 18px 18px 0 0; background: ${tab.bg}; color: ${tab.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 15px; font-weight: ${tab.weight}">
<${Icon} icon=${tab.icon} size=${tab.iconSize}/>
<span>${tab.label}</span>
</button>
`)}
${v.peck?html`<div style="flex: 1"></div>`:null}
<div key="bird" style="flex: ${v.peck?'none; width: 96px':'1'}; min-width: 96px; align-self: stretch; position: relative"><${Peck} dark=${v.isDark}/></div>
${v.peckOn?html`<${PeckSwitch} peck=${v.peck} dark=${v.isDark} t=${v.t} go=${v.goPanel}/>`:null}
<button onClick="${v.toggleTheme}" role="switch" aria-checked="${v.darkOn}" aria-label="Dark theme" style="width: 48px; height: 48px; flex: none; margin-bottom: 8px; border-radius: var(--radius-lg); background: ${v.t.toggleBg}; position: relative; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="position: absolute; opacity: ${v.darkOn==='true'?0:1}; transform: rotate(${v.darkOn==='true'?'-60deg':'0deg'}) scale(${v.darkOn==='true'?0.6:1}); transition: opacity .3s ease, transform .3s ease"><circle cx="12" cy="12" r="4" style="fill: #F2B632; stroke: #B07D0A; stroke-width: 2px"></circle><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" style="fill: none; stroke: #B07D0A; stroke-width: 2px; stroke-linecap: round"></path></svg><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" style="position: absolute; opacity: ${v.darkOn==='true'?1:0}; transform: rotate(${v.darkOn==='true'?'0deg':'60deg'}) scale(${v.darkOn==='true'?1:0.6}); transition: opacity .3s ease, transform .3s ease"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" style="fill: #FFE08A; stroke: #FFE08A; stroke-width: 2px; stroke-linejoin: round"></path></svg></button>
<button onPointerDown="${v.editDown}" onPointerUp="${v.editUp}" onPointerLeave="${v.editUp}" onPointerCancel="${v.editUp}" aria-label="Edit cards for grown-ups, hold to open" style="width: 48px; height: 48px; flex: none; margin-bottom: 8px; border-radius: var(--radius-lg); position: relative; display: flex; align-items: center; justify-content: center; background: ${v.t.toggleBg}; touch-action: none; user-select: none; -webkit-user-select: none">
<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style="position: absolute; left: 0; top: 0"><circle cx="24" cy="24" r="21.5" style="fill: none; stroke: ${v.t.say}; stroke-width: 4px; stroke-linecap: round; stroke-dasharray: 135.1; stroke-dashoffset: ${v.editOffset}; transform: rotate(-90deg); transform-origin: 24px 24px"></circle></svg>
${(v.hasNew)?html`<span aria-label="${v.newCount} new cards" style="position: absolute; right: -4px; top: -4px; min-width: 22px; height: 22px; box-sizing: border-box; padding: 0 6px; border-radius: 11px; background: #3D6B4C; color: #FFFFFF; border: 2px solid ${v.t.bg}; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; z-index: 1">${v.newCount}</span>`:null}<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="fill: ${v.t.muted}"><circle cx="5" cy="5" r="2.2"></circle><circle cx="12" cy="5" r="2.2"></circle><circle cx="19" cy="5" r="2.2"></circle><circle cx="5" cy="12" r="2.2"></circle><circle cx="12" cy="12" r="2.2"></circle><circle cx="19" cy="12" r="2.2"></circle><circle cx="5" cy="19" r="2.2"></circle><circle cx="12" cy="19" r="2.2"></circle><circle cx="19" cy="19" r="2.2"></circle></svg>
</button>
<button onPointerDown="${v.gearDown}" onPointerUp="${v.gearUp}" onPointerLeave="${v.gearUp}" onPointerCancel="${v.gearUp}" aria-label="Settings for grown-ups, hold to open" style="width: 48px; height: 48px; flex: none; margin-bottom: 8px; border-radius: var(--radius-lg); position: relative; display: flex; align-items: center; justify-content: center; background: ${v.t.toggleBg}; touch-action: none; user-select: none; -webkit-user-select: none">
<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style="position: absolute; left: 0; top: 0"><circle cx="24" cy="24" r="21.5" style="fill: none; stroke: ${v.t.say}; stroke-width: 4px; stroke-linecap: round; stroke-dasharray: 135.1; stroke-dashoffset: ${v.gearOffset}; transform: rotate(-90deg); transform-origin: 24px 24px"></circle></svg>
<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" style="fill: none; stroke: ${v.t.muted}; stroke-width: 2px"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" style="fill: none; stroke: ${v.t.muted}; stroke-width: 2px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
</button>
</div>

<div style="position: relative; z-index: 2; flex: 1; min-height: 0; box-sizing: border-box; padding: 16px; border-radius: 0 var(--radius-xl) var(--radius-xl) var(--radius-xl); background: ${v.t.page}; box-shadow: ${v.t.pageShadow}; display: flex; flex-direction: ${v.peck?'column':'row'}; gap: 14px">
${v.chips?html`<${Chips} chips=${v.chips} cur=${v.chip} dark=${v.isDark} t=${v.t} pick=${v.pickChip}/>`:null}
<div style="flex: 1; min-width: 0; min-height: 0; position: relative; display: flex">
<div ref="${v.gridRef}" onScroll="${v.onGridScroll}" style="flex: 1; min-width: 0; min-height: 0; display: grid; grid-template-columns: ${v.gridCols}; grid-template-rows: ${v.gridRows}; grid-auto-rows: ${v.gridAuto}; align-content: start; gap: ${v.gridGap}; overflow-y: auto; overscroll-behavior: contain; scroll-snap-type: y proximity; padding: 2px 4px 8px; margin: -2px -4px -8px; opacity: ${v.gridOp}; transform: translateY(${v.gridY}); transition: opacity .16s ease, transform .2s ease">
${(v.cards||[]).map((card)=>html`
<button onClick="${card.tap}" data-snd="${card.editFlag==='1'?null:'1'}" data-di="${card.di}" data-did="${card.did||card.id}" data-dl="${card.dl||card.label}" data-edit="${card.editFlag}" aria-label="${card.aria}" style="position: relative; opacity: ${card.op}; outline: ${card.outline}; outline-offset: -3px; border-radius: ${card.radius}; background: ${card.bg}; color: ${card.fg}; box-shadow: ${v.t.cardShadow}; scroll-snap-align: start; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${v.cardGap}; padding: ${card.pad}; box-sizing: border-box; min-width: 0">
${(card.isPic)?html`
<div style="width: ${v.tileSz}; height: ${v.tileSz}; box-sizing: border-box; border-radius: ${v.tileR}; background: ${card.tint}; box-shadow: ${card.tileRing}; display: flex; align-items: center; justify-content: center">
<${Icon} icon=${card.sym} size=${v.iconL}/>
</div>
<span style="font-size: ${card.fs}; font-weight: 600; line-height: 1.15; text-align: center; white-space: nowrap">${card.label}</span>
`:null}
${(card.isEdit)?html`
<span aria-hidden="true" style="position: absolute; left: 12px; top: 12px; display: grid; grid-template-columns: 5px 5px; gap: 4px">
<span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span><span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span><span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span><span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span><span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span><span style="width: 5px; height: 5px; border-radius: 3px; background: ${v.t.muted}"></span>
</span>
<span aria-hidden="true" style="position: absolute; right: ${MEDC()?'6px':'10px'}; top: ${MEDC()?'6px':'10px'}; height: ${MEDC()?'24px':'26px'}; width: ${MEDC()?'24px':'auto'}; box-sizing: border-box; padding: ${MEDC()?'0':'0 10px 0 8px'}; border-radius: 13px; z-index: 2; background: ${card.badgeBg}; color: ${card.badgeFg}; display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; box-shadow: 0 1px 2px rgba(40,30,20,0.18)">
<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="${card.badgeIcon}" style="fill: none; stroke: ${card.badgeFg}; stroke-width: 2.4px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
${MEDC()?null:card.badgeText}
</span>
`:null}
${(card.isKey)?html`
<span style="font-size: 40px; font-weight: 600; line-height: 1">${card.label}</span>
`:null}
</button>
`)}
${(v.showAdd)?html`
<button onClick="${v.openAdd}" aria-label="Add a card, grown-ups only" style="scroll-snap-align: start; border-radius: var(--radius-lg); box-sizing: border-box; border: 3px dashed ${v.t.dash}; color: ${v.t.muted}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px">
<${Icon} icon="add" size=${v.iconAdd}/>
<span style="font-size: 19px; font-weight: 600">Add a Card</span>
<span style="font-size: 14px; font-weight: 500">${v.addHint}</span>
</button>
`:null}
</div>
<div aria-hidden="true" style="position: absolute; left: -4px; right: -4px; top: -2px; height: 22px; pointer-events: none; border-radius: 14px 14px 0 0; background: linear-gradient(to bottom, ${v.t.shade}, ${v.t.fade0}); opacity: ${v.fadeTop}; transition: opacity .25s ease"></div>
<div aria-hidden="true" style="position: absolute; left: -4px; right: -4px; bottom: -8px; height: 30px; pointer-events: none; border-radius: 0 0 14px 14px; background: linear-gradient(to top, ${v.t.shade}, ${v.t.fade0}); opacity: ${v.fadeBot}; transition: opacity .25s ease; display: flex; justify-content: center; align-items: flex-end; padding-bottom: 6px; box-sizing: border-box">
<div style="width: 40px; height: 22px; border-radius: 11px; background: ${v.t.card}; box-shadow: ${v.t.cardShadow}; display: flex; align-items: center; justify-content: center">
<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" style="fill: none; stroke: ${v.t.muted}; stroke-width: 3px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
</div>
</div>
</div>
${v.peck?null:html`<div style="width: 300px; flex: none; box-sizing: border-box; padding: 10px; border-radius: 22px; background: ${v.t.core}; opacity: ${v.coreOp}; pointer-events: ${v.corePe}; transition: opacity .25s ease; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(6, minmax(0, 1fr)); gap: 7px">
${(v.core||[]).map((c)=>html`
<button onClick="${c.tap}" data-snd="1" data-di="${c.drag?'core':''}" data-did="${c.id}" data-dl="${c.label}" aria-label="${c.label}" style="border-radius: 14px; background: ${c.bg}; color: ${c.ink}; box-shadow: ${c.ring}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 0">
<${Icon} icon=${c.id} size=${v.iconC}/>
<span style="font-size: 14px; font-weight: 600; line-height: 1.1">${c.label}</span>
</button>
`)}
</div>`}
</div>

${(v.editing)?html`
<div style="height: 116px; flex: none; margin-top: 14px; box-sizing: border-box; padding: 12px 12px 12px 28px; border-radius: var(--radius-xl); background: ${v.t.strip}; box-shadow: ${v.t.stripShadow}; display: flex; align-items: center; gap: 18px">
<div style="width: 52px; height: 52px; flex: none; border-radius: var(--radius-xl); background: ${v.t.track}; display: flex; align-items: center; justify-content: center">
<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.17 6.81a2.83 2.83 0 0 0-4-4L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4" style="fill: none; stroke: ${v.t.text}; stroke-width: 2px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
</div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
<span style="font-size: 22px; font-weight: 700">Editing Cards</span>
<span style="font-size: 15px; line-height: 1.35; color: ${v.t.muted}">${v.peck?'Choose a card to copy it to My Things, or to rename, move or hide it.':'Choose a card to rename, move, hide or delete it. Hidden cards stay here for you but don\'t show on the board.'}</span>
</div>
<div role="radiogroup" aria-label="Card size" style="display: flex; flex: none; gap: 6px; padding: 5px; border-radius: 30px; background: ${v.t.track}">${(v.peck?[['big','Big'],['medium','Medium']]:[['big','8 Big'],['medium','15 Medium']]).map((o)=>{const on=(store.get('settings',{}).size||'big')===o[0];return html`<button role="radio" aria-checked="${on?'true':'false'}" onClick=${()=>{store.set('settings',Object.assign({},store.get('settings',{}),{size:o[0]}));self.forceUpdate();}} style="height: 48px; padding: 0 18px; border-radius: var(--radius-lg); background: ${on?'var(--ink)':'transparent'}; color: ${on?'var(--inv)':'var(--ink)'}; font-size: 17px; font-weight: 700; white-space: nowrap">${o[1]}</button>`;})}</div>
<button onClick="${v.doneEdit}" style="height: 84px; flex: none; padding: 0 40px; border-radius: 42px; background: ${v.t.say}; color: ${v.t.sayText}; font-size: 26px; font-weight: 700">Done</button>
</div>
`:null}
${(v.notEditing&&!v.peck)?html`
<div data-drop="strip" style="height: 116px; flex: none; margin-top: 14px; box-sizing: border-box; padding: 12px; border-radius: var(--radius-xl); background: ${v.stripBg}; box-shadow: ${v.stripRing}; display: flex; align-items: center; gap: 10px">
<div style="display: flex; gap: 8px; padding: 4px; border-radius: 22px; background: ${v.t.track}">
${(v.noStarter)?html`<div aria-label="No starter" style="width: 84px; height: 84px; flex: none; box-sizing: border-box; border-radius: var(--radius-md); border: 3px dashed ${v.isDark?'#B8952E':'#E0B730'}; background: ${v.isDark?'rgba(224,183,48,.08)':'rgba(224,183,48,.10)'}"></div>`:html`<button onClick="${v.sayStarter}" onPointerDown="${v.sHoldStart}" onPointerUp="${v.sHoldEnd}" onPointerLeave="${v.sHoldEnd}" onPointerCancel="${v.sHoldEnd}" onContextMenu=${(e)=>e.preventDefault()} data-snd="1" aria-label="${v.starterLabel}" style="position: relative; width: 84px; height: 84px; flex: none; border-radius: var(--radius-md); background: ${v.starterBg}; box-shadow: ${v.starterRing}; color: ${v.starterInk}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">
<${Icon} icon=${v.starterId} size=${v.iconS}/>
<span style="font-size: 15px; font-weight: 700">${v.starterLabel}</span>
${(v.starterHold)?html`<svg class="pk-hold" width="84" height="84" viewBox="0 0 84 84" aria-hidden="true" style="position: absolute; left: 0; top: 0; pointer-events: none"><rect x="4" y="4" width="76" height="76" rx="18" style="fill: none; stroke: rgba(0,0,0,.10); stroke-width: 6px"></rect><path d="M42 4H62A18 18 0 0 1 80 22V62A18 18 0 0 1 62 80H22A18 18 0 0 1 4 62V22A18 18 0 0 1 22 4H42" pathLength="100" style="fill: none; stroke: ${v.starterInk}; stroke-width: 6px; stroke-linecap: round"></path></svg>`:null}
</button>`}
${(v.slots||[]).map((slot)=>html`
${(slot.filled)?html`
<button onClick="${slot.remove}" data-si="${slot.si}" aria-label="Remove ${slot.label}" style="width: 84px; height: 84px; flex: none; box-sizing: border-box; padding: 4px; border-radius: var(--radius-md); background: ${slot.bg}; box-shadow: ${slot.ring}; color: ${slot.ink}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">
${(slot.isPic)?html`
<${Icon} icon=${slot.sym} size=${v.iconS}/>
<span style="font-size: ${slot.fs}; font-weight: 600; line-height: 1.05; text-align: center; white-space: nowrap">${slot.label}</span>
`:null}
${(slot.isKey)?html`
<span style="font-size: 40px; font-weight: 600; line-height: 1">${slot.label}</span>
`:null}
</button>
`:null}
${(slot.empty)?html`
<div data-st="${slot.si}" style="width: 84px; height: 84px; flex: none; box-sizing: border-box; border-radius: var(--radius-md); border: 3px dashed ${v.t.dash}"></div>
`:null}
`)}
</div>
<div style="flex: 1"></div>
<button onClick="${v.clear}" aria-label="Throw away the sentence" style="width: 84px; height: 84px; flex: none; border-radius: 22px; background: ${v.t.track}; display: flex; align-items: center; justify-content: center">
<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><rect x="19" y="5" width="10" height="6" rx="3" style="fill: #6E7B8C"></rect><rect x="8" y="9" width="32" height="6" rx="3" style="fill: #6E7B8C"></rect><path d="M11 17h26l-2.4 24.5a3 3 0 0 1-3 2.5H16.4a3 3 0 0 1-3-2.5Z" style="fill: #93A1B3"></path><rect x="17.5" y="22" width="3.5" height="16" rx="1.75" style="fill: #6E7B8C"></rect><rect x="27" y="22" width="3.5" height="16" rx="1.75" style="fill: #6E7B8C"></rect></svg>
</button>
<button onClick="${v.speak}" data-snd="1" aria-label="Say the sentence" style="height: 84px; flex: none; padding: 0 32px 0 24px; border-radius: 42px; background: ${v.t.say}; color: ${v.t.sayText}; display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 700">
<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill: ${v.t.sayText}"></path><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" style="fill: none; stroke: ${v.t.sayText}; stroke-width: 2.2px; stroke-linecap: round"></path></svg>
Say It
</button>
</div>
`:null}

${v.big?html`<${BigCard} card=${v.big} dark=${v.isDark} t=${v.t} tint=${v.bigTint} close=${v.closeBig}/>`:null}

${(v.sheetOpen)?html`
<div class="pk-fade" style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; z-index: 4; background: var(--scrim); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center">
<div class="pk-rise" data-kb-sheet role="dialog" aria-label="Edit card" style="width: 640px; box-sizing: border-box; padding: 26px 28px 24px; border-radius: 32px; background: var(--sheet); color: var(--ink); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; gap: 18px">
${(v.sheetMain)?html`
<div style="display: flex; gap: 24px">
<div style="width: 170px; height: 190px; flex: none; border-radius: var(--radius-lg); background: var(--card); opacity: ${v.sheetOp}; box-shadow: 0 1px 0 var(--s06), 0 8px 20px var(--s07); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px">
<div style="width: 108px; height: 108px; border-radius: var(--radius-xl); background: ${v.sheetTint}; display: flex; align-items: center; justify-content: center">
<${Icon} icon=${v.sheetId} size=${v.iconSheet}/>
</div>
<span style="font-size: 20px; font-weight: 600; text-align: center; line-height: 1.15; padding: 0 8px">${v.sheetLabel}</span>
</div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h1 style="margin: 0; font-size: 26px; font-weight: 700">Edit Card</h1>
<div data-kb-field="Word on the Card" style="display: flex; flex-direction: column; gap: 6px">
<label for="ed-word" style="font-size: 14px; font-weight: 600; color: var(--muted)">Word on the Card</label>
<input id="ed-word" enterkeyhint="done" value="${v.sheetLabel}" onInput="${v.sheetWord}" autocomplete="off" style="height: 50px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 20px; font-family: inherit; color: var(--ink); outline: none"/>
</div>
<div style="display: flex; gap: 8px">
<button onClick="${v.sheetEarlier}" aria-disabled="${v.sheetFirst}" style="height: 44px; padding: 0 16px; border-radius: 22px; background: var(--soft); font-size: 15px; font-weight: 600; opacity: ${v.sheetEarlierOp}">← Move Earlier</button>
<button onClick="${v.sheetLater}" aria-disabled="${v.sheetLast}" style="height: 44px; padding: 0 16px; border-radius: 22px; background: var(--soft); font-size: 15px; font-weight: 600; opacity: ${v.sheetLaterOp}">Move Later →</button>
<span style="font-size: 14px; color: var(--muted2); align-self: center">${v.sheetPos}</span>
</div>
${v.sheetPeck?null:html`<button onClick="${v.sheetChange}" style="height: 44px; align-self: flex-start; padding: 0 16px; border-radius: 22px; background: var(--soft); font-size: 15px; font-weight: 600">Change Symbol, Sound or Category…</button>`}
</div>
</div>
${v.sheetPeck?html`<${CopyRow} copied=${v.sheetCopied} copy=${v.sheetCopy} info=${v.sheetInfo} onInfo=${v.sheetInfoTap}/>`:null}
<button onClick="${v.sheetHide}" role="switch" aria-checked="${v.sheetHidden}" style="min-height: 60px; border-radius: var(--radius-md); background: var(--card); display: flex; align-items: center; gap: 16px; padding: 8px 18px; text-align: left">
<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 17px; font-weight: 600">${v.sheetPeck?'Hide from Peck':'Hide from the Board'}</span>${v.sheetPeck?null:html`<span style="font-size: 14px; color: var(--muted2)">For cards they aren't ready for yet. Nothing is deleted.</span>`}</span>
<span style="width: 56px; height: 32px; flex: none; border-radius: var(--radius-sm); background: ${v.sheetTrack}; display: flex; align-items: center; padding: 3px; box-sizing: border-box; justify-content: ${v.sheetSide}"><span style="width: 26px; height: 26px; border-radius: 13px; background: var(--card); box-shadow: 0 1px 3px var(--s20)"></span></span>
</button>
<div style="display: flex; align-items: center; gap: 12px">
${v.sheetPeck?null:html`<button onClick="${v.sheetAskDelete}" style="height: 52px; padding: 0 18px; border-radius: var(--radius-xl); color: ${v.redInk}; font-size: 17px; font-weight: 700; display: flex; align-items: center; gap: 8px">
<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 4h4M6 7l1 13h10l1-13" style="fill: none; stroke: ${v.redInk}; stroke-width: 2.2px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
Delete Card
</button>`}
<div style="flex: 1"></div>
<button onClick="${v.sheetClose}" style="height: 52px; padding: 0 20px; font-size: 18px; color: var(--muted)">Cancel</button>
<button onClick="${v.sheetSave}" style="height: 56px; padding: 0 30px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; font-size: 20px; font-weight: 700">Save</button>
</div>
`:null}
${(v.sheetConfirm)?html`
<div style="display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 8px 0 0">
<div style="width: 120px; height: 120px; border-radius: 30px; background: ${v.sheetTint}; display: flex; align-items: center; justify-content: center">
<${Icon} icon=${v.sheetId} size=${v.iconSheet}/>
</div>
<h1 style="margin: 0; font-size: 26px; font-weight: 700">delete “${v.sheetLabel}”?</h1>
<p style="margin: 0; max-width: 440px; font-size: 16px; line-height: 1.45; color: var(--muted)">${v.sheetDeleteNote}</p>
<div style="display: flex; gap: 12px; margin-top: 4px">
<button onClick="${v.sheetBack}" style="height: 56px; padding: 0 26px; border-radius: var(--radius-xl); background: var(--soft); font-size: 18px; font-weight: 600">Keep It</button>
<button onClick="${v.sheetDelete}" style="height: 56px; padding: 0 28px; border-radius: var(--radius-xl); background: #C2453B; color: #FFFFFF; font-size: 18px; font-weight: 700">Delete</button>
</div>
</div>
`:null}
</div>
</div>
`:null}
${(v.pinOpen)?html`
<div class="pk-fade" style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; z-index: 5; background: var(--scrim); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center">
<div class="pk-rise" role="dialog" aria-label="Enter your PIN" style="width: 400px; box-sizing: border-box; padding: 32px 32px 20px; border-radius: 32px; background: var(--sheet); color: var(--ink); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; align-items: center; gap: 18px">
<h1 style="margin: 0; font-size: 28px; font-weight: 700">${v.pinTitle}</h1>
<div style="display: flex; gap: 16px">
${(v.pinDots||[]).map((d)=>html`
<div style="width: 18px; height: 18px; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--ink); background: ${d.bg}"></div>
`)}
</div>
<div style="width: 300px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">
${(v.pinKeys||[]).map((k)=>html`
<button onPointerDown="${(e)=>{e.preventDefault();k.tap();}}" aria-label="${k.aria}" style="touch-action: manipulation; -webkit-user-select: none; user-select: none; height: 66px; border-radius: var(--radius-md); background: ${k.bg}; visibility: ${k.vis}; font-size: ${k.fs}; font-weight: 600">${k.label}</button>
`)}
</div>
<button onClick="${v.closePin}" style="font-size: 17px; color: var(--muted); padding: 10px 20px">Cancel</button>
</div>
</div>
`:null}
${(v.addOpen)?html`
<div class="pk-fade" style="position: absolute; inset: 0; z-index: 7; opacity: ${v.addOp}; transition: opacity .2s ease">
<${AddForm} edit=${v.editCard} theme=${v.themeId} onClose=${v.closeAdd} onAdd=${v.onAdd}/>
</div>
`:null}
${(v.settingsOpen)?html`
<div class="pk-fade" style="position: absolute; inset: 0; z-index: 6; opacity: ${v.setOp}; transition: opacity .2s ease">
<${Settings} onBack=${v.closeSettings} onSet=${v.onSet} themeVal=${v.themePref} themeDark=${v.isDark} fontVal=${v.fontVal} palVal=${v.palId} wowName=${v.wowName}/>
</div>
`:null}
${(v.wizOn)?html`
<div class="pk-fade" style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; z-index: 8; background: var(--scrim); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center">
<div class="pk-rise" data-kb-sheet role="dialog" aria-label="${v.wiz.title}" style="width: 760px; box-sizing: border-box; padding: 24px 28px 26px; border-radius: 32px; background: var(--sheet); color: var(--ink); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; gap: 12px">
<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 26px; font-weight: 700">${v.wiz.title}</span><span style="font-size: 14px; font-weight: 600; color: var(--muted)">${v.wiz.step} · Goes at the end of its tab</span></span>
<button onClick="${v.wiz.close}" aria-label="Close, decide later" style="width: 44px; height: 44px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; justify-content: center"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" style="fill: none; stroke: var(--muted); stroke-width: 3px; stroke-linecap: round"></path></svg></button>
</div>
<div style="display: flex; gap: 26px">
<div style="width: 210px; flex: none; display: flex; flex-direction: column; gap: 10px">
<div style="height: 220px; border-radius: var(--radius-lg); background: var(--card); box-shadow: 0 1px 0 var(--s06), 0 8px 20px var(--s07); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px">
<div style="width: 124px; height: 124px; border-radius: 32px; background: ${v.wiz.tint}; display: flex; align-items: center; justify-content: center"><${Icon} icon=${v.wiz.sym} size="96"/></div>
<span style="font-size: 22px; font-weight: 600">${v.wiz.label}</span>
</div>
<button onClick="${v.wiz.hear}" style="height: 46px; border-radius: 23px; background: var(--soft); display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 600"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill: var(--ink)"></path><path d="M16 8.5a5 5 0 0 1 0 7" style="fill: none; stroke: var(--ink); stroke-width: 2.2px; stroke-linecap: round"></path></svg>Hear It</button>
</div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<div data-kb-field="Word on the Card" style="display: flex; flex-direction: column; gap: 6px"><label for="wz-word" style="font-size: 14px; font-weight: 600; color: var(--muted)">Word on the Card</label>
<input id="wz-word" enterkeyhint="done" value="${v.wiz.word}" onInput="${v.wiz.onWord}" autocomplete="off" style="height: 52px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); color: var(--ink); padding: 0 16px; font-size: 20px"/></div>
<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 14px; font-weight: 600; color: var(--muted)">Tab</span>
<div style="display: flex; flex-wrap: wrap; gap: 8px">${(v.wiz.cats||[]).map((c)=>html`<button onClick="${c.pick}" aria-pressed="${c.pressed}" style="height: 40px; padding: 0 15px; border-radius: var(--radius-md); background: ${c.bg}; color: ${c.fg}; font-size: 15px; font-weight: 600">${c.label}</button>`)}</div></div>
<span style="font-size: 13px; line-height: 1.4; color: var(--muted2)">Skipped cards wait in Add a Card under From Claude.</span>
</div>
</div>
<div style="display: flex; align-items: center; gap: 12px; justify-content: flex-end">
<button onClick="${v.wiz.skip}" style="height: 52px; padding: 0 22px; border-radius: var(--radius-xl); background: transparent; color: var(--muted); font-size: 17px; font-weight: 600">Skip</button>
<button onClick="${v.wiz.addHidden}" disabled="${v.wiz.busy}" style="height: 52px; padding: 0 22px; border-radius: var(--radius-xl); background: var(--soft); font-size: 17px; font-weight: 600">Add Hidden</button>
<button onClick="${v.wiz.add}" disabled="${v.wiz.busy}" style="height: 52px; padding: 0 30px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; font-size: 18px; font-weight: 700">Add</button>
</div>
</div>
</div>
`:null}
${v.kgate?html`<${KGate} plan=${v.kgate} cur=${v.kcur} onPick=${v.kgatePick}/>`:null}
<div aria-hidden="true" style="position: absolute; inset: 0; z-index: 20; pointer-events: none; background: ${v.veilBg}; opacity: ${v.veilOp}; transition: opacity .17s ease"></div>
</div>`;
Component.persistKey = "board"; Component.persist = ["theme", "pal", "font", "panel", "page", "ptab", "chips", "ov", "xcls", "snd", "wowName"];
export default Component;
