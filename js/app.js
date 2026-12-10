/* rôle de cet appareil : hôte (par défaut, un seul téléphone) ou invité (lien #j=…) */
const JOIN_ID=((location.hash||'').match(/[#&]j=([\w-]+)/)||[])[1]||'';
const ROLE=JOIN_ID?'guest':'host';
document.body.dataset.appRole=ROLE;
const THEMES=[
 {id:'minuit',n:'Minuit',a:'#7c6cff',b:'#0f1226'},{id:'papier',n:'Papier',a:'#2f6fed',b:'#f3f1ec'},
 {id:'braise',n:'Braise',a:'#ff7a1a',b:'#17110e'},{id:'donjon',n:'Donjon',a:'#c0392b',b:'#2a2118'},
 {id:'neon',n:'Néon',a:'#00f0ff',b:'#07070f'},{id:'foret',n:'Forêt',a:'#4ade80',b:'#0e1a14'},
 {id:'ocean',n:'Océan',a:'#0891b2',b:'#eaf4f8'},{id:'bonbon',n:'Bonbon',a:'#e91e8c',b:'#fff0f6'}
];
const COLORS=['#ff5d73','#ffb020','#2ec4b6','#6c8cff','#c77dff','#7bd957','#ff8fab'];
const PRESETS={points:['Points'],dnd:['PV','Force','Dextérité','Constitution','Intelligence','Sagesse','Charisme']};
const DND_START={PV:20,Force:10,'Dextérité':10,Constitution:10,Intelligence:10,Sagesse:10,Charisme:10};
const GUESTS=['Noa','Zoé','Tom','Maya','Lucas','Jade'];
const OPS=[['+','+','Addition'],['-','−','Soustraction'],['*','×','Multiplication'],['/','÷','Division']];
const TITLES={
 doux:{r1:'Champion',r2:'Dauphin',r3:'Sur le podium',mid:['Dans la foule','Dans le peloton'],last:'Courage',
   mirac:['Remis à flot','Belle remontée'],coup:['Belle surprise','Montée en flèche'],rat:['Retour dans le rang'],bouf:['Dégringolade du champion']},
 corse:{r1:'Souverain',r2:'Bouffon du roi',r3:'Premier ministre',mid:['Paysan','Dans la foule'],last:'Looser',
   mirac:['Sauvé du naufrage','Remis à flot','Miraculé'],coup:['Coup d’État','De pécore à palais en or','La catin devient souverain'],
   rat:['Retour à la rat race','Le roi devient paysan'],bouf:['Le roi est devenu bouffon','Le roi est au cachot','Le souverain est une catin']},
 sans:{r1:'Maître suprême',r2:'Lèche-bottes du roi',r3:'Larbin en chef',mid:['Bétail','Dans le troupeau'],last:'Raclure du royaume',
   mirac:['Ressuscité, quel miracle pour un raté'],coup:['Coup d’État : le déchet prend le trône'],
   rat:['Le roi redevient rat'],bouf:['Le roi est un clown, direction le cachot']}
};
const SLOTS=[['r1','1er'],['r2','2e'],['r3','3e'],['mid','Milieu'],['last','Dernier'],['mirac','Miraculé'],['coup','Coup d’État'],['rat','Rat race'],['bouf','Roi bouffon']];
const EVT=[['copieur','Copieur (même score)',['off','name']],['suiveur','Suiveur (score proche)',['off','name']],
 ['mirac','Miraculé (du bas à la moyenne)'],['coup','Coup d’État (du bas au podium)'],['rat','Rat race (du haut à la moyenne)'],['bouf','Le roi devient bouffon (1er au dernier)']];
const MODES={off:'Désactivé',name:'Sous le nom',modal:'Fenêtre',both:'Nom et fenêtre'};
let uid=1;const nid=()=>'i'+(uid++);
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const mk=(name,pts)=>({id:nid(),name,color:COLORS[uid%COLORS.length],fields:[{id:nid(),label:'Points',value:pts}],title:'',hide:false});
const S={players:[],sort:'Points',step:1,tab:'podium',preset:'points',
  me:null,targets:new Set(),code:'K7F-29Q',reqs:[],notes:{},log:[],events:{},modalQ:[],jTab:'rec',skin:'classique',gTheme:'',snd:{h:{fx:true,voice:true},g:{fx:true,voice:true}},
  set:{ops:{'+':true,'-':true,'*':false,'/':false},sameNames:false,sameStart:false,start:0,
   role:'mj',guestMode:'solo',rage:true,rankTitles:true,allowCustom:true,recapRage:true,level:'corse',pClose:5,pMid:30,evDur:10,autoTheme:true,
   ev:{copieur:'name',suiveur:'name',mirac:'name',coup:'both',rat:'name',bouf:'both'},
   custom:{r1:'Souverain',r2:'Bouffon du roi',r3:'Premier ministre',mid:'Dans la foule',last:'Looser',mirac:'Miraculé',coup:'Coup d’État',rat:'Retour à la rat race',bouf:'Le roi est devenu bouffon'}}};
S.me=null;

let theme='minuit';
const THEME_KEY=ROLE==='guest'?'cpt-gtheme':'cpt-theme';
try{theme=localStorage.getItem(THEME_KEY)||theme}catch(e){}
function setTheme(id){theme=id;document.documentElement.dataset.t=id;
  document.querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  $('#themeName').textContent=THEMES.find(t=>t.id===id).n;
  try{localStorage.setItem(THEME_KEY,id)}catch(e){}
  const mt=document.querySelector('meta[name=theme-color]'),t=THEMES.find(t=>t.id===id);if(mt&&t)mt.content=t.b;
  applyPhoneTheme();}
function applyPhoneTheme(){const ph=document.querySelector('.phone');if(ph)ph.dataset.t=S.gTheme||theme}
THEMES.forEach(t=>{const b=document.createElement('button');b.className='sw';b.dataset.id=t.id;b.title=t.n;b.setAttribute('aria-label','Thème '+t.n);
  b.style.background=`linear-gradient(135deg,${t.b} 50%,${t.a} 50%)`;b.onclick=()=>setTheme(t.id);$('#themes').appendChild(b)});
$('#code').textContent=S.code;

/* données */
const player=id=>S.players.find(p=>p.id===id);
const guests=()=>S.players.filter(p=>!p.host);
const val=(p,l)=>{const f=p.fields.find(f=>f.label===l);return f?f.value:null};
const labels=()=>[...new Set(S.players.flatMap(p=>p.fields.map(f=>f.label)))];
const sorted=()=>[...S.players].sort((a,b)=>(val(b,S.sort)??-1e9)-(val(a,S.sort)??-1e9));
const startFor=l=>S.set.sameStart?S.set.start:(S.preset==='dnd'&&DND_START[l]!=null?DND_START[l]:0);
const hhmmss=t=>new Date(t).toLocaleTimeString('fr-FR');

/* ambiances : chiffres */
const SKINS=[
 {id:'classique',n:'Classique',th:'minuit',d:'Chiffres nets'},
 {id:'foret',n:'Forêt',th:'foret',d:'Chiffres en branches'},
 {id:'urbain',n:'Urbain',th:'minuit',d:'Bombe et béton'},
 {id:'edison',n:'Edison',th:'braise',d:'Filaments d’ampoule'},
 {id:'led',n:'LED arcade',th:'minuit',d:'Afficheur rouge'},
 {id:'donjon',n:'Donjon',th:'donjon',d:'Parchemin'},
 {id:'neon',n:'Néon',th:'neon',d:'Tube lumineux'},
 {id:'pixel',n:'Pixel',th:'foret',d:'Rétro 8 bits'}];
const SEG={a:[[14,12],[50,12]],b:[[54,16],[54,46]],c:[[54,54],[54,84]],d:[[14,88],[50,88]],e:[[10,54],[10,84]],f:[[10,16],[10,46]],g:[[14,50],[50,50]]};
const SEGMAP={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
const SVGSKINS=['foret','edison','led'];
function digitsSVG(str,sk){
  const cell=64;let body='';
  [...str].forEach((ch,i)=>{const on=SEGMAP[ch];if(on==null)return;const x0=i*cell;
    Object.keys(SEG).forEach(sg=>{const[[x1,y1],[x2,y2]]=SEG[sg],lit=on.includes(sg),X1=x1+x0,X2=x2+x0,d=`M${X1} ${y1}L${X2} ${y2}`;
      if(sk==='edison'){
        body+=lit?`<path d="${d}" stroke="rgba(255,170,60,.38)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#ffe6b0" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="3 2.2" fill="none"/>`
                 :`<path d="${d}" stroke="rgba(255,200,120,.10)" stroke-width="2" stroke-linecap="round" fill="none"/>`}
      else if(sk==='led'){
        body+=`<path d="${d}" stroke="${lit?'#ff3b30':'rgba(255,59,48,.13)'}" stroke-width="8" stroke-linecap="round" fill="none"/>`}
      else if(lit){
        const h=hash(str+i+sg),j=((h%7)-3)*1.3,horiz=y1===y2,cx=(X1+X2)/2+(horiz?0:j),cy=(y1+y2)/2+(horiz?j:0),ang=(h%80)-40;
        body+=`<path d="M${X1} ${y1}Q${cx} ${cy} ${X2} ${y2}" stroke="#8a5a2c" stroke-width="6.5" stroke-linecap="round" fill="none"/>`
          +`<path d="M${X1} ${y1}Q${cx} ${cy} ${X2} ${y2}" stroke="#5a3719" stroke-width="1.6" stroke-dasharray="7 4" stroke-linecap="round" fill="none"/>`
          +`<ellipse cx="${X2}" cy="${y2}" rx="6" ry="3.2" transform="rotate(${ang} ${X2} ${y2})" fill="#5fbf4a"/>`
          +(h%3===0?`<ellipse cx="${cx}" cy="${cy}" rx="5" ry="2.8" transform="rotate(${-ang} ${cx} ${cy})" fill="#3f9b3a"/>`:'')}
    })});
  const W=str.length*cell,filt=sk==='edison'?'drop-shadow(0 0 4px #ffa53c)':sk==='led'?'drop-shadow(0 0 3px #ff3b30)':'none';
  return `<svg viewBox="0 0 ${W} 100" style="height:1em;width:${W/100}em;filter:${filt}" aria-hidden="true">${body}</svg>`}
function paint(el,v,sk){sk=sk||S.skin;const k=sk+'|'+v;if(el.dataset.p===k)return;el.dataset.p=k;
  if(SVGSKINS.includes(sk)){el.innerHTML=digitsSVG(String(v),sk);el.setAttribute('role','img');el.setAttribute('aria-label',v)}
  else{el.textContent=v;el.removeAttribute('role');el.removeAttribute('aria-label')}}

/* sons et voix */
let AC=null;
function tone(f,t,d,type,g){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;
  v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const fxOn=()=>ROLE==='guest'?S.snd.g.fx:S.snd.h.fx;
const voiceOn=()=>ROLE==='guest'?S.snd.g.voice:S.snd.h.voice;
function sfx(k){if(!fxOn())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const t=AC.currentTime;
  const seq={up:[[660,0,.12,'sine'],[880,.1,.18,'sine']],down:[[420,0,.14,'triangle'],[280,.12,.22,'triangle']],
    ask:[[900,0,.1,'sine'],[900,.14,.1,'sine']],event:[[523,0,.14,'square'],[659,.12,.14,'square'],[784,.24,.14,'square'],[1047,.36,.3,'square']]}[k];
  seq.forEach(([f,o,d,ty])=>tone(f,t+o,d,ty,ty==='square'?.06:.16))}catch(e){}}
function speakRaw(t){try{const s=window.speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.02;
  const v=s.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;s.speak(u)}catch(e){}}
function speak(t){if(voiceOn())speakRaw(t)}

/* calcul */
function evalExpr(cur,text){
  const t=text.trim().replace(/\s+/g,'').replace(/[x×*]/gi,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(',','.');
  if(!t)return{empty:true};
  const m=t.match(/^([+\-*\/]?)(\d+(?:\.\d+)?)$/);
  if(!m)return{err:'Tapez un symbole puis un nombre, par exemple -10'};
  const op=m[1]||'+',n=parseFloat(m[2]);
  if(!S.set.ops[op])return{err:'Le symbole '+OPS.find(o=>o[0]===op)[1]+' est désactivé pour cette partie'};
  if(op==='/'&&n===0)return{err:'Division par zéro impossible'};
  const r=op==='+'?cur+n:op==='-'?cur-n:op==='*'?cur*n:cur/n;
  return{op,n,res:Math.round(r)};
}
const opsHTML=OPS.map(o=>`<button type="button" class="op" data-op="${o[0]}" aria-label="${o[2]}">${o[1]}</button>`).join('');
function wireOps(opsEl,inp,upd){opsEl.innerHTML=opsHTML;
  opsEl.addEventListener('click',e=>{const b=e.target.closest('.op');if(!b||b.disabled)return;
    inp.value=b.dataset.op+inp.value.replace(/^\s*[+\-−*×x\/÷]/i,'');inp.focus();upd()})}
function lockOps(opsEl){opsEl.querySelectorAll('.op').forEach(b=>{b.disabled=!S.set.ops[b.dataset.op];b.title=b.disabled?'Désactivé par l’hôte':''})}

/* calculatrice hôte (plusieurs joueurs à la fois) */
const hIn=$('#hIn'),hPrev=$('#hPrev'),hField=$('#hField');
function hItems(){const label=hField.value;return{label,items:[...S.targets].map(player).filter(Boolean).map(p=>{const f=p.fields.find(f=>f.label===label);return f?{p,f,r:evalExpr(f.value,hIn.value)}:null}).filter(Boolean)}}
function hUpdate(){lockOps($('#hOps'));const{items}=hItems();
  if(!items.length){hPrev.className='prev';hPrev.textContent='Touchez des joueurs dans le classement pour les viser.';return}
  const r0=items[0].r;
  if(r0.empty){hPrev.className='prev';hPrev.textContent=items.length===1?'Valeur actuelle : '+items[0].f.value:items.length+' joueurs visés. Tapez par exemple -10.';return}
  if(r0.err){hPrev.className='prev err';hPrev.textContent=r0.err;return}
  hPrev.className='prev okk';hPrev.textContent=items.map(i=>`${i.p.name} ${i.f.value} → ${i.r.res}`).join(' · ')}
wireOps($('#hOps'),hIn,hUpdate);hIn.addEventListener('input',hUpdate);hField.addEventListener('change',hUpdate);
function hGo(){const{label,items}=hItems();if(!items.length||items[0].r.empty||items[0].r.err){hUpdate();return}
  const one=items.length===1&&S.targets.size===1?items[0].p.id:null;
  applyChanges(items.map(i=>({pid:i.p.id,to:i.r.res})),label,'hôte');hIn.value='';
  if(one&&S.set.afterCalc==='next'&&S.players.length>1){const k=S.players.findIndex(p=>p.id===one);S.targets=new Set([S.players[(k+1)%S.players.length].id]);renderAll()}
  hUpdate();hIn.focus()}
$('#hGo').onclick=hGo;hIn.addEventListener('keydown',e=>{if(e.key==='Enter')hGo()});
$('#selAll').onclick=()=>{S.targets=new Set(S.players.map(p=>p.id));renderAll()};
$('#selNone').onclick=()=>{S.targets=new Set();renderAll()};

/* calculatrice invité */
const gIn=$('#gIn'),gPrev=$('#gPrev'),gField=$('#gField');
function gUpdate(){lockOps($('#gOps'));const p=player(S.me),f=p&&p.fields.find(f=>f.id===gField.value);
  if(!f){gPrev.textContent='';gPrev.className='prev';return}
  const r=evalExpr(f.value,gIn.value);
  if(r.empty){gPrev.className='prev';gPrev.textContent='Valeur actuelle : '+f.value}
  else if(r.err){gPrev.className='prev err';gPrev.textContent=r.err}
  else{gPrev.className='prev okk';gPrev.textContent=f.value+' → '+r.res+'  ('+(r.res-f.value>=0?'+':'')+(r.res-f.value)+')'}}
wireOps($('#gOps'),gIn,gUpdate);gIn.addEventListener('input',gUpdate);gField.addEventListener('change',gUpdate);
function gGo(){const p=player(S.me),f=p&&p.fields.find(f=>f.id===gField.value);if(!f)return;
  const r=evalExpr(f.value,gIn.value);if(r.empty||r.err){gUpdate();return}
  if(ROLE==='guest'){Net.sendReq(f.id,gIn.value.trim());S.notes[p.id]={k:'wait',t:'Demande envoyée : '+f.label+' '+f.value+' → '+r.res+'. En attente de l’hôte.'};gIn.value='';sfx('ask');renderAll();return}
  S.reqs.push({id:nid(),pid:p.id,fid:f.id,label:f.label,from:f.value,to:r.res,txt:gIn.value.trim()});
  S.notes[p.id]={k:'wait',t:'Demande envoyée : '+f.label+' '+f.value+' → '+r.res+'. En attente de l’hôte.'};
  gIn.value='';sfx('ask');renderAll()}
$('#gGo').onclick=gGo;gIn.addEventListener('keydown',e=>{if(e.key==='Enter')gGo()});

/* animations */
function countTo(el,to){const from=+el.dataset.v||0;el.dataset.v=to;const id=el._a=(el._a||0)+1;if(from===to){paint(el,to);return}
  const t0=performance.now(),d=600;(function f(t){if(el._a!==id)return;const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);
    paint(el,Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(f)})(t0)}
function floatOn(host,delta){if(!host)return;const s=document.createElement('span');
  s.className='float '+(delta>0?'p':'n');s.textContent=(delta>0?'+':'')+delta;host.appendChild(s);setTimeout(()=>s.remove(),1200)}

/* titres et événements */
function slotFor(rank,n){if(n<2)return'mid';if(rank===1)return'r1';if(rank===n)return'last';if(rank===2)return'r2';if(rank===3)return'r3';return'mid'}
function pick(slot,p){const L=S.set.level;let t=L==='perso'?S.set.custom[slot]:TITLES[L][slot];
  if(Array.isArray(t))t=t[hash(p.name+slot)%t.length];return t}
function pickEvent(type,p){const L=S.set.level;let t=L==='perso'?S.set.custom[type]:TITLES[L][type];
  if(Array.isArray(t))t=t[Math.floor(Math.random()*t.length)];return t}
function titleOf(p,i,n){const slot=slotFor(i+1,n);let t=pick(slot,p);if(slot==='mid'&&S.set.allowCustom&&p.title)t=p.title;return{slot,t}}
function snap(){const rows=sorted(),n=rows.length,vals=rows.map(p=>val(p,S.sort)??0),avg=vals.reduce((a,b)=>a+b,0)/Math.max(1,n),m=S.set.pMid/100,out={};
  rows.forEach((p,i)=>{const v=vals[i];out[p.id]={rank:i+1,v,zone:v<avg*(1-m)?'low':v>avg*(1+m)?'high':'mid'}});return{out,n}}
function detect(a,b){Object.keys(b.out).forEach(id=>{const x=a.out[id],y=b.out[id];if(!x)return;let t=null;
  if(x.rank===1&&y.rank===b.n&&b.n>=3)t='bouf';
  else if(x.zone==='low'&&y.rank<=3&&y.rank<x.rank&&b.n>=4)t='coup';
  else if(x.zone==='high'&&y.zone==='mid')t='rat';
  else if(x.zone==='low'&&y.zone==='mid')t='mirac';
  if(t)fire(id,t,x,y)})}
function fire(id,type,x,y){const mode=S.set.ev[type];if(mode==='off')return;const p=player(id),text=pickEvent(type,p),dur=S.set.evDur*1000;
  if(mode==='name'||mode==='both'){S.events[id]={type,text,exp:Date.now()+dur};setTimeout(renderAll,dur+100)}
  if(mode==='modal'||mode==='both')S.modalQ.push({k:nid(),id,type,text,name:p.name,from:x.v,to:y.v});
  S._ev=true;sfx('event');speak(text+'. '+p.name)}

/* changements de valeurs */
function log(p,label,from,to,src){S.log.unshift({id:nid(),t:Date.now(),pid:p.id,name:p.name,color:p.color,label,from,to,d:to-from,src});S.log.length=Math.min(S.log.length,200)}
function applyChanges(changes,label,src){
  const a=snap(),done=[];
  changes.forEach(c=>{const p=player(c.pid),f=p&&p.fields.find(f=>f.label===label);if(!f||c.to===f.value)return;
    const from=f.value;f.value=c.to;done.push({pid:p.id,d:c.to-from});log(p,label,from,c.to,src)});
  if(!done.length){renderAll();return}
  S._ev=false;if(S.set.rage&&label===S.sort)detect(a,snap());
  if(!S._ev)sfx(done.reduce((t,x)=>t+x.d,0)>=0?'up':'down');
  renderAll();
  done.forEach(({pid,d})=>{
    document.querySelectorAll(`.rowp[data-id="${pid}"]`).forEach(r=>{if(label===S.sort){floatOn(r,d);const s=r.querySelector('.sc');s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop')}});
    if(pid===S.me){const t=document.querySelector(`.tile[data-l="${CSS.escape(label)}"]`);if(t){floatOn(t,d);t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}}})}
function bump(pid,label,d){const p=player(pid),f=p&&p.fields.find(f=>f.label===label);if(f&&d)applyChanges([{pid,to:f.value+d}],label,'hôte')}

/* classement */
function lineHTML(p,i,n,rel,hideT){
  const on=S.set.rage&&!hideT;let main='';
  if(on&&S.set.rankTitles&&n>=2){const{slot,t}=titleOf(p,i,n);main=`<small class="${slot==='r1'?'rg':slot==='last'?'rl':''}">${esc(t)}</small>`}
  else if(i===0)main='<small>En tête</small>';
  let tags='';
  if(on){
    if(rel==='copieur'&&S.set.ev.copieur!=='off')tags+='<span class="tg">Copieur</span>';
    if(rel==='suiveur'&&S.set.ev.suiveur!=='off')tags+='<span class="tg">Suiveur</span>';
    const e=S.events[p.id];if(e&&e.exp>Date.now())tags+=`<span class="tg ev">${esc(e.text)}</span>`}
  return main+(tags?`<span class="tags">${tags}</span>`:'')}
function renderBoard(el,host){
  const old=new Map([...el.children].map(c=>[c.dataset.id,c.getBoundingClientRect().top]));
  const rows=sorted(),n=rows.length,max=Math.max(1,...rows.map(p=>val(p,S.sort)||0)),lead=val(rows[0]||{fields:[]},S.sort)||0;
  const me=player(S.me),hideT=host?false:!!(me&&me.hide);
  const keep=new Set(rows.map(p=>p.id));
  [...el.children].forEach(c=>{if(!keep.has(c.dataset.id))c.remove()});
  rows.forEach((p,i)=>{
    let r=el.querySelector(`[data-id="${p.id}"]`);
    if(!r){r=document.createElement('div');r.className='rowp enter'+(host?' hostrow':'');r.dataset.id=p.id;
      r.innerHTML=`<div class="fill"></div>${host?'<button class="chk" type="button" data-chk>✓</button>':''}<div class="rank"></div><div class="av"></div><div class="nm"></div><div class="sc"><span class="n num" data-v="0">0</span><span class="qb"></span></div>`}
    const v=val(p,S.sort);
    let rel='';if(v!=null){if(rows.some(q=>q!==p&&val(q,S.sort)===v))rel='copieur';
      else if(i>0){const up=val(rows[i-1],S.sort);if(up!=null&&lead>0&&up-v<=S.set.pClose/100*lead)rel='suiveur'}}
    r.dataset.rank=i+1;r.classList.toggle('me',!host&&p.id===S.me);r.classList.toggle('sel',host&&S.targets.has(p.id));
    if(host){const c=r.querySelector('.chk');c.setAttribute('aria-pressed',S.targets.has(p.id));c.setAttribute('aria-label','Sélectionner '+p.name)}
    r.querySelector('.rank').textContent=i+1;
    const av=r.querySelector('.av');av.style.background=p.color;av.textContent=p.name.slice(0,1).toUpperCase();
    r.querySelector('.nm').innerHTML=esc(p.name)+lineHTML(p,i,n,rel,hideT);
    r.querySelector('.fill').style.width=(v==null?0:Math.max(4,Math.max(0,v)/max*100))+'%';
    const nn=r.querySelector('.n');if(v==null){nn.textContent='—';nn.dataset.v=0;nn.dataset.p='dash'}else countTo(nn,v);
    const qb=r.querySelector('.qb');
    if(host){const f=p.fields.find(f=>f.label===S.sort);
      qb.innerHTML=f?`<button data-a="-" aria-label="Retirer ${S.step} à ${esc(p.name)}">−</button><button data-a="+" aria-label="Ajouter ${S.step} à ${esc(p.name)}">+</button>`:''}
    el.appendChild(r);
  });
  [...el.children].forEach(c=>{const o=old.get(c.dataset.id);if(o==null)return;const d=o-c.getBoundingClientRect().top;
    if(Math.abs(d)>1){c.style.transition='none';c.style.transform=`translateY(${d}px)`;c.getBoundingClientRect();
      c.style.transition='transform .6s cubic-bezier(.2,.8,.2,1)';c.style.transform=''}});
}
$('#boardHost').addEventListener('click',e=>{const row=e.target.closest('.rowp');if(!row)return;
  const b=e.target.closest('[data-a]');
  if(b)bump(row.dataset.id,S.sort,b.dataset.a==='+'?S.step:-S.step);
  else{const id=row.dataset.id;S.targets.has(id)?S.targets.delete(id):S.targets.add(id);renderAll()}});

/* demandes */
function renderReqs(){const box=$('#reqs');box.hidden=!S.reqs.length||S.set.guestMode!=='propose';if(box.hidden){box.innerHTML='';return}
  box.innerHTML='<h3>Demandes à valider ('+S.reqs.length+')</h3>'+S.reqs.map(q=>{const p=player(q.pid);
    return `<div class="req" data-q="${q.id}"><div class="t">${esc(p?p.name:'?')} · ${esc(q.label)}<small>${+q.from} → ${+q.to} (saisi : ${esc(q.txt)})</small></div>
    <div class="row2"><button class="btn sm ok" data-yes>Valider</button><button class="btn sm no" data-no>Refuser</button></div></div>`}).join('')}
$('#reqs').addEventListener('click',e=>{const el=e.target.closest('.req');if(!el)return;
  const q=S.reqs.find(q=>q.id===el.dataset.q);if(!q)return;
  S.reqs=S.reqs.filter(x=>x!==q);
  if(e.target.closest('[data-yes]')){S.notes[q.pid]={k:'ok',t:'Validé par l’hôte : '+q.label+' = '+q.to};applyChanges([{pid:q.pid,to:q.to}],q.label,'validé')}
  else if(e.target.closest('[data-no]')){S.notes[q.pid]={k:'no',t:'Refusé par l’hôte : '+q.label+' reste à '+q.from};renderAll()}});

/* journal */
function feedRow(e){return `<div class="jl"><span class="av sm" style="background:${e.color}">${esc(e.name[0].toUpperCase())}</span>
  <div class="t"><b>${esc(e.name)}</b> <b class="${e.d>0?'pos':'neg'}">${e.d>0?'+':''}${+e.d}</b> ${esc(e.label)}<small>${+e.from} → ${+e.to} · ${hhmmss(e.t)} · ${esc(e.src)}</small></div></div>`}
function renderJournal(){const k=S.jTab;
  document.querySelectorAll('[data-jt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.jt===k));
  let L=S.log;if(k==='gain')L=L.filter(e=>e.d>0);if(k==='perte')L=L.filter(e=>e.d<0);
  let head='';
  if(k!=='rec'){const tot={};L.forEach(e=>tot[e.name]=(tot[e.name]||0)+e.d);
    const ent=Object.entries(tot).sort((a,b)=>k==='gain'?b[1]-a[1]:a[1]-b[1]);
    head=`<div class="tots">`+ent.map(([n,v])=>`<span class="tg2">${esc(n)} <b class="${v>0?'pos':'neg'}">${v>0?'+':''}${v}</b></span>`).join('')+`</div>`}
  $('#jBody').innerHTML=head+(L.length?L.slice(0,40).map(feedRow).join(''):'<p class="hint">Rien pour le moment.</p>');
  $('#gLog').innerHTML=S.log.slice(0,4).map(feedRow).join('')}
document.querySelectorAll('[data-jt]').forEach(b=>b.onclick=()=>{S.jTab=b.dataset.jt;renderJournal()});

/* fiches */
function renderFiches(){
  $('#fiches').innerHTML=S.players.map(p=>`
   <div class="card" data-p="${esc(p.id)}">
    <div class="ch"><span class="av" style="background:${esc(p.color)};width:34px;height:34px">${esc(p.name[0].toUpperCase())}</span>
      <input type="text" data-name value="${esc(p.name)}" aria-label="Nom du joueur"><button class="x" data-delp aria-label="Retirer ${esc(p.name)}" title="Retirer le joueur">🗑</button></div>
    ${p.fields.map(f=>`<div class="fl" data-f="${esc(f.id)}">
      <input type="text" data-label value="${esc(f.label)}" aria-label="Nom du champ">
      <div class="stepper"><button data-d="-" aria-label="Retirer ${S.step}">−</button><span class="val">${+f.value}</span><button data-d="+" aria-label="Ajouter ${S.step}">+</button></div>
      <button class="x" data-delf aria-label="Supprimer le champ ${esc(f.label)}">×</button></div>`).join('')}
    <div><button class="btn sm" data-addf>+ Ajouter un champ</button></div>
   </div>`).join('');
}
$('#fiches').addEventListener('click',e=>{
  const card=e.target.closest('.card');if(!card)return;const p=player(card.dataset.p);
  const fe=e.target.closest('.fl'),f=fe&&p.fields.find(f=>f.id===fe.dataset.f);
  if(e.target.closest('[data-d]')&&f){bump(p.id,f.label,e.target.closest('[data-d]').dataset.d==='+'?S.step:-S.step)}
  else if(e.target.closest('[data-delf]')&&f){(S.set.sameNames?S.players:[p]).forEach(q=>{q.fields=q.fields.filter(x=>x.label!==f.label)});afterStruct()}
  else if(e.target.closest('[data-addf]')){let n=1,l='Nouveau';while(p.fields.some(x=>x.label===l)||(S.set.sameNames&&labels().includes(l)))l='Nouveau '+(++n);
    (S.set.sameNames?S.players:[p]).forEach(q=>q.fields.push({id:nid(),label:l,value:startFor(l)}));afterStruct()}
  else if(e.target.closest('[data-delp]')){S.players=S.players.filter(x=>x!==p);S.reqs=S.reqs.filter(q=>q.pid!==p.id);S.targets.delete(p.id);
    if(S.me===p.id)S.me=guests()[0]?.id;afterStruct()}
});
$('#fiches').addEventListener('change',e=>{
  const card=e.target.closest('.card');const p=player(card.dataset.p);
  if(e.target.matches('[data-name]')){p.name=e.target.value.trim()||p.name;afterStruct()}
  if(e.target.matches('[data-label]')){const f=p.fields.find(f=>f.id===e.target.closest('.fl').dataset.f),nl=e.target.value.trim();
    if(nl&&nl!==f.label){const old=f.label;(S.set.sameNames?S.players:[p]).forEach(q=>q.fields.forEach(x=>{if(x.label===old)x.label=nl}));if(S.sort===old)S.sort=nl}
    afterStruct()}
});
function afterStruct(){const l=labels();if(!l.includes(S.sort))S.sort=l[0]||'Points';renderAll(true)}
function harmonize(){const l=labels();S.players.forEach(p=>l.forEach(x=>{if(!p.fields.some(f=>f.label===x))p.fields.push({id:nid(),label:x,value:startFor(x)})}))}
function addPlayer(name){const l=S.set.sameNames&&labels().length?labels():PRESETS[S.preset];
  const p={id:nid(),name,color:COLORS[uid%COLORS.length],title:'',hide:false,fields:l.map(x=>({id:nid(),label:x,value:startFor(x)}))};S.players.push(p);return p}
$('#addP').onclick=()=>{const i=$('#newName'),n=i.value.trim();if(!n)return;addPlayer(n);i.value='';afterStruct()};
$('#scan').onclick=()=>{const used=new Set(S.players.map(p=>p.name));addPlayer(GUESTS.find(g=>!used.has(g))||'Joueur '+(S.players.length+1));afterStruct()};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
  S.preset=b.dataset.preset;
  S.players.forEach(p=>{p.fields=PRESETS[S.preset].map(l=>p.fields.find(f=>f.label===l)||{id:nid(),label:l,value:startFor(l)})});
  S.sort=PRESETS[S.preset][0];afterStruct()});
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{S.step=+b.dataset.step;renderAll()});
$('#sortSel').onchange=e=>{S.sort=e.target.value;renderAll()};
$('#meSel').onchange=e=>{S.me=e.target.value;renderAll()};

/* réglages */
$('#opsSet').innerHTML=OPS.map(o=>`<button class="chip" data-sop="${o[0]}" aria-label="${o[2]}">${o[1]} ${o[2]}</button>`).join('');
$('#opsSet').addEventListener('click',e=>{const b=e.target.closest('[data-sop]');if(!b)return;
  const k=b.dataset.sop,on=Object.values(S.set.ops).filter(Boolean).length;if(S.set.ops[k]&&on===1)return;S.set.ops[k]=!S.set.ops[k];renderAll()});
$('#persoBox').innerHTML=SLOTS.map(([k,l])=>`<label>${l}<input type="text" data-cu="${k}" maxlength="40"></label>`).join('');
$('#persoBox').addEventListener('change',e=>{const k=e.target.dataset.cu;if(k){S.set.custom[k]=e.target.value.trim()||S.set.custom[k];renderAll()}});
$('#evtBox').innerHTML=EVT.map(([k,l,only])=>`<div class="evt"><span>${l}</span><select data-ev="${k}" aria-label="${esc(l)}">${(only||['off','name','modal','both']).map(m=>`<option value="${m}">${MODES[m]}</option>`).join('')}</select></div>`).join('');
$('#evtBox').addEventListener('change',e=>{const k=e.target.dataset.ev;if(k){S.set.ev[k]=e.target.value;renderAll()}});
document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{S.set.role=b.dataset.role;syncRole();afterStruct()});
document.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{S.set.guestMode=b.dataset.gm;renderAll()});
document.querySelectorAll('[data-lvl]').forEach(b=>b.onclick=()=>{S.set.level=b.dataset.lvl;renderAll()});
function syncRole(){const h=S.players.find(p=>p.host);
  if(S.set.role==='player'&&!h){const p=addPlayer('Vous (hôte)');p.host=true}
  if(S.set.role==='mj'&&h){S.players=S.players.filter(p=>!p.host);S.targets.delete(h.id)}
  if(!player(S.me))S.me=guests()[0]?.id}
$('#sNames').onchange=e=>{S.set.sameNames=e.target.checked;if(S.set.sameNames)harmonize();afterStruct()};
$('#sStart').onchange=e=>{S.set.sameStart=e.target.checked;renderAll()};
$('#sStartN').onchange=e=>{S.set.start=Math.round(+e.target.value||0);renderAll()};
$('#sReset').onclick=()=>{S.players.forEach(p=>p.fields.forEach(f=>{f.value=S.set.start}));renderAll(true)};
$('#sRage').onchange=e=>{S.set.rage=e.target.checked;renderAll()};
$('#sRank').onchange=e=>{S.set.rankTitles=e.target.checked;renderAll()};
$('#sCust').onchange=e=>{S.set.allowCustom=e.target.checked;renderAll()};
$('#sRecapR').onchange=e=>{S.set.recapRage=e.target.checked;renderAll()};
$('#pClose').onchange=e=>{S.set.pClose=Math.max(0,Math.min(50,+e.target.value||0));renderAll()};
$('#pMid').onchange=e=>{S.set.pMid=Math.max(5,Math.min(80,+e.target.value||30));renderAll()};

function setTab(t){S.tab=t;['podium','fiches','jour','regl'].forEach(k=>{$('#p-'+k).hidden=k!==t;$('#tb-'+k).setAttribute('aria-selected',k===t)});renderAll(true)}


/* récap vocal */
function recapText(){const rows=sorted(),lab=S.sort.toLowerCase(),n=rows.length;
  if(!n)return'Aucun joueur pour le moment.';
  const on=S.set.rage&&S.set.recapRage&&S.set.rankTitles&&n>1;
  const parts=rows.map((p,i)=>{const v=val(p,S.sort);if(v==null)return`${p.name} n'a pas de champ ${lab}.`;
    if(on){const t=titleOf(p,i,n).t.toLowerCase();const lead=i===0?'Tout en haut':i===n-1?'Tout en bas':'Ensuite';return`${lead}, ${t} ${p.name}, ${v} ${lab}.`}
    return`${i===0?'En tête':'Ensuite'}, ${p.name}, ${v} ${lab}.`});
  return'Récap. '+parts.join(' ')}
function recap(dev){const t=recapText(),b=$('#recapBox'),on=S.snd[dev].voice;b.hidden=false;
  b.innerHTML=esc(t)+'<div class="hint">'+(on?'Si vous n’entendez rien, le son est peut-être bloqué dans cet aperçu.':'Voix coupée sur cet appareil : le récap reste écrit.')+'</div>';
  if(on)speakRaw(t)}
$('#recapH').onclick=()=>recap('h');$('#recapG').onclick=()=>recap('g');

/* fenêtres d'événements */
function renderModal(){const m=S.modalQ[0],hc=$('#mH'),gc=$('#mG'),cont=S.set.guestMode==='solo'?hc:gc,other=cont===hc?gc:hc;
  other.innerHTML='';other.dataset.k='';
  if(!m){cont.innerHTML='';cont.dataset.k='';return}
  const me=player(S.me);if(cont===gc&&me&&me.hide){S.modalQ.shift();renderModal();return}
  if(cont.dataset.k===m.k)return;cont.dataset.k=m.k;
  cont.innerHTML=`<div class="mb" role="dialog" aria-label="Événement"><div class="mk">${esc(m.text)}</div><div class="mn">${esc(m.name)}</div><div class="ms">${+m.from} → ${+m.to}</div><button class="btn pri" data-ok>OK</button></div>`;
  clearTimeout(S.mt);S.mt=setTimeout(closeModal,6000)}
function closeModal(){const m=S.modalQ.shift();if(m&&typeof Net!=='undefined')Net.seen.add(m.k);$('#mH').dataset.k='';$('#mG').dataset.k='';renderAll()}
[$('#mH'),$('#mG')].forEach(c=>c.addEventListener('click',e=>{if(e.target.closest('[data-ok]'))closeModal()}));

/* invité */
function renderGuest(){
  const gm=S.set.guestMode,gs=guests(),me=player(S.me)||gs[0];
  $('#gSolo').hidden=gm!=='solo';$('#gBody').hidden=gm==='solo';$('#gCalc').hidden=gm!=='propose';
  $('#meSel').innerHTML=gs.map(p=>`<option value="${p.id}"${p.id===S.me?' selected':''}>${esc(p.name)}</option>`).join('');
  if(!me){$('#meName').textContent='';$('#stats').innerHTML='';return}
  S.me=me.id;$('#meName').textContent=me.name;
  const box=$('#stats'),have=[...box.children].map(c=>c.dataset.l+'|'+c.dataset.p).join(),want=me.fields.map(f=>f.label+'|'+me.id).join();
  if(have!==want){box.innerHTML=me.fields.map(f=>`<div class="tile" data-l="${esc(f.label)}" data-p="${me.id}"><div class="l">${esc(f.label)}</div><div class="v num" data-v="0">0</div></div>`).join('')}
  me.fields.forEach((f,i)=>countTo(box.children[i].querySelector('.v'),f.value));
  const n=S.notes[me.id];$('#gNote').innerHTML=n&&gm==='propose'?`<div class="note ${esc(n.k)}">${esc(n.t)}</div>`:'';
  $('#meSet').hidden=!S.set.rage;$('#gTitleRow').hidden=!S.set.rage||!S.set.allowCustom;
  $('#gHide').checked=!!me.hide;if(document.activeElement!==$('#gTitle'))$('#gTitle').value=me.title||'';
  const sel=gField,sig=me.id+me.fields.map(f=>f.id+f.label).join('|');
  if(sel.dataset.sig!==sig){const cur=sel.value;sel.innerHTML=me.fields.map(f=>`<option value="${f.id}">${esc(f.label)}</option>`).join('');
    if(me.fields.some(f=>f.id===cur))sel.value=cur;sel.dataset.sig=sig}
}
$('#gHide').onchange=e=>{const p=player(S.me);if(p){p.hide=e.target.checked;renderAll()}};
$('#gTitle').onchange=e=>{const p=player(S.me);if(p){p.title=e.target.value.trim();renderAll()}};

function renderSettings(){
  const s=S.set;
  document.documentElement.dataset.skin=S.skin;
  document.querySelectorAll('.skin').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===S.skin));
  document.querySelectorAll('.skin .pv').forEach(el=>paint(el,128,el.closest('.skin').dataset.skin));
  $('#skinSel').value=S.skin;$('#sAuto').checked=s.autoTheme;$('#gTheme').value=S.gTheme;
  if(document.activeElement!==$('#pDur'))$('#pDur').value=s.evDur;
  ['h','g'].forEach(d=>{$('#'+d+'Fx').setAttribute('aria-pressed',S.snd[d].fx);$('#'+d+'Voice').setAttribute('aria-pressed',S.snd[d].voice)});
  document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===s.role));
  document.querySelectorAll('[data-gm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gm===s.guestMode));
  document.querySelectorAll('[data-lvl]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lvl===s.level));
  document.querySelectorAll('[data-sop]').forEach(b=>b.setAttribute('aria-pressed',!!s.ops[b.dataset.sop]));
  $('#sNames').checked=s.sameNames;$('#sStart').checked=s.sameStart;$('#sRage').checked=s.rage;$('#sRank').checked=s.rankTitles;
  $('#sCust').checked=s.allowCustom;$('#sRecapR').checked=s.recapRage;
  $('#sStartN').disabled=$('#sReset').disabled=!s.sameStart;
  if(document.activeElement!==$('#sStartN'))$('#sStartN').value=s.start;
  if(document.activeElement!==$('#pClose'))$('#pClose').value=s.pClose;
  if(document.activeElement!==$('#pMid'))$('#pMid').value=s.pMid;
  $('#persoBox').hidden=s.level!=='perso';
  document.querySelectorAll('[data-cu]').forEach(i=>{if(document.activeElement!==i)i.value=s.custom[i.dataset.cu]});
  document.querySelectorAll('[data-ev]').forEach(i=>{i.value=s.ev[i.dataset.ev]});
  $('#joinTxt').textContent=s.guestMode==='solo'?'Mode hôte seul : personne n’a besoin de scanner.':s.guestMode==='view'?'Ils voient le classement en direct. Seul l’hôte change les valeurs.':'Ils voient le classement et proposent leurs changements. Vous validez.';
}

function renderAll(full){
  S.targets.forEach(id=>{if(!player(id))S.targets.delete(id)});
  if(!player(S.me))S.me=guests()[0]?.id;
  $('#sortSel').innerHTML=labels().map(l=>`<option${l===S.sort?' selected':''}>${esc(l)}</option>`).join('');
  const tl=[...new Set([...S.targets].map(player).filter(Boolean).flatMap(p=>p.fields.map(f=>f.label)))];
  const cur=hField.value;hField.innerHTML=(tl.length?tl:labels()).map(l=>`<option>${esc(l)}</option>`).join('');
  hField.value=(tl.length?tl:labels()).includes(cur)?cur:S.sort;if(!hField.value&&hField.options.length)hField.selectedIndex=0;
  document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.step===S.step));
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===S.preset));
  const names=[...S.targets].map(player).filter(Boolean).map(p=>esc(p.name));
  $('#hTgt').innerHTML=names.length?`Joueurs visés (${names.length}) : <b>${names.join(', ')}</b>`:'Aucun joueur visé. Touchez des lignes.';
  renderSettings();renderBoard($('#boardHost'),true);renderBoard($('#boardGuest'),false);renderGuest();renderReqs();renderJournal();renderModal();
  hUpdate();gUpdate();
  if(S.tab==='fiches'){const ae=document.activeElement;if(full||!(ae&&ae.closest&&ae.closest('#fiches')&&ae.matches('input')))renderFiches()}
}
$('#skinGrid').innerHTML=SKINS.map(k=>`<button type="button" class="skin" data-skin="${k.id}" aria-pressed="false"><span class="pv num"></span>${k.n}<small>${k.d}</small></button>`).join('');
$('#skinSel').innerHTML=SKINS.map(k=>`<option value="${k.id}">${k.n}</option>`).join('');
function setSkin(id){S.skin=id;const k=SKINS.find(k=>k.id===id);if(S.set.autoTheme)setTheme(k.th);renderAll(true)}
$('#skinGrid').addEventListener('click',e=>{const b=e.target.closest('.skin');if(b)setSkin(b.dataset.skin)});
$('#skinSel').onchange=e=>setSkin(e.target.value);
$('#sAuto').onchange=e=>{S.set.autoTheme=e.target.checked};
$('#pDur').onchange=e=>{S.set.evDur=Math.max(2,Math.min(120,+e.target.value||10));renderAll()};
$('#gTheme').innerHTML='<option value="">Thème de l’hôte</option>'+THEMES.map(t=>`<option value="${t.id}">${t.n}</option>`).join('');
$('#gTheme').onchange=e=>{S.gTheme=e.target.value;applyPhoneTheme()};
['h','g'].forEach(d=>{
  $('#'+d+'Fx').onclick=()=>{S.snd[d].fx=!S.snd[d].fx;renderAll();if(S.snd[d].fx)sfx('up')};
  $('#'+d+'Voice').onclick=()=>{S.snd[d].voice=!S.snd[d].voice;if(!S.snd[d].voice){try{speechSynthesis.cancel()}catch(e){}}renderAll()}});
setTheme(theme);renderAll(true);
