/* Sauvegarde locale : la partie survit au rechargement. Les invités n'enregistrent rien (tout vient de l'hôte). */
const STORE_KEY='cpt-state-v1';
const NOSAVE=new Set(['targets','events','modalQ','mt','_ev','_fe','banner','tab','gtab','seg','me','jTab']);
function mergeInto(t,s){Object.keys(s).forEach(k=>{
  if(s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])&&t[k]&&typeof t[k]==='object'&&!Array.isArray(t[k]))mergeInto(t[k],s[k]);else t[k]=s[k]})}
function saveState(){if(ROLE==='guest')return;
  try{const o={};Object.keys(S).forEach(k=>{if(!NOSAVE.has(k))o[k]=S[k]});localStorage.setItem(STORE_KEY,JSON.stringify(o))}catch(e){}}
function loadState(){if(ROLE==='guest')return;
  try{const raw=localStorage.getItem(STORE_KEY);if(!raw)return;const o=JSON.parse(raw);
    mergeInto(S,o);
    let mx=0;(raw.match(/"i(\d+)"/g)||[]).forEach(m=>{mx=Math.max(mx,+m.slice(2,-1))});uid=Math.max(uid,mx+1);
    S.guestMode='solo'; // un nouveau lancement repart toujours en mode un seul téléphone
    S.targets=new Set()}catch(e){}}
let _sv=0;
function scheduleSave(){clearTimeout(_sv);_sv=setTimeout(saveState,350)}
addEventListener('pagehide',saveState);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveState()});
loadState();
POST.push(scheduleSave);

/* exemple et nouvelle partie */
function loadDemo(){
  S.players=[];S.log=[];S.reqs=[];S.props=[];S.notes={};S.events={};S.modalQ=[];S.preset='points';S.sort='Points';S.ended=false;
  [['Léa',120,'f'],['Marc',95,'m'],['Sam',80,'i'],['Inès',60,'f'],['Tom',20,'m']].forEach(([n,v,g])=>{const p=mk(n,v);p.gender=g;S.players.push(p)});
  const t=Date.now();[[0,100,120,600],[1,105,95,420],[2,70,80,250],[4,45,20,90]].forEach(([i,f,to,ago])=>{const p=S.players[i];
    S.log.unshift({id:nid(),t:t-ago*1000,pid:p.id,name:p.name,color:p.color,label:'Points',from:f,to,d:to-f,src:'hôte'})});
  S.targets=new Set([S.players[4].id]);renderAll(true)}
function newGame(){
  S.players=[];S.log=[];S.reqs=[];S.props=[];S.notes={};S.events={};S.modalQ=[];S.crown={};S.wallet={};S.ended=false;
  S.mg={jump:{},run:{},bottle:{},cook:{}};S.targets=new Set();S.preset='points';S.sort='Points';renderAll(true)}
