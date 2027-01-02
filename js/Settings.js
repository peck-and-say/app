import { html, DCLogic, store, audio, speak, play } from './dc.js';
import { makeBackup, shareBackup, readBackup, applyBackup, dayLabel } from './backup.js';
import { showBusy, hideBusy } from './busy.js';
import * as KK from './kokoro.js';
import { OSV, DEVNAME, DEVSETTINGS } from './dc.js';
import { BUILD, VERSION, RELEASED } from './version.js';
import { fixWords, play as playFile } from './dc.js';
const SECTIONS=[['voice','Voice','#3D6B4C'],['look','Appearance','#E0B730'],['board','Board','#E8893A'],['lock','Grown-Up Lock','#D9483D'],['backup','Backup','#4F8FD9']];
class Component extends DCLogic {
  componentDidMount(){
    this._up=()=>this.forceUpdate();window.addEventListener('pk-update',this._up);this._kset=(e)=>this.setState(e.detail||{});window.addEventListener('pk-kset',this._kset);this._ks=KK.onStatus(()=>this.forceUpdate());
    const load=()=>{try{const s=window.speechSynthesis;if(!s)return;const vs=s.getVoices()||[];this.setState({voiceList:vs.map(v=>({name:v.name,lang:v.lang,uri:v.voiceURI,local:v.localService,def:!!v.default}))});}catch(e){}};
    load();
    try{if(window.speechSynthesis){this._vc=load;window.speechSynthesis.addEventListener('voiceschanged',load);}}catch(e){}
  }
  componentWillUnmount(){window.removeEventListener('pk-update',this._up);window.removeEventListener('pk-kset',this._kset);if(this._ks)this._ks();try{if(this._vc)window.speechSynthesis.removeEventListener('voiceschanged',this._vc);}catch(e){}}
  speak(text,uri){
    try{const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(text);const st=this.state||{};
      u.rate=st.rate||0.5;u.pitch=st.pitch||1;const id=uri||st.voice;
      if(id){const v=(s.getVoices()||[]).find(x=>x.voiceURI===id);if(v){u.voice=v;u.lang=v.lang;}}
      s.speak(u);}catch(e){}
  }
  kRemake(eng){clearTimeout(this._kp);if(eng!=='kokoro'||!KK.downloaded())return;this._kp=setTimeout(()=>{if(this.props.onSet)this.props.onSet('kokoroPrepare',true);},1500);}
  init(key){const p=this.props||{};const m={theme:p.themeVal,font:p.fontVal,pal:p.palVal};return m[key];}
  seg(key,opts,def){const st=this.state||{};const ini=this.init(key);const cur=st[key]!=null?st[key]:(ini!=null?ini:def);return opts.map(o=>({label:o[1],pressed:o[0]===cur?'true':'false',bg:o[0]===cur?'var(--ink)':'var(--card)',fg:o[0]===cur?'var(--inv)':'var(--ink)',pick:()=>{const p={};p[key]=o[0];this.setState(p);if(this.props.onSet)this.props.onSet(key,o[0]);}}));}
  renderVals() {
    const st=this.state||{};
    const sec=st.sec||'voice';
    const sample=st.sample==null?'I want mochi':st.sample;
    const rate=st.rate||0.5,pitch=st.pitch||1;
    const VQ=(v)=>{const s=(v.name||'')+' '+(v.uri||'');return /premium/i.test(s)?'premium':/enhanced/i.test(s)?'enhanced':'';};const NOV=/^(Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Pipe Organ)\b/i;const seen={};const all=(st.voiceList||[]).filter(v=>/^en/i.test(v.lang)&&!NOV.test(v.name)).filter(v=>{const k=v.name+'|'+v.lang+'|'+VQ(v);if(seen[k])return false;seen[k]=1;return true;});
    all.sort((a,b)=>{const q=(v)=>VQ(v)==='premium'?0:VQ(v)==='enhanced'?1:2;return q(a)-q(b)||a.name.localeCompare(b.name);});
    const sel=(st.voice&&all.some(v=>v.uri===st.voice))?st.voice:null;
    const showStd=!!(st.stdVoices!=null?st.stdVoices:(this.init('stdVoices')||sel));const voices=[{feat:true,name:OSV==='iOS'?'Siri Voice':OSV+' Default',lang:OSV==='iOS'?'Plays the voice set in '+DEVSETTINGS+' › Accessibility › Read & Speak':'Your system voice',good:false,badge:'',pressed:sel?'false':'true',dot:sel?'var(--card)':'var(--ink)',ring:sel?'0 1px 0 var(--s06)':'inset 0 0 0 3px var(--ink)',pick:()=>{this.setState({voice:''});this.speak(sample,'none');}}].concat((showStd?all:[]).map(v=>{const on=v.uri===sel;const prem=VQ(v)==='premium',enh=VQ(v)==='enhanced';return {name:v.name.replace(/\s*\((Premium|Enhanced)\)/i,''),lang:v.lang,good:prem||enh,badge:prem?'premium':'enhanced',pressed:on?'true':'false',dot:on?'var(--ink)':'var(--card)',ring:on?'inset 0 0 0 3px var(--ink)':'0 1px 0 var(--s06)',pick:()=>{this.setState({voice:v.uri});this.speak(sample,v.uri);}};}));
    const nav=SECTIONS.map(s=>{const on=s[0]===sec;return {label:s[1],dot:s[2],current:on?'page':'false',bg:on?'var(--card)':'transparent',shadow:on?'0 1px 0 var(--s06), 0 6px 16px var(--s06)':'none',weight:on?700:500,pick:()=>this.setState({sec:s[0]})};});
    const sw=(key,label,hint,def)=>{const ini=this.init(key);const on=st[key]!=null?st[key]:(ini!=null?ini:def);return {label:label,hint:hint,checked:on?'true':'false',track:on?'#3D6B4C':'var(--line)',side:on?'flex-end':'flex-start',toggle:()=>{const p={};p[key]=!on;this.setState(p);if(this.props.onSet)this.props.onSet(key,!on);}};};
    const fid=st.font||this.init('font')||'geo';
    const eng=st.engine||'system';const ks=KK.status;const kDone=KK.downloaded();
    // A device that can't run Kokoro (Safari before 16.4) gets a short note instead of the download, and Speed and Pitch set the built-in voice it uses.
    const kNo=!KK.supported,kOn=eng==='kokoro'&&!kNo;
    const kNeeds='Requires '+(DEVNAME==='iPad'?'iPadOS 16.4':DEVNAME==='iPhone'?'iOS 16.4':OSV==='macOS'?'Safari 16.4':'a newer browser')+(DEVNAME==='device'&&OSV!=='macOS'?'.':' or later.');const kv=st.kvoice||'Heart';
    const NV={kokoro:[['Heart','American',1],['Bella','American',1],['Eric','American',1],['Liam','American',1],['Nicole','American'],['Sarah','American'],['Michael','American'],['Adam','American'],['Emma','British'],['Isabella','British'],['George','British']],piper:[['Amy','American'],['Lessac','American'],['Ryan','American'],['Alba','British'],['Alan','British'],['Jenny','British']]};
    return {
      tv:(this.props.themeDark)?{'ink': '#EEF1F6', 'inv': '#1F2A42', 'muted': '#B4BDD0', 'faint': '#8E99B2', 'sheet': '#2A3753', 'bg': '#1F2A42', 'soft': '#3A4867', 'line': '#4A5A7A', 'card': '#34425F', 's05': 'transparent', 's06': 'transparent', 's07': 'transparent', 's08': 'transparent', 's25': 'transparent', 's08b': 'transparent', 's20': 'transparent', 'muted2': '#A3ADC2'}:{'ink': '#2D2A27', 'inv': '#FFFFFF', 'muted': '#615C56', 'faint': '#8B867F', 'sheet': '#F8F6F3', 'bg': '#EDEAE5', 'soft': '#EEEBE6', 'line': '#D9D4CC', 'card': '#FFFFFF', 's05': 'rgba(40,30,20,0.05)', 's06': 'rgba(40,30,20,0.06)', 's07': 'rgba(40,30,20,0.07)', 's08': 'rgba(40,30,20,0.08)', 's25': 'rgba(40,30,20,0.25)', 's08b': 'rgba(0,0,0,0.08)', 's20': 'rgba(0,0,0,0.2)', 'muted2': '#67625C'},
      back:()=>{if(this.props.onBack)this.props.onBack();},
      build:BUILD,noUpdate:!window.PK_UPDATE,checkLabel:st.chk==='busy'?'Checking…':st.chk==='none'?'Up to Date · Check Again':'Check for Updates',
      checkUpdate:()=>{this.setState({chk:'busy'});const c=window.PK_CHECK?window.PK_CHECK():Promise.resolve();Promise.resolve(c).catch(()=>{}).then(()=>setTimeout(()=>{if(!window.PK_UPDATE)this.setState({chk:'none'});},3500));},
      redInk:this.props.themeDark?'#F4A79E':'#8E2A22',redSoft:this.props.themeDark?'#5A3440':'#F7D0CB',greenInk:this.props.themeDark?'#8FD3A3':'#2F6E44',
      resets:[['board','Reset Board','Brings back the starting cards. Removes the cards, recordings and sounds you added. Settings and PIN stay.'],['settings','Reset Settings','Voice, speed, look, lock timing and other settings go back to their defaults. Cards and PIN stay.'],['all','Reset All','Everything back to day one: cards, sounds, settings, and the PIN (1234). Kokoro has to be turned on again.']].map(x=>{const r=st.reset||'';return {title:x[1],note:x[2],idle:r!==x[0]+'-ask'&&r!==x[0]+'-done',asking:r===x[0]+'-ask',done:r===x[0]+'-done',ask:()=>this.setState({reset:x[0]+'-ask'}),go:()=>{if(x[0]==='board'){this.setState({reset:'board-done'});if(this.props.onSet)this.props.onSet('factory',true);}else if(x[0]==='settings'){const ns={reset:'settings-done',theme:null,pal:null,font:null,adv:null};['voice','rate','pitch','engine','kvoice','hold','strip','addMode','starter','size','sample'].forEach(k=>{ns[k]=undefined;});store.remove('settings');this.setState(ns);const os=this.props.onSet;if(os){os('theme','light');os('pal','tier');os('font','geo');os('adv',false);os('strip');os('addMode');os('hold');}}else{store.keys().forEach(k=>store.remove(k));audio.clear().catch(()=>{}).then(()=>location.reload());}}};}),
      updateReady:!!window.PK_UPDATE,applyUpdate:()=>{try{sessionStorage.setItem('pk-after-update',String(Date.now()));}catch(e){}if(window.PK_UPDATE)window.PK_UPDATE();},
      pinNote:store.get('pin')?'Set':'1234 until you change it',
      changePin:()=>this.setState({pinStep:'new',pinA:'',pinIn:'',pinErr:false}),pinCancel:()=>this.setState({pinStep:null,pinIn:''}),pinOn:!!st.pinStep,
      pinHead:st.pinStep==='again'?'Type It Again':'Choose a New PIN',pinSub:st.pinErr?'Those didn\'t match. Try again.':'4 digits, for the grown-up lock',
      pinDots:[0,1,2,3].map(i=>({bg:i<(st.pinIn||'').length?'var(--ink)':'transparent'})),
      pinKeys:['1','2','3','4','5','6','7','8','9','','0','del'].map(d=>({label:d==='del'?'Delete':d,aria:d==='del'?'Delete':d,vis:d===''?'hidden':'visible',bg:d==='del'?'transparent':'var(--card)',fs:d==='del'?'16px':'28px',tap:()=>{let s0={};this.setState(s=>{s0=s;return null;});const cur=s0.pinIn||'';if(d==='')return;if(d==='del'){this.setState({pinIn:cur.slice(0,-1)});return;}if(cur.length>=4)return;const nx=cur+d;this.setState({pinIn:nx,pinErr:false});if(nx.length<4)return;clearTimeout(this._pn);this._pn=setTimeout(()=>{if(s0.pinStep==='new')this.setState({pinStep:'again',pinA:nx,pinIn:''});else if(nx===s0.pinA){store.set('pin',nx);this.setState({pinStep:null,pinIn:'',pinA:''});}else this.setState({pinStep:'new',pinIn:'',pinA:'',pinErr:true});},250);}})),
      saveBackup:()=>{const after=(r)=>{this.setState({bk:r==='saved'?{phase:'saved'}:r==='cancel'?null:{phase:'ready',file:this._bkFile}});};
        showBusy('Saving Backup','Packing your cards and sounds.',0.02);
        makeBackup((i,n)=>showBusy('Saving Backup','Packing sound '+i+' of '+n+'.',i/n)).then(f=>{this._bkFile=f;hideBusy();return shareBackup(f);}).then(after).catch(e=>{hideBusy();this.setState({bk:{phase:'err',msg:'The backup couldn’t be saved. '+((e&&e.message)||'')}});});},
      shareReady:()=>{const f=this._bkFile;if(!f)return;shareBackup(f).then(r=>this.setState({bk:r==='saved'?{phase:'saved'}:r==='cancel'?{phase:'ready'}:{phase:'ready'}})).catch(e=>this.setState({bk:{phase:'err',msg:'The backup couldn’t be saved. '+((e&&e.message)||'')}}));},
      restoreBackup:(e)=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
        showBusy('Checking Backup','Reading the file. Nothing on this '+DEVNAME+' changes yet.',0.02);
        readBackup(f,(i,n)=>showBusy('Checking Backup','Checking sound '+i+' of '+n+'.',i/n)).then(b=>{hideBusy();this._bkData=b;this.setState({bk:{phase:'ask',note:(b.saved?'Saved '+dayLabel(b.saved)+' · ':'')+b.sounds+(b.sounds===1?' sound':' sounds')}});}).catch(x=>{hideBusy();this.setState({bk:{phase:'err',msg:(x&&x.message)||'That file couldn’t be read.'}});});},
      restoreGo:()=>{const b=this._bkData;if(!b)return;showBusy('Restoring Backup','Putting your cards and sounds back.',0.02);
        applyBackup(b,(i,n)=>showBusy('Restoring Backup','Restoring sound '+i+' of '+n+'.',i/n)).then(()=>{showBusy('Restoring Backup','Done. Restarting Peck & Say.',1);setTimeout(()=>location.reload(),600);}).catch(x=>{hideBusy();this.setState({bk:{phase:'err',msg:'Restore stopped: '+((x&&x.message)||'')+' Try the same file again.'}});});},
      bkCancel:()=>{this._bkData=null;this.setState({bk:null});},
      bkReady:!!(st.bk&&st.bk.phase==='ready'),bkSaved:!!(st.bk&&st.bk.phase==='saved'),bkAsk:!!(st.bk&&st.bk.phase==='ask'),bkErr:!!(st.bk&&st.bk.phase==='err'),
      bkNote:(st.bk&&st.bk.note)||'',bkMsg:(st.bk&&st.bk.msg)||'',
      backupNote:store.get('lastBackup')?('Last backup: '+dayLabel(store.get('lastBackup'))):'No backup yet',
      wowStatus:(st.wowName||this.props.wowName)?('Plays '+(st.wowName||this.props.wowName)+' · test it on the feelings tab'):'Plays the built-in Anime WOW · choose a file to replace it',
      onWowFile:(e)=>{const f=e.target.files&&e.target.files[0];if(!f)return;const url=URL.createObjectURL(f);this.setState({wowName:f.name});if(this.props.onSet){this.props.onSet('wowAudio',url);this.props.onSet('wowName',f.name);}play(url).catch(x=>{if(x&&x.name==='NotSupportedError')window.alert('That file could not be played on this '+DEVNAME+'. MP3, M4A and WAV files work.');});},
      nav:nav,
      segEngine:this.seg('engine',[['system',OSV+' Voices'],['kokoro','Kokoro']],'system'),
      isSystem:eng==='system',isNeural:eng!=='system',
      engineName:eng==='piper'?'Piper':'Kokoro',
      engineBlurb:eng==='piper'?'A lighter neural voice that suits older devices.':'Natural-sounding neural voices, clearly smoother than the built-in ones.',
      neuralVoices:(NV[eng]||[]).map(v=>{const on=v[0]===kv;return {hear:(e)=>{if(e)e.stopPropagation();try{window.speechSynthesis&&window.speechSynthesis.cancel();}catch(x){}KK.stopNow();playFile('voices/'+v[0].toLowerCase()+'.m4a').catch(()=>{});},name:v[0],accent:v[1],rec:!!v[2],pressed:on?'true':'false',dot:on?'var(--ink)':'var(--card)',ring:on?'inset 0 0 0 3px var(--ink)':'0 1px 0 var(--s06)',op:kDone?1:0.55,pick:()=>{this.setState({kvoice:v[0]});if(!kDone)return;KK.say(st.sample==null?'I want mochi':st.sample,KK.VOICES[v[0]]);if(v[0]!==kv&&this.props.onSet)setTimeout(()=>this.props.onSet('kokoroPrepare',true),2500);}};}),
      kDownload:()=>{if(kDone){if(this.props.onSet)this.props.onSet('kokoroPrepare',true);return;}KK.load(true).then(()=>{this.forceUpdate();if(this.props.onSet)this.props.onSet('kokoroPrepare',true);}).catch(()=>{});},
      kInfoOpen:!!st.kinfo,kInfoHidden:st.kinfo?'false':'true',kInfoOp:st.kinfo?1:0,kInfoVis:st.kinfo?'visible':'hidden',kInfoY:st.kinfo?'0':'6px',kInfo:()=>this.setState({kinfo:!st.kinfo}),
      kBusy:ks.phase==='loading'||ks.phase==='preparing',
      kLabel:ks.phase==='loading'?('Downloading '+ks.pct+'%'):ks.phase==='preparing'?('Making Sounds '+ks.done+'/'+ks.total):kDone?'Remake Sounds':'Download Kokoro',
      kBtnBg:kDone&&ks.phase!=='loading'&&ks.phase!=='preparing'?'var(--card)':'#3D6B4C',kBtnFg:kDone&&ks.phase!=='loading'&&ks.phase!=='preparing'?'var(--ink)':'#FFFFFF',
      kNo:kNo,kNote:kNo?kNeeds:ks.phase==='error'?('Download stopped: '+ks.error+'. Check Wi-Fi, then download again.'):ks.phase==='loading'?'Keep this screen open until it finishes.':ks.phase==='preparing'?'Making a sound for every card.':kDone?('Downloaded · Voice: '+kv+' · Letters and numbers use the '+OSV+' voice.'):'',isVoice:sec==='voice',isLook:sec==='look',isBoard:sec==='board',isLock:sec==='lock',isBackup:sec==='backup',
      editCards:()=>{if(this.props.onSet)this.props.onSet('edit',true);},
      resetIdle:!(this.state&&this.state.reset),resetAsking:(this.state&&this.state.reset)==='ask',resetDone:(this.state&&this.state.reset)==='done',
      resetAsk:()=>this.setState({reset:'ask'}),resetCancel:()=>this.setState({reset:null}),resetDo:()=>{this.setState({reset:'done'});if(this.props.onSet)this.props.onSet('factory',true);},
      sampleHas:!!sample,keepFocus:(e)=>e.preventDefault(),sampleClear:()=>{this.setState({sample:''});const i=document.getElementById('st-sample');if(i)i.focus();},sampleBlur:(e)=>{if(!(e.target.value||'').trim())this.setState({sample:'I want mochi'});},
      sample:sample,onSample:(e)=>this.setState({sample:e.target.value}),playSample:()=>{if(eng==='kokoro'&&kDone){this.setState({saying:true});KK.say(sample,KK.VOICES[kv]).then(ok=>{this.setState({saying:false});if(!ok)window.alert('Kokoro could not say that just now. Try again, or switch to '+OSV+' voices.');});}else this.speak(fixWords(sample));},hearLabel:st.saying?'Making…':'Hear It',
      // iOS voices and Kokoro keep their own Speed and Pitch (Ross, 14-Dec-2026): rate/pitch for iOS, krate/kpitch for Kokoro.
      rate:(kOn?(st.krate||0.5):rate),pitch:(kOn?(st.kpitch||1):pitch),rateLabel:(kOn?(st.krate||0.5):rate).toFixed(2)+'×',pitchLabel:(kOn?(st.kpitch||1):pitch).toFixed(2),
      onRate:(e)=>{const x=parseFloat(e.target.value);this.setState(kOn?{krate:x}:{rate:x});this.kRemake(eng);},onPitch:(e)=>{const x=parseFloat(e.target.value);this.setState(kOn?{kpitch:x}:{pitch:x});this.kRemake(eng);},
      kWarn:eng==='kokoro'&&kDone,kWarnOpen:!!st.kWarnOpen,kWarnTap:()=>this.setState({kWarnOpen:!st.kWarnOpen}),voices:voices,noVoices:showStd&&voices.length<=1,voiceCount:all.length,showStd:showStd,stdTrack:showStd?'#3D6B4C':'var(--line)',stdSide:showStd?'flex-end':'flex-start',stdToggle:()=>{const on=!showStd;this.setState({stdVoices:on});if(this.props.onSet)this.props.onSet('stdVoices',on);},
      segTheme:this.seg('theme',[['light','Light'],['dark','Dark'],['auto','Follow System']],'light'),
      segFont:this.seg('font',[['geo','Geometric'],['round','Rounded'],['friendly','Friendly']],'geo'),
      palSw:(()=>{const PS={tier:{light:{fill:{noun:'#E1E3E8',verb:'#CDEDC7',desc:'#CCE0F8',soc:'#E0D3F7',imp:'#F8CFCA',pron:'#F8E08C'},edge:{noun:'#7E8594',verb:'#3E9B4F',desc:'#3D7BD0',soc:'#8456D1',imp:'#CC4A42',pron:'#A27606'}},dark:{fill:{noun:'#596277',verb:'#2E7A47',desc:'#2F63B5',soc:'#6A44B5',imp:'#AE3A37',pron:'#D9A62A'},edge:{noun:'#9AA3B5',verb:'#6FD08A',desc:'#7FB1FF',soc:'#B794FF',imp:'#FF8A80',pron:'#FFE08A'}}},classic:{light:{fill:{noun:'#F3E3D3',verb:'#D3EDCB',desc:'#CFE1F8',soc:'#EED4EE',imp:'#F8CCC6',pron:'#FCE29A'}},dark:{fill:{noun:'#D2B9A2',verb:'#ABD3A0',desc:'#A6C2EA',soc:'#D6AEDC',imp:'#E6A096',pron:'#EBC970'}}}};const pid=(st.pal||this.init('pal')||'tier')==='classic'?'classic':'tier';const P=PS[pid][this.props.themeDark?'dark':'light'];return [['noun','things'],['verb','actions'],['desc','describing'],['soc','social'],['imp','important'],['pron','I want']].map(k=>({name:k[1],fill:P.fill[k[0]],ring:P.edge?('inset 0 0 0 2px '+P.edge[k[0]]):'inset 0 0 0 1px rgba(0,0,0,.08)'}));})(),
      segPal:this.seg('pal',[['tier','Bright'],['classic','Classic']],'tier'),
      fontSample:{geo:"Futura, 'Futura PT', 'Jost', sans-serif",round:"'Nunito', system-ui, sans-serif",friendly:"'Fredoka', 'Nunito', system-ui, sans-serif"}[fid],sampleW:fid==='round'?800:600,
      fontNote:{geo:'Geometric uses Futura, with the simple “a” and “g” children learn to write.',round:'Rounded uses Nunito in extra bold: soft ends, sturdy strokes, easy to read from a distance.',friendly:'Friendly uses Fredoka: round and bouncy, like a picture book.'}[fid],
      segSize:this.seg('size',[['big','8 Big Cards'],['medium','15 Medium Cards']],'big'),
      segStrip:this.seg('strip',[['3','3 Cards'],['4','4 Cards'],['5','5 Cards']],'3'),segAdd:this.seg('addMode',[['tap','Tap or Drag'],['drag','Drag Only']],'tap'),
      segHold:this.seg('hold',[['1','1 Second'],['2','2 Seconds'],['3','3 Seconds']],'2'),
      switches:[sw('peck','Peck Panel','Shows the Peck | Say switch: animals, ABC 123 and colors to name. Off keeps the app on Say.',true),sw('starter','Reset Starter on Each Tab','Opens with “I want”, and “I feel” on feelings. A removed starter stays off.',true)]
    };
  }
}
Component.tpl = (v, self) => html`<div data-kb-sheet style="--s05: ${v.tv.s05}; --s06: ${v.tv.s06}; --s07: ${v.tv.s07}; --s08: ${v.tv.s08}; --s25: ${v.tv.s25}; --s08b: ${v.tv.s08b}; --s20: ${v.tv.s20}; --muted2: ${v.tv.muted2}; width: 1133px; height: 744px; box-sizing: border-box; padding: 24px; display: flex; gap: 20px; background: var(--bg); font-family: Futura, 'Futura PT', 'Jost', 'Century Gothic', sans-serif; color: var(--ink); overflow: hidden">

<nav aria-label="Settings sections" style="width: 250px; flex: none; display: flex; flex-direction: column; gap: 6px">
<button onClick="${v.back}" style="height: 44px; align-self: flex-start; padding: 0 16px 0 10px; border-radius: 22px; background: var(--soft); display: flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 600; color: var(--muted)">
<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" style="fill: none; stroke: var(--muted); stroke-width: 2.6px; stroke-linecap: round; stroke-linejoin: round"></path></svg>
Back to Board
</button>
<h1 style="margin: 14px 0 10px 6px; font-size: 32px; font-weight: 700">Settings</h1>
${(v.nav||[]).map((n)=>html`
<button onClick="${n.pick}" aria-current="${n.current}" style="height: 56px; border-radius: var(--radius-md); background: ${n.bg}; box-shadow: ${n.shadow}; display: flex; align-items: center; gap: 12px; padding: 0 16px; font-size: 18px; font-weight: ${n.weight}; text-align: left">
<span style="width: 10px; height: 10px; border-radius: 5px; background: ${n.dot}"></span>
${n.label}
</button>
`)}
<div style="flex: 1"></div>
<p style="margin: 0 6px; font-size: 13px; line-height: 1.45; color: var(--muted2)">Only reachable through the grown-up lock. Changes save on this ${DEVNAME} right away.</p>
<div style="margin: 4px 6px 0; padding-top: 12px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; font-size: 13px; color: var(--muted2)">
<span style="font-size: 14px; font-weight: 600; color: var(--ink)"><span onClick=${()=>self.setState({showFp:!(self.state||{}).showFp})} style="cursor: pointer">Version ${VERSION}${(self.state||{}).showFp?html`<span style="font-weight: 500; color: var(--muted)"> · ${v.build}</span>`:null}</span></span>
<span>Released ${RELEASED}</span>
<span>Symbols: OpenMoji, CC BY-SA 4.0</span>
${(v.noUpdate)?html`<button onClick="${v.checkUpdate}" style="margin-top: 8px; align-self: stretch; height: 40px; padding: 0 14px; border-radius: var(--radius-md); background: var(--card); color: var(--ink); font-size: 13px; font-weight: 600">${v.checkLabel}</button>`:null}${(v.updateReady)?html`<button onClick="${v.applyUpdate}" style="margin-top: 8px; align-self: stretch; height: 40px; padding: 0 16px; border-radius: var(--radius-md); background: #3D6B4C; color: #FFFFFF; font-size: 14px; font-weight: 700">Install Update</button>`:null}
</div>
</nav>

<main style="flex: 1; min-width: 0; box-sizing: border-box; padding: 26px 30px; border-radius: var(--radius-xl); background: var(--sheet); box-shadow: 0 1px 0 var(--s05); display: flex; flex-direction: column; gap: 18px; overflow: hidden">

${(v.isVoice)?html`
<div style="display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; align-items: center; gap: 12px">
<h2 style="margin: 0; font-size: 26px; font-weight: 700; flex: 1">Voice</h2>
<span style="font-size: 13px; font-weight: 600; color: var(--muted2)">Engine</span>
${(v.segEngine||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 36px; padding: 0 14px; border-radius: var(--radius-md); background: ${o.bg}; color: ${o.fg}; font-size: 14px; font-weight: 600">${o.label}</button>
`)}
</div>
${(v.isSystem)?html``:null}
</div>
${(v.isNeural)?html`
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px">
<div style="position: relative; padding: 12px 14px 12px 18px; border-radius: var(--radius-set); background: var(--soft); display: flex; align-items: center; gap: 16px">
<span style="flex: 1; display: flex; flex-direction: column; gap: 4px">
<span style="display: flex; align-items: center; gap: 8px"><span style="font-size: 17px; font-weight: 700">${v.engineName} <span style="font-weight: 500; color: var(--muted)"><span style="display: inline-block; margin-left: 6px; padding: 2px 8px; border-radius: 8px; background: #E8B23A; color: #2D2A27; font-size: 12px; font-weight: 700; letter-spacing: .04em; vertical-align: 2px">BETA</span></span></span><button onClick="${v.kInfo}" aria-label="About Kokoro" aria-expanded="${v.kInfoOpen}" style="width: 30px; height: 30px; flex: none; border-radius: 15px; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" style="fill: none; stroke: var(--muted); stroke-width: 1.8px"></circle><path d="M12 11v6" style="fill: none; stroke: var(--muted); stroke-width: 2.2px; stroke-linecap: round"></path><circle cx="12" cy="7.6" r="1.3" style="fill: var(--muted)"></circle></svg></button></span>
<span onClick="${v.kInfo}" aria-hidden="${v.kInfoHidden}" style="position: absolute; left: 12px; top: 52px; z-index: 5; opacity: ${v.kInfoOp}; visibility: ${v.kInfoVis}; transform: translateY(${v.kInfoY}); transition: opacity .18s ease, transform .18s ease, visibility .18s; width: 460px; box-sizing: border-box; padding: 16px 18px; border-radius: var(--radius-md); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 15px; line-height: 1.45">${v.kNo?`Kokoro isn't available on this ${DEVNAME}. Cards use the ${OSV} voice.`:html`${v.engineBlurb} Free and open source, runs on this ${DEVNAME} and works offline after a one-time download of about 90 MB (use Wi-Fi). Every card's sound is made once, with a progress screen, so cards play instantly. A new voice, speed or pitch needs the sounds made once for it; going back to one you used before is instant. Letters and numbers always use the ${OSV} voice, because Kokoro can't say single letters clearly.`}</span>
${(v.kNote)?html`<span style="font-size: 14px; font-weight: 600; color: var(--ink)">${v.kNote}</span>`:null}
</span>
${v.kNo?null:html`<button onClick="${v.kDownload}" disabled="${v.kBusy}" style="height: 48px; flex: none; padding: 0 20px; border-radius: var(--radius-lg); background: ${v.kBtnBg}; color: ${v.kBtnFg}; font-size: 16px; font-weight: 700; white-space: nowrap">${v.kLabel}</button>`}
</div>
${v.kNo?null:html`<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Choose a Voice · Speaker plays a sample · ★ Recommended</span>
<div style="flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 52px; gap: 8px; align-content: start; padding: 2px">
${(v.neuralVoices||[]).map((nv)=>html`
<div style="position: relative; display: flex; min-width: 0">
<button onClick="${nv.pick}" aria-pressed="${nv.pressed}" style="flex: 1; min-width: 0; border-radius: 14px; background: var(--card); display: flex; align-items: center; gap: 10px; padding: 0 50px 0 14px; text-align: left; box-shadow: ${nv.ring}; opacity: ${nv.op}">
<span style="width: 18px; height: 18px; flex: none; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--ink); background: ${nv.dot}"></span>
<span style="font-size: 15px; font-weight: 600">${nv.name}</span>
<span style="font-size: 12px; color: var(--muted2); flex: 1">${nv.accent}</span>
${(nv.rec)?html`
<svg width="18" height="18" viewBox="0 0 24 24" role="img" aria-label="recommended" style="flex: none"><path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.35 1.05 6.15L12 16.9l-5.5 2.9 1.05-6.15L3.1 9.3l6.15-.9z" style="fill: #E8B23A; stroke: #A87A14; stroke-width: 1.2px; stroke-linejoin: round"></path></svg>
`:null}
</button>
<button onClick="${nv.hear}" aria-label="Hear ${nv.name}" style="position: absolute; right: 6px; top: 6px; bottom: 6px; width: 40px; border-radius: 12px; background: var(--soft); color: var(--ink); display: flex; align-items: center; justify-content: center"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill: currentColor"></path><path d="M16 8.5a5 5 0 0 1 0 7" style="fill: none; stroke: currentColor; stroke-width: 2px; stroke-linecap: round"></path></svg></button>
</div>
`)}
</div>`}
</div>
`:null}
${(v.isSystem)?html`
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px">
<span style="position: relative; display: flex; align-items: center; gap: 6px"><span onClick=${()=>self.setState({sinfo:false})} style="font-size: 14px; font-weight: 600; color: var(--muted)">Choose a Voice</span><button onClick=${()=>self.setState({sinfo:!(self.state||{}).sinfo})} aria-label="About these voices" aria-expanded="${!!(self.state||{}).sinfo}" style="width: 26px; height: 26px; flex: none; border-radius: 13px; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" style="fill: none; stroke: var(--muted); stroke-width: 1.8px"></circle><path d="M12 11v6" style="fill: none; stroke: var(--muted); stroke-width: 2.2px; stroke-linecap: round"></path><circle cx="12" cy="7.6" r="1.3" style="fill: var(--muted)"></circle></svg></button><span onClick=${()=>self.setState({sinfo:false})} aria-hidden="${(self.state||{}).sinfo?'false':'true'}" style="position: absolute; left: 0; top: 30px; z-index: 5; opacity: ${(self.state||{}).sinfo?1:0}; visibility: ${(self.state||{}).sinfo?'visible':'hidden'}; transform: translateY(${(self.state||{}).sinfo?'0':'6px'}); transition: opacity .18s ease, transform .18s ease, visibility .18s; width: 460px; box-sizing: border-box; padding: 16px 18px; border-radius: var(--radius-md); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 15px; font-weight: 500; line-height: 1.45">Siri Voice plays the voice chosen in ${DEVSETTINGS} › Accessibility › Read & Speak › Voices, so pick a Siri voice there. Safari offers web apps only the standard voices, so Enhanced and Premium downloads don't show up. Show Standard Voices is a fallback if Siri Voice stops working.</span><span style="flex: 1"></span><button role="switch" aria-checked="${v.showStd?'true':'false'}" onClick="${v.stdToggle}" style="display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; color: var(--muted)">Show Standard Voices (${v.voiceCount})<span style="width: 46px; height: 28px; box-sizing: border-box; padding: 3px; border-radius: 14px; background: ${v.stdTrack}; display: flex; justify-content: ${v.stdSide}; transition: background .2s"><span style="width: 22px; height: 22px; border-radius: 11px; background: #FFFFFF; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></span></span></button></span>
<div style="flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 60px; gap: 8px; align-content: start; padding: 2px">
${(v.voices||[]).map((v)=>html`
<button onClick="${v.pick}" aria-pressed="${v.pressed}" style="grid-column: ${v.feat?'1 / -1':'auto'}; border-radius: var(--radius-sm); background: var(--card); box-shadow: ${v.ring}; display: flex; align-items: center; gap: 12px; padding: 0 14px; text-align: left; min-width: 0">
<span style="width: 22px; height: 22px; flex: none; box-sizing: border-box; border-radius: 11px; border: 2px solid var(--ink); background: ${v.dot}; box-shadow: inset 0 0 0 4px var(--card)"></span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column">
<span style="font-size: 16px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.name}${v.feat?html`<span style="display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 8px; background: #E8B23A; color: #2D2A27; font-size: 12px; font-weight: 700; letter-spacing: .04em; vertical-align: 2px">RECOMMENDED</span>`:null}</span>
<span style="font-size: 12px; color: var(--muted2)">${v.lang}</span>
</span>
${(v.good)?html`
<svg width="18" height="18" viewBox="0 0 24 24" role="img" aria-label="${v.badge}" style="flex: none"><path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.35 1.05 6.15L12 16.9l-5.5 2.9 1.05-6.15L3.1 9.3l6.15-.9z" style="fill: #E8B23A; stroke: #A87A14; stroke-width: 1.2px; stroke-linejoin: round"></path></svg>
`:null}
</button>
`)}
${(v.noVoices)?html`
<p style="margin: 0; font-size: 15px; color: var(--muted2)">No voices found yet on this device. On the iPad this list fills with its installed voices.</p>
`:null}
</div>
</div>
`:null}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px">
<div style="display: flex; flex-direction: column; gap: 4px">
<label for="st-rate" style="font-size: 14px; font-weight: 600; color: var(--muted)">Speed · ${v.rateLabel}</label>
<input id="st-rate" type="range" min="0.4" max="1.3" step="0.05" value="${v.rate}" onInput="${v.onRate}" style="width: 100%; height: 32px"/>
<div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted2)"><span>Slower</span><span>Faster</span></div>
</div>
<div style="display: flex; flex-direction: column; gap: 4px">
<div style="position: relative; z-index: 8; height: 17px; display: flex; align-items: center; gap: 8px"><label for="st-pitch" style="font-size: 14px; font-weight: 600; color: var(--muted)">Pitch · ${v.pitchLabel}</label>${(v.kWarn)?html`<button onClick="${v.kWarnTap}" aria-label="About changing speed and pitch with Kokoro" aria-expanded="${v.kWarnOpen?'true':'false'}" style="width: 22px; height: 22px; border-radius: 11px; display: flex; align-items: center; justify-content: center; color: #B07D0A"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" style="fill: none; stroke: currentColor; stroke-width: 2px"></circle><path d="M12 7v6M12 16.5v.5" style="fill: none; stroke: currentColor; stroke-width: 2.4px; stroke-linecap: round"></path></svg></button><span onClick="${v.kWarnTap}" style="position: absolute; right: 0; bottom: 30px; z-index: 6; width: 380px; box-sizing: border-box; padding: 14px 16px; border-radius: var(--radius-sm); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 14px; line-height: 1.45; opacity: ${v.kWarnOpen?1:0}; visibility: ${v.kWarnOpen?'visible':'hidden'}; transform: translateY(${v.kWarnOpen?'0':'-4px'}); transition: opacity .18s ease, transform .18s ease, visibility .18s">With Kokoro, a new speed, pitch or voice needs every card's sound made once for it. That takes a few minutes, with a progress screen. Going back to a setting you used before is instant.</span>`:null}</div>
<input id="st-pitch" type="range" min="0.7" max="1.4" step="0.05" value="${v.pitch}" onInput="${v.onPitch}" style="width: 100%; height: 32px"/>
<div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted2)"><span>Lower</span><span>Higher</span></div>
</div>
</div>
<div data-kb-show style="display: flex; gap: 12px; align-items: flex-end">
<div style="flex: 1; display: flex; flex-direction: column; gap: 6px">
<label for="st-sample" style="font-size: 14px; font-weight: 600; color: var(--muted)">Sample Sentence</label>
<div data-kb-field="Sample Sentence" style="position: relative; display: flex"><input id="st-sample" enterkeyhint="done" value="${v.sample}" onInput="${v.onSample}" onBlur="${v.sampleBlur}" autocomplete="off" style="flex: 1; min-width: 0; height: 52px; box-sizing: border-box; border-radius: var(--radius-sm); border: 2px solid var(--line); background: var(--card); padding: 0 52px 0 16px; font-size: 20px"/>${(v.sampleHas)?html`<button data-kb-keep onPointerDown="${v.keepFocus}" onClick="${v.sampleClear}" aria-label="Clear the sample sentence" style="position: absolute; right: 8px; top: 8px; width: 36px; height: 36px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" style="fill: var(--muted2)"></circle><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" style="fill: none; stroke: var(--card); stroke-width: 2.2px; stroke-linecap: round"></path></svg></button>`:null}</div>
</div>
<button data-kb-keep onPointerDown="${v.keepFocus}" onClick="${v.playSample}" style="height: 52px; padding: 0 24px 0 18px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 700">
<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill: #FFFFFF"></path><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" style="fill: none; stroke: #FFFFFF; stroke-width: 2.2px; stroke-linecap: round"></path></svg>
${v.hearLabel}
</button>
</div>
`:null}

${(v.isLook)?html`
<h2 style="margin: 0; font-size: 26px; font-weight: 700">Appearance</h2>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Theme</span>
<div style="display: flex; gap: 8px">
${(v.segTheme||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Card Lettering</span>
<div style="display: flex; gap: 8px">
${(v.segFont||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
<div style="display: flex; gap: 24px; align-items: baseline; padding: 14px 18px; border-radius: var(--radius-set); background: var(--card); font-family: ${v.fontSample}">
<span style="font-size: 34px; font-weight: ${v.sampleW}">apple</span><span style="font-size: 34px; font-weight: ${v.sampleW}">grapes</span><span style="font-size: 34px; font-weight: ${v.sampleW}">I want</span>
</div>
<p style="margin: 0; font-size: 14px; line-height: 1.45; color: var(--muted2)">${v.fontNote}</p>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Card Colors</span>
<div style="display: flex; gap: 8px">
${(v.segPal||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
<span aria-label="Color preview" style="margin-left: auto; display: flex; gap: 8px; align-items: center">
${(v.palSw||[]).map((w)=>html`<span title="${w.name}" style="width: 38px; height: 38px; border-radius: 11px; background: ${w.fill}; box-shadow: ${w.ring}; transition: background .2s ease, box-shadow .2s ease"></span>`)}
</span>
</div>
<p style="margin: 0; font-size: 14px; line-height: 1.45; color: var(--muted2)">Bright uses bolder fills with an outline, growing richer from things to “I want”. Classic is the soft Fitzgerald Key look used on many printed picture cards. Both keep the same color for each word type.</p>
</div>
`:null}

${(v.isBoard)?html`
<div style="display: flex; align-items: center; gap: 12px">
<h2 style="margin: 0; font-size: 26px; font-weight: 700; flex: 1">Board</h2>
<button onClick="${v.editCards}" style="height: 48px; padding: 0 20px 0 16px; border-radius: var(--radius-lg); background: var(--ink); color: var(--inv); font-size: 16px; font-weight: 600; display: flex; align-items: center; gap: 8px">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16Z" style="fill: none; stroke: var(--inv); stroke-width: 2.2px; stroke-linejoin: round"></path></svg>
Edit Cards
</button>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Card Size</span>
<div style="display: flex; gap: 8px">
${(v.segSize||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Sentence Strip Length</span>
<div style="display: flex; gap: 8px">
${(v.segStrip||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
</div>
<div style="position: relative; z-index: 3; display: flex; flex-direction: column; gap: 8px">
<span style="position: relative; display: flex; align-items: center; gap: 6px"><span onClick=${()=>self.setState({ainfo:false})} style="font-size: 14px; font-weight: 600; color: var(--muted)">Adding Cards to the Strip</span><button onClick=${()=>self.setState({ainfo:!(self.state||{}).ainfo})} aria-label="About adding cards" aria-expanded="${!!(self.state||{}).ainfo}" style="width: 26px; height: 26px; flex: none; border-radius: 13px; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" style="fill: none; stroke: var(--muted); stroke-width: 1.8px"></circle><path d="M12 11v6" style="fill: none; stroke: var(--muted); stroke-width: 2.2px; stroke-linecap: round"></path><circle cx="12" cy="7.6" r="1.3" style="fill: var(--muted)"></circle></svg></button><span onClick=${()=>self.setState({ainfo:false})} aria-hidden="${(self.state||{}).ainfo?'false':'true'}" style="position: absolute; left: 0; top: 30px; z-index: 5; opacity: ${(self.state||{}).ainfo?1:0}; visibility: ${(self.state||{}).ainfo?'visible':'hidden'}; transform: translateY(${(self.state||{}).ainfo?'0':'6px'}); transition: opacity .18s ease, transform .18s ease, visibility .18s; width: 460px; box-sizing: border-box; padding: 16px 18px; border-radius: var(--radius-md); background: var(--card); color: var(--ink); box-shadow: 0 12px 32px rgba(0,0,0,.22); font-size: 15px; font-weight: 500; line-height: 1.45">Drag Only locks the strip against stray taps. A tap still says the card out loud, but only a card that is held and dragged onto the strip gets added.</span></span>
<div style="display: flex; gap: 8px">
${(v.segAdd||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
</div>
${(v.switches||[]).map((sw)=>html`
<button onClick="${sw.toggle}" role="switch" aria-checked="${sw.checked}" style="min-height: 64px; border-radius: var(--radius-set); background: var(--card); display: flex; align-items: center; gap: 16px; padding: 10px 18px; text-align: left">
<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 17px; font-weight: 600">${sw.label}</span><span style="font-size: 14px; color: var(--muted2)">${sw.hint}</span></span>
<span style="width: 56px; height: 32px; flex: none; border-radius: var(--radius-sm); background: ${sw.track}; display: flex; align-items: center; padding: 3px; box-sizing: border-box; justify-content: ${sw.side}"><span style="width: 26px; height: 26px; border-radius: 13px; background: #FFFFFF; box-shadow: 0 1px 3px var(--s20)"></span></span>
</button>
`)}
<div style="position: relative; min-height: 64px; border-radius: var(--radius-set); background: var(--card); display: flex; align-items: center; gap: 16px; padding: 10px 18px">
<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 17px; font-weight: 600">“Wow” Card Sound</span><span style="font-size: 14px; color: var(--muted2)">${v.wowStatus}</span></span>
<label for="st-wow" style="height: 44px; padding: 0 18px; border-radius: 22px; background: var(--ink); color: var(--inv); font-size: 15px; font-weight: 600; display: flex; align-items: center; cursor: pointer">Choose Audio File</label>
<input id="st-wow" type="file" onChange="${v.onWowFile}" style="position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; left: 0; top: 0"/>
</div>
`:null}

${(v.isLock)?html`
<h2 style="margin: 0; font-size: 26px; font-weight: 700">Grown-Up Lock</h2>
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="font-size: 14px; font-weight: 600; color: var(--muted)">Hold Time</span>
<div style="display: flex; gap: 8px">
${(v.segHold||[]).map((o)=>html`
<button onClick="${o.pick}" aria-pressed="${o.pressed}" style="height: 48px; padding: 0 22px; border-radius: var(--radius-lg); background: ${o.bg}; color: ${o.fg}; font-size: 17px; font-weight: 600">${o.label}</button>
`)}
</div>
</div>
<button onClick="${v.changePin}" style="height: 64px; border-radius: var(--radius-set); background: var(--card); display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 18px; font-size: 17px; font-weight: 600; text-align: left"><span>Change PIN</span><span style="font-size: 14px; font-weight: 500; color: var(--muted2)">${v.pinNote}</span></button>
<div style="padding: 16px 18px; border-radius: var(--radius-set); background: var(--soft); display: flex; flex-direction: column; gap: 4px">
<span style="font-size: 16px; font-weight: 600">Keep Them in the App</span>
<span style="font-size: 14px; line-height: 1.45; color: var(--muted)">Turn on Guided Access in ${DEVSETTINGS} › Accessibility › Guided Access, then press the ${DEVNAME==='iPhone'?'side':'top'} button three times while the board is open.</span>
</div>
`:null}

${(v.isBackup)?html`
<h2 style="margin: 0; font-size: 26px; font-weight: 700">Backup</h2>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: var(--muted)">Cards, recordings and settings live only on this ${DEVNAME}. Save a backup file to Files or iCloud Drive now and then, so nothing is lost if Safari clears its storage.</p>
<div style="display: flex; gap: 12px">
<button onClick="${v.saveBackup}" style="height: 56px; padding: 0 28px; border-radius: var(--radius-xl); background: #3D6B4C; color: #FFFFFF; font-size: 18px; font-weight: 700">Save Backup</button>
<label style="height: 56px; padding: 0 28px; border-radius: var(--radius-xl); background: var(--soft); font-size: 18px; font-weight: 600; display: flex; align-items: center; cursor: pointer">Restore from Backup<input type="file" onChange="${v.restoreBackup}" style="display: none"/></label>
</div>
<span style="font-size: 14px; color: var(--muted2); display: flex; gap: 10px; align-items: center">${v.backupNote}${(v.bkSaved)?html`<span style="font-weight: 700; color: ${v.greenInk}">Saved ✓</span>`:null}</span>
${(v.bkReady)?html`<div style="padding: 14px 16px 14px 18px; border-radius: var(--radius-set); background: var(--card); display: flex; align-items: center; gap: 12px"><span style="flex: 1; min-width: 0; font-size: 16px; font-weight: 600">Backup Ready</span><button onClick="${v.shareReady}" style="flex: none; height: 44px; padding: 0 20px; border-radius: 22px; background: #3D6B4C; color: #FFFFFF; font-size: 15px; font-weight: 700">Save File</button></div>`:null}
${(v.bkAsk)?html`<div style="padding: 14px 16px 14px 18px; border-radius: var(--radius-set); background: var(--card); display: flex; align-items: center; gap: 12px"><span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600">Restore This Backup?</span><span style="font-size: 13px; line-height: 1.4; color: var(--muted)">${v.bkNote} · replaces all cards, sounds and settings</span></span><span style="flex: none; display: flex; gap: 8px"><button onClick="${v.bkCancel}" style="height: 44px; padding: 0 16px; border-radius: 22px; background: var(--soft); font-size: 15px; font-weight: 600">Cancel</button><button onClick="${v.restoreGo}" style="height: 44px; padding: 0 18px; border-radius: 22px; background: #C2453B; color: #FFFFFF; font-size: 15px; font-weight: 700">Yes, Restore</button></span></div>`:null}
${(v.bkErr)?html`<span role="alert" style="font-size: 14px; font-weight: 600; color: ${v.redInk}">${v.bkMsg}</span>`:null}
<div style="margin-top: 12px; padding: 16px 18px; border-radius: var(--radius-set); background: var(--card); display: flex; flex-direction: column; gap: 6px">
<span style="font-size: 17px; font-weight: 600">Start Fresh</span>
<span style="font-size: 14px; line-height: 1.45; color: var(--muted)">Save a backup first. None of these can be undone without one.</span>
${(v.resets||[]).map((r)=>html`
<div style="display: flex; align-items: center; gap: 12px; padding-top: 10px; margin-top: 4px; border-top: 1px solid var(--line)">
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600">${r.title}</span><span style="font-size: 13px; line-height: 1.4; color: var(--muted)">${r.note}</span></span>
${(r.idle)?html`<button onClick="${r.ask}" style="flex: none; height: 44px; padding: 0 18px; border-radius: 22px; background: ${v.redSoft}; color: ${v.redInk}; font-size: 15px; font-weight: 700">${r.title}…</button>`:null}
${(r.asking)?html`<span style="flex: none; display: flex; gap: 8px"><button onClick="${v.resetCancel}" style="height: 44px; padding: 0 16px; border-radius: 22px; background: var(--soft); font-size: 15px; font-weight: 600">Cancel</button><button onClick="${r.go}" style="height: 44px; padding: 0 18px; border-radius: 22px; background: #C2453B; color: #FFFFFF; font-size: 15px; font-weight: 700">Yes, ${r.title}</button></span>`:null}
${(r.done)?html`<span style="flex: none; font-size: 15px; font-weight: 700; color: ${v.greenInk}">Done ✓</span>`:null}
</div>
`)}
</div>
`:null}

</main>
${(v.pinOn)?html`<div class="pk-fade" style="position: absolute; inset: 0; z-index: 20; background: var(--bg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px">
<h1 style="margin: 0; font-size: 30px; font-weight: 700">${v.pinHead}</h1>
<span style="font-size: 15px; color: var(--muted)">${v.pinSub}</span>
<div style="display: flex; gap: 16px; margin: 4px 0 6px">${(v.pinDots||[]).map((d)=>html`<span style="width: 18px; height: 18px; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--ink); background: ${d.bg}"></span>`)}</div>
<div style="display: grid; grid-template-columns: repeat(3, 84px); gap: 12px">${(v.pinKeys||[]).map((k)=>html`<button onPointerDown="${(e)=>{e.preventDefault();k.tap();}}" aria-label="${k.aria}" style="touch-action: manipulation; -webkit-user-select: none; user-select: none; height: 72px; border-radius: 36px; background: ${k.bg}; visibility: ${k.vis}; font-size: ${k.fs}; font-weight: 600">${k.label}</button>`)}</div>
<button onClick="${v.pinCancel}" style="margin-top: 6px; height: 44px; padding: 0 22px; border-radius: 22px; background: var(--card); font-size: 16px; font-weight: 600">Cancel</button>
</div>`:null}
</div>`;
Component.persistKey = "settings"; Component.persist = ["voice", "rate", "pitch", "engine", "kvoice", "krate", "kpitch", "hold", "strip", "addMode", "starter", "peck", "size", "sample", "sec", "stdVoices"];
export default Component;
