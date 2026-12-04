/* Titres adaptés au genre : masculin / féminin / inclusif (par défaut inclusif) */
const T=(m,f,i)=>({m,f:f||'',i:i||''});
const PRESET_LISTS={
 doux:{r1:[T('Champion','Championne','Champion·ne')],r2:[T('Dauphin','Dauphine','Dauphin·e')],r3:[T('Sur le podium')],
  mid:[T('Dans la foule'),T('Dans le peloton')],last:[T('Courage')],
  mirac:[T('Remis à flot','Remise à flot','Remis·e à flot'),T('Belle remontée')],coup:[T('Belle surprise'),T('Montée en flèche')],
  rat:[T('Retour dans le rang')],bouf:[T('Dégringolade du champion','Dégringolade de la championne','Dégringolade du/de la champion·ne')]},
 corse:{r1:[T('Souverain','Souveraine','Souverain·e')],r2:[T('Bouffon du roi','Bouffonne de la reine','Bouffon·ne de la couronne')],
  r3:[T('Premier ministre','Première ministre','Premier·ère ministre')],
  mid:[T('Paysan','Paysanne','Paysan·ne'),T('Dans la foule')],last:[T('Looser','Loseuse','Looser·euse')],
  mirac:[T('Sauvé du naufrage','Sauvée du naufrage','Sauvé·e du naufrage'),T('Remis à flot','Remise à flot','Remis·e à flot'),T('Miraculé','Miraculée','Miraculé·e')],
  coup:[T('Coup d’État'),T('De pécore à palais en or'),T('La catin devient souverain','La catin devient souveraine','La catin devient souverain·e')],
  rat:[T('Retour à la rat race'),T('Le roi devient paysan','La reine devient paysanne','Le/la roi·ne devient paysan·ne'),T('Retourné dans l’égout','Retournée dans l’égout','Retourné·e dans l’égout')],
  bouf:[T('Le roi est devenu bouffon','La reine est devenue bouffonne','Le/la roi·ne est devenu·e bouffon·ne'),T('Le roi est au cachot','La reine est au cachot','Le/la roi·ne est au cachot'),T('Le souverain est une catin','La souveraine est une catin','Le/la souverain·e est une catin')]},
 sans:{r1:[T('Maître suprême','Maîtresse suprême','Maître·sse suprême')],r2:[T('Lèche-bottes du roi','Lèche-bottes de la reine','Lèche-bottes de la couronne')],
  r3:[T('Larbin en chef','Larbine en chef','Larbin·e en chef')],mid:[T('Bétail'),T('Dans le troupeau')],last:[T('Raclure du royaume')],
  mirac:[T('Ressuscité, quel miracle pour un raté','Ressuscitée, quel miracle pour une ratée','Ressuscité·e, quel miracle pour un·e raté·e')],
  coup:[T('Coup d’État : le déchet prend le trône')],
  rat:[T('Le roi redevient rat','La reine redevient rate','Le/la roi·ne redevient rat·e')],
  bouf:[T('Le roi est un clown, direction le cachot','La reine est un clown, direction le cachot','Le/la roi·ne est un·e clown, direction le cachot')]}
};
const cloneL=l=>JSON.parse(JSON.stringify(l));
S.set.lists=cloneL(PRESET_LISTS.corse);
S.set.appMode='host';S.set.shop=true;S.set.games={jump:true,run:true,bottle:true,cook:true};
S.set.moneyOn=true;S.props=[];S.gSkin='';S.seg='gen';S.gtab='podium';S.ended=false;S.banner=null;
S.wallet={};S.mg={jump:{},run:{},bottle:{},cook:{}};S.crown={};S.gHideEv={};
[['f'],['m'],['i'],['f'],['m']].forEach((g,i)=>{S.players[i].gender=g[0]});
const SLOT_NAMES={r1:'1er',r2:'2e',r3:'3e',mid:'Milieu',last:'Dernier',mirac:'Miraculé',coup:'Coup d’État',rat:'Rat race',bouf:'Roi bouffon'};
const SLOT_ORDER=['r1','r2','r3','mid','last','mirac','coup','rat','bouf'];

function genderForm(e,p){
  if(typeof e==='string')return e;
  const g=(p&&p.gender)||'i';
  return g==='m'?e.m:g==='f'?(e.f||e.m):(e.i||e.m)}
function candidates(slot,p){const own=p&&p.own&&p.own[slot];return own&&own.length?own:(S.set.lists[slot]||[])}
function pick(slot,p){const c=candidates(slot,p);if(!c.length)return'';return genderForm(c[hash(p.name+slot)%c.length],p)}
function pickEvent(type,p){const c=candidates(type,p);if(!c.length)return'';return genderForm(c[Math.floor(Math.random()*c.length)],p)}
function titleOf(p,i,n){const slot=slotFor(i+1,n);return{slot,t:pick(slot,p)}}

/* suggestion de forme inclusive à partir du masculin et du féminin */
function autoInclusive(m,f){
  if(!m||!f)return'';
  if(f.toLowerCase().startsWith(m.toLowerCase()))return m+'·'+f.slice(m.length);
  let k=0;while(k<m.length&&k<f.length&&m[k].toLowerCase()===f[k].toLowerCase())k++;
  return k>=3?m+'·'+f.slice(k):m+'/'+f}

/* chargement d'un ton prédéfini */
function loadLevel(l){S.set.level=l;S.set.lists=cloneL(PRESET_LISTS[l]);S.events={};renderAll(true)}
