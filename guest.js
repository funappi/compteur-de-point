/* Écran joueur : genre, réglages personnels, titres proposés */
document.head.insertAdjacentHTML('beforeend','<style>#meSet{display:none!important}</style>');
S.gDraft={slot:'mid',m:'',f:'',i:''};

/* menu d'ambiance rapide à côté du thème */
$('#gTheme').closest('label').insertAdjacentHTML('afterend',`<label class="hint" for="gSkin">Ambiance <select id="gSkin"></select></label>`);
$('#gSkin').innerHTML='<option value="">Celle de l’hôte</option>'+SKINS.map(k=>`<option value="${k.id}">${k.n}</option>`).join('');
$('#gSkin').onchange=e=>{S.gSkin=e.target.value;renderAll()};
$('#gTheme').onchange=e=>{S.gTheme=e.target.value;renderAll()};

/* invité simulé : le nouvel arrivant doit dire son genre */
$('#scan').onclick=()=>{const used=new Set(S.players.map(p=>p.name)),p=addPlayer(GUESTS.find(g=>!used.has(g))||'Joueur '+(S.players.length+1));
  S.me=p.id;S.gtab='podium';afterStruct()};

/* choix du genre dans les fiches de l'hôte */
const _renderFiches=renderFiches;
renderFiches=function(){_renderFiches();
  document.querySelectorAll('#fiches .card').forEach(card=>{const p=player(card.dataset.p);if(!p)return;
    const sel=document.createElement('select');sel.setAttribute('data-gender','');sel.setAttribute('aria-label','Genre de '+p.name);
    sel.innerHTML='<option value="">Genre ?</option><option value="m">Homme</option><option value="f">Femme</option><option value="i">Autre</option>';
    sel.value=p.gender||'';card.querySelector('.ch').insertBefore(sel,card.querySelector('[data-delp]'))})};
$('#fiches').addEventListener('change',e=>{if(!e.target.matches('[data-gender]'))return;
  const p=player(e.target.closest('.card').dataset.p);p.gender=e.target.value||undefined;renderAll(true)});

/* fenêtre « Tu es ? » */
const genderPrompt=()=>`<div class="mb gen" role="dialog" aria-label="Genre"><div class="mk">Tu es ?</div>
  <p class="hint">Pour adapter ton titre. « Autre » donne l’écriture inclusive.</p>
  <button class="btn pri" data-gset="m" type="button">Un homme</button><button class="btn pri" data-gset="f" type="button">Une femme</button>
  <button class="btn" data-gset="i" type="button">Autre (écriture inclusive)</button></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-gset]');if(!b)return;const p=player(S.me);if(p){p.gender=b.dataset.gset;renderAll(true)}});

/* page Réglages du joueur */
function guestSettingsHTML(){
  const p=player(S.me);if(!p)return'';const d=S.gDraft,own=p.own||{};
  const chips=[['m','Homme'],['f','Femme'],['i','Autre (inclusif)']].map(([v,l])=>`<button class="chip" type="button" data-gen="${v}" aria-pressed="${(p.gender||'i')===v&&p.gender!=null}">${l}</button>`).join('');
  const themes=`<option value="">Thème de l’hôte</option>`+THEMES.map(t=>`<option value="${t.id}"${S.gTheme===t.id?' selected':''}>${t.n}</option>`).join('');
  const skins=`<option value="">Ambiance de l’hôte</option>`+SKINS.map(k=>`<option value="${k.id}"${S.gSkin===k.id?' selected':''}>${k.n}</option>`).join('');
  return `<div class="deal"><h4>Moi</h4><div class="pct">${chips}</div></div>
   <div class="deal"><h4>Affichage</h4>
     <label class="opt"><input type="checkbox" data-hide="hide"${p.hide?' checked':''}><div><b>Masquer les titres</b><span class="d">Plus de titre sous les noms sur mon écran.</span></div></label>
     <label class="opt"><input type="checkbox" data-hide="hideEv"${p.hideEv?' checked':''}><div><b>Masquer les événements</b><span class="d">Coup d’État, retour dans l’égout et les fenêtres d’annonce.</span></div></label></div>
   <div class="deal"><h4>Apparence</h4>${gFree()?`<select data-gth aria-label="Thème">${themes}</select><select data-gsk aria-label="Ambiance">${skins}</select>`:'<p>Le thème et l’ambiance sont imposés par l’hôte.</p>'}</div>
   <div class="deal"><h4>Mes titres</h4>
     <p>Propose un titre qui s’appliquera à toi. L’hôte doit l’accepter.</p>
     <select data-dslot aria-label="Emplacement">${SLOT_ORDER.map(s=>`<option value="${s}"${d.slot===s?' selected':''}>${SLOT_NAMES[s]}</option>`).join('')}</select>
     <div class="tent" style="grid-template-columns:1fr"><label>Masculin<input type="text" data-dm value="${esc(d.m)}" maxlength="40"></label><label>Féminin (facultatif)<input type="text" data-df value="${esc(d.f)}" maxlength="40"></label><label>Inclusif (facultatif)<input type="text" data-di value="${esc(d.i)}" maxlength="40"></label></div>
     <button class="btn pri" type="button" data-psend>Proposer à l’hôte</button>
     ${Object.keys(own).length?'<p>Mes titres acceptés :</p>'+Object.entries(own).map(([s,l])=>`<div class="prop"><span>${SLOT_NAMES[s]} : ${esc(genderForm(l[0],p))}</span><button class="x" type="button" data-owndel="${s}" aria-label="Retirer">×</button></div>`).join(''):''}
     ${S.props.some(q=>q.pid===p.id)?'<p>En attente de l’hôte…</p>':''}</div>`}

document.addEventListener('click',e=>{const box=e.target.closest('#gp-regl');if(!box)return;const p=player(S.me);if(!p)return;
  const g=e.target.closest('[data-gen]');if(g){p.gender=g.dataset.gen;renderAll(true)}
  const od=e.target.closest('[data-owndel]');if(od){delete p.own[od.dataset.owndel];renderAll(true)}
  if(e.target.closest('[data-psend]')){const d=S.gDraft;if(!d.m.trim())return;
    const en=T(d.m.trim(),d.f.trim(),d.i.trim());if(!en.i&&en.f)en.i=autoInclusive(en.m,en.f);
    S.props.push({id:nid(),pid:p.id,slot:d.slot,entry:en});S.gDraft={slot:d.slot,m:'',f:'',i:''};sfx('ask');renderAll(true)}});
document.addEventListener('change',e=>{const box=e.target.closest('#gp-regl');if(!box)return;const p=player(S.me);
  if(e.target.matches('[data-hide]')){p[e.target.dataset.hide]=e.target.checked;renderAll(true)}
  if(e.target.matches('[data-gth]')){S.gTheme=e.target.value;renderAll(true)}
  if(e.target.matches('[data-gsk]')){S.gSkin=e.target.value;renderAll(true)}
  if(e.target.matches('[data-dslot]'))S.gDraft.slot=e.target.value});
document.addEventListener('input',e=>{const box=e.target.closest('#gp-regl');if(!box)return;
  if(e.target.matches('[data-dm]'))S.gDraft.m=e.target.value;
  if(e.target.matches('[data-df]'))S.gDraft.f=e.target.value;
  if(e.target.matches('[data-di]'))S.gDraft.i=e.target.value});

POST.push(()=>{
  const p=player(S.me),solo=S.set.guestMode==='solo';
  const gen=$('#gGen'),want=!solo&&p&&p.gender==null?p.id:'';
  if(gen.dataset.k!==want){gen.dataset.k=want;gen.innerHTML=want?genderPrompt():''}
  const box=$('#gp-regl');
  if(S.gtab==='regl'&&!box.hidden&&!(box.contains(document.activeElement)&&document.activeElement.matches('input,select')))box.innerHTML=guestSettingsHTML();
  $('#gSkin').value=S.gSkin||'';$('#gTheme').value=S.gTheme||''});
