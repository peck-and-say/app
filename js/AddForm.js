import { html, DCLogic, store, audio, speak, play } from './dc.js';
import Icon from './Icon.js';
import { downloaded as kokoroHere } from './kokoro.js';
import { OSV, DEVNAME } from './dc.js';
let OMD=null,INBOX=null;
const omLoad=()=>OMD?Promise.resolve(OMD):fetch('js/omdata.json').then(r=>r.json()).then(d=>{OMD=d;return d;});
const inLoad=()=>INBOX?Promise.resolve(INBOX):fetch('cards/inbox.json').then(r=>r.ok?r.json():[]).catch(()=>[]).then(d=>{INBOX=Array.isArray(d)?d:[];return INBOX;});

const SYMS=[['apple','apple'],['orangefruit','orange'],['raisins','raisins'],['crackers','crackers'],['nuggets','nuggets'],['meatballs','meatballs'],['cereal','cereal'],['toast','toast'],['pb','peanut butter'],['jelly','jelly'],['peas','peas'],['corn','corn'],['juice','juice'],['water','water'],['milk','milk'],['puzzle','puzzle'],['tablet','iPad'],['tv','cartoons'],['ball','ball'],['blocks','blocks'],['bubbles','bubbles'],['book','book'],['drum','music'],['happy','happy'],['sad','sad'],['mad','mad'],['tired','tired'],['hurt','hurt'],['scared','scared'],['home','home'],['outside','outside'],['park','park'],['car','car'],['shower','shower'],['toilet','toilet'],['diaper','diaper'],['bed','bed'],['school','school'],['mochi','mochi'],['stickers','stickers'],['stuffies','stuffies'],['waffles','waffles'],['toycars','toy cars'],['minipets','mini pets'],['lego','lego'],['figures','figures'],['eat','eat'],['drink','drink'],['play','play'],['go','go'],['stop','stop'],['open','open'],['more','more'],['help','help'],['big','big'],['little','little']];
const CATS=[['food','Food'],['drinks','Drinks'],['play','Play'],['feel','Feelings'],['colors','Colors'],['places','Places'],['house','My Things']];
const TYPES=[['noun','Thing'],['verb','Action'],['desc','Describing'],['soc','Social'],['imp','Important'],['pron','I ___']];
const VOICES=[['ipad','Voice Engine'],['kokoro','Voice Engine'],['rec','Record My Voice'],['file','Sound File']];
const PAL={pron:'#F8E08C',verb:'#CDEDC7',desc:'#CCE0F8',noun:'#E1E3E8',soc:'#E0D3F7',imp:'#F8CFCA'};
class Component extends DCLogic {
  speak(t){speak(t);}
  componentWillUnmount(){clearInterval(this._h);clearTimeout(this._p);clearTimeout(this._rt);this.stopRec();}
  componentWillMount(){const ed=this.props.edit;if(ed)this.setState({step:'form',word:ed.label||'',sym:ed.sym||null,cat:ed.cat||'house',type:ed.type||'noun',say:ed.say||'',voice:ed.url?(ed.sndKind==='rec'?'rec':'file'):'ipad',fileUrl:ed.url&&ed.sndKind!=='rec'?ed.url:null,fileName:ed.url&&ed.sndKind!=='rec'?(ed.sndName||'Its current sound'):'',recUrl:ed.url&&ed.sndKind==='rec'?ed.url:null,recName:ed.sndKind==='rec'?(ed.sndName||'My recording'):''});}
  stopRec(){try{if(this._mr&&this._mr.state!=='inactive')this._mr.stop();}catch(e){}}
  play(url){try{if(this._au)this._au.pause();this._au=new Audio(url);this._au.play();}catch(e){}}
  startRec(){if(!navigator.mediaDevices||!window.MediaRecorder){this.setState({recErr:true});return;}navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{const ch=[];const mr=new MediaRecorder(stream);this._mr=mr;mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data);};mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(this._rt);const b=new Blob(ch,{type:mr.mimeType||'audio/mp4'});const u=URL.createObjectURL(b);this.setState({recording:false,recName:'',recUrl:u,recLen:((Date.now()-this._r0)/1000).toFixed(1)});};this._r0=Date.now();mr.start();this.setState({recording:true,recErr:false});this._rt=setTimeout(()=>this.stopRec(),5000);}).catch(()=>this.setState({recErr:true,recording:false}));}
  reset(){clearInterval(this._h);clearTimeout(this._p);this.stopRec();this.setState({step:'hold',prog:0,pin:'',word:'',sym:null,cat:'house',type:'noun',say:'',voice:'ipad',recUrl:null,recording:false,recErr:false,fileUrl:null,fileName:''});}
  renderVals() {
    const st=this.state||{};
    const step=st.step||'hold';
    const prog=st.prog||0;
    const pin=st.pin||'';
    const word=st.word||'';
    const sym=st.sym||null;
    const cat=st.cat||'house';
    const type=st.type||'noun';
    const say=st.say||'';
    const eng=(store.get('settings',{}).engine==='kokoro'&&kokoroHere())?'kokoro':'ipad';
    const voice=(!st.voice||st.voice==='ipad'||st.voice==='kokoro')?eng:st.voice;
    const recUrl=st.recUrl||null;const recording=!!st.recording;const fileUrl=st.fileUrl||null;
    const sqv=st.sq==null?word:st.sq;const q=sqv.trim().toLowerCase();
    if(!OMD&&!this._oml){this._oml=1;omLoad().then(()=>this.forceUpdate()).catch(()=>{});}
    if(!INBOX&&!this._ibl){this._ibl=1;inLoad().then(()=>this.forceUpdate());}
    const matches=q?SYMS.filter(s=>s[1].toLowerCase().indexOf(q)>=0||s[0].indexOf(q)>=0).slice(0,8):[];
    const omm=q&&OMD?OMD.filter(x=>x[1].toLowerCase().indexOf(q)>=0||(', '+x[2].toLowerCase()).indexOf(', '+q)>=0).sort((a,b)=>(a[1].toLowerCase().indexOf(q)===0?0:1)-(b[1].toLowerCase().indexOf(q)===0?0:1)).slice(0,Math.max(0,24-matches.length)):[];
    const done0=store.get('inboxDone',[])||[];
    const inbox=(INBOX||[]).filter(c=>done0.indexOf(c.id)<0).map(c=>{const id='c:'+c.id;return {id:id,name:c.label,pressed:id===sym?'true':'false',ring:id===sym?'inset 0 0 0 3px var(--ink)':'0 1px 0 var(--s06), 0 4px 12px var(--s06)',pick:()=>this.setState({sym:id,word:c.label,cat:c.cat||'house',type:c.type||'noun',inboxId:c.id,sq:null})};});
    const results=matches.map(s=>[s[0],s[1]]).concat(omm.map(x=>['om:'+x[0],x[1]])).map(s=>({id:s[0],name:s[1],pressed:s[0]===sym?'true':'false',ring:s[0]===sym?'inset 0 0 0 3px var(--ink)':'0 1px 0 var(--s06), 0 4px 12px var(--s06)',pick:()=>this.setState({sym:s[0]})}));
    const digits=['1','2','3','4','5','6','7','8','9','','0','del'];
    const keys=digits.map(d=>({label:d==='del'?'Delete':d,aria:d==='del'?'Delete':d,vis:d===''?'hidden':'visible',bg:d==='del'?'transparent':'var(--card)',fs:d==='del'?'16px':'28px',tap:()=>{if(d==='')return;let cur='';this.setState(s=>{cur=s.pin||'';return null;});if(d==='del'){this.setState({pin:cur.slice(0,-1)});return;}if(cur.length>=4)return;const nx=cur+d;this.setState({pin:nx,pinWrong:false});if(nx.length===4){clearTimeout(this._p);this._p=setTimeout(()=>this.setState(nx===store.get('pin','1234')?{step:'form',pin:'',pinWrong:false}:{pin:'',pinWrong:true}),280);}}}));
    const dots=[0,1,2,3].map(i=>({bg:i<pin.length?'var(--ink)':'transparent'}));
    const cats=CATS.map(c=>({label:c[1],pressed:c[0]===cat?'true':'false',bg:c[0]===cat?'var(--ink)':'var(--card)',fg:c[0]===cat?'var(--inv)':'var(--ink)',pick:()=>this.setState({cat:c[0]})}));
    const types=TYPES.map(t=>({label:t[1],tint:PAL[t[0]],pressed:t[0]===type?'true':'false',bg:t[0]===type?'var(--card)':'transparent',ring:t[0]===type?'inset 0 0 0 2px var(--ink)':'inset 0 0 0 1px var(--line)',pick:()=>this.setState({type:t[0]})}));
    const ready=!!q&&(voice==='rec'?!!recUrl:voice==='file'?!!fileUrl:true);
    const voices=VOICES.filter(v=>v[0]===eng||v[0]==='rec'||v[0]==='file').map(v=>({label:v[1],pressed:v[0]===voice?'true':'false',dot:v[0]===voice?1:0,bg:v[0]===voice?'var(--card)':'transparent',ring:v[0]===voice?'inset 0 0 0 2px var(--ink)':'inset 0 0 0 1px var(--line)',pick:()=>this.setState({voice:v[0]})}));
    const catLabel=(CATS.find(c=>c[0]===cat)||CATS[6])[1];
    return {
      tv:(this.props.theme==='dark')?{'ink': '#EEF1F6', 'inv': '#1F2A42', 'muted': '#B4BDD0', 'faint': '#8E99B2', 'sheet': '#2A3753', 'bg': '#1F2A42', 'soft': '#3A4867', 'line': '#4A5A7A', 'card': '#34425F', 's05': 'transparent', 's06': 'transparent', 's07': 'transparent', 's08': 'transparent', 's25': 'transparent', 's08b': 'transparent', 's20': 'transparent', 'muted2': '#A3ADC2'}:{'ink': '#2D2A27', 'inv': '#FFFFFF', 'muted': '#615C56', 'faint': '#8B867F', 'sheet': '#F8F6F3', 'bg': '#EDEAE5', 'soft': '#EEEBE6', 'line': '#D9D4CC', 'card': '#FFFFFF', 's05': 'rgba(40,30,20,0.05)', 's06': 'rgba(40,30,20,0.06)', 's07': 'rgba(40,30,20,0.07)', 's08': 'rgba(40,30,20,0.08)', 's25': 'rgba(40,30,20,0.25)', 's08b': 'rgba(0,0,0,0.08)', 's20': 'rgba(0,0,0,0.2)', 'muted2': '#67625C'},
      isHold:step==='hold',isPin:step==='pin',isForm:step==='form',isSaved:step==='saved',
      ringOffset:(364.4*(1-prog)).toFixed(1),
      holdStart:()=>{clearInterval(this._h);const t0=Date.now();this._h=setInterval(()=>{const p=Math.min(1,(Date.now()-t0)/(1000*parseFloat(store.get('settings',{}).hold||'2')));if(p>=1){clearInterval(this._h);this.setState({prog:0,step:'pin',pin:''});}else{this.setState({prog:p});}},40);},
      holdEnd:()=>{clearInterval(this._h);const s=(this.state&&this.state.step)||'hold';if(s==='hold')this.setState({prog:0});},
      formTitle:this.props.edit?'Change This Card':'Add a Card',
      pinTitle:st.pinWrong?'Try Again':'Enter Your PIN',
      cancel:()=>{this.reset();if(this.props.onClose)this.props.onClose();},
      dots:dots,keys:keys,
      word:word,onWord:(e)=>this.setState({word:e.target.value}),
      sayText:say,onSay:(e)=>this.setState({say:e.target.value}),
      sayPlaceholder:q?word.trim():'Same as the word',
      results:results,inbox:inbox,sqVal:sqv,onSq:(e)=>this.setState({sq:e.target.value}),askOpen:!!st.askOpen,askTap:()=>this.setState({askOpen:!st.askOpen}),askOp:st.askOpen?1:0,askVis:st.askOpen?'visible':'hidden',askY:st.askOpen?'0':'6px',noQuery:!q,noMatch:!!q&&results.length===0,tileSize:52,
      cats:cats,types:types,catLabel:catLabel,
      typeTint:PAL[type],hasSym:!!sym,noSym:!sym,symId:sym||'blank',previewSize:100,
      previewLabel:q?word.trim():'your word',previewColor:q?'var(--ink)':'var(--faint)',
      voices:voices,isTts:voice==='ipad'||voice==='kokoro',isRec:voice==='rec',isFile:voice==='file',
      ttsNote:(()=>{const en=eng==='kokoro'?'Kokoro ('+(store.get('settings',{}).kvoice||'Heart')+')':'the '+OSV+' voice';return 'The card and sentences use '+en+', set in Settings › Voice.';})(),
      recTap:()=>{if(this.state&&this.state.recording)this.stopRec();else this.startRec();},
      recAria:recording?'Stop recording':'Start recording',recIconSize:recording?'16px':'18px',recIconRadius:recording?'3px':'9px',
      recStatus:st.recErr?'The microphone isn\'t available in this preview.':recording?'Recording…':recUrl?(st.recName||('Recorded · '+st.recLen+' s')):'Ready to Record',
      recColor:st.recErr?(this.props.theme==='dark'?'#F4A79E':'#B23A33'):recUrl||recording?'var(--ink)':'var(--faint)',hasRec:!!recUrl&&!recording,recPlay:()=>{if(recUrl)this.play(recUrl);},hasFile:!!fileUrl,filePlay:()=>{if(fileUrl)this.play(fileUrl);},
      onFile:(e)=>{const f=e.target.files&&e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);this.setState({fileUrl:u,fileName:f.name});this.play(u);},
      fileStatus:fileUrl?st.fileName:'No file chosen yet',fileColor:fileUrl?'var(--ink)':'var(--faint)',
      playPreview:()=>{if(voice==='rec'&&recUrl)this.play(recUrl);else if(voice==='file'&&fileUrl)this.play(fileUrl);else this.speak((say||word).trim());},
      saveDisabled:ready?'false':'true',saveOpacity:ready?1:0.4,
      upLabel:/^u\d+$/.test(sym||'')?'Your SVG ✓':'Upload SVG',upRing:/^u\d+$/.test(sym||'')?'inset 0 0 0 3px var(--ink)':'none',
      onSvg:(e)=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const isSvg=/svg/i.test(f.type)||/\.svg$/i.test(f.name);const isPng=/png/i.test(f.type)||/\.png$/i.test(f.name);if(!isSvg&&!isPng){window.alert('Please pick an SVG (or PNG) file.');return;}if(f.size>400000){window.alert('That file is too big for a symbol (over 400 KB).');return;}const rd=new FileReader();rd.onload=()=>{let url=rd.result;if(isSvg){const txt=String(url);if(!/<svg[\s>]/i.test(txt)){window.alert('That file does not look like an SVG.');return;}url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);}const id='u'+Date.now();const all=Object.assign({},store.get('syms',{}));all[id]=url;try{store.set('syms',all);}catch(x){window.alert('Not enough room on this '+DEVNAME+' to keep that symbol.');return;}this.setState({sym:id});};if(isSvg)rd.readAsText(f);else rd.readAsDataURL(f);},
      save:this._save=()=>{if(!ready)return;if(/^(om|c):/.test(sym||'')){if(this._fetching)return;this._fetching=true;const u=sym.indexOf('om:')===0?'https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/'+sym.slice(3)+'.svg?cors=1':'cards/'+sym.slice(2)+'.svg';fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.text();}).then(txt=>{const id='u'+Date.now();const all=Object.assign({},store.get('syms',{}));all[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);store.set('syms',all);const ib=(this.state||{}).inboxId;if(ib){const d=store.get('inboxDone',[])||[];if(d.indexOf(ib)<0)store.set('inboxDone',d.concat([ib]));}this._fetching=false;this.setState({sym:id},()=>this._save());}).catch(()=>{this._fetching=false;window.alert('Could not get that symbol just now. Check Wi-Fi, then save the card again.');});return;}if(this.props.onAdd)this.props.onAdd({id:sym||'missing',label:word.trim(),cat:cat,type:type,say:(say||'').trim(),url:voice==='rec'?recUrl:voice==='file'?fileUrl:null,sndKind:voice==='rec'||voice==='file'?voice:'',sndName:voice==='rec'?(st.recName||('My recording · '+(()=>{const d=new Date();return String(d.getDate()).padStart(2,'0')+'-'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+'-'+d.getFullYear();})()+(st.recLen?' · '+st.recLen+' s':''))):voice==='file'?(st.fileName||''):'',editOf:this.props.edit||null});if(this.props.edit){if(this.props.onClose)this.props.onClose();}else this.setState({step:'saved'});}
    };
  }
}
Component.tpl = (v, self) => html`<div style="--s05: ${v.tv.s05}; --s06: ${v.tv.s06}; --s07: ${v.tv.s07}; --s08: ${v.tv.s08}; --s25: ${v.tv.s25}; --s08b: ${v.tv.s08b}; --s20: ${v.tv.s20}; --muted2: ${v.tv.muted2}; width: 1133px; height: 744px; position: relative; overflow: hidden; font-family: Futura, 'Futura PT', 'Jost', 'Century Gothic', sans-serif; color: var(--ink)">
<div onClick="${(e)=>{if(e.target===e.currentTarget&&(v.isHold||v.isPin))v.cancel();}}" style="position: absolute; inset: -300px; padding: 300px; box-sizing: border-box; background: var(--scrim); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); z-index: 1; display: flex; align-items: center; justify-content: center">

${(v.isHold)?html`
<div class="pk-rise" role="dialog" aria-label="Grown-ups only" style="width: 440px; box-sizing: border-box; padding: 36px 32px 24px; border-radius: 32px; background: var(--sheet); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center">
<h1 style="margin: 0; font-size: 28px; font-weight: 700">Grown-Ups Only</h1>
<p style="margin: 0 0 8px; font-size: 17px; line-height: 1.4; color: var(--muted)">Hold the lock for 2 seconds. Letting go early does nothing, so little fingers can't get in.</p>
<button onPointerDown="${v.holdStart}" onPointerUp="${v.holdEnd}" onPointerLeave="${v.holdEnd}" onPointerCancel="${v.holdEnd}" aria-label="Hold to unlock" style="width: 132px; height: 132px; border-radius: 66px; position: relative; display: flex; align-items: center; justify-content: center; background: var(--card); box-shadow: 0 1px 0 var(--s06), 0 8px 20px var(--s08); touch-action: none; user-select: none; -webkit-user-select: none">
<svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true" style="position: absolute; left: 0; top: 0"><circle cx="66" cy="66" r="58" style="fill: none; stroke: var(--soft); stroke-width: 8px"></circle><circle cx="66" cy="66" r="58" style="fill: none; stroke: #3D6B4C; stroke-width: 8px; stroke-linecap: round; stroke-dasharray: 364.4; stroke-dashoffset: ${v.ringOffset}; transform: rotate(-90deg); transform-origin: 66px 66px"></circle></svg>
<svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" style="fill: #3D6B4C"></rect><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" style="fill: none; stroke: #3D6B4C; stroke-width: 2.4px; stroke-linecap: round"></path><circle cx="12" cy="15.5" r="1.6" style="fill: var(--card)"></circle></svg>
</button>
<button onClick="${v.cancel}" aria-label="Close" style="width: 56px; height: 56px; margin-top: 6px; border-radius: var(--radius-xl); background: #D9443C; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.18)"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" style="fill: none; stroke: #FFFFFF; stroke-width: 3.2px; stroke-linecap: round"></path></svg></button>
</div>
`:null}

${(v.isPin)?html`
<div class="pk-rise" role="dialog" aria-label="Enter your PIN" style="width: 400px; box-sizing: border-box; padding: 32px 32px 20px; border-radius: 32px; background: var(--sheet); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; align-items: center; gap: 18px">
<h1 style="margin: 0; font-size: 28px; font-weight: 700">${v.pinTitle}</h1>
<div style="display: flex; gap: 16px">
${(v.dots||[]).map((d)=>html`
<div style="width: 18px; height: 18px; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--ink); background: ${d.bg}"></div>
`)}
</div>
<div style="width: 300px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">
${(v.keys||[]).map((k)=>html`
<button onPointerDown="${(e)=>{e.preventDefault();k.tap();}}" aria-label="${k.aria}" style="touch-action: manipulation; -webkit-user-select: none; user-select: none; height: 66px; border-radius: var(--radius-md); background: ${k.bg}; visibility: ${k.vis}; font-size: ${k.fs}; font-weight: 600">${k.label}</button>
`)}
</div>
<button onClick="${v.cancel}" aria-label="Close" style="width: 56px; height: 56px; margin-top: 6px; border-radius: var(--radius-xl); background: #D9443C; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.18)"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" style="fill: none; stroke: #FFFFFF; stroke-width: 3.2px; stroke-linecap: round"></path></svg></button>
</div>
`:null}

${(v.isForm)?html`
<div class="pk-rise" data-kb-sheet role="dialog" aria-label="Add a card" style="width: 980px; height: 684px; box-sizing: border-box; padding: 22px 28px 24px; border-radius: 32px; background: var(--sheet); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 12px">
<h1 style="margin: 0; font-size: 28px; font-weight: 700; flex: 1">${v.formTitle}</h1>
<button onClick="${v.cancel}" aria-label="Close" style="width: 44px; height: 44px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; justify-content: center">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" style="fill: none; stroke: var(--muted); stroke-width: 3px; stroke-linecap: round"></path></svg>
</button>
</div>

<div style="flex: 1; min-height: 0; display: flex; gap: 28px">
<div style="width: 220px; flex: none; display: flex; flex-direction: column; gap: 10px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Preview</span>
<div style="height: 236px; border-radius: var(--radius-lg); background: var(--card); box-shadow: 0 1px 0 var(--s06), 0 8px 20px var(--s07); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 12px; box-sizing: border-box">
<div style="width: 132px; height: 132px; border-radius: 34px; background: ${v.typeTint}; display: flex; align-items: center; justify-content: center; transition: background .2s ease">
${(v.hasSym)?html`
<${Icon} icon=${v.symId} size=${v.previewSize}/>
`:null}
${(v.noSym)?html`
<span style="display: flex; flex-direction: column; align-items: center; gap: 4px; color: var(--ink)"><${Icon} icon="missing" size="72"/><span style="font-size: 13px; color: var(--muted2); text-align: center">No symbol yet</span></span>
`:null}
</div>
<span style="font-size: 22px; font-weight: 600; text-align: center; line-height: 1.15; color: ${v.previewColor}">${v.previewLabel}</span>
</div>
<button onClick="${v.playPreview}" style="height: 48px; border-radius: var(--radius-lg); background: var(--soft); display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 600">
<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill: var(--ink)"></path><path d="M16 8.5a5 5 0 0 1 0 7" style="fill: none; stroke: var(--ink); stroke-width: 2.2px; stroke-linecap: round"></path></svg>
Preview
</button>
<div role="radiogroup" aria-label="Card sound" style="display: flex; flex-direction: column; gap: 6px; margin-top: 4px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Card Sound</span>
${(v.voices||[]).map((v)=>html`
<button role="radio" onClick="${v.pick}" aria-checked="${v.pressed}" style="height: 40px; padding: 0 12px; border-radius: 14px; background: ${v.bg}; box-shadow: ${v.ring}; display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 600; text-align: left">
<span style="width: 18px; height: 18px; flex: none; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--ink); display: flex; align-items: center; justify-content: center"><span style="width: 8px; height: 8px; border-radius: 4px; background: var(--ink); opacity: ${v.dot}"></span></span>
${v.label}
</button>
`)}
</div>
</div>

<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<div data-kb-field="Word on the Card" style="display: flex; flex-direction: column; gap: 6px">
<label for="ac-word" style="font-size: 14px; font-weight: 600; color: var(--muted)">Word on the Card</label>
<input id="ac-word" enterkeyhint="done" value="${v.word}" onInput="${v.onWord}" placeholder="type a word, like car or mochi" autocomplete="off" style="height: 52px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 20px"/>
</div>

<div data-kb-show style="display: flex; flex-direction: column; gap: 6px">
<div style="position: relative; display: flex; align-items: center; gap: 10px; height: 34px"><span style="flex: 1; font-size: 14px; font-weight: 600; color: var(--muted)">Symbol <span style="font-weight: 500">· Search 2,000+ OpenMoji symbols</span></span><span data-kb-field="Search Symbols" style="position: relative; display: flex; align-items: center"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="position: absolute; left: 11px"><circle cx="10.5" cy="10.5" r="6.5" style="fill: none; stroke: var(--muted2); stroke-width: 2.4px"></circle><path d="M15.5 15.5L20 20" style="fill: none; stroke: var(--muted2); stroke-width: 2.4px; stroke-linecap: round"></path></svg><input id="ac-sym" enterkeyhint="search" value="${v.sqVal}" onInput="${v.onSq}" placeholder="Search symbols" aria-label="Search symbols" autocomplete="off" style="width: 230px; height: 34px; box-sizing: border-box; border-radius: 17px; border: 2px solid var(--line); background: var(--card); padding: 0 12px 0 32px; font-size: 15px"/></span><span onClick="${v.askTap}" aria-hidden="${v.askOpen?'false':'true'}" style="position: absolute; right: 0; top: 40px; z-index: 6; width: 400px; box-sizing: border-box; padding: 14px 16px; border-radius: var(--radius-sm); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 14px; line-height: 1.45; opacity: ${v.askOp}; visibility: ${v.askVis}; transform: translateY(${v.askY}); transition: opacity .18s ease, transform .18s ease, visibility .18s"><b>Not finding it? Ask Claude.</b> In your Peck & Say project, say something like “make a swing card for the Play tab.” Claude draws it in the OpenMoji style for your OK. After Check for Updates in Settings, it waits here under <b>From Claude</b>, ready to add.</span></div>
<div style="height: 92px; display: flex; gap: 10px; overflow-x: auto; align-items: center; padding: 2px">
${(v.inbox||[]).map((r)=>html`<button onClick="${r.pick}" aria-label="${r.name}, from Claude" aria-pressed="${r.pressed}" style="position: relative; width: 84px; height: 84px; flex: none; border-radius: var(--radius-md); background: var(--card); box-shadow: ${r.ring}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px"><span style="position: absolute; top: 5px; right: 5px; height: 16px; padding: 0 6px; border-radius: 8px; background: #3D6B4C; color: #FFFFFF; font-size: 9px; font-weight: 700; letter-spacing: .05em; display: flex; align-items: center">NEW</span><${Icon} icon=${r.id} size=${v.tileSize}/><span style="max-width: 76px; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${r.name}</span></button>`)}
${(v.results||[]).map((r)=>html`
<button onClick="${r.pick}" aria-label="${r.name}" aria-pressed="${r.pressed}" style="width: 84px; height: 84px; flex: none; border-radius: var(--radius-md); background: var(--card); box-shadow: ${r.ring}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">
<${Icon} icon=${r.id} size=${v.tileSize}/>
<span style="max-width: 76px; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${r.name}</span>
</button>
`)}
${(v.noQuery)?html`
<span style="font-size: 15px; color: var(--muted2); padding: 0 8px; flex: none">Start typing to see matching symbols.</span>
`:null}
${(v.noMatch)?html`
<span style="font-size: 15px; color: var(--muted2); padding: 0 8px; flex: none">No symbol for that word yet.</span>
`:null}
<label aria-label="Upload your own SVG symbol" style="cursor: pointer; box-shadow: ${v.upRing}; width: 84px; height: 84px; flex: none; box-sizing: border-box; border-radius: var(--radius-md); border: 2px dashed var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 12px; color: var(--muted)">
<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M5 19h14" style="fill: none; stroke: var(--muted2); stroke-width: 2.2px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
${v.upLabel}
<input type="file" onChange="${v.onSvg}" style="display: none"/>
</label>
<button onClick="${v.askTap}" aria-label="Ask Claude to draw a symbol" aria-expanded="${v.askOpen?'true':'false'}" style="width: 84px; height: 84px; flex: none; box-sizing: border-box; border-radius: var(--radius-md); border: 2px dashed var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 12px; color: var(--muted)"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" style="fill: none; stroke: var(--muted2); stroke-width: 2px; stroke-linejoin: round"></path><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" style="fill: var(--muted2)"></path></svg>Ask Claude</button>
</div>
</div>

<div style="display: flex; flex-direction: column; gap: 6px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Category</span>
<div style="display: flex; flex-wrap: wrap; gap: 8px">
${(v.cats||[]).map((c)=>html`
<button onClick="${c.pick}" aria-pressed="${c.pressed}" style="height: 40px; padding: 0 15px; border-radius: var(--radius-md); background: ${c.bg}; color: ${c.fg}; font-size: 15px; font-weight: 600">${c.label}</button>
`)}
</div>
</div>

<div style="display: flex; flex-direction: column; gap: 6px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Word Type <span style="font-weight: 500">· Sets the card color</span></span>
<div style="display: flex; flex-wrap: wrap; gap: 8px">
${(v.types||[]).map((ty)=>html`
<button onClick="${ty.pick}" aria-pressed="${ty.pressed}" style="height: 40px; padding: 0 12px 0 7px; border-radius: var(--radius-md); background: ${ty.bg}; box-shadow: ${ty.ring}; display: flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 600">
<span style="width: 22px; height: 22px; border-radius: 11px; background: ${ty.tint}; box-shadow: inset 0 0 0 1px var(--s08b)"></span>
${ty.label}
</button>
`)}
</div>
</div>

${(v.isTts)?html`
<div data-kb-field="What It Says" style="display: flex; flex-direction: column; gap: 6px">
<label for="ac-say" style="font-size: 14px; font-weight: 600; color: var(--muted)">What It Says <span style="font-weight: 500">· Spell it how it sounds if the voice gets it wrong</span></label>
<input id="ac-say" enterkeyhint="done" value="${v.sayText}" onInput="${v.onSay}" placeholder="${v.sayPlaceholder}" autocomplete="off" style="height: 52px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 20px"/>
<span style="font-size: 13px; color: var(--muted2)">${v.ttsNote}</span>
</div>
`:null}

${(v.isRec)?html`
<div style="display: flex; flex-direction: column; gap: 6px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Your Recording <span style="font-weight: 500">· Say the word once, up to 5 seconds. The card plays it; sentences use the voice engine.</span></span>
<div style="height: 64px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 8px 0 8px; display: flex; align-items: center; gap: 12px">
<button onClick="${v.recTap}" aria-label="${v.recAria}" style="width: 48px; height: 48px; flex: none; border-radius: var(--radius-lg); background: #E5534B; display: flex; align-items: center; justify-content: center">
<span style="width: ${v.recIconSize}; height: ${v.recIconSize}; border-radius: ${v.recIconRadius}; background: var(--card)"></span>
</button>
<span style="flex: 1; font-size: 17px; color: ${v.recColor}">${v.recStatus}</span>
${(v.hasRec)?html`
<button onClick="${v.recPlay}" style="height: 44px; flex: none; padding: 0 16px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" style="fill: var(--ink)"></path></svg>Play</button>
`:null}
</div>
</div>
`:null}

${(v.isFile)?html`
<div style="display: flex; flex-direction: column; gap: 6px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Sound File <span style="font-weight: 500">· MP3, M4A or WAV. The card plays it; sentences use the voice engine.</span></span>
<div style="height: 64px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 8px; display: flex; align-items: center; gap: 12px">
<label style="height: 48px; padding: 0 18px; flex: none; border-radius: var(--radius-lg); background: var(--soft); display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; cursor: pointer">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M5 19h14" style="fill: none; stroke: var(--ink); stroke-width: 2.4px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
Choose File
<input type="file" onChange="${v.onFile}" style="display: none"/>
</label>
<span style="flex: 1; min-width: 0; font-size: 17px; color: ${v.fileColor}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${v.fileStatus}</span>
${(v.hasFile)?html`<button onClick="${v.filePlay}" style="height: 44px; flex: none; padding: 0 16px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" style="fill: var(--ink)"></path></svg>Play</button>`:null}
</div>
</div>
`:null}

<div style="flex: 1"></div>
<div style="display: flex; justify-content: flex-end; align-items: center; gap: 12px">
<button onClick="${v.cancel}" style="height: 52px; padding: 0 22px; font-size: 18px; color: var(--muted)">Cancel</button>
<button onClick="${v.save}" aria-disabled="${v.saveDisabled}" style="height: 56px; padding: 0 32px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; font-size: 20px; font-weight: 700; opacity: ${v.saveOpacity}">Save Card</button>
</div>
</div>
</div>
</div>
`:null}

${(v.isSaved)?html`
<div class="pk-rise" role="dialog" aria-label="Card added" style="width: 420px; box-sizing: border-box; padding: 32px; border-radius: 32px; background: var(--sheet); box-shadow: 0 24px 60px var(--s25); display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center">
<div style="width: 140px; height: 140px; border-radius: 36px; background: ${v.typeTint}; display: flex; align-items: center; justify-content: center">
<${Icon} icon=${v.symId} size=${v.previewSize}/>
</div>
<h1 style="margin: 0; font-size: 26px; font-weight: 700">Card Added</h1>
<p style="margin: 0; font-size: 17px; line-height: 1.4; color: var(--muted)">“${v.word}” is now at the end of ${v.catLabel}.</p>
<button onClick="${v.cancel}" style="height: 56px; padding: 0 36px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; font-size: 20px; font-weight: 700">Done</button>
</div>
`:null}

</div>
</div>`;
export default Component;
