/* Mini-jeux d'attente : Bottle flip et Cuisson */
function bottleDraw(x,c,cx,cy,ang,full){x.save();x.translate(cx,cy);x.rotate(ang);
  x.fillStyle=c.acc;rr(x,-14,-26,28,52,8);x.fill();x.fillStyle=c.acc2;rr(x,-14,0,28,26,8);x.fill();
  x.fillStyle=c.acc;rr(x,-6,-40,12,16,4);x.fill();x.fillStyle=c.ink;x.fillRect(-7,-44,14,5);x.restore()}

MAKERS.bottle=(cv,hk)=>{
  const g=setupCv(cv),{x,W,H,c}=g,TY=H-120;let st='ready',streak=0,held=false,power=0,scale=1300,fly=0,rot=0,ok=false,wait=0;
  hk.hint('Maintenez pour charger, relâchez sur un repère pour que la bouteille retombe debout.');
  const newRound=()=>{scale=1150+Math.random()*450;power=0;st='aim'};
  const down=()=>{if(st==='ready'||st==='over'){streak=0;hk.score(0);newRound();return}if(st==='aim')held=true};
  const up=()=>{if(st==='aim'&&held){held=false;rot=power*scale;fly=0;st='fly'}};
  cv.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);
  const tol=()=>Math.max(14,30-streak*1.5);
  const stopLoop=loop(dt=>{
    if(st==='aim'&&held)power=Math.min(1,power+dt/1.4);
    if(st==='fly'){fly+=dt/1.0;if(fly>=1){fly=1;const r=((rot%360)+360)%360,d=Math.min(r,360-r);ok=d<=tol();st='land';wait=.9;
      if(ok){streak++;hk.score(streak)}else hk.end(streak)}}
    if(st==='land'){wait-=dt;if(wait<=0){if(ok)newRound();else st='over'}}
    x.fillStyle=c.bg;x.fillRect(0,0,W,H);x.fillStyle=c.panel;x.fillRect(30,TY+26,W-60,14);x.fillStyle=c.mute;x.fillRect(50,TY+40,10,80);x.fillRect(W-60,TY+40,10,80);
    let bx=70+fly*110,by=TY-26-Math.sin(Math.PI*fly)*190,ang=fly*rot*Math.PI/180;
    if(st==='aim'||st==='ready'||st==='over'){bx=70;by=TY-26;ang=0}
    if(st==='land'){bx=180;by=TY-26;ang=ok?0:Math.PI/2*0.98;if(!ok)by=TY+2}
    bottleDraw(x,c,bx,by,ang);
    if(st==='aim'){const bw=W-60;x.fillStyle=c.panel;rr(x,30,60,bw,18,9);x.fill();x.fillStyle=c.acc;rr(x,30,60,Math.max(8,bw*power),18,9);x.fill();
      for(let k=1;k*360<=scale;k++){const px=30+bw*(k*360/scale),w=bw*tol()/scale;x.fillStyle=c.pos;x.globalAlpha=.55;x.fillRect(px-w,54,w*2,30);x.globalAlpha=1;x.fillStyle=c.ink;x.fillRect(px-1,54,2,30)}}
    x.fillStyle=c.ink;x.font='700 16px system-ui,sans-serif';x.textAlign='left';x.fillText('Série : '+streak,10,24);
    if(st==='land'){x.textAlign='center';x.font='800 24px system-ui,sans-serif';x.fillStyle=ok?c.pos:c.neg;x.fillText(ok?'Debout !':'Raté',W/2,TY-110)}
    if(st==='ready')overlay(g,'Bottle flip','Touchez pour commencer');
    if(st==='over')overlay(g,'Série de '+streak,'Touchez pour rejouer')});
  return{stop(){stopLoop();cv.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up)}}};

/* Cuisson : retourner au bon moment, servir ni cru ni brûlé */
MAKERS.cook=(cv,hk)=>{
  const g=setupCv(cv),{x,W,H,c}=g;let st='ready',round=0,total=0,item,d=[0,0],side=0,rate=.2,msg='',wait=0;
  hk.hint('Retournez avant que la face ne brûle, servez quand les deux faces sont dans la zone verte.');
  const ZL=.68,ZH=.92;
  const start=()=>{round++;item=round%2?'steak':'saucisse';d=[0,0];side=0;rate=.16+Math.random()*.1;st='cook'};
  const pts=v=>v>1.12?0:Math.round(50*Math.max(0,1-Math.abs(v-.8)/.5));
  const serve=()=>{const r=pts(d[0])+pts(d[1]);total+=r;hk.score(total);msg=(r>=80?'Parfait':r>=40?'Correct':'Raté')+' : +'+r;st='result';wait=1.1};
  const tap=e=>{const r=cv.getBoundingClientRect(),ty=(e.clientY-r.top)/r.height*H,tx=(e.clientX-r.left)/r.width*W;
    if(st==='ready'||st==='over'){round=0;total=0;hk.score(0);start();return}
    if(st==='cook'){if(ty>H-90){if(tx<W/2)side=1-side;else serve()}}};
  cv.addEventListener('pointerdown',tap);
  const col=v=>{const k=Math.min(1.2,v);const a=[235,130,130],b=[130,70,40],z=[30,20,15],t=k<.8?k/.8:(k-.8)/.4,s=k<.8?[a,b]:[b,z];
    return `rgb(${s[0].map((u,i)=>Math.round(u+(s[1][i]-u)*Math.min(1,t))).join(',')})`};
  const stopLoop=loop(dt=>{
    if(st==='cook'){d[side]+=rate*dt;if(d[side]>1.2)serve()}
    if(st==='result'){wait-=dt;if(wait<=0){if(round>=5){st='over';hk.end(total)}else start()}}
    x.fillStyle=c.bg;x.fillRect(0,0,W,H);
    x.fillStyle=c.panel;rr(x,30,120,W-60,170,16);x.fill();x.strokeStyle=c.mute;x.lineWidth=3;for(let i=0;i<6;i++){x.beginPath();x.moveTo(50+i*52,130);x.lineTo(50+i*52,280);x.stroke()}
    if(item){x.fillStyle=col(d[side]);if(item==='steak')rr(x,95,150,170,110,40);else rr(x,60,185,240,40,20);x.fill()}
    for(let s=0;s<2;s++){const bx=40,by=320+s*34,bw=W-80;x.fillStyle=c.panel;rr(x,bx,by,bw,16,8);x.fill();
      x.fillStyle=c.pos;x.globalAlpha=.45;x.fillRect(bx+bw*ZL,by,bw*(ZH-ZL),16);x.globalAlpha=1;
      x.fillStyle=d[s]>1?c.neg:c.acc;rr(x,bx,by,Math.max(8,Math.min(bw,bw*d[s]/1.2)),16,8);x.fill();
      x.fillStyle=c.ink;x.font='600 12px system-ui,sans-serif';x.textAlign='left';x.fillText('Face '+(s+1)+(s===side&&st==='cook'?' (sur le feu)':''),bx,by-3)}
    x.fillStyle=c.ink;x.font='700 16px system-ui,sans-serif';x.textAlign='left';x.fillText('Plat '+Math.max(1,round)+'/5 · '+(item||''),10,24);
    if(st==='cook'){x.fillStyle=c.acc;rr(x,20,H-80,W/2-30,60,14);x.fill();x.fillStyle=c.acc2;rr(x,W/2+10,H-80,W/2-30,60,14);x.fill();
      x.fillStyle='#1b1305';x.textAlign='center';x.font='800 18px system-ui,sans-serif';x.fillText('Retourner',W/4+5,H-44);x.fillText('Servir',W*.75-5,H-44)}
    if(st==='result'){x.textAlign='center';x.font='800 26px system-ui,sans-serif';x.fillStyle=c.acc2;x.fillText(msg,W/2,90)}
    if(st==='ready')overlay(g,'Cuisson','Touchez pour allumer le gril');
    if(st==='over')overlay(g,'Total : '+total+' / 500','Touchez pour rejouer')});
  return{stop(){stopLoop();cv.removeEventListener('pointerdown',tap)}}};
