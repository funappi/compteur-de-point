/* Le symbole choisi colore son bouton et teinte la carte de la calculatrice */
function syncOp(inp,calc){
  if(!inp||!calc)return;
  const t=inp.value.trim().replace(/[x×]/gi,'*').replace(/÷/g,'/').replace(/−/g,'-'),m=t.match(/^([+\-*\/])/),op=m?m[1]:'';
  if(calc.dataset.op!==op)calc.dataset.op=op;
  calc.querySelectorAll('.op').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op===op&&!b.disabled)))}
const CALCS=[['#hIn','#hOps'],['#gIn','#gOps']];
const syncAllOps=()=>CALCS.forEach(([i,o])=>{const inp=$(i);syncOp(inp,inp&&inp.closest('.calc'))});
CALCS.forEach(([i,o])=>{$(i).addEventListener('input',syncAllOps);$(o).addEventListener('click',()=>setTimeout(syncAllOps,0))});
POST.push(syncAllOps);

/* Après un calcul de l'hôte : rester sur le même joueur ou passer au suivant */
S.set.afterCalc='stay';
$('.seg[data-seg="gen"]').insertAdjacentHTML('afterbegin',`<div class="sub"><h3>Saisie des points</h3>
  <p class="hint" style="margin-bottom:6px">Après un calcul sur un seul joueur, la sélection…</p>
  <div class="row2" id="acSet" role="group" aria-label="Après un calcul">
    <button class="chip" type="button" data-ac="stay">Reste sur le même joueur</button>
    <button class="chip" type="button" data-ac="next">Passe au joueur suivant</button></div>
  <p class="hint" style="margin-top:6px">Le joueur suivant est le suivant dans la liste des joueurs (ordre des Fiches), en repartant du premier après le dernier. Avec plusieurs joueurs cochés, la sélection ne bouge pas.</p></div>`);
$('#acSet').addEventListener('click',e=>{const b=e.target.closest('[data-ac]');if(b){S.set.afterCalc=b.dataset.ac;renderAll()}});
POST.push(()=>document.querySelectorAll('[data-ac]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ac===S.set.afterCalc))));
