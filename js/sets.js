/* Paramètres segmentés (hôte) */
const SEGS=[['gen','Général'],['app','Apparence'],['son','Sons et voix'],['tit','Titres'],['adv','Avancé']];
document.head.insertAdjacentHTML('beforeend','<style>#persoBox{display:none!important}</style>');
$('#segNav').innerHTML=SEGS.map(([id,l])=>`<button type="button" class="chip" data-seg="${id}">${l}</button>`).join('');
$('#segNav').addEventListener('click',e=>{const b=e.target.closest('[data-seg]');if(b){S.seg=b.dataset.seg;renderAll()}});
document.querySelectorAll('[data-lvl]').forEach(b=>b.onclick=()=>{b.dataset.lvl==='perso'?(S.set.level='perso',renderAll(true)):loadLevel(b.dataset.lvl)});

/* Apparence : mode imposé par l'hôte ou libre */
$('#skinGrid').insertAdjacentHTML('beforebegin',`<div><p class="hint" style="margin-bottom:6px">Thème et ambiance des joueurs</p>
  <div class="row2" id="modeApp" role="group" aria-label="Mode thème et ambiance">
  <button class="chip" type="button" data-am="host">Imposés par l'hôte</button><button class="chip" type="button" data-am="free">Libres : chacun choisit</button></div>
  <p class="hint" style="margin-top:6px">Imposés : tous les joueurs suivent le thème et l'ambiance de l'hôte. Libres : chaque joueur règle les siens, sur toute son interface.</p></div>`);
$('#modeApp').addEventListener('click',e=>{const b=e.target.closest('[data-am]');if(b){S.set.appMode=b.dataset.am;renderAll()}});

/* Sons et voix */
$('#segSon').innerHTML=`<div class="sub"><h3>Sons et voix</h3>
  <p class="hint">Chaque appareil garde ses propres boutons Sons et Voix en haut de l'écran. Ici, ce que l'hôte active pour la partie.</p>
  <label class="opt"><input type="checkbox" id="sVoiceEv" checked><div><b>Annoncer les événements à voix haute</b><span class="d">Un coup d'État ou un roi qui devient bouffon est lu à voix haute.</span></div></label>
  <label class="opt"><input type="checkbox" id="sLoud" checked><div><b>Autoriser les messages payants avec son</b><span class="d">Le volume choisi s'applique sur tous les téléphones dont le son est activé.</span></div></label>
  <div class="row2"><button class="btn sm" id="sTest" type="button">Tester les sons</button></div></div>`;
$('#sTest').onclick=()=>{sfx('up');setTimeout(()=>sfx('down'),500);setTimeout(()=>sfx('event'),1000)};

/* Avancé */
$('#segAdv').innerHTML=`<div class="sub"><h3>Options payantes (démo)</h3>
  <label class="opt"><input type="checkbox" id="aShop"><div><b>Autoriser les options payantes</b><span class="d">Vol de points, messages à tout le monde, options inutiles. Dans la preview, aucun vrai paiement.</span></div></label></div>
  <div class="sub"><h3>Mini-jeux d'attente</h3>${GAME_LIST.map(([id,n])=>`<label class="opt"><input type="checkbox" data-ag="${id}"><div><b>${n}</b></div></label>`).join('')}</div>
  <div class="sub"><h3>Titres proposés par les joueurs</h3><p class="hint">Chaque joueur peut proposer ses propres titres. Vous acceptez ou refusez, ils apparaissent aussi dans les demandes en haut de l'écran hôte.</p><div class="list" id="propList"></div></div>`;
$('#aShop').onchange=e=>{S.set.shop=e.target.checked;renderAll()};
document.querySelectorAll('[data-ag]').forEach(i=>i.onchange=()=>{S.set.games[i.dataset.ag]=i.checked;renderAll()});

/* Éditeur de titres : masculin / féminin / inclusif */
function entryRow(slot,e,idx){return `<div class="tent" data-slot="${slot}" data-idx="${idx}">
  <label>Masculin<input type="text" data-f="m" value="${esc(e.m)}"></label><label>Féminin<input type="text" data-f="f" value="${esc(e.f)}"></label>
  <label>Inclusif<input type="text" data-f="i" value="${esc(e.i)}"></label><button class="x" type="button" data-delent aria-label="Retirer ce titre">×</button></div>`}
function renderEditor(){const box=$('#titEditor');if(!S._fe&&box.contains(document.activeElement)&&document.activeElement.matches('input'))return;S._fe=0;
  box.innerHTML='<div class="sub"><h3>Noms des titres et des événements</h3><p class="hint">Un titre sans variante reste identique pour tout le monde. Sinon renseignez le féminin et l\'inclusif. Par défaut, on affiche l\'inclusif.</p></div><div class="list">'
   +SLOT_ORDER.map(s=>`<details class="tcard"><summary><span>${SLOT_NAMES[s]}</span><span class="hint">${(S.set.lists[s]||[]).length} titre(s)</span></summary>
     ${(S.set.lists[s]||[]).map((e,i)=>entryRow(s,e,i)).join('')}<div style="margin-top:8px"><button class="btn sm" type="button" data-addent="${s}">+ Ajouter un titre</button></div></details>`).join('')+'</div>'}
$('#titEditor').addEventListener('change',e=>{const row=e.target.closest('.tent');if(!row)return;const L=S.set.lists[row.dataset.slot],en=L[+row.dataset.idx];
  en[e.target.dataset.f]=e.target.value.trim();
  if(e.target.dataset.f!=='i'&&!en.i&&en.m&&en.f)en.i=autoInclusive(en.m,en.f);
  S.set.level='perso';S._fe=1;renderAll(true)});
$('#titEditor').addEventListener('click',e=>{const d=e.target.closest('[data-delent]'),a=e.target.closest('[data-addent]');
  if(d){const row=d.closest('.tent');S.set.lists[row.dataset.slot].splice(+row.dataset.idx,1);S.set.level='perso';S._fe=1;renderAll(true)}
  if(a){S.set.lists[a.dataset.addent].push(T('Nouveau titre'));S.set.level='perso';S._fe=1;renderAll(true)}});

/* Propositions de titres des joueurs */
function renderProps(){
  const list=S.props.map(q=>{const p=player(q.pid);return `<div class="prop"><span><b>${esc(p?p.name:'?')}</b> · ${SLOT_NAMES[q.slot]} : ${esc(q.entry.m)}${q.entry.f?' / '+esc(q.entry.f):''}${q.entry.i?' / '+esc(q.entry.i):''}</span>
    <span class="row2"><button class="btn sm ok" data-pyes="${q.id}" type="button">Accepter</button><button class="btn sm no" data-pno="${q.id}" type="button">Refuser</button></span></div>`}).join('');
  $('#propList').innerHTML=list||'<p class="hint">Aucune proposition en attente.</p>';
  const box=$('#reqs');
  if(S.props.length){box.hidden=false;if(!box.querySelector('.propbox'))box.insertAdjacentHTML('beforeend','<div class="propbox list"></div>');
    box.querySelector('.propbox').innerHTML='<h3>Titres proposés ('+S.props.length+')</h3>'+list}
  else{const pb=box.querySelector('.propbox');if(pb)pb.remove();if(!S.reqs.length||S.set.guestMode!=='propose')box.hidden=true}}
document.addEventListener('click',e=>{const y=e.target.closest('[data-pyes]'),n=e.target.closest('[data-pno]');if(!y&&!n)return;
  const id=(y||n).dataset.pyes||(y||n).dataset.pno,q=S.props.find(q=>q.id===id);if(!q)return;S.props=S.props.filter(x=>x!==q);const p=player(q.pid);
  if(y&&p){p.own=p.own||{};p.own[q.slot]=[q.entry];S.notes[p.id]={k:'ok',t:'Titre accepté : '+q.entry.m}}
  else if(p)S.notes[p.id]={k:'no',t:'Titre refusé par l’hôte : '+q.entry.m};
  renderAll(true)});

/* rendu des segments */
POST.push(()=>{
  document.querySelectorAll('.seg').forEach(s=>s.hidden=s.dataset.seg!==S.seg);
  document.querySelectorAll('#segNav [data-seg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.seg===S.seg));
  document.querySelectorAll('[data-am]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.am===S.set.appMode));
  $('#aShop').checked=S.set.shop;document.querySelectorAll('[data-ag]').forEach(i=>i.checked=!!S.set.games[i.dataset.ag]);
  $('#gTheme').disabled=!gFree();if($('#gSkin'))$('#gSkin').disabled=!gFree();
  renderEditor();renderProps()});
