/* Générateur de QR code : mode octets, correction d'erreur M, versions 1 à 14.
   Aucune dépendance. Usage : QR.draw(canvas, "https://...", 6) */
const QR=(()=>{
  const ECC=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24];      // octets de correction par bloc (niveau M)
  const BLK=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9];                    // nombre de blocs (niveau M)
  const MAXV=14;

  const rawModules=v=>{let r=(16*v+128)*v+64;
    if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const dataWords=v=>Math.floor(rawModules(v)/8)-ECC[v]*BLK[v];
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const divisor=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;
    for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
  const remainder=(data,div)=>{const r=new Array(div.length).fill(0);
    for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=mul(c,f)})}return r};
  const bit=(x,i)=>((x>>>i)&1)!==0;

  function encode(text){
    const bytes=[...new TextEncoder().encode(text)];
    let v=1;
    for(;v<=MAXV;v++){const cc=v<10?8:16;if(4+cc+8*bytes.length<=dataWords(v)*8)break}
    if(v>MAXV)throw new Error('Texte trop long pour le QR code');
    const bits=[];const put=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>>i)&1)};
    put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
    const cap=dataWords(v)*8;
    put(0,Math.min(4,cap-bits.length));
    while(bits.length%8)bits.push(0);
    for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)put(p,8);
    const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
    // blocs + correction d'erreur
    const nb=BLK[v],el=ECC[v],raw=Math.floor(rawModules(v)/8),ns=nb-raw%nb,sl=Math.floor(raw/nb),div=divisor(el),blocks=[];
    for(let i=0,k=0;i<nb;i++){const d=data.slice(k,k+sl-el+(i<ns?0:1));k+=d.length;const e=remainder(d,div);if(i<ns)d.push(0);blocks.push(d.concat(e))}
    const out=[];
    for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)out.push(b[i])});
    return{v,words:out};
  }

  function build(text){
    const{v,words}=encode(text),size=v*4+17;
    const m=Array.from({length:size},()=>new Array(size).fill(false));
    const fn=Array.from({length:size},()=>new Array(size).fill(false));
    const set=(x,y,d)=>{m[y][x]=d;fn[y][x]=true};
    for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
    const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;
      if(xx>=0&&xx<size&&yy>=0&&yy<size)set(xx,yy,d!==2&&d!==4)}};
    finder(3,3);finder(size-4,3);finder(3,size-4);
    const pos=(()=>{if(v===1)return[];const n=Math.floor(v/7)+2,step=Math.ceil((v*4+4)/(n*2-2))*2,r=[6];
      for(let p=size-7;r.length<n;p-=step)r.splice(1,0,p);return r})();
    pos.forEach((px,i)=>pos.forEach((py,j)=>{
      if((i===0&&j===0)||(i===0&&j===pos.length-1)||(i===pos.length-1&&j===0))return;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(px+dx,py+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
    const format=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);
      const b=((d<<10)|r)^0x5412;
      for(let i=0;i<=5;i++)set(8,i,bit(b,i));set(8,7,bit(b,6));set(8,8,bit(b,7));set(7,8,bit(b,8));
      for(let i=9;i<15;i++)set(14-i,8,bit(b,i));
      for(let i=0;i<8;i++)set(size-1-i,8,bit(b,i));
      for(let i=8;i<15;i++)set(8,size-15+i,bit(b,i));
      set(8,size-8,true)};
    format(0);
    if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;
      for(let i=0;i<18;i++){const c=bit(b,i),a=size-11+i%3,d=Math.floor(i/3);set(a,d,c);set(d,a,c)}}
    // placement des données en zigzag
    let k=0;
    for(let right=size-1;right>=1;right-=2){if(right===6)right=5;
      for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;
        if(!fn[y][x]&&k<words.length*8){m[y][x]=bit(words[k>>>3],7-(k&7));k++}}}
    const MASKS=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,
      (x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
    const apply=mask=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&MASKS[mask](x,y))m[y][x]=!m[y][x]};
    const penalty=()=>{let p=0;
      const line=get=>{let run=1,prev=get(0);for(let i=1;i<size;i++){const c=get(i);if(c===prev)run++;else{if(run>=5)p+=run-2;run=1;prev=c}}if(run>=5)p+=run-2};
      for(let i=0;i<size;i++){line(j=>m[i][j]);line(j=>m[j][i])}
      for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3}
      const pat=[1,0,1,1,1,0,1,0,0,0,0],rev=[...pat].reverse();
      const has=(get,q)=>{for(let s=0;s+11<=size;s++){let ok=true;for(let t=0;t<11;t++)if((get(s+t)?1:0)!==q[t]){ok=false;break}if(ok)p+=40}};
      for(let i=0;i<size;i++){has(j=>m[i][j],pat);has(j=>m[i][j],rev);has(j=>m[j][i],pat);has(j=>m[j][i],rev)}
      let dark=0;m.forEach(r=>r.forEach(c=>{if(c)dark++}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;
      return p};
    let best=0,bp=1e9;
    for(let mk=0;mk<8;mk++){apply(mk);format(mk);const p=penalty();if(p<bp){bp=p;best=mk}apply(mk)}
    apply(best);format(best);
    return{size,version:v,get:(x,y)=>m[y][x]};
  }

  function draw(canvas,text,scale=6,quiet=4,dark='#111',light='#fff'){
    const q=build(text),n=q.size+quiet*2;canvas.width=canvas.height=n*scale;
    const c=canvas.getContext('2d');c.fillStyle=light;c.fillRect(0,0,n*scale,n*scale);c.fillStyle=dark;
    for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++)if(q.get(x,y))c.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);
    return q}
  return{build,draw};
})();
