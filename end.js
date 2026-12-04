/* Fin de partie : score du jeu principal et classement des mini-jeux */
$('.seg[data-seg="gen"]').insertAdjacentHTML('beforeend',`<div class="sub"><h3>Fin de partie</h3>
  <p class="hint">Affiche sur tous les écrans le classement final et le classement des mini-jeux.</p>
  <div class="row2"><button class="btn pri" id="endBtn" type="button">Terminer la partie</button></div></div>`);
$('#endBtn').onclick=()=>{S.ended=true;sfx('event');speak('Partie terminée');renderAll(true)};
function endHTML(host){
  const rows=sorted(),n=rows.length;
  const final=rows.map((p,i)=>{const v=val(p,S.sort),t=S.set.rage&&S.set.rankTitles&&n>1?' · '+esc(titleOf(p,i,n).t):'';
    return `<div class="endrow"><span>${i+1}. ${esc(p.name)}${t}</span><b>${v==null?'—':v}</b></div>`}).join('');
  return `<div class="endbox" role="dialog" aria-label="Fin de partie"><h3>Partie terminée</h3>
   <h4>Jeu principal (${esc(S.sort)})</h4>${final}
   <h4>Mini-jeux</h4>${boardHTML()}
   ${host?'<button class="btn pri" data-resume type="button">Reprendre la partie</button>':'<p class="hint">L’hôte peut reprendre la partie.</p>'}</div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-resume]')){S.ended=false;renderAll(true)}});
POST.push(()=>{
  const h=$('#eH'),g=$('#eG'),key=S.ended?JSON.stringify([S.players.map(p=>[p.name,val(p,S.sort)]),S.mg,S.set.level]):'';
  if(h.dataset.k!==key){h.dataset.k=key;h.innerHTML=S.ended?endHTML(true):'';g.dataset.k=key;g.innerHTML=S.ended&&S.set.guestMode!=='solo'?endHTML(false):''}});
