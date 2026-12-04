/* Coque : roue crantée, état vide, nouvelle partie, installation, service worker */
const gearBtn=()=>ROLE==='guest'?$('#gGear'):$('#hGear');
$('#hGear').onclick=()=>setTab(S.tab==='regl'?'podium':'regl');
$('#gGear').onclick=()=>setGTab(S.gtab==='regl'?'podium':'regl');
$('#hGear').title=$('#gGear').title='Réglages';

/* écran vide : première partie */
$('#p-podium').insertAdjacentHTML('afterbegin',`<div class="empty" id="emptyBox" hidden>
  <h3>Nouvelle partie</h3>
  <p>Ajoutez les joueurs (d'autres se règlent dans l'onglet Joueurs). Un seul téléphone suffit : c'est vous qui comptez les points. Pour que les autres suivent sur leur téléphone, touchez l'icône de partage en haut.</p>
  <div class="row2"><input type="text" id="qName" placeholder="Nom du joueur" autocomplete="off" aria-label="Nom du joueur" maxlength="24"><button class="btn pri" id="qAdd" type="button">Ajouter</button></div>
  <div class="row2"><button class="chip" data-qp="points" type="button">Champ « Points »</button><button class="chip" data-qp="dnd" type="button">Donjons &amp; Dragons</button><button class="chip" id="qDemo" type="button">Charger un exemple</button></div>
</div>`);
function quickAdd(){const i=$('#qName'),n=i.value.trim();if(!n)return;addPlayer(n);i.value='';S.targets=new Set([S.players[S.players.length-1].id]);afterStruct();i.focus()}
$('#qAdd').onclick=quickAdd;$('#qName').addEventListener('keydown',e=>{if(e.key==='Enter')quickAdd()});
$('#qDemo').onclick=loadDemo;
document.querySelectorAll('[data-qp]').forEach(b=>b.onclick=()=>{S.preset=b.dataset.qp;S.sort=PRESETS[S.preset][0];renderAll()});

/* Général : nouvelle partie en deux temps (pas de boîte de dialogue) */
$('.seg[data-seg="gen"]').insertAdjacentHTML('beforeend',`<div class="sub"><h3>Nouvelle partie</h3>
  <p class="hint">Efface les joueurs, les scores et le journal. Les réglages sont conservés.</p>
  <div class="row2"><button class="btn danger" id="ngBtn" type="button">Tout effacer</button></div></div>`);
let _ng=0;$('#ngBtn').onclick=()=>{
  if(!_ng){_ng=1;$('#ngBtn').textContent='Confirmer : tout effacer';setTimeout(()=>{_ng=0;$('#ngBtn').textContent='Tout effacer'},4000);return}
  _ng=0;$('#ngBtn').textContent='Tout effacer';newGame();setTab('podium')};

/* Avancé : installation de l'appli */
let _dip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();_dip=e;renderInstall()});
addEventListener('appinstalled',()=>{_dip=null;renderInstall()});
$('#segAdv').insertAdjacentHTML('beforeend',`<div class="sub"><h3>Installer l'appli</h3><p class="hint" id="instTxt"></p><div class="row2"><button class="btn pri" id="instBtn" type="button">Installer</button></div></div>`);
function renderInstall(){const std=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  $('#instBtn').hidden=!_dip;
  $('#instTxt').textContent=std?'L’appli est installée sur cet appareil.':_dip?'Ajoute le compteur à l’écran d’accueil : il s’ouvre en plein écran et marche sans réseau.':'Sur iPhone : touche Partager puis « Sur l’écran d’accueil ». Sur Android : menu du navigateur puis « Installer l’application ».'}
$('#instBtn').onclick=async()=>{if(!_dip)return;_dip.prompt();try{await _dip.userChoice}catch(e){}_dip=null;renderInstall()};
renderInstall();

POST.push(()=>{
  const empty=ROLE==='host'&&!S.players.length;
  $('#emptyBox').hidden=!(ROLE==='host'&&S.players.length<2);
  $('#emptyBox h3').textContent=S.players.length?'Un deuxième joueur ?':'Nouvelle partie';
  document.querySelectorAll('[data-qp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.qp===S.preset));
  if(S.tab==='opt'&&!S.set.shop)setTab('podium');
  hField.hidden=hField.options.length<2;
  $('#gField').hidden=$('#gField').options.length<2;
  const hs=S.tab==='regl';$('#hGear').setAttribute('aria-pressed',hs);$('#gGear').setAttribute('aria-pressed',S.gtab==='regl');
  $('#hNav').hidden=false;
  if(ROLE==='host')document.body.dataset.skin=S.skin;
  $('#p-podium .calc').hidden=empty;$('#p-podium .bar-tools').hidden=empty;$('#p-podium .selhint').hidden=empty;});

/* hors ligne */
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

$('#recapH').insertAdjacentHTML('beforebegin','<button class="btn sm" id="goAdd" type="button">＋ Joueur</button>');
$('#goAdd').onclick=()=>{setTab('fiches');setTimeout(()=>$('#newName').focus(),50)};
