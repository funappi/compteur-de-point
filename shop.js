/* Options payantes (démo : aucun vrai paiement) */
const STEAL_PRICES={25:2.5,50:6,75:11.5,100:20};
const VOL_PRICES={25:1.5,50:2.5,75:3.5,100:5};
const SILENT_PRICE=1;
const JOKES=[
  {id:'carton',n:'Couronne en carton',p:0.99,d:'Un badge doré sur ton nom pendant une minute. Aucun effet.'},
  {id:'excuse',n:'Excuse officielle',p:0.5,d:'Affiche une excuse crédible à tout le monde.'},
  {id:'applaus',n:'Applaudissements',p:0.5,d:'Le public t’applaudit. Rien ne change.'},
  {id:'soupir',n:'Soupir de l’hôte',p:0.3,d:'L’hôte soupire pour toi, sans conséquence.'}];
const EXCUSES=['Le téléphone a glissé.','Les dés étaient mal éclairés.','J’avais le soleil dans les yeux.','C’est la faute de la table.','Je laissais gagner, par pitié.'];
S.shopSel={h:{pct:50,target:'',msg:'',vol:50,sound:false},g:{pct:50,target:'',msg:'',vol:50,sound:false}};
const eur=n=>n.toFixed(2).replace('.',',')+' €';
const walletKey=dev=>dev==='h'?'host':S.me;
const walletOf=dev=>{const k=walletKey(dev);if(S.wallet[k]==null)S.wallet[k]=100;return S.wallet[k]};
const buyerOf=dev=>dev==='h'?S.players.find(p=>p.host):player(S.me);

function showBanner(text,sub,ms){const k=nid();S.banner={k,text,sub:sub||''};renderBanner();
  setTimeout(()=>{if(S.banner&&S.banner.k===k){S.banner=null;renderBanner()}},ms||7000)}
function renderBanner(){['bH','bG'].forEach(id=>{const el=document.getElementById(id);if(!el)return;
  if(!S.banner||(id==='bG'&&S.set.guestMode==='solo')){el.hidden=true;el.innerHTML='';return}
  el.hidden=false;el.innerHTML=esc(S.banner.text)+(S.banner.sub?`<small>${esc(S.banner.sub)}</small>`:'')})}
function loudSound(vol){if(!fxOn())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const t=AC.currentTime,g=Math.max(.05,vol/100*.9);
  for(let i=0;i<6;i++)tone(i%2?660:990,t+i*.2,.18,'square',g)}catch(e){}}

function pay(dev,price){const k=walletKey(dev);if(walletOf(dev)<price){showBanner('Crédit de démo insuffisant','Rechargez dans Options');return false}
  S.wallet[k]=Math.round((walletOf(dev)-price)*100)/100;return true}

function buySteal(dev){const sel=S.shopSel[dev],b=buyerOf(dev);
  if(!b){showBanner('Il faut être joueur pour voler','L’hôte doit choisir « Joueur aussi »');return}
  const t=player(sel.target||'');if(!t||t.id===b.id){showBanner('Choisissez un adversaire');return}
  const tv=val(t,S.sort),bv=val(b,S.sort);if(tv==null||bv==null)return;
  const amt=Math.floor(Math.max(0,tv)*sel.pct/100);if(amt<=0){showBanner('Rien à voler','Cet adversaire n’a pas de points');return}
  if(!pay(dev,STEAL_PRICES[sel.pct]))return;
  applyChanges([{pid:t.id,to:tv-amt},{pid:b.id,to:bv+amt}],S.sort,'Crésus');
  S.modalQ.push({k:nid(),id:b.id,type:'cresus',text:'Crésus : je paie ma couronne',name:b.name,from:bv,to:bv+amt});
  showBanner(`${b.name} vole ${amt} à ${t.name}`,'#méritocratie',8000);sfx('event');speak(`Crésus ! ${b.name} paie sa couronne et vole ${amt} points à ${t.name}`);renderAll()}
function buyMessage(dev){const sel=S.shopSel[dev],txt=sel.msg.trim();if(!txt){showBanner('Écrivez un message');return}
  const price=sel.sound?VOL_PRICES[sel.vol]:SILENT_PRICE;if(!pay(dev,price))return;
  const who=dev==='h'?'L’hôte':(player(S.me)||{name:'Un joueur'}).name;
  showBanner(txt,'Message de '+who+(sel.sound?' · son à '+sel.vol+' %':''),9000);
  if(sel.sound)loudSound(sel.vol);sel.msg='';renderAll()}
function buyJoke(dev,id){const j=JOKES.find(j=>j.id===id),b=buyerOf(dev),name=b?b.name:'L’hôte';if(!pay(dev,j.p))return;
  if(id==='carton'&&b)S.crown[b.id]=Date.now()+60000;
  if(id==='carton')showBanner(name+' porte une couronne en carton','Aucun effet, 100 % style');
  if(id==='excuse')showBanner(EXCUSES[Math.floor(Math.random()*EXCUSES.length)],'Excuse officielle de '+name);
  if(id==='applaus'){showBanner('Applaudissements pour '+name,'Le public est conquis, les points ne bougent pas');sfx('up');setTimeout(()=>sfx('up'),250);setTimeout(()=>sfx('up'),500)}
  if(id==='soupir'){showBanner('L’hôte soupire…','Offert par '+name);sfx('down')}
  renderAll()}

function shopHTML(dev){
  if(!S.set.shop)return'<div class="solo">Les options payantes sont désactivées par l’hôte (Réglages, Avancé).</div>';
  const sel=S.shopSel[dev],b=buyerOf(dev),rivals=S.players.filter(p=>!b||p.id!==b.id);
  if(!rivals.some(p=>p.id===sel.target))sel.target=(rivals[0]||{}).id||'';
  const pc=(map,cur,att)=>`<div class="pct">${Object.keys(map).map(k=>`<button type="button" data-${att}="${k}" aria-pressed="${+k===cur}">${k} % · ${eur(map[k])}</button>`).join('')}</div>`;
  return `<div class="shop" data-dev="${dev}">
   <div class="wallet"><span>Démo : aucun vrai paiement. Crédit : <b class="price">${eur(walletOf(dev))}</b></span><button class="btn sm" data-recharge type="button">Recharger</button></div>
   <div class="deal"><h4>Crésus : voler des points</h4>
     <p>Je paie ma couronne, #méritocratie. Tu prends une part des points de l’adversaire, tout de suite.${b?'':' (Réservé aux joueurs.)'}</p>
     <select data-target aria-label="Adversaire">${rivals.map(p=>`<option value="${p.id}"${p.id===sel.target?' selected':''}>${esc(p.name)} (${val(p,S.sort)??'—'})</option>`).join('')}</select>
     ${pc(STEAL_PRICES,sel.pct,'spct')}
     <button class="btn pri" data-steal type="button"${b?'':' disabled'}>Voler ${sel.pct} % pour ${eur(STEAL_PRICES[sel.pct])}</button></div>
   <div class="deal"><h4>Message à tout le monde</h4>
     <p>Une bannière sur tous les écrans. En option, avec du son à fond sur tous les téléphones (si leur son est activé).</p>
     <input type="text" data-msg maxlength="80" value="${esc(sel.msg)}" placeholder="Ton message" aria-label="Message">
     <div class="pct"><button type="button" data-mode="silent" aria-pressed="${!sel.sound}">Silencieux · ${eur(SILENT_PRICE)}</button><button type="button" data-mode="sound" aria-pressed="${sel.sound}">Avec son</button></div>
     ${sel.sound?pc(VOL_PRICES,sel.vol,'vol'):''}
     <button class="btn pri" data-msgbuy type="button">Envoyer pour ${eur(sel.sound?VOL_PRICES[sel.vol]:SILENT_PRICE)}</button></div>
   <div class="deal"><h4>Options inutiles</h4><p>Pour que même le monde réel soit pay to win.</p>
     ${JOKES.map(j=>`<div class="req"><div class="t">${j.n}<small>${j.d}</small></div><button class="btn sm" data-joke="${j.id}" type="button">${eur(j.p)}</button></div>`).join('')}</div>
  </div>`}

document.addEventListener('click',e=>{const box=e.target.closest('.shop');if(!box)return;const dev=box.dataset.dev,sel=S.shopSel[dev],t=e.target;
  const b=t.closest('button');if(!b)return;
  if(b.dataset.spct){sel.pct=+b.dataset.spct;renderAll()}
  else if(b.dataset.vol){sel.vol=+b.dataset.vol;renderAll()}
  else if(b.dataset.mode){sel.sound=b.dataset.mode==='sound';renderAll()}
  else if('steal' in b.dataset)buySteal(dev);
  else if('msgbuy' in b.dataset)buyMessage(dev);
  else if(b.dataset.joke)buyJoke(dev,b.dataset.joke);
  else if('recharge' in b.dataset){S.wallet[walletKey(dev)]=100;renderAll()}});
document.addEventListener('change',e=>{const box=e.target.closest('.shop');if(!box)return;const sel=S.shopSel[box.dataset.dev];
  if(e.target.matches('[data-target]'))sel.target=e.target.value});
document.addEventListener('input',e=>{const box=e.target.closest('.shop');if(box&&e.target.matches('[data-msg]'))S.shopSel[box.dataset.dev].msg=e.target.value});
