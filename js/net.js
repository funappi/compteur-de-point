/* Partage en direct entre téléphones (WebRTC avec PeerJS).
   L'hôte garde l'appli ouverte : il envoie l'état de la partie à chaque invité et reçoit leurs demandes.
   Rien n'est stocké sur un serveur, le service de PeerJS ne sert qu'à mettre les appareils en relation. */
const PEER_SRC=['vendor/peerjs.min.js']; // copie locale de PeerJS 1.5.4 (MIT) : plus de script tiers exécuté sur funappi.github.io
const Net={active:false,peer:null,clients:new Map(),id:'',seen:new Set(),status:'idle',err:'',last:'',lock:null,tries:0,
  pid:null,conn:null,gotYou:false,gotState:false,prof:null,lostN:0,timer:0};
Net.load=()=>new Promise((ok,ko)=>{if(window.Peer)return ok();let i=0;
  const next=()=>{if(i>=PEER_SRC.length)return ko(new Error('load'));const s=document.createElement('script');s.src=PEER_SRC[i++];
    s.onload=()=>window.Peer?ok():next();s.onerror=()=>{s.remove();next()};document.head.appendChild(s)};next()});
Net.link=()=>location.href.split('#')[0]+'#j='+Net.id;

/* ---------- HÔTE ---------- */
Net.snapshot=()=>{const now=Date.now(),ev={};
  Object.entries(S.events).forEach(([k,e])=>{if(e.exp>now)ev[k]={type:e.type,text:e.text,rem:e.exp-now}});
  return{players:S.players,log:S.log.slice(0,60),sort:S.sort,skin:S.skin,theme,set:S.set,events:ev,modalQ:S.modalQ,notes:S.notes,
    props:S.props,ended:S.ended,mg:S.mg,code:S.code,preset:S.preset}};
Net.sendTo=c=>{try{c.send({t:'state',s:Net.snapshot()})}catch(e){}};
Net.push=()=>{if(!Net.active||ROLE!=='host')return;clearTimeout(Net.timer);
  Net.timer=setTimeout(()=>{const s=Net.snapshot(),k=JSON.stringify({...s,events:Object.fromEntries(Object.entries(s.events).map(([i,e])=>[i,[e.type,e.text]]))});
    if(k===Net.last)return;Net.last=k;Net.clients.forEach(cl=>{if(cl.conn.open)try{cl.conn.send({t:'state',s})}catch(e){}})},120)};
Net.wake=async()=>{try{if(navigator.wakeLock&&!Net.lock){Net.lock=await navigator.wakeLock.request('screen');Net.lock.addEventListener('release',()=>{Net.lock=null})}}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Net.active)Net.wake()});

Net.start=async()=>{if(Net.active||Net.status==='connecting'||ROLE!=='host')return;
  Net.status='connecting';Net.err='';Net.sheet();
  try{await Net.load()}catch(e){Net.status='error';Net.err='Impossible de charger la bibliothèque de partage. Le partage demande une connexion internet.';return Net.sheet()}
  const want=sessionStorage.getItem('cpt-peer')||('cpt'+Math.random().toString(36).slice(2,10));
  let peer;try{peer=Net.peer=new Peer(want)}catch(e){Net.status='error';Net.err='Le partage n’est pas disponible sur ce navigateur.';return Net.sheet()}
  peer.on('open',id=>{Net.id=id;Net.active=true;Net.status='ready';Net.tries=0;try{sessionStorage.setItem('cpt-peer',id)}catch(e){}
    Net.wake();Net.last='';Net.sheet();renderAll()});
  peer.on('connection',c=>Net.accept(c));
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>{
    if(e.type==='unavailable-id'&&Net.tries++<3){try{sessionStorage.removeItem('cpt-peer')}catch(_){}try{peer.destroy()}catch(_){}Net.peer=null;Net.status='idle';return Net.start()}
    if(Net.active)return;Net.status='error';Net.err='Connexion au service de partage impossible ('+e.type+').';Net.sheet()});
};
Net.stop=()=>{clearTimeout(Net.timer);Net.clients.forEach(cl=>{try{cl.conn.close()}catch(e){}});Net.clients.clear();
  try{Net.peer&&Net.peer.destroy()}catch(e){}Net.peer=null;Net.active=false;Net.status='idle';Net.id='';Net.last='';Net.tries=0;
  try{sessionStorage.removeItem('cpt-peer')}catch(e){}try{Net.lock&&Net.lock.release()}catch(e){}Net.lock=null;
  if(S.set.guestMode!=='solo')S.set.guestMode='solo';Net.sheet();renderAll()};
Net.accept=c=>{const cl={conn:c,pid:null,name:''};Net.clients.set(c.peer,cl);
  c.on('open',()=>Net.sendTo(c));if(c.open)Net.sendTo(c);
  c.on('data',m=>Net.onHost(cl,m));
  c.on('close',()=>{Net.clients.delete(c.peer);Net.sheet()});c.on('error',()=>{})};
const _str=(v,n)=>String(v==null?'':v).trim().slice(0,n);
Net.onHost=(cl,m)=>{if(!m||typeof m!=='object'||S.set.guestMode==='solo')return;
  if(m.t==='hello'){const name=_str(m.name,20)||'Joueur';let p=m.pid&&player(m.pid);if(p&&p.host)p=null;
    if(!p)p=addPlayer(name);
    if(['m','f','i'].includes(m.gender))p.gender=m.gender;
    cl.pid=p.id;cl.name=p.name;try{cl.conn.send({t:'you',pid:p.id})}catch(e){}
    Net.sheet();afterStruct();return}
  const p=cl.pid&&player(cl.pid);if(!p)return;
  if(m.t==='req'&&S.set.guestMode==='propose'){const f=p.fields.find(f=>f.id===m.fid);if(!f)return;
    const r=evalExpr(f.value,_str(m.txt,20));if(r.empty||r.err)return;
    S.reqs.push({id:nid(),pid:p.id,fid:f.id,label:f.label,from:f.value,to:r.res,txt:_str(m.txt,20)});
    S.notes[p.id]={k:'wait',t:'Demande envoyée : '+f.label+' '+f.value+' → '+r.res+'. En attente de l’hôte.'};sfx('ask');renderAll()}
  else if(m.t==='prof'){if(['m','f','i'].includes(m.gender))p.gender=m.gender;
    if(typeof m.hide==='boolean')p.hide=m.hide;if(typeof m.hideEv==='boolean')p.hideEv=m.hideEv;renderAll(true)}
  else if(m.t==='prop'&&SLOT_ORDER.includes(m.slot)&&m.entry&&_str(m.entry.m,40)){
    S.props.push({id:nid(),pid:p.id,slot:m.slot,entry:T(_str(m.entry.m,40),_str(m.entry.f,40),_str(m.entry.i,40))});sfx('ask');renderAll(true)}
  else if(m.t==='owndel'&&p.own&&SLOT_ORDER.includes(m.slot)){delete p.own[m.slot];renderAll(true)}
  else if(m.t==='mg'&&S.mg[m.id]&&Number.isFinite(+m.n)){const n=Math.max(0,Math.min(1e6,Math.floor(+m.n)));
    if(n>(S.mg[m.id][p.name]||0)){S.mg[m.id][p.name]=n;renderAll()}}};

/* ---------- fenêtre de partage (hôte) ---------- */
Net.mode=()=>S.set.guestMode==='view'?'view':'propose';
Net.sheetEl=()=>{let el=$('#shareSheet');if(!el){el=document.createElement('div');el.id='shareSheet';el.className='sheetbg';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Partager la partie');
  document.body.appendChild(el);
  el.addEventListener('click',e=>{
    if(e.target===el||e.target.closest('[data-sclose]')){el.hidden=true;return}
    const m=e.target.closest('[data-sm]');if(m){S.set.guestMode=m.dataset.sm;renderAll();Net.sheet();return}
    if(e.target.closest('[data-sstart]')){if(S.set.guestMode==='solo')S.set.guestMode='propose';Net.start();return}
    if(e.target.closest('[data-sstop]')){Net.stop();return}
    if(e.target.closest('[data-scopy]')){const i=$('#shareLink');i.select();let ok=false;
      try{navigator.clipboard.writeText(Net.link());ok=true}catch(_){}if(!ok)try{document.execCommand('copy')}catch(_){}
      e.target.closest('[data-scopy]').textContent='Lien copié';return}
    if(e.target.closest('[data-sshare]')){try{navigator.share({title:'Compteur de points',text:'Rejoins la partie',url:Net.link()})}catch(_){}}});}
  return el};
Net.openSheet=()=>{const el=Net.sheetEl();el.hidden=false;Net.sheet()};
Net.sheet=()=>{const el=$('#shareSheet');if(!el||el.hidden&&!Net.active&&Net.status==='idle')return;if(!el)return;
  const mode=Net.mode(),chips=`<div class="row2" role="group" aria-label="Ce que voient les invités"><button class="chip" type="button" data-sm="view" aria-pressed="${mode==='view'}">Ils voient le classement</button><button class="chip" type="button" data-sm="propose" aria-pressed="${mode==='propose'}">Ils voient et proposent</button></div>`;
  let h='<h2>Partager la partie</h2>';
  if(Net.active){const cl=[...Net.clients.values()].filter(c=>c.pid);
    h+=`<p>Les invités scannent ce code, ou ouvrent le lien. Gardez cet écran allumé : l’appli reste connectée tant qu’elle est ouverte.</p>
     <div class="qrbox"><canvas id="shareQr" aria-label="QR code pour rejoindre la partie"></canvas></div>
     <input type="text" id="shareLink" readonly value="${esc(Net.link())}" aria-label="Lien de la partie">
     <div class="row2"><button class="btn pri" type="button" data-scopy>Copier le lien</button>${navigator.share?'<button class="btn" type="button" data-sshare>Partager…</button>':''}</div>
     ${chips}
     <div class="st ok"><i></i><span>${cl.length?cl.length+' joueur'+(cl.length>1?'s':'')+' connecté'+(cl.length>1?'s':''):'En attente des invités'}</span></div>
     ${cl.length?`<div class="who">${cl.map(c=>`<span>${esc(c.name)}</span>`).join('')}</div>`:''}
     <div class="row2"><button class="btn" type="button" data-sstop>Arrêter le partage</button><button class="btn" type="button" data-sclose>Fermer</button></div>`}
  else if(Net.status==='connecting')h+=`<div class="st"><i></i><span>Connexion au service de partage…</span></div>`;
  else{h+=`<p>Par défaut, vous comptez seul sur ce téléphone. Pour que les autres suivent le classement sur le leur, démarrez le partage : un QR code s’affiche.</p>${chips}
    ${Net.status==='error'?`<div class="st ko"><i></i><span>${esc(Net.err)}</span></div>`:''}
    <div class="row2"><button class="btn pri" type="button" data-sstart>${Net.status==='error'?'Réessayer':'Démarrer le partage'}</button><button class="btn" type="button" data-sclose>Plus tard</button></div>`}
  el.innerHTML=`<div class="sheet">${h}</div>`;
  if(Net.active){const cv=$('#shareQr');try{QR.draw(cv,Net.link(),8)}catch(e){cv.replaceWith(Object.assign(document.createElement('p'),{textContent:'QR code indisponible : utilisez le lien.'}))}}};
$('#shareBtn').onclick=Net.openSheet;
document.addEventListener('click',e=>{const b=e.target.closest('[data-gm]');if(!b||ROLE!=='host')return;
  if(b.dataset.gm!=='solo'&&!Net.active)Net.openSheet();else if(b.dataset.gm==='solo'&&Net.active)Net.stop()});

/* ---------- INVITÉ ---------- */
Net.send=m=>{try{if(Net.conn&&Net.conn.open)Net.conn.send(m)}catch(e){}};
Net.sendReq=(fid,txt)=>Net.send({t:'req',fid,txt});
Net.sendMg=(id,n)=>Net.send({t:'mg',id,n});
Net.profKey='cpt-guest-'+JOIN_ID;
Net.ov=()=>{let el=$('#joinOv');if(!el){el=document.createElement('div');el.id='joinOv';el.className='sheetbg';document.body.appendChild(el)}return el};
Net.showForm=(msg)=>{const el=Net.ov(),pr=Net.prof||{};el.hidden=false;let g=pr.gender||'i';
  el.innerHTML=`<form class="sheet" id="joinForm"><h2>Rejoindre la partie</h2><p>${esc(msg||'Dis-nous qui tu es pour apparaître dans le classement.')}</p>
   <input type="text" id="jName" maxlength="20" placeholder="Ton prénom" autocomplete="given-name" aria-label="Ton prénom" value="${esc(pr.name||'')}" required>
   <div class="row2" role="group" aria-label="Genre pour adapter les titres"><button class="chip" type="button" data-jg="m">Un homme</button><button class="chip" type="button" data-jg="f">Une femme</button><button class="chip" type="button" data-jg="i">Autre</button></div>
   <p>Le genre sert à accorder ton titre. « Autre » donne l’écriture inclusive.</p>
   <button class="btn pri" type="submit">Rejoindre</button></form>`;
  const setG=()=>el.querySelectorAll('[data-jg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.jg===g));setG();
  el.querySelectorAll('[data-jg]').forEach(b=>b.onclick=()=>{g=b.dataset.jg;setG()});
  $('#joinForm').onsubmit=e=>{e.preventDefault();const name=$('#jName').value.trim();if(!name)return;
    Net.prof={...pr,name,gender:g};try{localStorage.setItem(Net.profKey,JSON.stringify(Net.prof))}catch(_){}Net.connect()}};
Net.showMsg=(msg,retry)=>{const el=Net.ov();el.hidden=false;
  el.innerHTML=`<div class="sheet"><h2>Partie</h2><div class="st ${retry?'ko':''}"><i></i><span>${esc(msg)}</span></div>${retry?'<div class="row2"><button class="btn pri" type="button" id="jRetry">Réessayer</button></div>':''}</div>`;
  const r=$('#jRetry');if(r)r.onclick=()=>{Net.lostN=0;Net.connect()}};
Net.ready=()=>{if(Net.gotYou&&Net.gotState){const el=$('#joinOv');if(el)el.hidden=true;Net.bar('');Net.lostN=0}};
Net.bar=t=>{let b=$('#netBar');if(!b){b=document.createElement('div');b.id='netBar';b.className='netbar';b.setAttribute('role','status');document.body.appendChild(b)}b.hidden=!t;b.textContent=t||''};
Net.connect=async()=>{if(ROLE!=='guest')return;Net.gotYou=false;Net.gotState=false;Net.showMsg('Connexion à la partie…');
  try{await Net.load()}catch(e){return Net.showMsg('Impossible de charger la connexion. Vérifie ton réseau.',true)}
  clearTimeout(Net.timer);Net.timer=setTimeout(()=>{if(!(Net.gotYou&&Net.gotState))Net.showMsg('La partie ne répond pas. L’hôte a-t-il gardé l’appli ouverte avec le partage démarré ?',true)},15000);
  const open=()=>{const c=Net.conn=Net.peer.connect(JOIN_ID,{reliable:true,serialization:'json'});
    c.on('open',()=>c.send({t:'hello',name:Net.prof.name,gender:Net.prof.gender,pid:Net.prof.pid}));
    c.on('data',Net.onGuest);c.on('close',Net.lost);c.on('error',()=>{})};
  try{Net.peer&&Net.peer.destroy()}catch(e){}
  const peer=Net.peer=new Peer();
  peer.on('open',open);
  peer.on('error',e=>{if(e.type==='peer-unavailable')Net.showMsg('Partie introuvable. Vérifie que l’hôte a démarré le partage et garde l’appli ouverte.',true);
    else if(e.type==='network'||e.type==='server-error'||e.type==='socket-error')Net.showMsg('Connexion au service de partage impossible.',true)})};
Net.lost=()=>{if(ROLE!=='guest')return;Net.bar('Connexion perdue… reconnexion');
  if(++Net.lostN>6){Net.bar('');return Net.showMsg('L’hôte a quitté la partie ou la connexion est coupée.',true)}
  setTimeout(()=>{if(!(Net.conn&&Net.conn.open))Net.connect()},2500)};
Net.onGuest=m=>{if(!m||typeof m!=='object')return;
  if(m.t==='you'){if(!/^[\w.-]{1,40}$/.test(m.pid))return;Net.pid=m.pid;S.me=m.pid;Net.prof=Net.prof||{};Net.prof.pid=m.pid;try{localStorage.setItem(Net.profKey,JSON.stringify(Net.prof))}catch(e){}Net.gotYou=true;Net.ready()}
  else if(m.t==='state'&&m.s){Net.apply(m.s);Net.gotState=true;Net.ready()}};
/* Tout ce que l'hôte envoie est traité comme non fiable : types forcés, identifiants et couleurs vérifiés,
   textes limités en taille. Les textes sont en plus échappés à l'affichage (esc). */
Net.clean=s=>{
  const id=v=>/^[\w.-]{1,40}$/.test(v)?String(v):'x',
    num=v=>typeof v!=='boolean'&&v!==null&&v!==''&&Number.isFinite(+v)?+v:0,
    col=v=>/^#[0-9a-f]{3,8}$/i.test(v)?v:'#888888',
    str=v=>String(v==null?'':v).slice(0,300),
    arr=a=>Array.isArray(a)?a.slice(0,300):[],
    obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},
    own=o=>Object.fromEntries(Object.entries(obj(o)).filter(([k])=>k!=='__proto__'&&k!=='constructor'&&k!=='prototype').slice(0,200));
  s=obj(s);
  const out={...s};
  out.players=arr(s.players).map(p=>({...own(p),id:id(obj(p).id),name:str(obj(p).name)||'?',color:col(obj(p).color),
    fields:arr(obj(p).fields).map(f=>({...own(f),id:id(obj(f).id),label:str(obj(f).label),value:num(obj(f).value)}))}));
  out.log=arr(s.log).map(e=>({...own(e),id:id(obj(e).id),pid:id(obj(e).pid),name:str(obj(e).name),color:col(obj(e).color),label:str(obj(e).label),
    src:str(obj(e).src),t:num(obj(e).t),from:num(obj(e).from),to:num(obj(e).to),d:num(obj(e).d)}));
  out.events=Object.fromEntries(Object.entries(obj(s.events)).slice(0,100).filter(([k])=>/^[\w.-]{1,40}$/.test(k))
    .map(([k,e])=>[k,{type:str(obj(e).type),text:str(obj(e).text),rem:num(obj(e).rem)}]));
  out.modalQ=arr(s.modalQ).map(m=>({...own(m),k:id(obj(m).k),text:str(obj(m).text),name:str(obj(m).name),from:num(obj(m).from),to:num(obj(m).to)}));
  out.notes=Object.fromEntries(Object.entries(obj(s.notes)).slice(0,100).filter(([k])=>/^[\w.-]{1,40}$/.test(k))
    .map(([k,n])=>[k,{k:['wait','ok','no'].includes(obj(n).k)?n.k:'wait',t:str(obj(n).t)}]));
  out.props=arr(s.props).map(p=>({...own(p),id:id(obj(p).id),pid:id(obj(p).pid),slot:str(obj(p).slot)}));
  out.skin=SKINS.some(k=>k.id===s.skin)?s.skin:S.skin;
  out.theme=THEMES.some(k=>k.id===s.theme)?s.theme:undefined;
  out.sort=s.sort==null?s.sort:str(s.sort);out.code=s.code==null?s.code:str(s.code);out.preset=s.preset==null?s.preset:str(s.preset);out.ended=!!s.ended;
  out.set=own(s.set);out.mg=s.mg==null?s.mg:own(s.mg);
  return out};
Net.apply=s=>{
  s=Net.clean(s);
  const prev={};S.players.forEach(p=>p.fields.forEach(f=>{prev[p.id+'|'+f.label]=f.value}));
  const oldEv=new Set(Object.keys(S.events).map(k=>k+S.events[k].text));
  S.players=s.players||[];S.log=s.log||[];S.sort=s.sort;S.skin=s.skin;S.set=s.set;S.notes=s.notes||{};S.props=s.props||[];S.ended=!!s.ended;
  S.mg=s.mg||S.mg;S.code=s.code;S.preset=s.preset;
  const now=Date.now();S.events={};let newEv=null;
  Object.entries(s.events||{}).forEach(([k,e])=>{S.events[k]={type:e.type,text:e.text,exp:now+e.rem};setTimeout(renderAll,e.rem+100);
    if(!oldEv.has(k+e.text))newEv=newEv||{k,e}});
  S.modalQ=(s.modalQ||[]).filter(m=>!Net.seen.has(m.k));
  if(Net.pid)S.me=Net.pid;
  if(s.theme&&s.theme!==theme)setTheme(s.theme);
  renderAll();
  let mine=0,any=false;
  S.players.forEach(p=>p.fields.forEach(f=>{const o=prev[p.id+'|'+f.label];if(o==null||o===f.value)return;const d=f.value-o;any=true;
    if(f.label===S.sort)document.querySelectorAll(`.rowp[data-id="${p.id}"]`).forEach(r=>floatOn(r,d));
    if(p.id===S.me){mine+=d;const t=document.querySelector(`.tile[data-l="${CSS.escape(f.label)}"]`);if(t)floatOn(t,d)}}));
  if(newEv){sfx('event');const p=player(newEv.k);speak(newEv.e.text+(p?'. '+p.name:''))}
  else if(any&&mine)sfx(mine>=0?'up':'down')};
if(ROLE==='guest'){
  document.addEventListener('click',e=>{const g=e.target.closest('[data-gen],[data-gset]');if(g)Net.send({t:'prof',gender:g.dataset.gen||g.dataset.gset});
    const od=e.target.closest('[data-owndel]');if(od)Net.send({t:'owndel',slot:od.dataset.owndel});
    if(e.target.closest('[data-psend]')){const d=S.gDraft;if(!d.m.trim())return;const en=T(d.m.trim(),d.f.trim(),d.i.trim());if(!en.i&&en.f)en.i=autoInclusive(en.m,en.f);
      Net.send({t:'prop',slot:d.slot,entry:en})}},true);
  document.addEventListener('change',e=>{const h=e.target.closest('[data-hide]');if(h)Net.send({t:'prof',[h.dataset.hide]:h.checked})},true);
  try{Net.prof=JSON.parse(localStorage.getItem(Net.profKey)||'null')}catch(e){}
  if(Net.prof&&Net.prof.name)Net.connect();else Net.showForm();
}
POST.push(()=>{
  if(ROLE==='host'){Net.push();$('#shareBtn').classList.toggle('on',Net.active)}});
