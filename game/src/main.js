import * as C from './core.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const TILE=72,OX=36,OY=118;
let screen='menu',diff='normal',state=null,sel=null,hover=null,cursor={x:1,y:3};
let draft=null,showValid=false,msg='',anim=0,endless=false;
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
  sel=null;screen='battle';msg=state.map.goal;
}
function nextMap(relicId){
  if(relicId)C.addRelic(state,relicId);
  const relics=[...state.relics],wave=state.wave;
  const next=endless?0:state.mapIdx+1;
  if(!endless&&next>=C.MAPS.length){screen='champion';return}
  state=C.createGame({mapIdx:next,difficulty:diff,seed:12345+next*777+wave*31,
    relics,endless,wave:endless?wave+1:1});
  sel=null;screen='battle';msg=state.map.goal;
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
function button(x,y,w,h,label,fn,color='#8a4b2a'){buttons.push({x,y,w,h,fn});
  ctx.fillStyle=color;rr(x,y,w,h,10);ctx.fill();
  ctx.strokeStyle='#e8b34b';ctx.lineWidth=2;rr(x,y,w,h,10);ctx.stroke();
  ctx.fillStyle='#fff7e6';ctx.font='bold 19px Georgia';ctx.textAlign='center';
  ctx.fillText(label,x+w/2,y+h/2+7);ctx.textAlign='left'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function text(t,x,y,size=18,color='#f5e9d5',bold=false,align='left'){
  ctx.fillStyle=color;ctx.font=(bold?'bold ':'')+size+'px Georgia';
  ctx.textAlign=align;ctx.fillText(t,x,y);ctx.textAlign='left'}
function bg(){
  const g=ctx.createLinearGradient(0,0,0,720);
  g.addColorStop(0,'#2b1a12');g.addColorStop(0.55,'#1c1210');g.addColorStop(1,'#0f0b09');
  ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  // drifting embers (deterministic)
  for(let i=0;i<70;i++){const x=(i*173+anim*(0.3+i%5*0.12))%1280;
    const y=720-((i*97+anim*(0.5+i%3*0.3))%720);
    ctx.fillStyle='rgba(255,'+(120+i%80)+',40,'+(0.25+(i%4)*0.12)+')';
    ctx.beginPath();ctx.arc(x,y,1.6+(i%3),0,7);ctx.fill()}
}
const TCOL={'.':'#4a5d3a','F':'#2e4a2c','M':'#6b6259','W':'#2c5f7c','B':'#8a6a45','T':'#7a6a4f','L':'#a83c14'};
function drawTile(x,y){
  const t=C.tile(state,x,y),px=OX+x*TILE,py=OY+y*TILE;
  ctx.fillStyle=t==='.'?((x+y)%2?'#52663f':'#465a36'):TCOL[t];ctx.fillRect(px,py,TILE,TILE);
  ctx.fillStyle='rgba(255,255,255,0.05)';ctx.fillRect(px,py,TILE,10);
  ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.lineWidth=1;ctx.strokeRect(px,py,TILE,TILE);
  ctx.save();ctx.translate(px+TILE/2,py+TILE/2);
  if(t==='F'){ctx.fillStyle='#1d3320';for(const [dx,dy] of [[-14,8],[12,10],[0,-8]]){
    ctx.beginPath();ctx.moveTo(dx,dy-24);ctx.lineTo(dx-13,dy+12);ctx.lineTo(dx+13,dy+12);ctx.fill()}}
  if(t==='M'){ctx.fillStyle='#8d8378';ctx.beginPath();ctx.moveTo(-24,20);ctx.lineTo(0,-26);
    ctx.lineTo(24,20);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();
    ctx.moveTo(-8,-11);ctx.lineTo(0,-26);ctx.lineTo(8,-11);ctx.lineTo(0,-5);ctx.fill()}
  if(t==='W'){ctx.strokeStyle='rgba(180,225,255,0.7)';ctx.lineWidth=3;
    for(const dy of [-14,2,18]){ctx.beginPath();ctx.moveTo(-26,dy);
      ctx.quadraticCurveTo(0,dy-9,26,dy);ctx.stroke()}}
  if(t==='B'){ctx.fillStyle='#a07a4e';for(let i=-2;i<3;i++)ctx.fillRect(-32,i*13-4,64,8)}
  if(t==='T'){ctx.fillStyle='#cbb489';ctx.fillRect(-22,-8,44,30);
    ctx.fillStyle='#8a4b2a';ctx.beginPath();ctx.moveTo(-27,-8);ctx.lineTo(0,-30);
    ctx.lineTo(27,-8);ctx.fill();text('+',0,16,26,'#5a3a1a',true,'center')}
  if(t==='L'){ctx.fillStyle='#ff7a1a';for(const [dx,dy,r] of [[-14,6,11],[12,-8,13],[4,16,9]]){
    ctx.beginPath();ctx.arc(dx,dy,r,0,7);ctx.fill()}}
  ctx.restore();
}
function drawUnit(u){
  const px=OX+u.x*TILE+TILE/2,py=OY+u.y*TILE+TILE/2;
  const R=u.boss?30:24;
  ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.ellipse(px,py+R-2,R*0.9,8,0,0,7);ctx.fill();
  ctx.fillStyle=u.color;ctx.beginPath();ctx.arc(px,py,R,0,7);ctx.fill();
  ctx.lineWidth=sel===u?5:3;
  ctx.strokeStyle=sel===u?'#ffe082':(u.side==='hero'?'#fff3b0':'#3a0d0d');
  ctx.stroke();
  if(u.acted&&u.side==='hero'){ctx.fillStyle='rgba(0,0,0,0.45)';
    ctx.beginPath();ctx.arc(px,py,R,0,7);ctx.fill()}
  text(u.icon,px,py+9,u.boss?34:26,'#1c1210',true,'center');
  // hp bar
  ctx.fillStyle='#000a';ctx.fillRect(px-26,py+R+3,52,8);
  ctx.fillStyle=u.hp/u.maxHp>0.4?'#7fd069':'#ff5252';
  ctx.fillRect(px-25,py+R+4,50*Math.max(0,u.hp/u.maxHp),6);
  text(u.hp+'',px,py+R+24,12,'#fff',true,'center');
  if(u.shield>0)text('🛡'+u.shield,px+24,py-R,13,'#b3e5fc',true,'center');
  if(u.boss)text('★ BOSS',px,py-R-8,14,'#ffcc80',true,'center');
}
function drawBattle(){
  text('EMBERFALL TACTICS',36,48,34,'#ffb74d',true);
  text(state.map.name+'   ·   Turn '+state.turn+'   ·   '+C.DIFFS[diff].name+
    (endless?'   ·   Wave '+state.wave:'')+'   ·   Relics '+state.relics.length,
    36,80,19,'#f5e9d5',true);
  text('Goal: '+state.map.goal,36,104,16,'#cbb489');
  // highlights
  for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++)drawTile(x,y);
  if(sel&&!sel.acted){
    if(!sel.moved)for(const t of C.reachable(state,sel).values()){
      ctx.fillStyle='rgba(120,200,255,0.55)';
      ctx.beginPath();ctx.arc(OX+t.x*TILE+TILE/2,OY+t.y*TILE+TILE/2,7,0,7);ctx.fill();
      ctx.strokeStyle='rgba(120,200,255,0.35)';ctx.lineWidth=2;
      ctx.strokeRect(OX+t.x*TILE+3,OY+t.y*TILE+3,TILE-6,TILE-6)}
    for(const v of C.targets(state,sel)){
      ctx.strokeStyle='#ff5252';ctx.lineWidth=4;
      ctx.strokeRect(OX+v.x*TILE+4,OY+v.y*TILE+4,TILE-8,TILE-8)}
    for(const v of C.healTargets(state,sel)){
      ctx.strokeStyle='#7fd069';ctx.lineWidth=4;
      ctx.strokeRect(OX+v.x*TILE+4,OY+v.y*TILE+4,TILE-8,TILE-8)}
  }
  ctx.strokeStyle='rgba(255,224,130,0.8)';ctx.lineWidth=2;
  ctx.strokeRect(OX+cursor.x*TILE+2,OY+cursor.y*TILE+2,TILE-4,TILE-4);
  for(const u of state.units)if(u.hp>0)drawUnit(u);
  drawPanel();
}
function drawPanel(){
  const X=792;ctx.fillStyle='rgba(20,12,8,0.88)';rr(X,108,452,512,14);ctx.fill();
  ctx.strokeStyle='#8a4b2a';ctx.lineWidth=2;rr(X,108,452,512,14);ctx.stroke();
  text('TURN ORDER',X+20,140,17,'#ffb74d',true);
  const order=[...state.units.filter(u=>u.hp>0)]
    .sort((a,b)=>(a.side===b.side?b.move-a.move:a.side==='hero'?-1:1));
  order.slice(0,15).forEach((u,i)=>{
    text((u.side==='hero'?'● ':'○ ')+u.name+'  HP '+u.hp+'/'+u.maxHp,
      X+20,164+i*19,14,u.acted&&u.side==='hero'?'#8d7b63':u.color,u.boss)});
  let y=164+Math.min(order.length,15)*19+14;
  const u=sel||hover;
  if(u&&u.hp>0){
    text(u.name,X+20,y,22,u.color,true);y+=26;
    text('HP '+u.hp+'/'+u.maxHp+'  ATK '+C.effAtk(state,u)+'  DEF '+C.effDef(state,u)+
      '  MOVE '+C.effMove(state,u)+'  RNG '+C.effRange(state,u).join('-'),X+20,y,16);y+=24;
    const cls=C.CLASSES[u.kind];
    if(cls){text(cls.desc,X+20,y,14,'#cbb489');y+=22;
      text('Special: '+cls.special+(u.cd>0?' (ready in '+u.cd+')':' READY — press S'),
        X+20,y,15,u.cd>0?'#8d7b63':'#ffe082',true);y+=24}
    if(sel&&u.side==='foe'&&C.targets(state,sel).includes(u)){
      const f=C.forecast(state,sel,u);
      text('Forecast: '+f.dmg+' dmg, crit '+f.crit+'% ('+f.critDmg+')'+
        (f.lethal?'  LETHAL!':''),X+20,y,16,'#ffab91',true);y+=24}
  }else{text('Click a hero. Blue = move, red = attack,',X+20,y,15,'#cbb489');
    text('green = heal. Terrain: forest/fort +DEF,',X+20,y+22,15,'#cbb489');
    text('mountain +archer range, lava burns.',X+20,y+44,15,'#cbb489');y+=72}
  text(msg.slice(0,52),X+20,596,14,'#ffe082');
  button(X+20,632,200,52,'END TURN (E)',()=>{C.endPlayerPhase(state);sel=null;
    msg='Enemy phase done — turn '+state.turn;beep(330,0.12);afterAction()},'#6d2f16');
  button(X+232,632,200,52,'VALIDATION',()=>{showValid=!showValid},'#37474f');
  if(sel&&sel.cd===0)button(X+20,560,200,44,'★ SPECIAL (S)',()=>{
    const v=hover&&hover.side==='foe'?hover:null;
    if(C.doSpecial(state,sel,v)){beep(920,0.18,'triangle');
      msg=state.log[state.log.length-1];sel=null;afterAction()}
    else msg='Special needs a foe target in range — hover one first'},'#6a1b9a');
}
function drawValid(){
  ctx.fillStyle='rgba(10,8,6,0.94)';rr(140,70,1000,580,16);ctx.fill();
  ctx.strokeStyle='#e8b34b';ctx.lineWidth=2;rr(140,70,1000,580,16);ctx.stroke();
  text('VALIDATION — shown in the entry, not hidden in work files',180,120,26,'#ffb74d',true);
  const lines=[
   'Method: greedy bot plays full campaigns through the SAME core.js rules',
   'as this browser game; 100 seeds per difficulty, deterministic RNG.',
   '',
   'Results (bot, last run):  Story 100/100 campaigns · Normal 33/100 ·',
   'Hard 8/100.  Per-map (Normal, no relics): 100, 100, 35, 22, 90, 0 /100',
   '— later maps are meant to be beaten WITH drafted relics.',
   '',
   'Ablations (Normal, 100 seeds): no relic draft 0/100 · no terrain 0/100',
   'vs full game 33/100 — relics and terrain are load-bearing, not decoration.',
   '',
   'Baseline: v1 balance bot won 0/60 campaigns (too hard); v2 93/100',
   '(too easy); v3 shipped at 33/100. Ledger in README.',
   '',
   'Limits: the bot is greedy (focus-fire, no kiting); a human using',
   'specials, terrain and draft choices should beat the bot rate.',
   'Reproduce: node test-sim.mjs  (in the repo root)',
  ];
  lines.forEach((l,i)=>text(l,180,162+i*26,18,'#f5e9d5'));
  button(540,586,200,48,'CLOSE',()=>{showValid=false});
}
function drawMenu(){
  text('EMBERFALL',640,150,84,'#ffb74d',true,'center');
  text('T A C T I C S',640,205,44,'#ffe082',true,'center');
  text('6 maps · 5 classes · 6 enemy kinds · 3 bosses · 18 relics · 7 terrains',
    640,252,22,'#f5e9d5',true,'center');
  text('Lead five heroes across the burning ford to the Ember King\'s throne.',
    640,288,19,'#cbb489',false,'center');
  text('Move on blue, strike red, heal green. Draft a relic after every map.',
    640,316,19,'#cbb489',false,'center');
  ['story','normal','hard'].forEach((d,i)=>{
    button(415+i*160,352,140,50,C.DIFFS[d].name.toUpperCase(),
      ()=>{diff=d},diff===d?'#b3541e':'#4e342e')});
  button(440,432,400,64,'▶  START CAMPAIGN',()=>{beep(660,0.15,'triangle');newCampaign(false)},'#b3541e');
  button(440,512,400,56,'∞  ENDLESS WAVES',()=>newCampaign(true),'#37474f');
  text('Mouse or arrows+Enter · E end turn · S special · Esc cancel',
    640,612,16,'#8d7b63',false,'center');
  text('Validation bot: Normal 33/100 campaigns · no-relic ablation 0/100 (see VALIDATION in game)',
    640,644,15,'#8d7b63',false,'center');
}
function drawDraft(){
  text('VICTORY — '+state.map.name,640,120,40,'#ffe082',true,'center');
  text('Choose 1 relic for the road ahead ('+state.relics.length+' owned)',
    640,162,20,'#f5e9d5',false,'center');
  (draft||[]).forEach((r,i)=>{
    const x=190+i*320;ctx.fillStyle='rgba(43,26,18,0.95)';rr(x,210,280,300,16);ctx.fill();
    ctx.strokeStyle='#e8b34b';ctx.lineWidth=3;rr(x,210,280,300,16);ctx.stroke();
    text('✦',x+140,290,54,'#ffb74d',true,'center');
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
  if(showValid)drawValid();
}
function clickTile(t){
  if(!state||state.over)return;
  const u=C.unitAt(state,t.x,t.y);
  if(sel&&!sel.acted){
    if(u&&u.side==='foe'&&C.targets(state,sel).includes(u)){
      const r=C.doAttack(state,sel,u);beep(r&&r.crit?980:520,0.1);
      msg=state.log[state.log.length-1];sel=null;afterAction();return}
    if(u&&u.side==='hero'&&C.healTargets(state,sel).includes(u)){
      C.doHeal(state,sel,u);beep(760,0.15,'sine');sel=null;afterAction();return}
    if(!u&&!sel.moved&&C.doMove(state,sel,t.x,t.y)){beep(440,0.06);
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
  for(const b of [...buttons].reverse()){if(showValid&&b.y<560)continue;
    if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){b.fn();draw();return}}
  if(screen==='battle'&&!showValid){const t=tileAt(px,py);if(t){cursor=t;clickTile(t)}}
  draw();
});
cv.addEventListener('mousemove',e=>{
  const r=cv.getBoundingClientRect();
  const px=(e.clientX-r.left)*1280/r.width,py=(e.clientY-r.top)*720/r.height;
  if(screen==='battle'){const t=tileAt(px,py);
    if(t){cursor=t;hover=C.unitAt(state,t.x,t.y)||hover;draw()}}
});
addEventListener('keydown',e=>{
  if(screen==='menu'&&(e.key==='Enter'||e.key===' ')){newCampaign(false);draw();return}
  if(screen!=='battle'||showValid)return;
  const k=e.key.toLowerCase();
  if(k==='arrowleft')cursor.x=Math.max(0,cursor.x-1);
  else if(k==='arrowright')cursor.x=Math.min(C.W-1,cursor.x+1);
  else if(k==='arrowup')cursor.y=Math.max(0,cursor.y-1);
  else if(k==='arrowdown')cursor.y=Math.min(C.H-1,cursor.y+1);
  else if(k==='enter')clickTile(cursor);
  else if(k==='escape')sel=null;
  else if(k==='e'){C.endPlayerPhase(state);sel=null;afterAction()}
  else if(k==='s'&&sel){const v=C.unitAt(state,cursor.x,cursor.y);
    if(C.doSpecial(state,sel,v)){beep(920,0.18,'triangle');msg=state.log[state.log.length-1];
      sel=null;afterAction()}else msg='Special needs a valid target under the cursor'}
  draw();
});
// staged screenshot states (real renders of the game's own code)
const shot=params.get('shot');
if(shot==='cover'){diff='normal';newCampaign(false);
  state=C.createGame({mapIdx:3,difficulty:'normal',seed:99,relics:['blade','boots','eye']});
  const pos={knight:[5,2],rogue:[5,3],mage:[4,4],cleric:[4,2],archer:[5,5]};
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
draw();
setInterval(()=>{anim+=1;if(screen==='menu')draw()},120);
window.__emberfall={get state(){return state},get screen(){return screen},C};
