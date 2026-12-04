/* Mini-jeux d'attente : cadre commun, Saute-nuages et Course */
const GAME_LIST=[['jump','Saute-nuages'],['run','Course'],['bottle','Bottle flip'],['cook','Cuisson']];
const MAKERS={};
const Games={sel:{h:null,g:null},cur:{h:null,g:null}};
const cssv=(el,n)=>getComputedStyle(el).getPropertyValue(n).trim()||'#888';
const gName=dev=>dev==='h'?'Hôte':(player(S.me)||{name:'Joueur'}).name;
function enabledGames(){return GAME_LIST.filter(([id])=>S.set.games[id])}
Games.stop=dev=>{const c=Games.cur[dev];if(c){c.stop();Games.cur[dev]=null}};
Games.stopAll=()=>{Games.stop('h');Games.stop('g')};
function boardHTML(){
  return GAME_LIST.filter(([id])=>S.set.games[id]).map(([id,n])=>{
    const rows=Object.entries(S.mg[id]).sort((a,b)=>b[1]-a[1]).slice(0,5);
    return `<h4 style="margin:8px 0 2px;font-size:13px;color:var(--mute)">${n}</h4>`+(rows.length?rows.map(([nm,v],i)=>`<div class="endrow"><span>${i+1}. ${esc(nm)}</span><b>${v}</b></div>`).join(''):'<p class="hint">Pas encore de score.</p>')}).join('')}
Games.mount=dev=>{
  const box=document.getElementById(dev==='h'?'p-jeux':'gp-jeux');if(!box)return;Games.stop(dev);
  const list=enabledGames();
  if(!list.length){box.innerHTML='<div class="solo">Tous les mini-jeux sont désactivés par l’hôte (Réglages, Avancé).</div>';return}
  if(!list.some(([id])=>id===Games.sel[dev]))Games.sel[dev]=list[0][0];
  box.innerHTML=`<div class="list"><div class="gamebar" role="group" aria-label="Choix du mini-jeu">${list.map(([id,n])=>`<button class="chip" type="button" data-pg="${id}" data-dev="${dev}" aria-pressed="${id===Games.sel[dev]}">${n}</button>`).join('')}</div>
   <div class="gscore"><span id="gh-${dev}" class="hint"></span><span>Score <b id="gs-${dev}">0</b> · Record <b id="gr-${dev}">0</b></span></div>
   <canvas class="gcv" id="cv-${dev}" tabindex="0" aria-label="Zone de jeu"></canvas>
   <div id="gb-${dev}">${boardHTML()}</div></div>`;
  Games.start(dev,Games.sel[dev])};
Games.start=(dev,id)=>{
  Games.stop(dev);const cv=document.getElementById('cv-'+dev);if(!cv)return;
  const name=gName(dev),sc=document.getElementById('gs-'+dev),rc=document.getElementById('gr-'+dev),hint=document.getElementById('gh-'+dev);
  rc.textContent=S.mg[id][name]||0;sc.textContent=0;
  const hooks={score:n=>{sc.textContent=n},hint:t=>{hint.textContent=t},
    end:n=>{if(n>(S.mg[id][name]||0)){S.mg[id][name]=n;rc.textContent=n;if(ROLE==='guest')Net.sendMg(id,n)}const b=document.getElementById('gb-'+dev);if(b)b.innerHTML=boardHTML()}};
  Games.cur[dev]=MAKERS[id](cv,hooks)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;Games.sel[b.dataset.dev]=b.dataset.pg;Games.mount(b.dataset.dev)});

/* canevas commun */
function setupCv(cv){cv.width=360;cv.height=460;const x=cv.getContext('2d');
  return{x,W:360,H:460,c:{bg:cssv(cv,'--bg'),panel:cssv(cv,'--panel2'),acc:cssv(cv,'--acc'),acc2:cssv(cv,'--acc2'),ink:cssv(cv,'--ink'),mute:cssv(cv,'--mute'),neg:cssv(cv,'--neg'),pos:cssv(cv,'--pos')}}}
function overlay(g,t1,t2){const{x,W,H,c}=g;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';
  x.font='800 26px system-ui,sans-serif';x.fillText(t1,W/2,H/2-6);x.font='600 15px system-ui,sans-serif';x.fillText(t2,W/2,H/2+22)}
function loop(fn){let raf,last=performance.now(),on=true;const f=t=>{if(!on)return;const dt=Math.min(.05,(t-last)/1000);last=t;fn(dt);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return()=>{on=false;cancelAnimationFrame(raf)}}
function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)}

/* Saute-nuages : rebondir de plateforme en plateforme */
MAKERS.jump=(cv,hk)=>{
  const g=setupCv(cv),{x,W,H,c}=g;let st='ready',p,plats,score,tx=null,keys={};
  hk.hint('Glissez le doigt à gauche ou à droite, ou utilisez les flèches.');
  const reset=()=>{p={x:W/2,y:H-90,vy:-10};score=0;plats=[{x:W/2-30,y:H-50,w:60}];for(let i=1;i<10;i++)plats.push({x:Math.random()*(W-60),y:H-50-i*52,w:60});hk.score(0)};
  reset();
  const down=e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*W;if(st!=='play'){reset();st='play'}};
  const move=e=>{if(st!=='play')return;const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*W};
  const kd=e=>{keys[e.key]=true;if(st!=='play'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key===' ')){reset();st='play'}};
  const ku=e=>{keys[e.key]=false};
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
  const stopLoop=loop(dt=>{const k=dt*60;
    if(st==='play'){
      if(tx!=null)p.x+=(tx-p.x)*Math.min(1,.18*k);if(keys.ArrowLeft)p.x-=5*k;if(keys.ArrowRight)p.x+=5*k;
      p.x=(p.x+W)%W;p.vy+=.4*k;p.y+=p.vy*k;
      if(p.vy>0)plats.forEach(pl=>{if(p.y+14>pl.y&&p.y+14<pl.y+10+p.vy*k&&p.x>pl.x-8&&p.x<pl.x+pl.w+8)p.vy=-10.5});
      if(p.y<H*.4){const d=H*.4-p.y;p.y=H*.4;plats.forEach(pl=>pl.y+=d);score+=d;hk.score(Math.floor(score/10))}
      plats=plats.filter(pl=>pl.y<H+20);let top=Math.min(...plats.map(pl=>pl.y));
      while(plats.length<10){top-=38+Math.random()*30;plats.push({x:Math.random()*(W-60),y:top,w:60})}
      if(p.y>H+30){st='over';hk.end(Math.floor(score/10))}}
    x.fillStyle=c.bg;x.fillRect(0,0,W,H);
    plats.forEach(pl=>{x.fillStyle=c.acc;rr(x,pl.x,pl.y,pl.w,10,5);x.fill()});
    x.fillStyle=c.acc2;x.beginPath();x.arc(p.x,p.y,13,0,7);x.fill();
    x.fillStyle='#1b1305';x.beginPath();x.arc(p.x-4,p.y-3,2.4,0,7);x.arc(p.x+4,p.y-3,2.4,0,7);x.fill();
    x.fillStyle=c.ink;x.font='700 16px system-ui,sans-serif';x.textAlign='left';x.fillText(Math.floor(score/10),10,24);
    if(st==='ready')overlay(g,'Saute-nuages','Touchez pour commencer');
    if(st==='over')overlay(g,'Perdu : '+Math.floor(score/10),'Touchez pour rejouer')});
  return{stop(){stopLoop();cv.removeEventListener('pointerdown',down);cv.removeEventListener('pointermove',move);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku)}}};

/* Course : sauter par-dessus les caisses, passer sous les drones */
MAKERS.run=(cv,hk)=>{
  const g=setupCv(cv),{x,W,H,c}=g,GY=H-110;let st='ready',p,obs,speed,score,spawn,t=0;
  hk.hint('Touchez ou appuyez sur espace pour sauter. Les drones se passent en restant au sol.');
  const reset=()=>{p={y:GY,vy:0};obs=[];speed=250;score=0;spawn=1;t=0;hk.score(0)};reset();
  const jump=()=>{if(st!=='play'){reset();st='play';return}if(p.y>=GY-1)p.vy=-560};
  const kd=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();jump()}};
  cv.addEventListener('pointerdown',jump);window.addEventListener('keydown',kd);
  const stopLoop=loop(dt=>{
    if(st==='play'){t+=dt;speed+=dt*6;score+=speed*dt/10;hk.score(Math.floor(score));
      p.vy+=1500*dt;p.y+=p.vy*dt;if(p.y>GY){p.y=GY;p.vy=0}
      spawn-=dt;if(spawn<=0){const fly=Math.random()<.3;obs.push(fly?{x:W+20,y:GY-62,w:34,h:16,fly:1}:{x:W+20,y:GY-(24+Math.random()*22),w:24+Math.random()*14,h:24+Math.random()*22});spawn=.9+Math.random()*1.1-Math.min(.5,t/60)}
      obs.forEach(o=>o.x-=speed*dt);obs=obs.filter(o=>o.x>-60);
      const px=50,pw=26,ph=38,py=p.y-ph;
      if(obs.some(o=>px+pw-4>o.x&&px+4<o.x+o.w&&py+ph>o.y&&py<o.y+o.h)){st='over';hk.end(Math.floor(score))}}
    x.fillStyle=c.bg;x.fillRect(0,0,W,H);
    x.fillStyle=c.panel;for(let i=0;i<6;i++){const gx=((i*90-t*speed*.3)%(W+90)+W+90)%(W+90)-30;x.fillRect(gx,60+(i%3)*40,50,6)}
    x.fillStyle=c.mute;x.fillRect(0,GY+2,W,3);
    obs.forEach(o=>{x.fillStyle=o.fly?c.neg:c.acc;rr(x,o.x,o.y,o.w,o.h,o.fly?8:4);x.fill()});
    const leg=Math.sin(t*18)*5;x.fillStyle=c.acc2;rr(x,50,p.y-38,26,30,8);x.fill();
    x.fillStyle='#1b1305';x.fillRect(66,p.y-30,5,5);x.fillStyle=c.acc2;x.fillRect(54,p.y-8,6,8+(p.y<GY-1?0:leg));x.fillRect(66,p.y-8,6,8-(p.y<GY-1?0:leg));
    x.fillStyle=c.ink;x.font='700 16px system-ui,sans-serif';x.textAlign='left';x.fillText(Math.floor(score),10,24);
    if(st==='ready')overlay(g,'Course','Touchez pour partir');
    if(st==='over')overlay(g,'Perdu : '+Math.floor(score),'Touchez pour rejouer')});
  return{stop(){stopLoop();cv.removeEventListener('pointerdown',jump);window.removeEventListener('keydown',kd)}}};
