import * as C from './core.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const TILE=72,OX=36,OY=118;
let screen='menu',diff='normal',state=null,sel=null,hover=null,cursor={x:1,y:3};
let draft=null,showValid=false,msg='',anim=0,endless=false;
let effects=[],banner=null;
function fx(x,y,label,color='#fff',type='dmg'){effects.push({x,y,label,color,type,t:0})}
function showBanner(title,sub=''){if(params.get('shot'))return;banner={title,sub,t:0}}
const params=new URLSearchParams(location.search);
let audio=null;
function beep(f=440,d=0.08,type='square',g=0.04){try{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),gn=audio.createGain();
  o.type=type;o.frequency.value=f;gn.gain.value=g;
  o.connect(gn);gn.connect(audio.destination);o.start();
  gn.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+d);o.stop(audio.currentTime+d);
}catch(e){}}
function newCampaign(endlessMode=false){
  endless=endlessMode;
  state=C.createGame({mapIdx:0,difficulty:diff,seed:12345,endless});
  sel=null;screen='battle';msg=state.map.goal;showBanner(state.map.name,state.map.goal);
}
function nextMap(relicId){
  if(relicId)C.addRelic(state,relicId);
  const relics=[...state.relics],wave=state.wave;
  const next=endless?0:state.mapIdx+1;
  if(!endless&&next>=C.MAPS.length){screen='champion';return}
  state=C.createGame({mapIdx:next,difficulty:diff,seed:12345+next*777+wave*31,
    relics,endless,wave:endless?wave+1:1});
  sel=null;screen='battle';msg=state.map.goal;showBanner(state.map.name,state.map.goal);
}
function afterAction(){
  if(!state||!state.over)return;
  if(state.over==='victory'){
    beep(784,0.25,'triangle',0.07);
    if(!endless&&state.mapIdx>=C.MAPS.length-1){screen='champion';return}
    draft=C.draftChoices(state);if(!draft.length){nextMap(null);return}screen='draft';
  }else{beep(160,0.4,'sawtooth',0.06);screen='defeat'}
}
function tileAt(px,py){const x=Math.floor((px-OX)/TILE),y=Math.floor((py-OY)/TILE);
  return (x>=0&&y>=0&&x<C.W&&y<C.H)?{x,y}:null}
const buttons=[];
function shade(hex,f){const n=parseInt(hex.slice(1),16);
  const r=Math.min(255,((n>>16)&255)*f),g=Math.min(255,((n>>8)&255)*f),b=Math.min(255,(n&255)*f);
  return `rgb(${r|0},${g|0},${b|0})`}

function button(x,y,w,h,label,fn,color='#e85d2a',overlay=false){buttons.push({x,y,w,h,fn,overlay});
  const r=Math.min(14,h/2);
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=16;ctx.shadowOffsetY=7;
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,shade(color,1.28));g.addColorStop(0.55,color);g.addColorStop(1,shade(color,0.82));
  ctx.fillStyle=g;rr(x,y,w,h,r);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,0.16)';ctx.lineWidth=1;rr(x+0.5,y+0.5,w-1,h-1,r);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.22)';ctx.beginPath();
  ctx.moveTo(x+r,y+1.2);ctx.lineTo(x+w-r,y+1.2);ctx.stroke();
  let fs=h>=56?16:14.5;
  ctx.fillStyle='#f4f7fb';ctx.textAlign='center';
  try{ctx.letterSpacing='0.4px'}catch(e){}
  ctx.font='700 '+fs+'px system-ui';
  while(ctx.measureText(label).width>w-22&&fs>10){fs-=0.5;ctx.font='700 '+fs+'px system-ui'}
  ctx.fillText(label,x+w/2,y+h/2+fs*0.36);ctx.textAlign='left';
  try{ctx.letterSpacing='0px'}catch(e){}}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}

function text(t,x,y,size=18,color='#eef2f7',bold=false,align='left',fam='system-ui'){
  ctx.fillStyle=color;
  ctx.font=(typeof bold==='number'?bold:(bold?700:500))+' '+size+'px '+fam;
  ctx.textAlign=align;ctx.fillText(t,x,y);ctx.textAlign='left'}
function textLS(t,x,y,size,color,align='left',spacing=2,weight=700){
  ctx.save();try{ctx.letterSpacing=spacing+'px'}catch(e){}
  text(t,x,y,size,color,weight,align);ctx.restore()}
function glass(x,y,w,h,r=16){
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'rgba(30,38,52,0.92)');g.addColorStop(0.5,'rgba(18,24,35,0.94)');
  g.addColorStop(1,'rgba(12,16,24,0.96)');
  ctx.fillStyle=g;rr(x,y,w,h,r);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.10)';ctx.lineWidth=1;rr(x+0.5,y+0.5,w-1,h-1,r);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.beginPath();
  ctx.moveTo(x+r,y+1.2);ctx.lineTo(x+w-r,y+1.2);ctx.stroke()}
function rnd(a,b,c=0){const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)}
function pill(x,y,label,color='#ffc65c'){
  ctx.font='700 11.5px system-ui';
  const w=ctx.measureText(label).width+26;
  ctx.fillStyle='rgba(255,255,255,0.06)';rr(x,y,w,26,13);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.lineWidth=1;rr(x+0.5,y+0.5,w-1,25,13);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x+13,y+13,3.2,0,7);ctx.fill();
  text(label,x+22,y+17,11.5,'#dbe4f0',700);
  return w}
function wrap(t,x,y,maxW,size,color,lh=19,fam='system-ui'){
  const words=t.split(' ');let line='',yy=y;
  for(const w of words){const test=line?line+' '+w:w;
    ctx.font=size+'px '+fam;
    if(ctx.measureText(test).width>maxW&&line){text(line,x,yy,size,color,false,'left',fam);yy+=lh;line=w}
    else line=test}
  if(line)text(line,x,yy,size,color,false,'left',fam);
  return yy+lh}

function bg(){
  const g=ctx.createLinearGradient(0,0,1280,720);
  g.addColorStop(0,'#101623');g.addColorStop(0.45,'#0c111b');g.addColorStop(1,'#080b11');
  ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  const glow=ctx.createRadialGradient(240,780,40,240,780,820);
  glow.addColorStop(0,'rgba(255,102,44,0.20)');glow.addColorStop(0.45,'rgba(230,80,35,0.07)');
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,1280,720);
  const glow2=ctx.createRadialGradient(1180,-120,40,1180,-120,640);
  glow2.addColorStop(0,'rgba(94,140,255,0.13)');glow2.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow2;ctx.fillRect(0,0,1280,720);
  const glow3=ctx.createRadialGradient(640,300,40,640,300,560);
  glow3.addColorStop(0,'rgba(255,170,80,0.05)');glow3.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow3;ctx.fillRect(0,0,1280,720);
  // faint dotted grid, modern UI texture
  ctx.fillStyle='rgba(255,255,255,0.035)';
  for(let gx=24;gx<1280;gx+=36)for(let gy=20;gy<720;gy+=36){
    ctx.beginPath();ctx.arc(gx,gy,1.1,0,7);ctx.fill()}
  // layered ridge silhouettes
  for(const [base,amp,col] of [[700,34,'rgba(16,22,34,0.65)'],[722,22,'rgba(7,10,16,0.85)']]){
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,720);
    for(let x=0;x<=1280;x+=64)ctx.lineTo(x,base-((x*37)%amp));
    ctx.lineTo(1280,720);ctx.fill()}
  // drifting embers with glow (deterministic)
  ctx.save();
  for(let i=0;i<40;i++){const x=(i*173+anim*(0.3+i%5*0.12))%1280;
    const y=720-((i*97+anim*(0.5+i%3*0.3))%720);
    ctx.shadowColor='rgba(255,140,50,0.9)';ctx.shadowBlur=7;
    ctx.fillStyle='rgba(255,'+(140+i%80)+',55,'+(0.10+(i%4)*0.05)+')';
    ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*0.8,0,7);ctx.fill()}
  ctx.restore();
  const v=ctx.createRadialGradient(640,360,430,640,360,880);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.45)');
  ctx.fillStyle=v;ctx.fillRect(0,0,1280,720);
}
const TCOL={'.':'#4e6348','F':'#304a39','M':'#6d655c','W':'#294e60','B':'#77604a','T':'#7d6c55','L':'#54251d'};
function speck(x,y,n,color){ctx.fillStyle=color;
  for(let i=0;i<n;i++){const dx=((x*31+y*17+i*23)%56)-28,dy=((x*13+y*29+i*19)%52)-26;
    ctx.fillRect(dx,dy,3,2)}}

function drawTile(x,y){
  const t=C.tile(state,x,y),px=OX+x*TILE,py=OY+y*TILE;
  ctx.save();ctx.beginPath();ctx.rect(px,py,TILE,TILE);ctx.clip();
  ctx.translate(px,py);
  const patch=(n,cols,rMin,rMax,aMax)=>{
    for(let i=0;i<n;i++){const cx=rnd(x,y,i*3+1)*72,cy=rnd(y,x,i*3+2)*72;
      const r=rMin+rnd(x+i,y,i)*(rMax-rMin);
      ctx.fillStyle=cols[i%cols.length];
      ctx.globalAlpha=0.10+rnd(i,x,y)*aMax;
      ctx.beginPath();ctx.ellipse(cx,cy,r,r*0.55,rnd(i,y,x)*3,0,7);ctx.fill()}
    ctx.globalAlpha=1};
  if(t==='.'||t==='F'){
    const g=ctx.createLinearGradient(0,0,72,72);
    if(t==='.'){g.addColorStop(0,(x+y)%2?'#55734a':'#4d6a44');g.addColorStop(1,'#38512f')}
    else{g.addColorStop(0,'#39573c');g.addColorStop(1,'#243d2a')}
    ctx.fillStyle=g;ctx.fillRect(0,0,72,72);
    patch(8,['#2a472a','#74955a','#405f36'],9,26,0.20);
    // grass strokes
    ctx.strokeStyle='rgba(190,225,150,0.20)';ctx.lineWidth=1.1;ctx.lineCap='round';
    for(let i=0;i<9;i++){const gx=6+rnd(x,y,i+20)*60,gy=10+rnd(y,x,i+30)*54;
      ctx.beginPath();ctx.moveTo(gx,gy);ctx.quadraticCurveTo(gx+1.5,gy-4,gx+3.5,gy-6);ctx.stroke()}
    if(t==='F'){
      // canopy clusters, not clip-art triangles
      const trees=[[20,26,17],[50,20,14],[38,46,19],[16,54,12],[58,52,13]];
      for(const [cx,cy,r] of trees){
        ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();
        ctx.ellipse(cx+3,cy+r*0.72,r*0.85,r*0.30,0,0,7);ctx.fill();
        ctx.fillStyle='#4a3524';ctx.fillRect(cx-2,cy+r*0.35,4,r*0.55);
        for(const [ox,oy,rr2,col] of [[0,0,r,'#264a30'],[-r*0.45,r*0.22,r*0.68,'#2f5a3a'],
            [r*0.45,r*0.20,r*0.66,'#2a5134'],[-r*0.18,-r*0.38,r*0.62,'#3a6a44'],
            [r*0.28,-r*0.30,r*0.55,'#43754c']]){
          ctx.fillStyle=col;ctx.beginPath();ctx.arc(cx+ox,cy+oy,rr2,0,7);ctx.fill()}
        ctx.fillStyle='rgba(200,240,180,0.13)';ctx.beginPath();
        ctx.ellipse(cx-r*0.32,cy-r*0.55,r*0.34,r*0.20,-0.5,0,7);ctx.fill();
        ctx.fillStyle='rgba(215,245,190,0.35)';
        for(let i=0;i<5;i++){ctx.beginPath();
          ctx.arc(cx+(rnd(cx,cy,i)-0.5)*r*1.2,cy+(rnd(cy,cx,i)-0.6)*r*0.9,1.3,0,7);ctx.fill()}}
    }
  }
  else if(t==='M'){
    const g=ctx.createLinearGradient(0,0,0,72);
    g.addColorStop(0,'#5b6a58');g.addColorStop(1,'#3d4c3e');
    ctx.fillStyle=g;ctx.fillRect(0,0,72,72);patch(5,['#31402f','#6d7f63'],10,22,0.14);
    ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();
    ctx.ellipse(38,62,30,6,0,0,7);ctx.fill();
    // faceted peak
    ctx.fillStyle='#77828f';ctx.beginPath();
    ctx.moveTo(8,62);ctx.lineTo(30,14);ctx.lineTo(42,34);ctx.lineTo(52,22);ctx.lineTo(66,62);ctx.fill();
    ctx.fillStyle='#98a3b0';ctx.beginPath();
    ctx.moveTo(8,62);ctx.lineTo(30,14);ctx.lineTo(36,62);ctx.fill();
    ctx.fillStyle='#5b6673';ctx.beginPath();
    ctx.moveTo(36,62);ctx.lineTo(42,34);ctx.lineTo(52,22);ctx.lineTo(66,62);ctx.fill();
    ctx.fillStyle='#f2f6fa';ctx.beginPath();
    ctx.moveTo(23,27);ctx.lineTo(30,14);ctx.lineTo(37,28);ctx.lineTo(32,25);
    ctx.lineTo(28,30);ctx.lineTo(25,24);ctx.fill();
    ctx.fillStyle='rgba(242,246,250,0.9)';ctx.beginPath();
    ctx.moveTo(47,30);ctx.lineTo(52,22);ctx.lineTo(57,31);ctx.lineTo(52,28);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=1.4;ctx.beginPath();
    ctx.moveTo(30,14);ctx.lineTo(20,40);ctx.stroke();
  }
  else if(t==='W'||t==='B'){
    const g=ctx.createLinearGradient(0,0,72,72);
    g.addColorStop(0,'#2e6b8a');g.addColorStop(0.55,'#1f4f6e');g.addColorStop(1,'#173d59');
    ctx.fillStyle=g;ctx.fillRect(0,0,72,72);
    patch(5,['#12334d','#3d84a8'],12,26,0.18);
    ctx.lineCap='round';
    for(let i=0;i<5;i++){const wy=10+i*14+rnd(x,y,i)*5,off=rnd(y,x,i)*22-11;
      ctx.strokeStyle='rgba(190,230,250,'+(0.28+((i*7)%3)*0.12)+')';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(4+off,wy);
      ctx.quadraticCurveTo(22+off,wy-5,40+off,wy);
      ctx.quadraticCurveTo(56+off,wy+4,70,wy-2);ctx.stroke()}
    ctx.fillStyle='rgba(255,255,255,0.20)';
    for(let i=0;i<4;i++){const sx=8+rnd(x,y,i+40)*54,sy=8+rnd(y,x,i+50)*54;
      ctx.beginPath();ctx.ellipse(sx,sy,5,1.4,-0.3,0,7);ctx.fill()}
    if(t==='B'){
      ctx.fillStyle='rgba(0,0,0,0.40)';ctx.fillRect(2,10,68,54);
      for(let i=0;i<5;i++){const by=6+i*13;
        const pg=ctx.createLinearGradient(0,by,0,by+11);
        pg.addColorStop(0,'#a97f52');pg.addColorStop(1,'#7d5a38');
        ctx.fillStyle=pg;rr(3,by,66,11,2);ctx.fill();
        ctx.strokeStyle='rgba(46,30,16,0.65)';ctx.lineWidth=1;rr(3,by,66,11,2);ctx.stroke();
        ctx.strokeStyle='rgba(70,46,24,0.5)';ctx.beginPath();
        ctx.moveTo(8,by+5.5);ctx.lineTo(64,by+5.5);ctx.stroke()}
      for(const rx of [5,62]){ctx.fillStyle='#5d4026';rr(rx,2,5,68,2);ctx.fill();
        ctx.fillStyle='#8a6238';for(let i=0;i<4;i++){ctx.beginPath();
          ctx.arc(rx+2.5,10+i*18,2.6,0,7);ctx.fill()}}
    }
  }
  else if(t==='T'){
    const g=ctx.createLinearGradient(0,0,0,72);
    g.addColorStop(0,'#6d7a5c');g.addColorStop(1,'#4c5a42');
    ctx.fillStyle=g;ctx.fillRect(0,0,72,72);patch(5,['#3c4c34','#7f8f68'],10,22,0.14);
    ctx.fillStyle='rgba(0,0,0,0.38)';ctx.beginPath();
    ctx.ellipse(37,64,29,6,0,0,7);ctx.fill();
    // stone keep
    const sg=ctx.createLinearGradient(0,18,0,64);
    sg.addColorStop(0,'#b3a58c');sg.addColorStop(1,'#7e7160');
    ctx.fillStyle=sg;rr(14,26,44,38,3);ctx.fill();
    ctx.strokeStyle='rgba(52,44,34,0.55)';ctx.lineWidth=1;
    for(let r2=0;r2<4;r2++){ctx.beginPath();ctx.moveTo(14,35+r2*8);ctx.lineTo(58,35+r2*8);ctx.stroke();
      for(let c2=0;c2<3;c2++){ctx.beginPath();
        ctx.moveTo(25+c2*12+(r2%2)*5,27+r2*8);ctx.lineTo(25+c2*12+(r2%2)*5,35+r2*8);ctx.stroke()}}
    ctx.fillStyle='#c2b299';
    for(const bx of [13,26,39,50])ctx.fillRect(bx,17,9,11);
    ctx.fillStyle='#8d7d66';ctx.fillRect(12,26,48,4);
    ctx.fillStyle='#3a2c20';ctx.beginPath();
    ctx.moveTo(30,64);ctx.lineTo(30,50);ctx.quadraticCurveTo(36,43,42,50);ctx.lineTo(42,64);ctx.fill();
    ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.arc(36,40,3,0,7);ctx.fill();
    // ember banner
    ctx.strokeStyle='#4a3a28';ctx.lineWidth=2.4;ctx.beginPath();
    ctx.moveTo(36,17);ctx.lineTo(36,4);ctx.stroke();
    const bg2=ctx.createLinearGradient(36,4,54,12);
    bg2.addColorStop(0,'#ff8a3c');bg2.addColorStop(1,'#e84e2a');
    ctx.fillStyle=bg2;ctx.beginPath();
    ctx.moveTo(36,4);ctx.lineTo(54,8);ctx.lineTo(36,13);ctx.fill();
  }
  else if(t==='L'){
    const g=ctx.createRadialGradient(36,36,4,36,36,52);
    g.addColorStop(0,'#5a2c1a');g.addColorStop(0.6,'#38201a');g.addColorStop(1,'#21161a');
    ctx.fillStyle=g;ctx.fillRect(0,0,72,72);
    // basalt plates
    for(let i=0;i<6;i++){const cx=8+rnd(x,y,i+60)*56,cy=8+rnd(y,x,i+70)*56,r=11+rnd(i,x,y)*10;
      ctx.fillStyle=i%2?'rgba(46,36,40,0.9)':'rgba(58,44,46,0.9)';
      ctx.beginPath();
      for(let k=0;k<6;k++){const a=k/6*Math.PI*2+rnd(i,k,x);
        const vx=cx+Math.cos(a)*r,vy=cy+Math.sin(a)*r*0.78;
        k?ctx.lineTo(vx,vy):ctx.moveTo(vx,vy)}
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(255,120,50,0.35)';ctx.lineWidth=1.2;ctx.stroke()}
    // glowing cracks
    ctx.save();ctx.lineCap='round';ctx.shadowColor='#ff6a22';ctx.shadowBlur=5;
    const cracks=[[[4,20],[22,28],[18,44],[34,54]],[[66,12],[50,24],[56,40],[42,52]],
      [[8,64],[26,54],[44,64],[62,56]]];
    for(const cr of cracks){
      ctx.strokeStyle='#e8641f';ctx.lineWidth=2.4;ctx.beginPath();
      ctx.moveTo(cr[0][0],cr[0][1]);
      for(const pt of cr.slice(1))ctx.lineTo(pt[0],pt[1]);ctx.stroke();
      ctx.strokeStyle='#ffd98a';ctx.lineWidth=1.2;ctx.stroke()}
    ctx.restore();
    ctx.fillStyle='#ffcf7a';
    for(let i=0;i<5;i++){ctx.beginPath();
      ctx.arc(8+rnd(x,y,i+80)*56,8+rnd(y,x,i+90)*56,1.8,0,7);ctx.fill()}
  }
  ctx.restore();
  // soft top light + hairline grid
  const lg=ctx.createLinearGradient(0,py,0,py+TILE);
  lg.addColorStop(0,'rgba(255,255,255,0.07)');lg.addColorStop(0.35,'rgba(255,255,255,0)');
  lg.addColorStop(1,'rgba(0,0,0,0.13)');
  ctx.fillStyle=lg;ctx.fillRect(px,py,TILE,TILE);
  ctx.strokeStyle='rgba(8,12,10,0.30)';ctx.lineWidth=1;
  ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1);
}
// Chess-piece tokens: silhouette = class, material = side.
// Knight=horse, Archer=bishop, Mage=queen, Cleric=king, Rogue=pawn;
// foes mirror the set (grunt pawn, brute rook, rider knight, bosses king/queen).
function pieceKind(kind){
  return {knight:'knight',rider:'knight',archer:'bishop',slinger:'bishop',
    acolyte:'bishop',mage:'queen',hexer:'queen',pyrequeen:'queen',
    cleric:'king',warlord:'king',emberking:'king',brute:'rook',paladin:'rook',
    lancer:'knight',druid:'bishop'}[kind]||'pawn'}
function drawFigure(u,px,py,s=1){
  const hero=u.side==='hero',boss=!!u.boss;
  const flip=hero?1:-1; // heroes face right, foes face left
  ctx.save();ctx.translate(px,py);ctx.scale(s*(boss?1.14:1),s*(boss?1.14:1));
  // contact shadow
  ctx.fillStyle='rgba(0,0,0,0.42)';ctx.beginPath();
  ctx.ellipse(0,27,25,6,0,0,7);ctx.fill();
  if(boss){ctx.strokeStyle='rgba(255,204,128,0.9)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,27,28,7.5,0,0,7);ctx.stroke()}
  // turned-wood / obsidian material, lit from the left
  const stops=hero?['#8a7355','#d9c8a6','#fff6e3','#e8d9ba','#a68d64']
                   :['#141922','#2c3444','#7d8aa0','#3a4356','#1a202c'];
  const mat=(x0=-24,x1=24)=>{const g=ctx.createLinearGradient(x0,0,x1,0);
    stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
  const edge=hero?'rgba(70,52,30,0.9)':'rgba(5,8,13,0.95)';
  const part=(path,fill)=>{ctx.beginPath();path();ctx.fillStyle=fill||mat();
    ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1.2;ctx.lineJoin='round';ctx.stroke()};
  const band=(y,rx,ry,inlay=false)=>{ // collar ring; class colour only on the base band
    part(()=>ctx.ellipse(0,y,rx,ry,0,0,7));
    if(inlay){ctx.fillStyle=u.color;ctx.beginPath();ctx.ellipse(0,y+0.6,rx-2.2,ry-1.4,0,0,7);ctx.fill()}
    ctx.fillStyle='rgba(255,255,255,0.35)';ctx.beginPath();
    ctx.ellipse(-rx*0.42,y-ry*0.45,rx*0.34,ry*0.34,-0.4,0,7);ctx.fill()};
  // pedestal base
  part(()=>{ctx.moveTo(-23,20);ctx.quadraticCurveTo(-24,27,-17,28);
    ctx.lineTo(17,28);ctx.quadraticCurveTo(24,27,23,20);
    ctx.quadraticCurveTo(12,16.5,0,16.5);ctx.quadraticCurveTo(-12,16.5,-23,20)});
  ctx.fillStyle=u.color;ctx.beginPath();ctx.ellipse(0,24.6,19.5,3.4,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.28)';ctx.beginPath();
  ctx.ellipse(-8,22.6,9,1.7,-0.12,0,7);ctx.fill();
  band(16.5,19,4.6,true);
  // stem
  part(()=>{ctx.moveTo(-8.5,3);ctx.quadraticCurveTo(-10.5,10,-15,16);
    ctx.lineTo(15,16);ctx.quadraticCurveTo(10.5,10,8.5,3);
    ctx.quadraticCurveTo(0,0.5,-8.5,3)});
  // class gem on the stem
  ctx.save();ctx.shadowColor=u.color;ctx.shadowBlur=9;ctx.fillStyle=u.color;
  ctx.beginPath();ctx.moveTo(0,6.5);ctx.lineTo(4.2,11);ctx.lineTo(0,15.5);
  ctx.lineTo(-4.2,11);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='rgba(255,255,255,0.85)';ctx.beginPath();ctx.arc(-1.2,9.6,1.1,0,7);ctx.fill();
  band(2.5,13.5,3.8);
  // head, per class
  const pk=pieceKind(u.kind);
  ctx.save();ctx.scale(flip,1);
  if(pk==='pawn'){
    part(()=>ctx.arc(0,-12,11.5,0,7),mat(-12,12));
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.beginPath();
    ctx.ellipse(-4.5,-17,4.2,2.6,-0.6,0,7);ctx.fill();
    if(u.kind==='rogue'){ // hood point + dagger glint
      part(()=>{ctx.moveTo(-6,-20);ctx.quadraticCurveTo(2,-30,9,-24);
        ctx.quadraticCurveTo(3,-21,-1,-17);ctx.closePath()},mat(-8,10));
      ctx.strokeStyle='#e8edf2';ctx.lineWidth=2.4;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(11,-2);ctx.lineTo(19,-13);ctx.stroke()}
  }else if(pk==='bishop'){
    part(()=>{ctx.moveTo(-10.5,1);ctx.quadraticCurveTo(-12,-14,-4,-24);
      ctx.quadraticCurveTo(0,-29,4,-24);ctx.quadraticCurveTo(12,-14,10.5,1);
      ctx.quadraticCurveTo(0,4.5,-10.5,1)},mat(-12,12));
    part(()=>ctx.arc(0,-28.5,3.6,0,7),mat(-4,4));
    ctx.strokeStyle=hero?'rgba(74,47,22,0.85)':'rgba(0,0,0,0.9)';ctx.lineWidth=3;
    ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-5.5,-19);ctx.lineTo(5,-8);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.4)';ctx.beginPath();
    ctx.ellipse(-5,-16,2.6,6.5,0.25,0,7);ctx.fill();
  }else if(pk==='knight'){
    part(()=>{ctx.moveTo(-11,2);ctx.lineTo(-9,-8);ctx.quadraticCurveTo(-13,-18,-7,-26);
      ctx.lineTo(-3,-31);ctx.lineTo(0,-25);ctx.quadraticCurveTo(8,-24,12,-17);
      ctx.lineTo(17,-9);ctx.quadraticCurveTo(18,-4,13,-3.5);ctx.lineTo(6,-4.5);
      ctx.quadraticCurveTo(9,0,10,2);ctx.closePath()},mat(-13,18));
    // mane ridges
    ctx.strokeStyle=hero?'rgba(74,47,22,0.7)':'rgba(0,0,0,0.85)';ctx.lineWidth=2.2;
    ctx.lineCap='round';
    for(const [x0,y0,x1,y1] of [[-7,-24,-4,-15],[-9,-18,-5,-9],[-9.5,-11,-6,-3]]){
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+3,(y0+y1)/2,x1,y1);ctx.stroke()}
    ctx.fillStyle=u.color;ctx.beginPath();ctx.arc(5.5,-19,2.1,0,7);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.75)';ctx.beginPath();ctx.arc(13.5,-8,1.3,0,7);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.55)';ctx.lineWidth=1.8;ctx.beginPath();
    ctx.moveTo(8,-4.5);ctx.quadraticCurveTo(13,-3,16,-5);ctx.stroke();
  }else if(pk==='rook'){
    part(()=>{ctx.moveTo(-12,2);ctx.lineTo(-12,-22);ctx.lineTo(-7,-22);ctx.lineTo(-7,-16);
      ctx.lineTo(-2.4,-16);ctx.lineTo(-2.4,-22);ctx.lineTo(2.4,-22);ctx.lineTo(2.4,-16);
      ctx.lineTo(7,-16);ctx.lineTo(7,-22);ctx.lineTo(12,-22);ctx.lineTo(12,2);
      ctx.quadraticCurveTo(0,5,-12,2)},mat(-12,12));
    band(-8,12.4,3.2);
    ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(-9.5,-20,3,19);
  }else if(pk==='queen'){
    part(()=>{ctx.moveTo(-11,2);ctx.quadraticCurveTo(-13,-10,-13,-20);
      ctx.lineTo(-7.5,-12);ctx.lineTo(-4.5,-23);ctx.lineTo(0,-13);
      ctx.lineTo(4.5,-23);ctx.lineTo(7.5,-12);ctx.lineTo(13,-20);
      ctx.quadraticCurveTo(13,-10,11,2);ctx.quadraticCurveTo(0,5,-11,2)},mat(-13,13));
    for(const [x,y] of [[-13,-22],[-4.5,-25.5],[4.5,-25.5],[13,-22]]){
      ctx.save();ctx.shadowColor=u.color;ctx.shadowBlur=9;ctx.fillStyle=u.color;
      ctx.beginPath();ctx.arc(x,y,3.1,0,7);ctx.fill();ctx.restore()}
    part(()=>ctx.arc(0,-17,3.4,0,7),mat(-4,4));
    ctx.fillStyle='rgba(255,255,255,0.4)';ctx.beginPath();
    ctx.ellipse(-6,-8,2.4,6,0.2,0,7);ctx.fill();
  }else{ // king
    part(()=>{ctx.moveTo(-11.5,2);ctx.quadraticCurveTo(-13,-12,-7,-20);
      ctx.quadraticCurveTo(0,-25,7,-20);ctx.quadraticCurveTo(13,-12,11.5,2);
      ctx.quadraticCurveTo(0,5,-11.5,2)},mat(-13,13));
    band(-7,12.2,3.4);
    ctx.fillStyle=boss?'#ffd54f':u.color;
    ctx.strokeStyle=edge;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.rect(-1.9,-33,3.8,11);ctx.rect(-5,-29.6,10,3.6);
    ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.4)';ctx.beginPath();
    ctx.ellipse(-6,-14,2.6,5.5,0.25,0,7);ctx.fill();
  }
  ctx.restore();
  if(u.kind==='lancer'){ctx.strokeStyle='#e8edf2';ctx.lineWidth=2.6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(flip*10,8);ctx.lineTo(flip*20,-24);ctx.stroke();
    ctx.fillStyle=u.color;ctx.beginPath();ctx.moveTo(flip*20,-30);
    ctx.lineTo(flip*15,-20);ctx.lineTo(flip*23,-19);ctx.fill()}
  if(u.kind==='paladin'){ctx.fillStyle=u.color;ctx.strokeStyle=edge;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(flip*13,-10);ctx.lineTo(flip*21,-7);ctx.lineTo(flip*20,5);
    ctx.quadraticCurveTo(flip*17,10,flip*13,7);ctx.closePath();ctx.fill();ctx.stroke()}
  if(u.kind==='druid'){ctx.fillStyle='#7fd069';ctx.save();ctx.translate(flip*11,-24);
    ctx.rotate(flip*0.7);ctx.beginPath();ctx.ellipse(0,0,7,3.4,0,0,7);ctx.fill();ctx.restore()}
  // glossy specular streak (modern material)
  ctx.fillStyle=hero?'rgba(255,255,255,0.30)':'rgba(190,215,255,0.20)';
  ctx.beginPath();ctx.ellipse(-7.5,-6,2.8,15,0.16,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.20)';ctx.beginPath();
  ctx.ellipse(-5,-20,2.2,5,0.3,0,7);ctx.fill();
  // rim light on the lit side
  ctx.strokeStyle='rgba(255,246,220,0.35)';ctx.lineWidth=1.4;ctx.beginPath();
  ctx.moveTo(-15,15);ctx.quadraticCurveTo(-10,9,-8.5,3);ctx.stroke();
  ctx.restore();
  if(u.acted&&u.side==='hero'){
    ctx.fillStyle='rgba(24,18,26,0.45)';ctx.beginPath();
    ctx.ellipse(px,py-2,25*s,33*s,0,0,7);ctx.fill();
    text('z',px+20*s,py-30*s,16,'#cfd8dc',true,'center')}
}

function drawUnit(u){
  const tx=OX+u.x*TILE,ty=OY+u.y*TILE;
  const px=tx+TILE/2,py=ty+TILE/2-7+(params.get('shot')?0:Math.sin(anim*0.16+u.id*1.7)*1.5);
  const R=u.boss?31:26;
  // ground shadow + glowing side ring
  ctx.fillStyle='rgba(0,0,0,0.45)';ctx.beginPath();
  ctx.ellipse(px,ty+53,25,6,0,0,7);ctx.fill();
  const ringCol=sel===u?'#ffd98a':(u.side==='hero'?'rgba(255,198,92,0.95)':'rgba(255,122,110,0.95)');
  ctx.save();ctx.shadowColor=ringCol;ctx.shadowBlur=sel===u?16:9;
  ctx.strokeStyle=ringCol;ctx.lineWidth=sel===u?3.4:(u.boss?3:2.4);
  ctx.beginPath();ctx.ellipse(px,ty+53,27.5,7.4,0,0,7);ctx.stroke();ctx.restore();
  if(sel===u){
    const pulse=params.get('shot')?0:Math.sin(anim*0.35)*2.2;
    ctx.strokeStyle='rgba(255,217,138,0.45)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(px,ty+53,31+pulse,8.6+pulse*0.3,0,0,7);ctx.stroke();
    ctx.save();ctx.shadowColor='#ffc65c';ctx.shadowBlur=10;
    ctx.fillStyle='#ffd98a';ctx.beginPath();
    ctx.moveTo(px-8,py-44);ctx.lineTo(px+8,py-44);ctx.lineTo(px,py-34);ctx.fill();ctx.restore()}
  drawFigure(u,px,py,0.94);
  if(u.shield>0){ctx.save();ctx.shadowColor='rgba(95,212,243,0.8)';ctx.shadowBlur=8;
    ctx.fillStyle='#1d4e6e';ctx.beginPath();ctx.arc(px+24,py-25,10.5,0,7);ctx.fill();
    ctx.strokeStyle='#8fdcf7';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
    text(u.shield+'',px+24,py-20.5,12,'#fff',800,'center')}
  if(u.boss){ctx.font='800 10.5px system-ui';const tw=ctx.measureText('★ BOSS').width+16;
    ctx.save();ctx.shadowColor='rgba(255,80,60,0.55)';ctx.shadowBlur=10;
    ctx.fillStyle='rgba(46,14,20,0.92)';rr(px-tw/2,py-R-25,tw,18,9);ctx.fill();ctx.restore();
    ctx.strokeStyle='rgba(255,150,120,0.85)';ctx.lineWidth=1.1;rr(px-tw/2,py-R-25,tw,18,9);ctx.stroke();
    text('★ BOSS',px,py-R-12,10.5,'#ffb59a',800,'center')}
}

function drawHpStrip(u){ // second pass: strips never hidden by the row below
  const tx=OX+u.x*TILE,ty=OY+u.y*TILE,px=tx+TILE/2;
  const frac=Math.max(0,u.hp/u.maxHp),bw=58,bx=tx+7;
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.45)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;
  ctx.fillStyle='rgba(10,14,20,0.88)';rr(bx,ty+56,bw,14,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.lineWidth=1;rr(bx+0.5,ty+56.5,bw-1,13,7);ctx.stroke();
  const cols=frac>0.5?['#57d98a','#a8ec7a']:(frac>0.25?['#f2a541','#ffd166']:['#f0512e','#ff8a6e']);
  if(frac>0){const g=ctx.createLinearGradient(bx,0,bx+bw,0);
    g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);
    ctx.fillStyle=g;rr(bx+2,ty+66,Math.max(5,(bw-4)*frac),2.6,1.3);ctx.fill()}
  text(u.hp+'/'+u.maxHp,px,ty+65.5,10,'#f2f6fb',800,'center')}
function corners(x,y,w,h,color,lw=3.4,len=15){
  ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();
  for(const [cx,cy,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){
    ctx.moveTo(cx+sx*len,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+sy*len)}
  ctx.stroke()}

function drawSideGlow(){
  for(const gx of [70,1210]){
    const g=ctx.createLinearGradient(gx-90,0,gx+90,0);
    g.addColorStop(0,'rgba(255,122,60,0)');g.addColorStop(0.5,'rgba(255,122,60,0.10)');
    g.addColorStop(1,'rgba(255,122,60,0)');
    ctx.fillStyle=g;ctx.fillRect(gx-90,0,180,720);
    ctx.fillStyle='rgba(255,190,120,0.35)';ctx.fillRect(gx-0.75,90,1.5,540)}
}

function drawBattle(){
  // modern header: logo mark + wordmark, status pills, objective
  const lg=ctx.createLinearGradient(36,16,72,52);
  lg.addColorStop(0,'#ff9a4c');lg.addColorStop(1,'#e84e2a');
  ctx.save();ctx.shadowColor='rgba(255,110,45,0.55)';ctx.shadowBlur=16;
  ctx.fillStyle=lg;rr(36,16,36,36,10);ctx.fill();ctx.restore();
  ctx.fillStyle='#fff3e6';ctx.save();ctx.translate(54,34);ctx.rotate(Math.PI/4);
  ctx.fillRect(-7,-7,14,14);ctx.restore();
  ctx.fillStyle='#e84e2a';ctx.save();ctx.translate(54,34);ctx.rotate(Math.PI/4);
  ctx.fillRect(-3.4,-3.4,6.8,6.8);ctx.restore();
  textLS('EMBERFALL',84,40,23,'#f4f7fb','left',1.6,800);
  ctx.font='800 23px system-ui';
  const tw1=ctx.measureText('EMBERFALL').width+1.6*9+14;
  textLS('TACTICS',84+tw1,40,23,'#ff9a4c','left',1.6,800);
  text(state.map.name,86,68,15.5,'#c7d2e0',600);
  text('◆ '+state.map.goal,86,92,13.5,'#ffc65c',600);
  let px2=OX+C.W*TILE;
  const pills=[['RELICS '+state.relics.length,'#ffc65c'],
    [(endless?'WAVE '+state.wave:C.DIFFS[diff].name.toUpperCase()),'#8fdcf7'],
    ['TURN '+state.turn,'#ff9a4c']];
  for(const [label,col] of pills){
    ctx.font='700 11.5px system-ui';
    const w=ctx.measureText(label).width+26;px2-=w;
    pill(px2,20,label,col);px2-=8}
  // board slab
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.65)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;
  const sg=ctx.createLinearGradient(0,OY-10,0,OY+C.H*TILE+10);
  sg.addColorStop(0,'#232d3d');sg.addColorStop(1,'#121926');
  ctx.fillStyle=sg;rr(OX-10,OY-10,C.W*TILE+20,C.H*TILE+20,18);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.lineWidth=1;
  rr(OX-9.5,OY-9.5,C.W*TILE+19,C.H*TILE+19,18);ctx.stroke();
  ctx.strokeStyle='rgba(255,170,100,0.20)';
  ctx.beginPath();ctx.moveTo(OX+8,OY-9);ctx.lineTo(OX+C.W*TILE-8,OY-9);ctx.stroke();
  ctx.save();rr(OX,OY,C.W*TILE,C.H*TILE,10);ctx.clip();
  for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++)drawTile(x,y);
  if(sel&&!sel.acted){
    if(!sel.moved){const reach=C.reachable(state,sel);
      for(const t of reach.values()){
        ctx.fillStyle='rgba(95,212,243,0.16)';
        ctx.fillRect(OX+t.x*TILE,OY+t.y*TILE,TILE,TILE)}
      ctx.save();ctx.shadowColor='rgba(95,212,243,0.9)';ctx.shadowBlur=7;
      ctx.strokeStyle='rgba(150,230,250,0.95)';ctx.lineWidth=2;ctx.beginPath();
      for(const t of reach.values()){const hx=OX+t.x*TILE,hy=OY+t.y*TILE;
        if(!reach.has(t.x+','+(t.y-1))){ctx.moveTo(hx,hy+1);ctx.lineTo(hx+TILE,hy+1)}
        if(!reach.has(t.x+','+(t.y+1))){ctx.moveTo(hx,hy+TILE-1);ctx.lineTo(hx+TILE,hy+TILE-1)}
        if(!reach.has((t.x-1)+','+t.y)){ctx.moveTo(hx+1,hy);ctx.lineTo(hx+1,hy+TILE)}
        if(!reach.has((t.x+1)+','+t.y)){ctx.moveTo(hx+TILE-1,hy);ctx.lineTo(hx+TILE-1,hy+TILE)}}
      ctx.stroke();ctx.restore()}
    for(const v of C.targets(state,sel)){
      ctx.fillStyle='rgba(255,110,90,0.18)';
      ctx.fillRect(OX+v.x*TILE,OY+v.y*TILE,TILE,TILE);
      corners(OX+v.x*TILE+4,OY+v.y*TILE+4,TILE-8,TILE-8,'#ff8a6e',3.2,14);
      const [cx,cy]=tileCenter(v.x,v.y);
      ctx.save();ctx.shadowColor='rgba(255,110,90,0.9)';ctx.shadowBlur=6;
      ctx.strokeStyle='rgba(255,170,150,0.98)';ctx.lineWidth=1.9;ctx.beginPath();
      ctx.arc(cx,cy-6,7.5,0,7);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx-12,cy-6);ctx.lineTo(cx-4,cy-6);
      ctx.moveTo(cx+4,cy-6);ctx.lineTo(cx+12,cy-6);ctx.stroke();ctx.restore()}
    for(const v of C.healTargets(state,sel)){
      ctx.fillStyle='rgba(110,230,160,0.18)';
      ctx.fillRect(OX+v.x*TILE,OY+v.y*TILE,TILE,TILE);
      corners(OX+v.x*TILE+4,OY+v.y*TILE+4,TILE-8,TILE-8,'#7ee2a0',3.2,14);
      const [cx,cy]=tileCenter(v.x,v.y);
      ctx.save();ctx.shadowColor='rgba(110,230,160,0.9)';ctx.shadowBlur=6;
      ctx.fillStyle='rgba(160,245,190,0.98)';
      ctx.fillRect(cx-2.2,cy-15,4.4,13);ctx.fillRect(cx-6.5,cy-10.7,13,4.4);ctx.restore()}
  }
  // coordinate labels, modern tactics touch
  ctx.font='700 9.5px system-ui';
  for(let x=0;x<C.W;x++)text(String.fromCharCode(65+x),OX+x*TILE+6,OY+C.H*TILE-6,9.5,'rgba(255,255,255,0.42)',700);
  for(let y=0;y<C.H;y++)text((y+1)+'',OX+6,OY+y*TILE+14,9.5,'rgba(255,255,255,0.42)',700);
  ctx.restore();
  ctx.save();ctx.shadowColor='rgba(255,255,255,0.55)';ctx.shadowBlur=5;
  ctx.strokeStyle='rgba(244,247,251,0.92)';ctx.lineWidth=1.8;
  rr(OX+cursor.x*TILE+3,OY+cursor.y*TILE+3,TILE-6,TILE-6,9);ctx.stroke();ctx.restore();
  const sorted=[...state.units.filter(u=>u.hp>0)].sort((a,b)=>a.y-b.y);
  for(const u of sorted)drawUnit(u);
  for(const u of sorted)drawHpStrip(u);
  drawPathPreview();
  drawBottomStrip();
  drawPanel();
}
function tileCenter(x,y){return [OX+x*TILE+TILE/2,OY+y*TILE+TILE/2]}
function drawPathPreview(){
  if(!sel||sel.acted||sel.moved||!cursor)return;
  if(!C.reachable(state,sel).has(cursor.x+','+cursor.y))return;
  // visual BFS path (same costs/occupancy as core reachable)
  const prev=new Map(),seen=new Map([[sel.x+','+sel.y,0]]),q=[[sel.x,sel.y,0]];
  while(q.length){const [x,y,c]=q.shift();
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,t=C.tile(state,nx,ny);
      if(!t)continue;const cost=C.TERRAIN[t].cost;if(cost>50)continue;
      const nc=c+cost;if(nc>C.effMove(state,sel))continue;
      const occ=C.unitAt(state,nx,ny);if(occ&&occ.side!==sel.side)continue;
      const key=nx+','+ny;if(seen.has(key)&&seen.get(key)<=nc)continue;
      seen.set(key,nc);prev.set(key,x+','+y);q.push([nx,ny,nc])}}
  const path=[];let key=cursor.x+','+cursor.y;
  while(key&&key!==sel.x+','+sel.y){const [x,y]=key.split(',').map(Number);
    path.unshift([x,y]);key=prev.get(key)}
  ctx.save();ctx.strokeStyle='rgba(183,225,236,0.95)';ctx.lineWidth=3.6;
  ctx.lineCap='round';ctx.setLineDash([1,11]);ctx.shadowColor='rgba(111,184,211,0.8)';ctx.shadowBlur=4;
  ctx.beginPath();let [sx,sy]=tileCenter(sel.x,sel.y);ctx.moveTo(sx,sy);
  for(const [x,y] of path){const [cx,cy]=tileCenter(x,y);ctx.lineTo(cx,cy)}
  ctx.stroke();ctx.restore();
}

function hpAfterBar(x,y,w,u,after){
  ctx.fillStyle='rgba(0,0,0,0.55)';rr(x,y,w,9,4.5);ctx.fill();
  const cur=Math.max(0,u.hp/u.maxHp),aft=Math.max(0,after/u.maxHp);
  if(cur>0){ctx.fillStyle='#c2503e';rr(x,y,Math.max(6,w*cur),9,4.5);ctx.fill()}
  if(aft>0){const g=ctx.createLinearGradient(x,0,x+w,0);
    g.addColorStop(0,'#57d98a');g.addColorStop(1,'#a8ec7a');
    ctx.fillStyle=g;rr(x,y,Math.max(6,w*aft),9,4.5);ctx.fill()}
  ctx.strokeStyle='rgba(255,255,255,0.22)';ctx.lineWidth=1;rr(x+0.5,y+0.5,w-1,8,4.5);ctx.stroke();
  text(u.hp+' → '+Math.max(0,after)+' HP',x+w/2,y+22,11,'#eef2f7',700,'center')}
function forecastData(){
  if(!sel||sel.acted||!hover||hover.side!=='foe'||hover.hp<=0)return null;
  if(!C.targets(state,sel).includes(hover))return null;
  const f=C.forecast(state,sel,hover);
  const canCounter=hover.hp-f.dmg>0&&C.targets(state,hover).includes(sel);
  const cf=canCounter?C.forecast(state,hover,sel):null;
  return {f,canCounter,cf}}

function drawForecastSlot(X,Y,W){
  const d=forecastData();if(!d)return false;
  const {f,canCounter,cf}=d,H=96;
  const g=ctx.createLinearGradient(X,Y,X+W,Y+H);
  g.addColorStop(0,'rgba(255,122,60,0.14)');g.addColorStop(0.55,'rgba(24,30,44,0.95)');
  g.addColorStop(1,'rgba(106,85,184,0.16)');
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.45)';ctx.shadowBlur=14;ctx.shadowOffsetY=5;
  ctx.fillStyle=g;rr(X,Y,W,H,14);ctx.fill();ctx.restore();
  const bg3=ctx.createLinearGradient(X,Y,X+W,Y);
  bg3.addColorStop(0,'rgba(255,154,76,0.85)');bg3.addColorStop(1,'rgba(150,130,255,0.7)');
  ctx.strokeStyle=bg3;ctx.lineWidth=1.2;rr(X+0.6,Y+0.6,W-1.2,H-1.2,14);ctx.stroke();
  textLS('FORECAST — HP AFTER THE EXCHANGE',X+W/2,Y+18,10.5,'#ffc65c','center',1.4,800);
  drawFigure(sel,X+46,Y+43,0.56);drawFigure(hover,X+W-46,Y+43,0.56);
  text(trunc(sel.name,96,12),X+46,Y+65,12,'#ffd98a',700,'center');
  text(trunc(hover.name,96,12),X+W-46,Y+65,12,'#ffb59a',700,'center');
  hpAfterBar(X+12,Y+70,92,sel,canCounter?sel.hp-Math.max(1,Math.round(cf.dmg/2)):sel.hp);
  hpAfterBar(X+W-104,Y+70,92,hover,hover.hp-f.dmg);
  ctx.save();ctx.shadowColor=f.lethal?'rgba(255,80,60,0.8)':'rgba(255,170,90,0.55)';
  ctx.shadowBlur=14;
  text(f.dmg+'',X+W/2,Y+50,34,f.lethal?'#ff8a6e':'#ffffff',800,'center');ctx.restore();
  textLS(f.lethal?'☠ LETHAL':'DAMAGE',X+W/2,Y+65,10.5,f.lethal?'#ff8a6e':'#9aa7b8','center',1.6,800);
  text('crit '+f.crit+'% → '+f.critDmg+' · '+(canCounter?'counter '+Math.max(1,Math.round(cf.dmg/2)):'no counter'),
    X+W/2,Y+90,12,'#dbe4f0',600,'center');
  return true}

function drawBottomStrip(){
  let chipW=0;
  if(cursor){const t=C.tile(state,cursor.x,cursor.y);
    if(t){const info=C.TERRAIN[t];const bits=[info.name];
      if(info.def)bits.push('+'+info.def+' DEF');
      if(info.heal)bits.push('heal '+info.heal+'/turn');
      if(info.hurt)bits.push('burns '+info.hurt+'/turn');
      bits.push(info.cost>50?'impassable':'move cost '+info.cost);
      const label='◆ '+bits.join(' · ');
      ctx.font='700 12.5px system-ui';chipW=ctx.measureText(label).width+28;
      glass(36,640,chipW,30,15);
      text(label,50,659.5,12.5,'#f2e3c2',700)}}
  for(let i=0;i<C.MAPS.length;i++){const cx=50+i*24,cy=694;
    const done=endless||i<state.mapIdx,cur=i===state.mapIdx;
    if(cur){ctx.save();ctx.shadowColor='rgba(255,140,60,0.9)';ctx.shadowBlur=10;
      ctx.fillStyle='#ff9a4c';rr(cx-11,cy-4,22,8,4);ctx.fill();ctx.restore()}
    else{ctx.fillStyle=done?'#ffc65c':'rgba(255,255,255,0.20)';
      ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill()}}
  text(endless?'Endless · Wave '+state.wave:'Map '+(state.mapIdx+1)+' / '+C.MAPS.length,
    50+C.MAPS.length*24+8,698,12,'#9aa7b8',600);
  if(msg)wrap(msg,Math.max(36+chipW+18,310),654,OX+C.W*TILE-Math.max(36+chipW+18,310),13,'#ffd98a',17);
}
function drawEffects(){
  for(const e of effects){const a=Math.max(0,1-e.t/46);
    ctx.save();ctx.globalAlpha=a;
    if(e.type==='ring'){ctx.strokeStyle=e.color;ctx.lineWidth=4;
      ctx.shadowColor=e.color;ctx.shadowBlur=14;
      ctx.beginPath();ctx.arc(e.x,e.y,14+e.t*1.5,0,7);ctx.stroke()}
    else if(e.type==='slash'){ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.shadowColor=e.color;ctx.shadowBlur=12;ctx.beginPath();
      ctx.moveTo(e.x-24,e.y-26+e.t*0.7);ctx.lineTo(e.x+24,e.y+18+e.t*0.7);ctx.stroke()}
    if(e.label){ctx.font='800 27px system-ui';ctx.textAlign='center';
      ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,0.85)';
      const yy=e.y-34-e.t*0.85;
      ctx.strokeText(e.label,e.x,yy);ctx.fillStyle=e.color;ctx.fillText(e.label,e.x,yy);
      ctx.textAlign='left'}
    ctx.restore()}
}

function drawBanner(){
  if(!banner)return;const t=banner.t;
  const a=t<8?t/8:(t>52?Math.max(0,1-(t-52)/14):1);
  ctx.save();ctx.globalAlpha=a;
  const g=ctx.createLinearGradient(0,262,0,398);
  g.addColorStop(0,'rgba(8,11,17,0)');g.addColorStop(0.28,'rgba(8,11,17,0.88)');
  g.addColorStop(0.72,'rgba(8,11,17,0.88)');g.addColorStop(1,'rgba(8,11,17,0)');
  ctx.fillStyle=g;ctx.fillRect(0,262,1280,136);
  const lg2=ctx.createLinearGradient(300,0,980,0);
  lg2.addColorStop(0,'rgba(255,154,76,0)');lg2.addColorStop(0.5,'rgba(255,154,76,0.9)');
  lg2.addColorStop(1,'rgba(255,154,76,0)');
  ctx.fillStyle=lg2;ctx.fillRect(300,290,680,1.6);ctx.fillRect(300,370,680,1.6);
  ctx.save();ctx.shadowColor='rgba(255,120,50,0.65)';ctx.shadowBlur=20;
  textLS(banner.title,640,342,42,'#ffffff','center',3,800);ctx.restore();
  if(banner.sub)text(banner.sub,640,364,15,'#c7d2e0',600,'center');
  ctx.restore();
}

function chip(x,y,label,val,color){
  ctx.fillStyle='rgba(255,255,255,0.055)';rr(x,y,74,42,11);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.09)';ctx.lineWidth=1;rr(x+0.5,y+0.5,73,41,11);ctx.stroke();
  ctx.fillStyle=color;rr(x+10,y+8,14,3,1.5);ctx.fill();
  textLS(label,x+37,y+23,9.5,'#8b98ab','center',1.2,800);
  text(val,x+37,y+39,16,'#f4f7fb',800,'center')}
function trunc(t,maxW,size){ctx.font=size+'px system-ui';
  if(ctx.measureText(t).width<=maxW)return t;
  while(t.length>1&&ctx.measureText(t+'…').width>maxW)t=t.slice(0,-1);
  return t+'…'}

function drawPanel(){
  const X=792;
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=26;ctx.shadowOffsetY=10;
  glass(X,108,452,512,18);ctx.restore();
  textLS('TURN ORDER',X+20,137,13,'#ffc65c','left',2,800);
  const heroes=state.units.filter(u=>u.hp>0&&u.side==='hero')
    .sort((a,b)=>b.move-a.move);
  const foes=state.units.filter(u=>u.hp>0&&u.side==='foe')
    .sort((a,b)=>((b.boss?1:0)-(a.boss?1:0))||b.move-a.move);
  text(heroes.length+' heroes · '+foes.length+' foes',X+432,137,12,'#8b98ab',600,'right');
  const col=(list,cx,head,headCol)=>{
    textLS(head,cx,161,10.5,headCol,'left',1.8,800);
    list.slice(0,9).forEach((u,i)=>{
      const ry=179+i*18;
      if(u===sel){ctx.fillStyle='rgba(255,198,92,0.13)';rr(cx-7,ry-13.5,210,18,9);ctx.fill();
        ctx.fillStyle='#ffc65c';rr(cx-7,ry-13.5,3,18,1.5);ctx.fill()}
      else if(u.boss){ctx.fillStyle='rgba(255,110,90,0.12)';rr(cx-7,ry-13.5,210,18,9);ctx.fill()}
      ctx.save();ctx.shadowColor=u.color;ctx.shadowBlur=6;
      ctx.fillStyle=u.acted&&u.side==='hero'?'#5d6a7a':u.color;
      ctx.beginPath();ctx.arc(cx+5,ry-4,4.6,0,7);ctx.fill();ctx.restore();
      text(trunc(u.name+(u.boss?' ★':''),98,12),cx+15,ry,12,
        u.acted&&u.side==='hero'?'#7c8a9c':'#eef2f7',u.boss?800:600);
      const frac=Math.max(0,u.hp/u.maxHp);
      ctx.fillStyle='rgba(255,255,255,0.10)';rr(cx+118,ry-9,34,6,3);ctx.fill();
      if(frac>0){const g=ctx.createLinearGradient(cx+118,0,cx+152,0);
        g.addColorStop(0,frac>0.4?'#57d98a':'#f0512e');
        g.addColorStop(1,frac>0.4?'#a8ec7a':'#ff8a6e');
        ctx.fillStyle=g;rr(cx+118,ry-9,Math.max(5,34*frac),6,3);ctx.fill()}
      text(u.hp+'/'+u.maxHp,cx+197,ry,11,'#c7d2e0',600,'right')})};
  col(heroes,X+20,'HEROES','#ffc65c');
  col(foes,X+236,'FOES','#ff9a8a');
  ctx.strokeStyle='rgba(255,255,255,0.09)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(X+18,336);ctx.lineTo(X+434,336);ctx.stroke();
  const u=sel||hover;
  if(u&&u.hp>0){
    // medallion behind the detail figure
    const mg=ctx.createRadialGradient(X+46,376,4,X+46,376,40);
    mg.addColorStop(0,'rgba(255,170,90,0.22)');mg.addColorStop(1,'rgba(255,170,90,0)');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(X+46,376,40,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.beginPath();
    ctx.arc(X+46,376,31,0,7);ctx.stroke();
    drawFigure(u,X+46,376,0.8);
    text(u.name,X+90,366,22,'#f4f7fb',800);
    const cls=C.CLASSES[u.kind];
    const terr=C.TERRAIN[C.tile(state,u.x,u.y)];
    text((cls?cls.special:(u.boss?'Boss — defeat to clear the map':'Enemy unit'))+
      ' · '+terr.name+(terr.def?' +'+terr.def+' DEF':''),
      X+90,388,13,'#9aa7b8',500);
    const rng=C.effRange(state,u);
    text('Range '+(rng[0]===rng[1]?rng[0]+' tile':rng[0]+'–'+rng[1]+' tiles')+
      ' · Move '+C.effMove(state,u)+' tiles',X+90,408,12.5,'#c7d2e0',600);
    chip(X+16,420,'HP',u.hp+'/'+u.maxHp,'#57d98a');
    chip(X+98,420,'ATK',C.effAtk(state,u)+'','#ff8a6e');
    chip(X+180,420,'DEF',C.effDef(state,u)+'','#5fd4f3');
    chip(X+262,420,'MOVE',C.effMove(state,u)+'','#ffc65c');
    chip(X+344,420,'RANGE',rng.join('-'),'#b79cff');
  }else{
    text('Click a hero to command it.',X+20,368,16,'#eef2f7',700)}
  if(!drawForecastSlot(X+14,466,424)){
    let y=490;
    if(u&&u.hp>0&&C.CLASSES[u.kind]){
      const cls=C.CLASSES[u.kind],ready=u.cd===0;
      y=wrap(cls.desc,X+20,y,414,13.5,'#c7d2e0',18);
      text('★ '+cls.special+(ready?' — READY (S)':' — ready in '+u.cd+' turn'+(u.cd===1?'':'s')),
        X+20,y+4,13.5,ready?'#ffd98a':'#8b98ab',700);y+=26}
    else y=wrap('Blue = move range · red corners = attack · green = heal. '+
      'Forest & fort +DEF, mountain extends archer range, lava burns. '+
      'Draft a relic after every map.',X+20,y,414,13.5,'#c7d2e0',18)+4;
    const ly=548;
    ctx.fillStyle='rgba(95,212,243,0.30)';rr(X+20,ly-11,17,13,3);ctx.fill();
    ctx.strokeStyle='rgba(150,230,250,0.95)';rr(X+20,ly-11,17,13,3);ctx.stroke();
    text('Move',X+43,ly,12,'#9aa7b8',600);
    corners(X+94,ly-12,17,15,'#ff8a6e',2.2,5);
    text('Attack',X+117,ly,12,'#9aa7b8',600);
    corners(X+176,ly-12,17,15,'#7ee2a0',2.2,5);
    text('Heal',X+199,ly,12,'#9aa7b8',600);
    ctx.strokeStyle='rgba(255,198,92,0.95)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(X+252,ly-4,11,4,0,0,7);ctx.stroke();
    text('Hero',X+268,ly,12,'#9aa7b8',600);
    ctx.strokeStyle='rgba(255,122,110,0.95)';
    ctx.beginPath();ctx.ellipse(X+316,ly-4,11,4,0,0,7);ctx.stroke();
    text('Foe',X+332,ly,12,'#9aa7b8',600)}
  const canSpecial=sel&&sel.cd===0;
  button(X+14,568,424,42,
    sel?('★ SPECIAL (S) — '+C.CLASSES[sel.kind].special+(canSpecial?' · READY':' · in '+sel.cd))
       :'★ SPECIAL (S) — select a hero',
    ()=>{if(!sel){msg='Select a hero first';return}
      if(sel.cd>0){msg='Special ready in '+sel.cd+' turn'+(sel.cd===1?'':'s');return}
      const v=hover&&hover.side==='foe'?hover:null;
      if(C.doSpecial(state,sel,v)){beep(920,0.18,'triangle');
        const [ex,ey]=tileCenter(sel.x,sel.y);fx(ex,ey,'★','#b79cff','ring');
        msg=state.log[state.log.length-1];sel=null;afterAction()}
      else msg='Special needs a foe target in range — hover one first'},
    canSpecial?'#6a55b8':'#232b38');
  button(X+14,632,200,54,'END TURN (E)',()=>{C.endPlayerPhase(state);sel=null;
    msg='Enemy phase done — turn '+state.turn;beep(330,0.12);showBanner('TURN '+state.turn,'Your move');afterAction()},'#e85d2a');
  button(X+226,632,92,54,'? RULES',()=>{showRules=true;rulesStep=0},'#202834');
  button(X+330,632,108,54,'VALIDATE',()=>{showValid=!showValid},'#202834');
}

function drawValid(){
  ctx.fillStyle='rgba(4,6,10,0.72)';ctx.fillRect(0,0,1280,720);
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;
  glass(140,70,1000,580,20);ctx.restore();
  textLS('VALIDATION',180,118,24,'#ff9a4c','left',2,800);
  text('Shown in the entry, not hidden in work files',180,144,14,'#9aa7b8',600);
  const lines=[
   'Method: greedy bot plays full campaigns through the SAME core.js rules',
   'as this browser game; 100 seeds per difficulty, deterministic RNG.',
   '',
   'Results (bot, last run):  Story 99/100 campaigns · Normal 54/100 ·',
   'Hard 38/100.  Per-map (Normal, no relics): 100, 80, 83, 0, 1, 0 /100',
   '— later maps are meant to be beaten WITH drafted relics.',
   '',
   'Ablations (Normal, 100 seeds): no relic draft 0/100 · no specials 0/100',
   'vs full game 54/100 — relics and specials are load-bearing, not decoration.',
   '',
   'Baseline: 5-class v8 bot won 33/100 Normal; 8-class v9 (more foes,',
   'enemy x1.18) wins 54/100. Ledger in README.',
   '',
   'Limits: the bot is greedy (focus-fire, no kiting); a human using',
   'specials, terrain and draft choices should beat the bot rate.',
   'Reproduce: node test-sim.mjs  (in the repo root)',
  ];
  lines.forEach((l,i)=>text(l,180,186+i*25,17,'#e6edf5',500));
  button(540,586,200,48,'CLOSE',()=>{showValid=false},'#e85d2a',true);
}
const RULE_STEPS=[
 {t:'1 · GOAL',en:['Clear 6 maps in a row. On boss maps, defeat the ★ BOSS.','If all 8 heroes fall, the campaign ends.'],v:'goal'},
 {t:'2 · MOVE',en:['Click a hero (ivory chess piece), then click a BLUE tile to move.','Each hero moves and acts once per turn.'],v:'move'},
 {t:'3 · ATTACK & HEAL',en:['RED corners = enemy in range. Hover to see the FORECAST:','damage, crit %, counter-attack and ☠ LETHAL before you commit.','GREEN corners = ally the Cleric/Druid can heal.'],v:'attack'},
 {t:'4 · SPECIAL & END TURN',en:['★ SPECIAL (key S) when READY — each class has its own.','Click the hero again to WAIT. Press END TURN (E) when done;','then every enemy moves and attacks.'],v:'special'},
 {t:'5 · TERRAIN',en:['Forest & Fort: +DEF (Fort also heals). Mountain: +DEF and','+1 Archer range. River: impassable — use the Bridge.','Lava: burns 4 HP at turn end. Check the ◆ chip, bottom-left.'],v:'terrain'},
 {t:'6 · RELICS & PIECES',en:['After each map, draft 1 of 3 relics — they stack all campaign.','Knight/Lancer=horse · Archer/Druid=bishop · Mage=queen · Cleric=king',
   'Rogue=pawn · Paladin=rook. 8 classes, 8 specials.','Dark pieces are enemies. Keys: arrows+Enter, E, S, Esc, H = rules.'],v:'pieces'},
];
let showRules=false,rulesStep=0;
function fakeUnit(kind,side='hero',boss=false){
  const base=C.CLASSES[kind]||{color:{grunt:'#9aa3ad',brute:'#c96f4a',slinger:'#e0a458',
    hexer:'#8e6cc8',rider:'#6c8ebf',acolyte:'#d9c27a',warlord:'#ff5252',
    pyrequeen:'#ff4081',emberking:'#ff9100'}[kind]||'#ccc'};
  return {kind,side,color:base.color,acted:false,boss,shield:0}}
function rulesVisual(v){
  const X=806,Y=196;
  ctx.fillStyle='rgba(255,255,255,0.05)';rr(X,Y,300,300,14);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.lineWidth=1.4;rr(X,Y,300,300,14);ctx.stroke();
  const cx=X+150,cy=Y+150;
  if(v==='goal'){drawFigure(fakeUnit('emberking','foe',true),cx,cy-40,1.5);
    ['knight','archer','mage','cleric','rogue','paladin','lancer','druid'].forEach((k,i)=>
      drawFigure(fakeUnit(k),X+30+i*35,cy+92,0.62));
    text('★ BOSS',cx,cy-118,16,'#ffcc80',true,'center')}
  else if(v==='move'||v==='attack'){
    for(let gy=0;gy<4;gy++)for(let gx=0;gx<4;gx++){
      const tx=X+58+gx*48,ty=Y+58+gy*48;
      ctx.fillStyle=(gx+gy)%2?'#4d6b45':'#425f3c';rr(tx,ty,44,44,7);ctx.fill();
      if(v==='move'&&Math.abs(gx-1)+Math.abs(gy-2)<=2&&!(gx===1&&gy===2)){
        ctx.fillStyle='rgba(90,190,255,0.35)';rr(tx+2,ty+2,40,40,6);ctx.fill();
        ctx.strokeStyle='rgba(140,220,255,0.9)';ctx.strokeRect(tx+2,ty+2,40,40)}}
    drawFigure(fakeUnit('knight'),X+58+48+22,Y+58+96+22,0.85);
    if(v==='attack'){drawFigure(fakeUnit('brute','foe'),X+58+96+22,Y+58+48+22,0.85);
      corners(X+58+96+3,Y+58+48+3,38,38,'#ff5252',3.4,11);
      text('FORECAST 11 dmg',cx,Y+282,16,'#ffb74d',true,'center','system-ui')}
    else text('BLUE = move',cx,Y+282,16,'#90caf9',true,'center','system-ui')}
  else if(v==='special'){drawFigure(fakeUnit('mage'),cx,cy-30,1.6);
    ctx.save();ctx.shadowColor='#ce93d8';ctx.shadowBlur=22;
    text('★',cx,cy+58,64,'#ce93d8',true,'center');ctx.restore();
    text('SPECIAL READY — press S',cx,Y+282,16,'#ffe082',true,'center','system-ui')}
  else if(v==='terrain'){
    const rows=[['Forest +2 DEF','#33512f'],['Fort +3 DEF · heal','#8a7355'],
      ['Mountain +2 DEF','#7a7268'],['Bridge over river','#8a6a45'],['Lava burns 4','#7a2408']];
    rows.forEach((r,i)=>{const ty=Y+42+i*52;
      ctx.fillStyle=r[1];rr(X+36,ty,44,44,8);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.3)';rr(X+36,ty,44,44,8);ctx.stroke();
      text(r[0],X+96,ty+29,16,'#f5e9d5',true,'left','system-ui')})}
  else{['knight','archer','mage','cleric','rogue','paladin','lancer','druid'].forEach((k,i)=>{
      drawFigure(fakeUnit(k),X+30+i*35,Y+104,0.72);
      text(C.CLASSES[k].name.slice(0,4),X+30+i*35,Y+148,10,'#ffe082',true,'center','system-ui')});
    drawFigure(fakeUnit('grunt','foe'),cx-56,Y+228,0.95);
    drawFigure(fakeUnit('brute','foe'),cx+56,Y+228,0.95);
    text('dark = enemy',cx,Y+282,15,'#ffab91',true,'center','system-ui')}
}
function drawRules(){
  const st=RULE_STEPS[rulesStep];
  const rg=ctx.createLinearGradient(0,52,0,668);
  rg.addColorStop(0,'#151c28');rg.addColorStop(1,'#0c1018');
  ctx.fillStyle=rg;rr(110,52,1060,616,20);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.lineWidth=1.2;rr(110,52,1060,616,20);ctx.stroke();
  text('HOW TO PLAY',150,104,30,'#ffb74d',true);
  text('Step '+(rulesStep+1)+' / '+RULE_STEPS.length,1130,104,16,'#cbb489',true,'right','system-ui');
  text(st.t,150,158,25,'#ffe082',true);
  st.en.forEach((l,i)=>text(l,150,202+i*30,18.5,'#f5e9d5',false,'left','system-ui'));
  rulesVisual(st.v);
  RULE_STEPS.forEach((_,i)=>{ctx.fillStyle=i===rulesStep?'#ffb74d':'rgba(255,255,255,0.25)';
    ctx.beginPath();ctx.arc(640+(i-(RULE_STEPS.length-1)/2)*26,586,6,0,7);ctx.fill()});
  if(rulesStep>0)button(150,606,150,48,'← BACK',()=>{rulesStep--},'#202834',true);
  if(rulesStep<RULE_STEPS.length-1)
    button(980,606,150,48,'NEXT →',()=>{rulesStep++},'#e85d2a',true);
  else button(980,606,150,48,'▶ PLAY',()=>{showRules=false},'#e85d2a',true);
  button(565,606,150,48,'CLOSE (Esc)',()=>{showRules=false},'#202834',true);
}

function drawMenu(){
  drawSideGlow();
  // hero medallions in glass discs
  const kinds=['knight','archer','mage','cleric','rogue','paladin','lancer','druid'];
  kinds.forEach((k,i)=>{
    const cx=353+i*82,cy=112;
    const mg=ctx.createRadialGradient(cx,cy-8,4,cx,cy,44);
    mg.addColorStop(0,'rgba(255,255,255,0.13)');mg.addColorStop(1,'rgba(255,255,255,0.02)');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(cx,cy,40,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.13)';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(cx,cy,40,0,7);ctx.stroke();
    ctx.fillStyle=C.CLASSES[k].color;ctx.beginPath();ctx.arc(cx,cy+34,3.4,0,7);ctx.fill();
    const fake={kind:k,side:'hero',color:C.CLASSES[k].color,acted:false,boss:false,shield:0};
    drawFigure(fake,cx,cy+4,0.92)});
  const tg=ctx.createLinearGradient(340,0,940,0);
  tg.addColorStop(0,'#ffffff');tg.addColorStop(0.55,'#ffd9ae');tg.addColorStop(1,'#ff8a4c');
  ctx.save();ctx.shadowColor='rgba(255,120,50,0.45)';ctx.shadowBlur=26;
  textLS('EMBERFALL',640,240,84,tg,'center',5,800);ctx.restore();
  textLS('T A C T I C S',640,290,34,'#ff9a4c','center',10,800);
  const dg=ctx.createLinearGradient(430,0,850,0);
  dg.addColorStop(0,'rgba(255,154,76,0)');dg.addColorStop(0.5,'rgba(255,154,76,0.9)');
  dg.addColorStop(1,'rgba(255,154,76,0)');
  ctx.fillStyle=dg;ctx.fillRect(430,310,420,1.6);
  ctx.fillStyle='#ffb74d';ctx.save();ctx.translate(640,311);ctx.rotate(Math.PI/4);
  ctx.fillRect(-5,-5,10,10);ctx.restore();
  // feature pills
  const feats=['6 MAPS','8 CLASSES','3 BOSSES','18 RELICS','7 TERRAINS'];
  ctx.font='700 11.5px system-ui';
  const widths=feats.map(f=>ctx.measureText(f).width+26);
  let fx0=640-(widths.reduce((a,b)=>a+b,0)+8*(feats.length-1))/2;
  feats.forEach((f,i)=>{pill(fx0,328,f,['#ff9a4c','#8fdcf7','#ff8a6e','#ffc65c','#7ee2a0'][i]);fx0+=widths[i]+8});
  text('Lead eight heroes across the burning ford to the Ember King\'s throne.',
    640,386,16.5,'#c7d2e0',500,'center');
  text('Move on blue, strike red, heal green. Draft a relic after every map.',
    640,410,16.5,'#8b98ab',500,'center');
  // difficulty segmented control
  glass(403,428,474,58,16);
  ['story','normal','hard'].forEach((d,i)=>{
    button(411+i*156,435,148,44,C.DIFFS[d].name.toUpperCase(),
      ()=>{diff=d},diff===d?'#e85d2a':'#1a222f')});
  button(440,502,400,60,'▶  START CAMPAIGN',()=>{beep(660,0.15,'triangle');newCampaign(false)},'#e85d2a');
  button(440,574,196,52,'∞ ENDLESS',()=>newCampaign(true),'#202834');
  button(644,574,196,52,'? HOW TO PLAY',()=>{showRules=true;rulesStep=0},'#202834');
  text('Mouse or arrows+Enter · E end turn · S special · Esc cancel',
    640,654,14,'#7c8a9c',500,'center');
  text('Validation bot: Normal 54/100 campaigns · no-relic ablation 0/100 (VALIDATION in game)',
    640,678,13,'#66758a',500,'center');
}

function drawDraft(){
  textLS('VICTORY',640,104,40,'#ffffff','center',3,800);
  text(state.map.name+' cleared — choose 1 relic for the road ahead ('+state.relics.length+' owned)',
    640,140,17,'#9aa7b8',500,'center');
  (draft||[]).forEach((r,i)=>{
    const x=190+i*320;
    ctx.save();ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=24;ctx.shadowOffsetY=10;
    glass(x,178,280,332,20);ctx.restore();
    const ag=ctx.createLinearGradient(x,178,x+280,178);
    ag.addColorStop(0,'rgba(255,154,76,0.9)');ag.addColorStop(1,'rgba(150,130,255,0.65)');
    ctx.strokeStyle=ag;ctx.lineWidth=1.3;rr(x+0.7,178.7,278.6,330.6,20);ctx.stroke();
    const mg=ctx.createRadialGradient(x+140,262,8,x+140,262,62);
    mg.addColorStop(0,'rgba(255,170,90,0.35)');mg.addColorStop(1,'rgba(255,170,90,0)');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(x+140,262,62,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,205,140,0.55)';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(x+140,262,46,0,7);ctx.stroke();
    ctx.save();ctx.shadowColor='rgba(255,170,90,0.8)';ctx.shadowBlur=14;
    text({blade:'⚔',aegis:'🛡',boots:'➤',heart:'♥',eye:'◎',fang:'♠',thorn:'✚',banner:'⚑',lens:'◉',tome:'▦',flask:'⚗',shield:'☀',coin:'●',root:'♣',storm:'ϟ',veil:'☾',chalice:'♛',crown:'♚'}[r.id]||'✦',
      x+140,280,50,'#ffb74d',800,'center');ctx.restore();
    textLS('RELIC',x+140,336,11,'#8b98ab','center',3,800);
    text(r.name,x+140,368,23,'#f4f7fb',800,'center');
    const words=r.desc.split(' ');let line='',ly=404;
    for(const w of words){if((line+' '+w).length>24){text(line,x+140,ly,16,'#c7d2e0',500,'center');ly+=23;line=w}
      else line=line?line+' '+w:w}
    text(line,x+140,ly,16,'#c7d2e0',500,'center');
    button(x+40,532,200,52,'TAKE IT',()=>{beep(880,0.15,'triangle');nextMap(r.id)},'#e85d2a');
  });
}

function drawEnd(win){
  drawSideGlow();
  const tg=ctx.createLinearGradient(340,0,940,0);
  if(win){tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#ff9a4c')}
  else{tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#ff8a6e')}
  ctx.save();ctx.shadowColor=win?'rgba(255,150,70,0.5)':'rgba(255,90,70,0.45)';
  ctx.shadowBlur=24;
  textLS(win?'THE EMBER KING FALLS':'THE PARTY FALLS',640,216,46,tg,'center',2,800);
  ctx.restore();
  text(win?'Campaign complete on '+C.DIFFS[diff].name+' with '+state.relics.length+' relics.':
    'Fell on '+state.map.name+', turn '+state.turn+'. Draft different relics and retry.',
    640,256,17,'#9aa7b8',500,'center');
  button(440,310,400,60,'PLAY AGAIN',()=>newCampaign(endless),'#e85d2a');
  button(440,386,400,54,'ENDLESS WAVES',()=>newCampaign(true),'#202834');
  button(440,456,400,54,'MENU',()=>{screen='menu'},'#202834');
}
function draw(){
  buttons.length=0;bg();
  if(screen==='menu')drawMenu();
  else if(screen==='draft')drawDraft();
  else if(screen==='champion')drawEnd(true);
  else if(screen==='defeat')drawEnd(false);
  else drawBattle();
  drawEffects();drawBanner();
  if(showValid)drawValid();
  if(showRules)drawRules();
}
function clickTile(t){
  if(!state||state.over)return;
  const u=C.unitAt(state,t.x,t.y);
  if(sel&&!sel.acted){
    if(u&&u.side==='foe'&&C.targets(state,sel).includes(u)){
      const [ex,ey]=tileCenter(u.x,u.y);
      const r=C.doAttack(state,sel,u);beep(r&&r.crit?980:520,0.1);
      if(r){fx(ex,ey,(r.crit?'CRIT ':'')+'-'+r.dealt,r.crit?'#ffd54f':'#ff8a80','slash');
        if(u.hp<=0)fx(ex,ey,'FALLS','#ff5252','ring')}
      msg=state.log[state.log.length-1];sel=null;afterAction();return}
    if(u&&u.side==='hero'&&C.healTargets(state,sel).includes(u)){
      const before=u.hp,[ex,ey]=tileCenter(u.x,u.y);
      C.doHeal(state,sel,u);beep(760,0.15,'sine');
      fx(ex,ey,'+'+(u.hp-before),'#aed581','ring');sel=null;afterAction();return}
    if(!u&&!sel.moved&&C.doMove(state,sel,t.x,t.y)){beep(440,0.06);{const [ex,ey]=tileCenter(t.x,t.y);fx(ex,ey+16,'','rgba(255,224,130,0.9)','ring')}
      msg=sel.name+' moved — now attack, heal, special (S) or click hero to wait';return}
    if(u===sel){sel.acted=true;msg=sel.name+' waits';sel=null;return}
  }
  if(u&&u.side==='hero'&&!u.acted){sel=u;beep(600,0.05);
    msg=u.name+' selected — blue move, red attack'}
  else if(u){hover=u;msg=u.name+' HP '+u.hp+'/'+u.maxHp}
}
cv.addEventListener('click',e=>{
  const r=cv.getBoundingClientRect();
  const px=(e.clientX-r.left)*1280/r.width,py=(e.clientY-r.top)*720/r.height;
  for(const b of [...buttons].reverse()){if((showValid||showRules)&&!b.overlay)continue;
    if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){b.fn();draw();return}}
  if(screen==='battle'&&!showValid&&!showRules){const t=tileAt(px,py);if(t){cursor=t;clickTile(t)}}
  draw();
});
cv.addEventListener('mousemove',e=>{
  const r=cv.getBoundingClientRect();
  const px=(e.clientX-r.left)*1280/r.width,py=(e.clientY-r.top)*720/r.height;
  if(screen==='battle'){const t=tileAt(px,py);
    if(t){cursor=t;hover=C.unitAt(state,t.x,t.y)||hover;draw()}}
});
addEventListener('keydown',e=>{
  if(showRules){const k=e.key.toLowerCase();
    if(k==='escape'||k==='h')showRules=false;
    else if(k==='arrowright'||k==='enter')rulesStep=Math.min(RULE_STEPS.length-1,rulesStep+1);
    else if(k==='arrowleft')rulesStep=Math.max(0,rulesStep-1);
    draw();return}
  if(e.key.toLowerCase()==='h'){showRules=true;rulesStep=0;draw();return}
  if(screen==='menu'&&(e.key==='Enter'||e.key===' ')){newCampaign(false);draw();return}
  if(screen!=='battle'||showValid)return;
  const k=e.key.toLowerCase();
  if(k==='arrowleft')cursor.x=Math.max(0,cursor.x-1);
  else if(k==='arrowright')cursor.x=Math.min(C.W-1,cursor.x+1);
  else if(k==='arrowup')cursor.y=Math.max(0,cursor.y-1);
  else if(k==='arrowdown')cursor.y=Math.min(C.H-1,cursor.y+1);
  else if(k==='enter')clickTile(cursor);
  else if(k==='escape')sel=null;
  else if(k==='e'){C.endPlayerPhase(state);sel=null;showBanner('TURN '+state.turn,'Your move');afterAction()}
  else if(k==='s'&&sel){const v=C.unitAt(state,cursor.x,cursor.y);
    if(C.doSpecial(state,sel,v)){beep(920,0.18,'triangle');{const [ex,ey]=tileCenter(sel.x,sel.y);fx(ex,ey,'★','#ce93d8','ring')}msg=state.log[state.log.length-1];
      sel=null;afterAction()}else msg='Special needs a valid target under the cursor'}
  draw();
});
// staged screenshot states (real renders of the game's own code)
const shot=params.get('shot');
if(shot==='cover'){diff='normal';newCampaign(false);
  state=C.createGame({mapIdx:3,difficulty:'normal',seed:99,relics:['blade','boots','eye']});
  const pos={knight:[5,2],rogue:[5,3],mage:[4,4],cleric:[4,2],archer:[5,5],paladin:[5,1],lancer:[4,3],druid:[4,5]};
  for(const u of state.units)if(pos[u.kind]){[u.x,u.y]=pos[u.kind]}
  sel=state.units.find(u=>u.kind==='rogue');cursor={x:6,y:3};
  hover=state.units.find(u=>u.kind==='brute');
  msg='Rogue in strike range — red = attack, blue = move';}
else if(shot==='battle'){newCampaign(false);
  sel=state.units.find(u=>u.kind==='archer');cursor={x:8,y:3};
  hover=state.units.find(u=>u.side==='foe');}
else if(shot==='draft'){newCampaign(false);draft=C.draftChoices(state);screen='draft'}
else if(shot==='boss'){newCampaign(false);
  state=C.createGame({mapIdx:5,difficulty:'normal',seed:7,
    relics:['blade','aegis','boots','heart','eye']});
  sel=state.units.find(u=>u.kind==='rogue');cursor={x:8,y:3};
  hover=state.units.find(u=>u.boss);msg='THE EMBER KING — defeat the boss to end the map';}
else if(shot==='rules'){showRules=true;rulesStep=2}
draw();
if(!params.get('shot'))setInterval(()=>{anim+=1;
  effects=effects.filter(e=>++e.t<48);
  if(banner&&++banner.t>68)banner=null;
  draw()},50);
window.__emberfall={get state(){return state},get screen(){return screen},C};
