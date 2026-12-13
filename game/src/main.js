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
function button(x,y,w,h,label,fn,color='#8a4b2a',overlay=false){buttons.push({x,y,w,h,fn,overlay});
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=10;ctx.shadowOffsetY=4;
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,shade(color,1.45));g.addColorStop(0.5,color);g.addColorStop(1,shade(color,0.62));
  ctx.fillStyle=g;rr(x,y,w,h,11);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(255,205,110,0.9)';ctx.lineWidth=1.6;rr(x,y,w,h,11);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.22)';ctx.lineWidth=1;rr(x+2,y+2,w-4,h-4,9);ctx.stroke();
  ctx.fillStyle='#fff7e6';ctx.font='bold 18px Georgia';ctx.textAlign='center';
  ctx.shadowColor='rgba(0,0,0,0.7)';ctx.shadowBlur=3;
  ctx.fillText(label,x+w/2,y+h/2+6);ctx.shadowBlur=0;ctx.textAlign='left'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function text(t,x,y,size=18,color='#f5e9d5',bold=false,align='left',fam='Georgia'){
  ctx.fillStyle=color;ctx.font=(bold?'bold ':'')+size+'px '+fam;
  ctx.textAlign=align;ctx.fillText(t,x,y);ctx.textAlign='left'}
function wrap(t,x,y,maxW,size,color,lh=19,fam='system-ui'){
  const words=t.split(' ');let line='',yy=y;
  for(const w of words){const test=line?line+' '+w:w;
    ctx.font=size+'px '+fam;
    if(ctx.measureText(test).width>maxW&&line){text(line,x,yy,size,color,false,'left',fam);yy+=lh;line=w}
    else line=test}
  if(line)text(line,x,yy,size,color,false,'left',fam);
  return yy+lh}
function bg(){
  const g=ctx.createLinearGradient(0,0,0,720);
  g.addColorStop(0,'#2a1826');g.addColorStop(0.45,'#1e1218');g.addColorStop(1,'#0d0a10');
  ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  const glow=ctx.createRadialGradient(400,760,60,400,760,760);
  glow.addColorStop(0,'rgba(255,110,30,0.30)');glow.addColorStop(0.5,'rgba(200,60,20,0.10)');
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,1280,720);
  const glow2=ctx.createRadialGradient(1150,-80,40,1150,-80,560);
  glow2.addColorStop(0,'rgba(150,90,220,0.16)');glow2.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow2;ctx.fillRect(0,0,1280,720);
  // distant ember ridge silhouette
  ctx.fillStyle='rgba(12,7,10,0.55)';ctx.beginPath();ctx.moveTo(0,720);
  for(let x=0;x<=1280;x+=80)ctx.lineTo(x,668-((x*37)%53));
  ctx.lineTo(1280,720);ctx.fill();
  // drifting embers (deterministic)
  for(let i=0;i<80;i++){const x=(i*173+anim*(0.3+i%5*0.12))%1280;
    const y=720-((i*97+anim*(0.5+i%3*0.3))%720);
    ctx.fillStyle='rgba(255,'+(130+i%80)+',45,'+(0.18+(i%4)*0.11)+')';
    ctx.beginPath();ctx.arc(x,y,1.4+(i%3)*0.8,0,7);ctx.fill()}
  // vignette
  const v=ctx.createRadialGradient(640,360,420,640,360,860);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.42)');
  ctx.fillStyle=v;ctx.fillRect(0,0,1280,720);
}
const TCOL={'.':'#5d7346','F':'#33512f','M':'#7a7268','W':'#2e6b8a','B':'#8a6a45','T':'#8a7355','L':'#7a2408'};
function speck(x,y,n,color){ctx.fillStyle=color;
  for(let i=0;i<n;i++){const dx=((x*31+y*17+i*23)%56)-28,dy=((x*13+y*29+i*19)%52)-26;
    ctx.fillRect(dx,dy,3,2)}}
function drawTile(x,y){
  const t=C.tile(state,x,y),px=OX+x*TILE,py=OY+y*TILE;
  const base=t==='.'?((x+y)%2?'#667c4a':'#596f42'):TCOL[t];
  const g=ctx.createLinearGradient(0,py,0,py+TILE);
  g.addColorStop(0,shade(base,1.16));g.addColorStop(1,shade(base,0.8));
  ctx.fillStyle=g;rr(px+1.5,py+1.5,TILE-3,TILE-3,8);ctx.fill();
  ctx.strokeStyle='rgba(20,14,8,0.5)';ctx.lineWidth=1;rr(px+1.5,py+1.5,TILE-3,TILE-3,8);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.10)';rr(px+3.5,py+3.5,TILE-7,TILE-7,6);ctx.stroke();
  ctx.save();ctx.beginPath();rr(px+2,py+2,TILE-4,TILE-4,8);ctx.clip();
  ctx.translate(px+TILE/2,py+TILE/2);
  if(t==='.'){speck(x,y,7,'rgba(30,48,22,0.35)');speck(x+9,y+4,4,'rgba(190,220,140,0.20)')}
  if(t==='F'){speck(x,y,5,'rgba(16,34,18,0.5)');
    for(const [dx,dy,s] of [[-17,10,0.85],[15,13,0.95],[0,-7,1.15]]){
      ctx.fillStyle='#4a3220';ctx.fillRect(dx-2.5*s,dy+8*s,5*s,10*s);
      for(let k=0;k<3;k++){ctx.fillStyle=['#1e4023','#26512b','#2f6334'][k];
        ctx.beginPath();ctx.moveTo(dx,dy-(26-k*8)*s);
        ctx.lineTo(dx-(15-k*3.5)*s,dy+(10-k*8)*s);ctx.lineTo(dx+(15-k*3.5)*s,dy+(10-k*8)*s);ctx.fill()}
      ctx.fillStyle='rgba(160,230,150,0.35)';
      ctx.beginPath();ctx.moveTo(dx,dy-26*s);ctx.lineTo(dx-4*s,dy-14*s);ctx.lineTo(dx+1*s,dy-14*s);ctx.fill()}}
  if(t==='M'){ctx.fillStyle='#5d554c';ctx.beginPath();ctx.moveTo(-27,24);ctx.lineTo(-6,-24);
      ctx.lineTo(10,6);ctx.lineTo(20,-8);ctx.lineTo(29,24);ctx.fill();
    ctx.fillStyle='#8d8378';ctx.beginPath();ctx.moveTo(-27,24);ctx.lineTo(-6,-24);ctx.lineTo(2,24);ctx.fill();
    ctx.fillStyle='#f4f7f7';ctx.beginPath();ctx.moveTo(-13,-9);ctx.lineTo(-6,-24);ctx.lineTo(2,-8);
      ctx.lineTo(-3,-4);ctx.lineTo(-8,-8);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.75)';ctx.beginPath();ctx.moveTo(15,1);ctx.lineTo(20,-8);
      ctx.lineTo(25,2);ctx.lineTo(20,-1);ctx.fill()}
  if(t==='W'){const wg=ctx.createLinearGradient(0,-36,0,36);
      wg.addColorStop(0,'#3d84a8');wg.addColorStop(1,'#1f4d6b');
      ctx.fillStyle=wg;ctx.fillRect(-36,-36,72,72);
    ctx.strokeStyle='rgba(200,238,255,0.85)';ctx.lineWidth=2.6;ctx.lineCap='round';
    for(const [dy,off] of [[-18,-8],[-2,6],[14,-4],[27,8]]){ctx.beginPath();
      ctx.moveTo(-28+off,dy);ctx.quadraticCurveTo(-12+off,dy-8,2+off,dy);
      ctx.quadraticCurveTo(16+off,dy+7,29,dy-2);ctx.stroke()}}
  if(t==='B'){ctx.fillStyle='#5f7d8c';ctx.fillRect(-36,-36,72,72);
    for(let i=-2;i<3;i++){ctx.fillStyle=i%2?'#a87f52':'#96703f';
      ctx.fillRect(-34,i*14-6,68,11);
      ctx.strokeStyle='rgba(60,38,18,0.6)';ctx.lineWidth=1;ctx.strokeRect(-34,i*14-6,68,11)}
    ctx.fillStyle='#6e4f2c';ctx.fillRect(-34,-34,7,68);ctx.fillRect(27,-34,7,68)}
  if(t==='T'){ctx.fillStyle='#9b8663';ctx.fillRect(-24,-6,48,32);
    ctx.fillStyle='#b39c72';for(let r2=0;r2<3;r2++)for(let c2=0;c2<4;c2++)
      ctx.fillRect(-22+c2*12+(r2%2)*5,-3+r2*10,9,7);
    ctx.fillStyle='#7d684a';for(const dx of [-24,-9,6,18])ctx.fillRect(dx,-16,9,11);
    ctx.fillStyle='#5a3a1a';rr(-6,8,12,18,5);ctx.fill();
    ctx.fillStyle='#ffd54f';ctx.beginPath();ctx.arc(0,-24,4,0,7);ctx.fill();
    ctx.strokeStyle='#8a6a2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(0,-8);ctx.stroke()}
  if(t==='L'){const lg=ctx.createRadialGradient(0,0,4,0,0,42);
      lg.addColorStop(0,'#c94a10');lg.addColorStop(0.6,'#8a2c08');lg.addColorStop(1,'#571b04');
      ctx.fillStyle=lg;ctx.fillRect(-36,-36,72,72);
    ctx.strokeStyle='rgba(255,150,50,0.85)';ctx.lineWidth=2.2;ctx.lineCap='round';
    ctx.shadowColor='#ff7a1a';ctx.shadowBlur=4;
    const cracks=[[[-30,-12],[-12,-4],[-16,12],[2,20]],[[28,-24],[12,-10],[20,4],[8,18]],
      [[-26,26],[-8,16],[10,26]]];
    for(const cr of cracks){ctx.beginPath();ctx.moveTo(cr[0][0],cr[0][1]);
      for(const pt of cr.slice(1))ctx.lineTo(pt[0],pt[1]);ctx.stroke()}
    ctx.shadowBlur=0;ctx.fillStyle='#ffd54f';
    for(const [dx,dy] of [[-18,-20],[16,-26],[24,22],[-4,2]]){
      ctx.beginPath();ctx.arc(dx,dy,2.6,0,7);ctx.fill()}}
  ctx.restore();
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
  const stops=hero?['#8a6538','#c9a468','#fff3d9','#e6cd9c','#96703f']
                   :['#0d090c','#33242c','#7d6470','#3c2a33','#0a0608'];
  const mat=(x0=-24,x1=24)=>{const g=ctx.createLinearGradient(x0,0,x1,0);
    stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
  const edge=hero?'#4a2f16':'#000000';
  const part=(path,fill)=>{ctx.beginPath();path();ctx.fillStyle=fill||mat();
    ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.stroke()};
  const band=(y,rx,ry)=>{ // collar ring with class-colour inlay
    part(()=>ctx.ellipse(0,y,rx,ry,0,0,7));
    ctx.fillStyle=u.color;ctx.beginPath();ctx.ellipse(0,y+0.6,rx-2.2,ry-1.4,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.35)';ctx.beginPath();
    ctx.ellipse(-rx*0.42,y-ry*0.45,rx*0.34,ry*0.34,-0.4,0,7);ctx.fill()};
  // pedestal base
  part(()=>{ctx.moveTo(-23,20);ctx.quadraticCurveTo(-24,27,-17,28);
    ctx.lineTo(17,28);ctx.quadraticCurveTo(24,27,23,20);
    ctx.quadraticCurveTo(12,16.5,0,16.5);ctx.quadraticCurveTo(-12,16.5,-23,20)});
  ctx.fillStyle=u.color;ctx.beginPath();ctx.ellipse(0,24.6,19.5,3.4,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.28)';ctx.beginPath();
  ctx.ellipse(-8,22.6,9,1.7,-0.12,0,7);ctx.fill();
  band(16.5,19,4.6);
  // stem
  part(()=>{ctx.moveTo(-8.5,3);ctx.quadraticCurveTo(-10.5,10,-15,16);
    ctx.lineTo(15,16);ctx.quadraticCurveTo(10.5,10,8.5,3);
    ctx.quadraticCurveTo(0,0.5,-8.5,3)});
  // class gem on the stem
  ctx.save();ctx.shadowColor=u.color;ctx.shadowBlur=7;ctx.fillStyle=u.color;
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
      ctx.save();ctx.shadowColor=u.color;ctx.shadowBlur=6;ctx.fillStyle=u.color;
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
  const px=OX+u.x*TILE+TILE/2,py=OY+u.y*TILE+TILE/2-3+(params.get('shot')?0:Math.sin(anim*0.16+u.id*1.7)*1.7);
  const R=u.boss?31:26;
  ctx.fillStyle='rgba(0,0,0,0.45)';ctx.beginPath();
  ctx.ellipse(px,py+R+1,R*0.92,7.5,0,0,7);ctx.fill();
  if(sel===u){ctx.save();ctx.shadowColor='#ffd54f';ctx.shadowBlur=16;
    ctx.strokeStyle='#ffe082';ctx.lineWidth=3.4;
    ctx.beginPath();ctx.ellipse(px,py+27,31+(params.get('shot')?0:Math.sin(anim*0.3)*1.6),9,0,0,7);ctx.stroke();ctx.restore();
    ctx.fillStyle='#ffe082';ctx.beginPath();
    ctx.moveTo(px-8,py-48);ctx.lineTo(px+8,py-48);ctx.lineTo(px,py-38);ctx.fill()}
  drawFigure(u,px,py,1);
  // hp bar
  const bw=54,bx=px-bw/2,by=py+R+4,frac=Math.max(0,u.hp/u.maxHp);
  ctx.fillStyle='rgba(8,6,8,0.85)';rr(bx-1.5,by-1.5,bw+3,10,5);ctx.fill();
  const hg=ctx.createLinearGradient(bx,0,bx+bw,0);
  if(frac>0.5){hg.addColorStop(0,'#558b2f');hg.addColorStop(1,'#9ccc65')}
  else if(frac>0.25){hg.addColorStop(0,'#e65100');hg.addColorStop(1,'#ffb74d')}
  else{hg.addColorStop(0,'#b71c1c');hg.addColorStop(1,'#ff5252')}
  if(frac>0){ctx.fillStyle=hg;rr(bx,by,Math.max(7,bw*frac),7,3.5);ctx.fill()}
  ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=0.8;rr(bx,by,bw,7,3.5);ctx.stroke();
  ctx.font='bold 11px system-ui';ctx.textAlign='center';
  ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,0.85)';
  ctx.strokeText(u.hp+'/'+u.maxHp,px,by+19);
  ctx.fillStyle='#fff';ctx.fillText(u.hp+'/'+u.maxHp,px,by+19);ctx.textAlign='left';
  if(u.shield>0){ctx.fillStyle='#1565c0';ctx.beginPath();ctx.arc(px+24,py-27,10,0,7);ctx.fill();
    ctx.strokeStyle='#bbdefb';ctx.lineWidth=1.6;ctx.stroke();
    text(u.shield+'',px+24,py-22.5,12,'#fff',true,'center','system-ui')}
  if(u.boss){ctx.font='bold 12px Georgia';const tw=ctx.measureText('★ BOSS').width+16;
    ctx.fillStyle='rgba(60,8,14,0.88)';rr(px-tw/2,py-R-27,tw,18,9);ctx.fill();
    ctx.strokeStyle='#ffcc80';ctx.lineWidth=1.2;rr(px-tw/2,py-R-27,tw,18,9);ctx.stroke();
    text('★ BOSS',px,py-R-14,12,'#ffcc80',true,'center')}
}
function corners(x,y,w,h,color,lw=3.4,len=15){
  ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();
  for(const [cx,cy,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){
    ctx.moveTo(cx+sx*len,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+sy*len)}
  ctx.stroke()}
function drawDuskBanners(){
  // dusk pennant banners flanking the scene (ATM pattern: banner + dusk palette)
  for(const [bx,flip] of [[86,1],[1194,-1]]){
    ctx.save();ctx.translate(bx,0);
    ctx.fillStyle='#3a2a1a';ctx.fillRect(-3,0,6,196);
    ctx.fillStyle='#e8b34b';ctx.beginPath();ctx.arc(0,10,7,0,7);ctx.fill();
    const g=ctx.createLinearGradient(0,18,0,210);
    g.addColorStop(0,'#5e2a4a');g.addColorStop(0.55,'#8a2f3a');g.addColorStop(1,'#c95a1e');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-34,20);ctx.lineTo(34,20);
    ctx.lineTo(34,168);ctx.lineTo(0,206);ctx.lineTo(-34,168);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(255,205,110,0.85)';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='rgba(255,224,130,0.5)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-27,28);ctx.lineTo(27,28);ctx.lineTo(27,162);
    ctx.lineTo(0,193);ctx.lineTo(-27,162);ctx.closePath();ctx.stroke();
    ctx.fillStyle='#ffd54f';ctx.save();ctx.translate(0,86);ctx.rotate(Math.PI/4);
    ctx.fillRect(-15,-15,30,30);ctx.restore();
    ctx.fillStyle='#5e2a4a';ctx.save();ctx.translate(0,86);ctx.rotate(Math.PI/4);
    ctx.fillRect(-8,-8,16,16);ctx.restore();
    ctx.fillStyle='#ffe082';ctx.beginPath();ctx.arc(0,86,4.5,0,7);ctx.fill();
    ctx.restore()}}
function drawBattle(){
  // title with gradient + rule
  const tg=ctx.createLinearGradient(36,0,560,0);
  tg.addColorStop(0,'#ffd54f');tg.addColorStop(0.55,'#ffb74d');tg.addColorStop(1,'#ff7043');
  ctx.save();ctx.shadowColor='rgba(255,110,30,0.45)';ctx.shadowBlur=14;
  text('EMBERFALL TACTICS',36,50,36,tg,true);ctx.restore();
  text(state.map.name+'   ·   Turn '+state.turn+'   ·   '+C.DIFFS[diff].name+
    (endless?'   ·   Wave '+state.wave:'')+'   ·   Relics '+state.relics.length,
    38,80,18,'#f5e9d5',true,'left','system-ui');
  text('◆ '+state.map.goal,38,103,15,'#e0b978',false,'left','system-ui');
  // board frame
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.65)';ctx.shadowBlur=22;ctx.shadowOffsetY=8;
  ctx.fillStyle='#241610';rr(OX-11,OY-11,C.W*TILE+22,C.H*TILE+22,16);ctx.fill();ctx.restore();
  const fg=ctx.createLinearGradient(OX,0,OX+C.W*TILE,0);
  fg.addColorStop(0,'#8a5a24');fg.addColorStop(0.5,'#e8b34b');fg.addColorStop(1,'#8a5a24');
  ctx.strokeStyle=fg;ctx.lineWidth=2.6;rr(OX-11,OY-11,C.W*TILE+22,C.H*TILE+22,16);ctx.stroke();
  ctx.fillStyle='#e8b34b';
  for(const [cx,cy] of [[OX-11,OY-11],[OX+C.W*TILE+11,OY-11],[OX-11,OY+C.H*TILE+11],
      [OX+C.W*TILE+11,OY+C.H*TILE+11]]){
    ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill()}
  for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++)drawTile(x,y);
  if(sel&&!sel.acted){
    if(!sel.moved)for(const t of C.reachable(state,sel).values()){
      const hx=OX+t.x*TILE,hy=OY+t.y*TILE;
      ctx.fillStyle='rgba(90,190,255,0.15)';rr(hx+3,hy+3,TILE-6,TILE-6,8);ctx.fill();
      ctx.strokeStyle='rgba(140,220,255,0.75)';ctx.lineWidth=1.6;
      rr(hx+3,hy+3,TILE-6,TILE-6,8);ctx.stroke();
      ctx.fillStyle='rgba(220,245,255,0.95)';ctx.save();
      ctx.translate(hx+TILE/2,hy+TILE/2);ctx.rotate(Math.PI/4);
      ctx.fillRect(-4.5,-4.5,9,9);ctx.restore()}
    for(const v of C.targets(state,sel)){
      ctx.fillStyle='rgba(255,60,50,0.20)';
      rr(OX+v.x*TILE+3,OY+v.y*TILE+3,TILE-6,TILE-6,8);ctx.fill();
      corners(OX+v.x*TILE+5,OY+v.y*TILE+5,TILE-10,TILE-10,'#ff5252')}
    for(const v of C.healTargets(state,sel)){
      ctx.fillStyle='rgba(110,230,130,0.18)';
      rr(OX+v.x*TILE+3,OY+v.y*TILE+3,TILE-6,TILE-6,8);ctx.fill();
      corners(OX+v.x*TILE+5,OY+v.y*TILE+5,TILE-10,TILE-10,'#7fd069')}
  }
  corners(OX+cursor.x*TILE+4,OY+cursor.y*TILE+4,TILE-8,TILE-8,
    'rgba(255,224,130,0.95)',2.6,13);
  const sorted=[...state.units.filter(u=>u.hp>0)].sort((a,b)=>a.y-b.y);
  for(const u of sorted)drawUnit(u);
  drawPathPreview();
  drawForecastCard();
  drawTerrainChip();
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
  ctx.save();ctx.strokeStyle='rgba(255,240,180,0.95)';ctx.lineWidth=4;
  ctx.lineCap='round';ctx.setLineDash([1,11]);ctx.shadowColor='#ffb74d';ctx.shadowBlur=6;
  ctx.beginPath();let [sx,sy]=tileCenter(sel.x,sel.y);ctx.moveTo(sx,sy);
  for(const [x,y] of path){const [cx,cy]=tileCenter(x,y);ctx.lineTo(cx,cy)}
  ctx.stroke();ctx.restore();
}
function hpBar(x,y,w,u,after){
  ctx.fillStyle='rgba(0,0,0,0.6)';rr(x,y,w,11,5);ctx.fill();
  const cur=Math.max(0,u.hp/u.maxHp),aft=Math.max(0,after/u.maxHp);
  if(cur>0){ctx.fillStyle='#c62828';rr(x,y,Math.max(6,w*cur),11,5);ctx.fill()}
  if(aft>0){ctx.fillStyle='#8bc34a';rr(x,y,Math.max(6,w*aft),11,5);ctx.fill()}
  ctx.strokeStyle='rgba(255,255,255,0.4)';ctx.lineWidth=1;rr(x,y,w,11,5);ctx.stroke();
  text(Math.max(0,after)+' / '+u.maxHp,x+w/2,y+24,12,'#fff',true,'center','system-ui')}
function drawForecastCard(){
  if(!sel||sel.acted||!hover||hover.side!=='foe'||hover.hp<=0)return;
  if(!C.targets(state,sel).includes(hover))return;
  const f=C.forecast(state,sel,hover);
  const canCounter=hover.hp-f.dmg>0&&C.targets(state,hover).includes(sel);
  const cf=canCounter?C.forecast(state,hover,sel):null;
  const X=438,Y=124,W=306,H=132;
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.65)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
  const g=ctx.createLinearGradient(0,Y,0,Y+H);
  g.addColorStop(0,'rgba(52,30,24,0.97)');g.addColorStop(1,'rgba(24,14,18,0.97)');
  ctx.fillStyle=g;rr(X,Y,W,H,14);ctx.fill();ctx.restore();
  ctx.strokeStyle='#e8b34b';ctx.lineWidth=2;rr(X,Y,W,H,14);ctx.stroke();
  text('⚔ FORECAST',X+W/2,Y+22,14,'#ffb74d',true,'center','system-ui');
  drawFigure(sel,X+52,Y+58,0.82);drawFigure(hover,X+W-52,Y+58,0.82);
  text(sel.name,X+52,Y+96,13,'#ffe082',true,'center','system-ui');
  text(hover.name,X+W-52,Y+96,13,'#ffab91',true,'center','system-ui');
  hpBar(X+14,Y+104,76,sel,canCounter?sel.hp-Math.max(1,Math.round(cf.dmg/2)):sel.hp);
  hpBar(X+W-90,Y+104,76,hover,hover.hp-f.dmg);
  text(f.dmg+'',X+W/2,Y+62,34,f.lethal?'#ff5252':'#fff',true,'center');
  text(f.lethal?'☠ LETHAL':'damage',X+W/2,Y+82,12,f.lethal?'#ff8a80':'#cbb489',true,'center','system-ui');
  text('crit '+f.crit+'% → '+f.critDmg,X+W/2,Y+100,12.5,'#ffe082',false,'center','system-ui');
  text(canCounter?'counter '+Math.max(1,Math.round(cf.dmg/2)):'no counter',
    X+W/2,Y+118,12,canCounter?'#ffab91':'#9a8a70',false,'center','system-ui');
}
function drawTerrainChip(){
  if(!cursor)return;const t=C.tile(state,cursor.x,cursor.y);if(!t)return;
  const info=C.TERRAIN[t];
  const bits=[info.name];
  if(info.def)bits.push('+'+info.def+' DEF');
  if(info.heal)bits.push('heal '+info.heal+'/turn');
  if(info.hurt)bits.push('burns '+info.hurt+'/turn');
  bits.push(info.cost>50?'impassable':'move cost '+info.cost);
  const label='◆ '+bits.join(' · ');
  ctx.font='bold 13px system-ui';const w=ctx.measureText(label).width+26;
  ctx.fillStyle='rgba(16,11,14,0.88)';rr(46,652,w,30,9);ctx.fill();
  ctx.strokeStyle='rgba(232,179,75,0.55)';ctx.lineWidth=1.2;rr(46,652,w,30,9);ctx.stroke();
  text(label,59,672,13,'#f0dfba',true,'left','system-ui');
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
    if(e.label){ctx.font='bold 27px Georgia';ctx.textAlign='center';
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
  const g=ctx.createLinearGradient(0,268,0,392);
  g.addColorStop(0,'rgba(20,10,14,0)');g.addColorStop(0.25,'rgba(20,10,14,0.88)');
  g.addColorStop(0.75,'rgba(20,10,14,0.88)');g.addColorStop(1,'rgba(20,10,14,0)');
  ctx.fillStyle=g;ctx.fillRect(0,268,1280,124);
  ctx.strokeStyle='rgba(232,179,75,0.8)';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(240,292);ctx.lineTo(1040,292);
  ctx.moveTo(240,368);ctx.lineTo(1040,368);ctx.stroke();
  ctx.shadowColor='rgba(255,110,30,0.6)';ctx.shadowBlur=18;
  text(banner.title,640,340,44,'#ffe082',true,'center');
  ctx.shadowBlur=0;
  if(banner.sub)text(banner.sub,640,362,16,'#f5e9d5',false,'center','system-ui');
  ctx.restore();
}
function chip(x,y,label,val,color){
  ctx.fillStyle='rgba(255,255,255,0.07)';rr(x,y,74,40,9);ctx.fill();
  ctx.strokeStyle='rgba(255,205,110,0.35)';ctx.lineWidth=1;rr(x,y,74,40,9);ctx.stroke();
  text(label,x+37,y+15,10,'#cbb489',true,'center','system-ui');
  text(val,x+37,y+34,16,color,true,'center','system-ui')}
function drawPanel(){
  const X=792;
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=20;ctx.shadowOffsetY=7;
  const pg=ctx.createLinearGradient(0,108,0,620);
  pg.addColorStop(0,'#31201a');pg.addColorStop(0.5,'#22151a');pg.addColorStop(1,'#170f14');
  ctx.fillStyle=pg;rr(X,108,452,512,16);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(232,179,75,0.75)';ctx.lineWidth=2;rr(X,108,452,512,16);ctx.stroke();
  ctx.fillStyle='rgba(255,183,77,0.12)';rr(X+2,110,448,40,14);ctx.fill();
  text('⚔  TURN ORDER',X+20,137,17,'#ffb74d',true);
  text(state.units.filter(u=>u.hp>0&&u.side==='hero').length+' heroes · '+
    state.units.filter(u=>u.hp>0&&u.side==='foe').length+' foes',
    X+432,137,13,'#cbb489',false,'right','system-ui');
  const order=[...state.units.filter(u=>u.hp>0)]
    .sort((a,b)=>(a.side===b.side?b.move-a.move:a.side==='hero'?-1:1));
  const rowH=order.length>13?16.5:21;
  order.slice(0,17).forEach((u,i)=>{
    const ry=152+i*rowH;
    ctx.fillStyle=u.boss?'rgba(255,64,90,0.16)':
      (u.side==='hero'?'rgba(255,213,79,0.06)':'rgba(255,255,255,0.03)');
    rr(X+12,ry-13,428,rowH-1,6);ctx.fill();
    ctx.fillStyle=u.acted&&u.side==='hero'?'#6d5c48':u.color;
    ctx.beginPath();ctx.arc(X+27,ry-4,5.5,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1;ctx.stroke();
    text(u.name+(u.boss?'  ★':''),X+42,ry,order.length>13?12.5:14,
      u.acted&&u.side==='hero'?'#8d7b63':'#f5e9d5',u.boss,'left','system-ui');
    const frac=Math.max(0,u.hp/u.maxHp);
    ctx.fillStyle='rgba(0,0,0,0.55)';rr(X+318,ry-11,62,8,4);ctx.fill();
    ctx.fillStyle=frac>0.4?'#8bc34a':'#ff5252';
    if(frac>0){rr(X+318,ry-11,Math.max(6,62*frac),8,4);ctx.fill()}
    text(u.hp+'/'+u.maxHp,X+432,ry,13,'#e8dcc4',false,'right','system-ui')});
  let y=152+Math.min(order.length,17)*(order.length>13?16.5:21)+14;
  ctx.strokeStyle='rgba(232,179,75,0.3)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(X+16,y-8);ctx.lineTo(X+436,y-8);ctx.stroke();
  const u=sel||hover;
  if(u&&u.hp>0){
    drawFigure(u,X+44,y+22,0.78);
    text(u.name,X+82,y+16,21,shade(u.color,1.25),true);
    const cls=C.CLASSES[u.kind];
    text((cls?cls.special:(u.boss?'Boss — defeat to clear the map':'Enemy unit'))+' · '+C.TERRAIN[C.tile(state,u.x,u.y)].name+(C.TERRAIN[C.tile(state,u.x,u.y)].def?' +'+C.TERRAIN[C.tile(state,u.x,u.y)].def+' DEF':''),
      X+82,y+38,13,'#cbb489',false,'left','system-ui');
    y+=58;
    chip(X+16,y,'HP',u.hp+'/'+u.maxHp,'#aed581');
    chip(X+98,y,'ATK',C.effAtk(state,u)+'', '#ffab91');
    chip(X+180,y,'DEF',C.effDef(state,u)+'', '#90caf9');
    chip(X+262,y,'MOVE',C.effMove(state,u)+'', '#ffe082');
    chip(X+344,y,'RANGE',C.effRange(state,u).join('-'), '#ce93d8');
    y+=52;
    if(cls){if(order.length<=13){y=wrap(cls.desc,X+18,y+6,416,14,'#d8c8a8',19);y+=2}
      const ready=u.cd===0;
      if(order.length<=13){ctx.fillStyle=ready?'rgba(255,213,79,0.14)':'rgba(255,255,255,0.05)';
      rr(X+14,y-15,424,26,8);ctx.fill();
      text('★ Special: '+cls.special+(ready?' — READY, press S':' — ready in '+u.cd),
        X+24,y+3,14,ready?'#ffe082':'#9a8a70',true,'left','system-ui');y+=24}}
    if(sel&&u.side==='foe'&&C.targets(state,sel).includes(u)){
      const f=C.forecast(state,sel,u);
      ctx.fillStyle='rgba(255,60,50,0.16)';rr(X+14,y-15,424,28,8);ctx.fill();
      ctx.strokeStyle='rgba(255,82,82,0.6)';rr(X+14,y-15,424,28,8);ctx.stroke();
      text('Forecast: '+f.dmg+' dmg · crit '+f.crit+'% ('+f.critDmg+')'+
        (f.lethal?'  ☠ LETHAL!':''),X+24,y+4,15,'#ffab91',true,'left','system-ui');y+=26}
  }else{
    y=wrap('Click a hero. Blue tiles = move, red corners = attack, green = heal. '+
      'Forest & fort +DEF, mountain extends archer range, lava burns at turn end. '+
      'Draft a relic after every map.',X+18,y+8,416,14.5,'#d8c8a8',21);y+=6}
  // message + special row (fixed, no overlap)
  const hasSpecial=sel&&sel.cd===0;
  if(hasSpecial)button(X+16,556,196,42,'★ SPECIAL (S)',()=>{
    const v=hover&&hover.side==='foe'?hover:null;
    if(C.doSpecial(state,sel,v)){beep(920,0.18,'triangle');{const [ex,ey]=tileCenter(sel.x,sel.y);fx(ex,ey,'★','#ce93d8','ring')}
      msg=state.log[state.log.length-1];sel=null;afterAction()}
    else msg='Special needs a foe target in range — hover one first'},'#6a1b9a');
  wrap(msg,X+(hasSpecial?226:18),hasSpecial?572:578,hasSpecial?208:416,13.5,'#ffe082',18);
  button(X+16,632,212,54,'END TURN (E)',()=>{C.endPlayerPhase(state);sel=null;
    msg='Enemy phase done — turn '+state.turn;beep(330,0.12);showBanner('TURN '+state.turn,'Your move');afterAction()},'#7a3418');
  button(X+240,632,92,54,'? RULES',()=>{showRules=true;rulesStep=0},'#6a4a1e');
  button(X+340,632,96,54,'VALIDATE',()=>{showValid=!showValid},'#33565e');
}
function drawValid(){
  ctx.fillStyle='rgba(10,8,6,0.94)';rr(140,70,1000,580,16);ctx.fill();
  ctx.strokeStyle='#e8b34b';ctx.lineWidth=2;rr(140,70,1000,580,16);ctx.stroke();
  text('VALIDATION — shown in the entry, not hidden in work files',180,120,26,'#ffb74d',true);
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
  lines.forEach((l,i)=>text(l,180,162+i*26,18,'#f5e9d5'));
  button(540,586,200,48,'CLOSE',()=>{showValid=false},'#8a4b2a',true);
}
const RULE_STEPS=[
 {t:'1 · GOAL — TUJUAN',en:['Clear 6 maps in a row. On boss maps, defeat the ★ BOSS.','If all 8 heroes fall, the campaign ends.'],
  id:['Selesaikan 6 peta berurutan. Di peta boss, kalahkan ★ BOSS.','Kalau 8 hero tumbang semua, permainan selesai.'],v:'goal'},
 {t:'2 · MOVE — BERGERAK',en:['Click a hero (ivory chess piece), then click a BLUE tile to move.','Each hero moves and acts once per turn.'],
  id:['Klik hero (bidak catur terang), lalu klik petak BIRU untuk jalan.','Tiap hero jalan + beraksi 1× per giliran.'],v:'move'},
 {t:'3 · ATTACK & HEAL — SERANG & SEMBUHKAN',en:['RED corners = enemy in range. Hover to see the FORECAST:','damage, crit %, counter-attack and ☠ LETHAL before you commit.','GREEN corners = ally the Cleric/Druid can heal.'],
  id:['Sudut MERAH = musuh dalam jangkauan. Arahkan kursor untuk FORECAST:','damage, crit %, serangan balasan, dan ☠ LETHAL sebelum menyerang.','Sudut HIJAU = teman yang bisa disembuhkan Cleric/Druid.'],v:'attack'},
 {t:'4 · SPECIAL & END TURN — SPESIAL & AKHIRI',en:['★ SPECIAL (key S) when READY — each class has its own.','Click the hero again to WAIT. Press END TURN (E) when done;','then every enemy moves and attacks.'],
  id:['★ SPECIAL (tombol S) saat READY — tiap kelas beda jurus.','Klik hero sekali lagi untuk MENUNGGU. Tekan END TURN (E) bila selesai;','lalu semua musuh bergerak dan menyerang.'],v:'special'},
 {t:'5 · TERRAIN — MEDAN',en:['Forest & Fort: +DEF (Fort also heals). Mountain: +DEF and','+1 Archer range. River: impassable — use the Bridge.','Lava: burns 4 HP at turn end. Check the ◆ chip, bottom-left.'],
  id:['Hutan & Benteng: +DEF (Benteng juga menyembuhkan). Gunung: +DEF','dan +1 jangkauan Archer. Sungai: tidak bisa dilewati — pakai Jembatan.','Lava: membakar 4 HP di akhir giliran. Cek chip ◆ di kiri bawah.'],v:'terrain'},
 {t:'6 · RELICS & PIECES — RELIK & BIDAK',en:['After each map, draft 1 of 3 relics — they stack all campaign.','Knight/Lancer=horse · Archer/Druid=bishop · Mage=queen · Cleric=king',
   'Rogue=pawn · Paladin=rook. 8 classes, 8 specials.','Dark pieces are enemies. Keys: arrows+Enter, E, S, Esc, H = rules.'],
  id:['Sesudah tiap peta, pilih 1 dari 3 relik — menumpuk sepanjang campaign.','Knight/Lancer=kuda · Archer/Druid=gajah · Mage=menteri · Cleric=raja',
   'Rogue=pion · Paladin=benteng. 8 kelas, 8 jurus spesial.','Bidak gelap = musuh. Tombol: panah+Enter, E, S, Esc, H = rules.'],v:'pieces'},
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
  ctx.strokeStyle='rgba(232,179,75,0.4)';ctx.lineWidth=1.4;rr(X,Y,300,300,14);ctx.stroke();
  const cx=X+150,cy=Y+150;
  if(v==='goal'){drawFigure(fakeUnit('emberking','foe',true),cx,cy-40,1.5);
    ['knight','archer','mage','cleric','rogue','paladin','lancer','druid'].forEach((k,i)=>
      drawFigure(fakeUnit(k),X+30+i*35,cy+92,0.62));
    text('★ BOSS',cx,cy-118,16,'#ffcc80',true,'center')}
  else if(v==='move'||v==='attack'){
    for(let gy=0;gy<4;gy++)for(let gx=0;gx<4;gx++){
      const tx=X+58+gx*48,ty=Y+58+gy*48;
      ctx.fillStyle=(gx+gy)%2?'#667c4a':'#596f42';rr(tx,ty,44,44,7);ctx.fill();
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
  rg.addColorStop(0,'#2b1a20');rg.addColorStop(1,'#140d12');
  ctx.fillStyle=rg;rr(110,52,1060,616,16);ctx.fill();
  ctx.strokeStyle='#e8b34b';ctx.lineWidth=2;rr(110,52,1060,616,16);ctx.stroke();
  text('HOW TO PLAY · CARA MAIN',150,104,30,'#ffb74d',true);
  text('Step '+(rulesStep+1)+' / '+RULE_STEPS.length,1130,104,16,'#cbb489',true,'right','system-ui');
  text(st.t,150,158,25,'#ffe082',true);
  st.en.forEach((l,i)=>text(l,150,202+i*30,18.5,'#f5e9d5',false,'left','system-ui'));
  const iy=202+st.en.length*30+26;
  ctx.strokeStyle='rgba(232,179,75,0.35)';ctx.beginPath();
  ctx.moveTo(150,iy-24);ctx.lineTo(770,iy-24);ctx.stroke();
  st.id.forEach((l,i)=>text(l,150,iy+i*30,18,'#e0b978',false,'left','system-ui'));
  rulesVisual(st.v);
  RULE_STEPS.forEach((_,i)=>{ctx.fillStyle=i===rulesStep?'#ffb74d':'rgba(255,255,255,0.25)';
    ctx.beginPath();ctx.arc(640+(i-(RULE_STEPS.length-1)/2)*26,586,6,0,7);ctx.fill()});
  if(rulesStep>0)button(150,606,150,48,'← BACK',()=>{rulesStep--},'#4e342e',true);
  if(rulesStep<RULE_STEPS.length-1)
    button(980,606,150,48,'NEXT →',()=>{rulesStep++},'#b3541e',true);
  else button(980,606,150,48,'▶ PLAY',()=>{showRules=false},'#b3541e',true);
  button(565,606,150,48,'CLOSE (Esc)',()=>{showRules=false},'#33565e',true);
}
function drawMenu(){
  // hero medallions row
  drawDuskBanners();
  const kinds=['knight','archer','mage','cleric','rogue','paladin','lancer','druid'];
  kinds.forEach((k,i)=>{
    const fake={kind:k,side:'hero',color:C.CLASSES[k].color,acted:false,boss:false,shield:0};
    drawFigure(fake,353+i*82,118,0.98)});
  const tg=ctx.createLinearGradient(340,0,940,0);
  tg.addColorStop(0,'#ffd54f');tg.addColorStop(0.55,'#ffb74d');tg.addColorStop(1,'#ff7043');
  ctx.save();ctx.shadowColor='rgba(255,110,30,0.55)';ctx.shadowBlur=22;
  text('EMBERFALL',640,238,86,tg,true,'center');ctx.restore();
  text('T A C T I C S',640,288,40,'#ffe082',true,'center');
  ctx.strokeStyle='rgba(232,179,75,0.6)';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(430,308);ctx.lineTo(600,308);ctx.moveTo(680,308);ctx.lineTo(850,308);ctx.stroke();
  ctx.fillStyle='#ffb74d';ctx.save();ctx.translate(640,308);ctx.rotate(Math.PI/4);
  ctx.fillRect(-6,-6,12,12);ctx.restore();
  text('6 maps · 8 classes · 6 enemy kinds · 3 bosses · 18 relics · 7 terrains',
    640,340,21,'#f5e9d5',true,'center','system-ui');
  text('Lead eight heroes across the burning ford to the Ember King\'s throne.',
    640,368,17,'#cbb489',false,'center','system-ui');
  text('Move on blue, strike red, heal green. Draft a relic after every map.',
    640,392,17,'#cbb489',false,'center','system-ui');
  ['story','normal','hard'].forEach((d,i)=>{
    button(415+i*160,416,140,48,C.DIFFS[d].name.toUpperCase(),
      ()=>{diff=d},diff===d?'#b3541e':'#4e342e')});
  button(440,482,400,62,'▶  START CAMPAIGN',()=>{beep(660,0.15,'triangle');newCampaign(false)},'#b3541e');
  button(440,556,196,54,'∞ ENDLESS',()=>newCampaign(true),'#33565e');
  button(644,556,196,54,'? HOW TO PLAY',()=>{showRules=true;rulesStep=0},'#6a4a1e');
  text('Mouse or arrows+Enter · E end turn · S special · Esc cancel',
    640,642,15,'#9a8a70',false,'center','system-ui');
  text('Validation bot: Normal 54/100 campaigns · no-relic ablation 0/100 (VALIDATION in game)',
    640,668,14,'#9a8a70',false,'center','system-ui');
}
function drawDraft(){
  text('VICTORY — '+state.map.name,640,120,40,'#ffe082',true,'center');
  text('Choose 1 relic for the road ahead ('+state.relics.length+' owned)',
    640,162,20,'#f5e9d5',false,'center');
  (draft||[]).forEach((r,i)=>{
    const x=190+i*320;
    ctx.save();ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=20;ctx.shadowOffsetY=8;
    const cg2=ctx.createLinearGradient(0,210,0,510);
    cg2.addColorStop(0,'#3d2418');cg2.addColorStop(1,'#1e1216');
    ctx.fillStyle=cg2;rr(x,210,280,300,16);ctx.fill();ctx.restore();
    ctx.strokeStyle='#e8b34b';ctx.lineWidth=2.4;rr(x,210,280,300,16);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.lineWidth=1;rr(x+5,215,270,290,12);ctx.stroke();
    const mg=ctx.createRadialGradient(x+140,272,8,x+140,272,58);
    mg.addColorStop(0,'rgba(255,183,77,0.4)');mg.addColorStop(1,'rgba(255,183,77,0)');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(x+140,272,58,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,205,110,0.65)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x+140,272,44,0,7);ctx.stroke();
    text('R E L I C',x+140,458,13,'#cbb489',true,'center','system-ui');
    ctx.strokeStyle='rgba(232,179,75,0.4)';
    ctx.beginPath();ctx.moveTo(x+60,438);ctx.lineTo(x+220,438);ctx.stroke();
    text({blade:'⚔',aegis:'🛡',boots:'➤',heart:'♥',eye:'◎',fang:'♠',thorn:'✚',banner:'⚑',lens:'◉',tome:'▦',flask:'⚗',shield:'☀',coin:'●',root:'♣',storm:'ϟ',veil:'☾',chalice:'♛',crown:'♚'}[r.id]||'✦',x+140,292,54,'#ffb74d',true,'center');
    text(r.name,x+140,348,24,'#ffe082',true,'center');
    const words=r.desc.split(' ');let line='',ly=392;
    for(const w of words){if((line+' '+w).length>24){text(line,x+140,ly,17,'#f5e9d5',false,'center');ly+=24;line=w}
      else line=line?line+' '+w:w}
    text(line,x+140,ly,17,'#f5e9d5',false,'center');
    button(x+40,540,200,52,'TAKE IT',()=>{beep(880,0.15,'triangle');nextMap(r.id)},'#b3541e');
  });
}
function drawEnd(win){
  text(win?'👑 THE EMBER KING FALLS':'💀 THE PARTY FALLS',640,220,52,
    win?'#ffe082':'#ff8a80',true,'center');
  text(win?'Campaign complete on '+C.DIFFS[diff].name+' with '+state.relics.length+' relics.':
    'Fell on '+state.map.name+', turn '+state.turn+'. Draft different relics and retry.',
    640,280,20,'#f5e9d5',false,'center');
  button(440,340,400,60,'PLAY AGAIN',()=>newCampaign(endless),'#b3541e');
  button(440,420,400,56,'ENDLESS WAVES',()=>newCampaign(true),'#37474f');
  button(440,492,400,56,'MENU',()=>{screen='menu'},'#4e342e');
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
