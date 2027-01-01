/* Navigation, ambiances par appareil, rendu après chaque mise à jour */
const SVG=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={
 podium:SVG('<path d="M3 21V12h5v9M9.5 21V4h5v17M16 21v-6h5v6"/>'),
 fiches:SVG('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
 jour:SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 jeux:SVG('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18.5" cy="14" r="1"/>'),
 opt:SVG('<rect x="2" y="6" width="20" height="12" rx="2"/><text x="12" y="15.2" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" stroke="none">€</text>'),
 regl:SVG('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>')};
const HNAV=()=>[['podium','Classement'],['fiches','Joueurs'],['jour','Journal'],['jeux','Jeux'],...(S.set.shop?[['opt','Options']]:[])];
const GNAV=()=>[['podium','Classement'],['jour','Journal'],['jeux','Jeux']];
const HPAGES=['podium','fiches','jour','jeux','opt','regl'];
const GPAGES=['jour','jeux','opt','regl'];
const POST=[];

function syncNav(el,items,cur){
  if(!el)return;
  const sig=items.map(i=>i[0]).join();
  if(el.dataset.n!==sig){el.dataset.n=sig;
    el.innerHTML=items.map(([id,l])=>`<button type="button" data-nav="${id}"${id==='opt'?' class="pay"':''}>${IC[id]}<span>${l}</span></button>`).join('')}
  el.querySelectorAll('button').forEach(b=>{if(b.dataset.nav===cur)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}

function setTab(t){Games.stop('h');S.tab=t;HPAGES.forEach(k=>{const el=$('#p-'+k);if(el)el.hidden=k!==t});
  renderAll(true);if(t==='jeux')Games.mount('h')}
function setGTab(t){Games.stop('g');S.gtab=t;renderAll(true);if(t==='jeux')Games.mount('g')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b)return;
  if(b.closest('#hNav'))setTab(b.dataset.nav);else if(b.closest('#gNav'))setGTab(b.dataset.nav)});

/* ambiance et thème par appareil */
const gFree=()=>S.set.appMode==='free';
const guestSkin=()=>gFree()&&S.gSkin?S.gSkin:S.skin;
const guestTheme=()=>gFree()&&S.gTheme?S.gTheme:theme;
function applyPhoneTheme(){const ph=$('.phone');if(!ph)return;ph.dataset.t=guestTheme();ph.dataset.skin=guestSkin();
  if(ROLE==='guest'){document.documentElement.dataset.t=guestTheme();const mt=document.querySelector('meta[name=theme-color]'),t=THEMES.find(t=>t.id===guestTheme());if(mt&&t)mt.content=t.b}}
function applySkins(){document.documentElement.removeAttribute('data-skin');
  ['.top','.banner','.dev:not(.phone)'].forEach(sel=>{const el=document.querySelector(sel);if(el)el.dataset.skin=S.skin});applyPhoneTheme()}
function paint(el,v,sk){sk=sk||(el.closest('.phone')?guestSkin():S.skin);const k=sk+'|'+v;if(el.dataset.p===k)return;el.dataset.p=k;
  if(SVGSKINS.includes(sk)){el.innerHTML=digitsSVG(String(v),sk);el.setAttribute('role','img');el.setAttribute('aria-label',v)}
  else{el.textContent=v;el.removeAttribute('role');el.removeAttribute('aria-label')}}

/* fenêtres d'événements : respecte « masquer les événements » du joueur */
function renderModal(){const m=S.modalQ[0],hc=$('#mH'),gc=$('#mG'),cont=ROLE==='guest'?gc:hc,other=cont===hc?gc:hc;
  other.innerHTML='';other.dataset.k='';
  if(!m){cont.innerHTML='';cont.dataset.k='';return}
  const me=player(S.me);if(cont===gc&&me&&(me.hide||me.hideEv)){S.modalQ.shift();renderModal();return}
  if(cont.dataset.k===m.k)return;cont.dataset.k=m.k;
  cont.innerHTML=`<div class="mb" role="dialog" aria-label="Événement"><div class="mk">${esc(m.text)}</div><div class="mn">${esc(m.name)}</div><div class="ms">${+m.from} → ${+m.to}</div><button class="btn pri" data-ok>OK</button></div>`;
  clearTimeout(S.mt);S.mt=setTimeout(closeModal,6000)}

/* sous le nom : les joueurs qui masquent les événements ne les voient pas */
const _lineHTML=lineHTML;
lineHTML=function(p,i,n,rel,hideT){
  const html=_lineHTML(p,i,n,rel,hideT);
  const me=player(S.me);
  if(hideT!==false&&me&&me.hideEv)return html.replace(/<span class="tg ev">.*?<\/span>/g,'');
  return html};

function renderShopInto(dev){const box=$(dev==='h'?'#p-opt':'#gp-opt');if(!box||box.hidden)return;
  if(ROLE==='guest'){box.innerHTML='<div class="deal"><h4>Options</h4><p>Les options payantes ne sont pas disponibles ici pour le moment.</p></div>';return}
  const ae=document.activeElement;if(box.contains(ae)&&ae.matches('input,select'))return;box.innerHTML=shopHTML(dev)}

POST.push(()=>{
  syncNav($('#hNav'),HNAV(),S.tab);syncNav($('#gNav'),GNAV(),S.gtab);
  applySkins();
  const solo=S.set.guestMode==='solo';
  $('#gNav').hidden=solo;
  $('#gBody').hidden=solo||S.gtab!=='podium';
  GPAGES.forEach(k=>{const el=$('#gp-'+k);if(el)el.hidden=solo||S.gtab!==k});
  HPAGES.forEach(k=>{const el=$('#p-'+k);if(el)el.hidden=k!==S.tab});
  renderBanner();
  document.querySelectorAll('.rowp').forEach(r=>{const id=r.dataset.id,nm=r.querySelector('.nm');
    const has=nm.querySelector('.crown'),want=S.crown[id]>Date.now();
    if(want&&!has){const s=document.createElement('span');s.className='crown';s.textContent='Couronne en carton';nm.appendChild(s)}
    if(!want&&has)has.remove()});
  if(S.gtab==='jour')$('#gp-jour').innerHTML=S.log.slice(0,30).map(feedRow).join('');
  renderShopInto('h');renderShopInto('g')});

const _renderAll=renderAll;
renderAll=function(full){_renderAll(full);POST.forEach(f=>f())};
