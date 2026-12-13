// Emberfall Tactics core — pure deterministic logic shared by the browser
// game and the Node validation simulator (one copy of the rules).
export const W = 10, H = 7;
export const CLASSES = {
  knight:{name:'Knight',icon:'K',hp:46,atk:12,def:5,move:4,range:[1,1],color:'#e8b34b',special:'Shield Wall',desc:'Melee wall. Special: +6 DEF to allies nearby.'},
  archer:{name:'Archer',icon:'A',hp:34,atk:11,def:2,move:5,range:[2,3],color:'#7fd069',special:'Rain of Arrows',desc:'Range 2-3. Special: hits every enemy in range.'},
  mage:{name:'Mage',icon:'M',hp:32,atk:14,def:1,move:4,range:[1,2],color:'#b388ff',special:'Ember Nova',desc:'Splash damage. Special: big blast around a target.'},
  cleric:{name:'Cleric',icon:'C',hp:36,atk:8,def:3,move:4,range:[1,2],color:'#fff3b0',special:'Dawn Prayer',desc:'Heals allies. Special: heal the whole party.'},
  rogue:{name:'Rogue',icon:'R',hp:36,atk:13,def:2,move:6,range:[1,1],color:'#ff8fa3',special:'Shadow Step',desc:'Fast, high crit. Special: teleport behind a foe and strike.'},
  paladin:{name:'Paladin',icon:'P',hp:44,atk:11,def:4,move:4,range:[1,1],color:'#ffb300',special:'Radiant Smite',desc:'Holy rook. Special: smite a foe, heal nearby allies.'},
  lancer:{name:'Lancer',icon:'L',hp:38,atk:12,def:3,move:6,range:[1,2],color:'#4fc3f7',special:'Piercing Charge',desc:'Spear reach 1-2. Special: pierce a foe and the one behind.'},
  druid:{name:'Druid',icon:'D',hp:34,atk:10,def:2,move:4,range:[1,2],color:'#aed581',healer:true,special:'Thorn Grove',desc:'Heals allies. Special: heal + DEF for the party.'},
};
export const ENEMIES = {
  grunt:{name:'Ash Grunt',icon:'g',hp:24,atk:9,def:2,move:4,range:[1,1],color:'#9aa3ad'},
  brute:{name:'Cinder Brute',icon:'b',hp:40,atk:12,def:4,move:3,range:[1,1],color:'#c96f4a'},
  slinger:{name:'Ember Slinger',icon:'s',hp:20,atk:10,def:1,move:4,range:[2,3],color:'#e0a458'},
  hexer:{name:'Hexer',icon:'h',hp:22,atk:12,def:1,move:4,range:[1,2],color:'#8e6cc8'},
  rider:{name:'Ash Rider',icon:'r',hp:28,atk:11,def:3,move:6,range:[1,1],color:'#6c8ebf'},
  acolyte:{name:'Pyre Acolyte',icon:'a',hp:24,atk:8,def:2,move:4,range:[1,2],color:'#d9c27a',healer:true},
};
export const BOSSES = {
  warlord:{name:'VARG THE WARLORD',icon:'V',hp:62,atk:12,def:5,move:4,range:[1,1],color:'#ff5252',boss:true},
  pyrequeen:{name:'PYRE QUEEN SABLE',icon:'Q',hp:56,atk:14,def:3,move:4,range:[1,3],color:'#ff4081',boss:true},
  emberking:{name:'THE EMBER KING',icon:'E',hp:76,atk:14,def:6,move:4,range:[1,2],color:'#ff9100',boss:true},
};
export const RELICS = [
  {id:'blade',name:'Ember Blade',desc:'+2 ATK to all heroes',apply:s=>s.mods.atk+=2},
  {id:'aegis',name:'Aegis Charm',desc:'+2 DEF to all heroes',apply:s=>s.mods.def+=2},
  {id:'boots',name:'Wind Boots',desc:'+1 MOVE to all heroes',apply:s=>s.mods.move+=1},
  {id:'heart',name:'Phoenix Heart',desc:'+8 max HP, heal 8',apply:s=>{s.mods.hp+=8;healParty(s,8)}},
  {id:'eye',name:'Hawk Eye',desc:'+15% crit chance',apply:s=>s.mods.crit+=15},
  {id:'fang',name:'Vampire Fang',desc:'Heal 2 HP on every kill',apply:s=>s.mods.lifesteal+=2},
  {id:'thorn',name:'Thorn Mail',desc:'Attackers take 3 damage back',apply:s=>s.mods.thorns+=3},
  {id:'banner',name:'War Banner',desc:'+1 ATK and +1 DEF',apply:s=>{s.mods.atk+=1;s.mods.def+=1}},
  {id:'lens',name:'Far Lens',desc:'Ranged heroes +1 max range',apply:s=>s.mods.range+=1},
  {id:'tome',name:'Ash Tome',desc:'Specials recharge 1 turn faster',apply:s=>s.mods.cd-=1},
  {id:'flask',name:'Ember Flask',desc:'Attacks burn: 3 damage next turn',apply:s=>s.mods.burn+=3},
  {id:'shield',name:'Dawn Shield',desc:'Party starts each map shielded (6)',apply:s=>s.mods.shield+=6},
  {id:'coin',name:'Lucky Coin',desc:'+10% crit, +1 ATK',apply:s=>{s.mods.crit+=10;s.mods.atk+=1}},
  {id:'root',name:'Iron Root',desc:'Forest/fort DEF bonus doubled',apply:s=>s.mods.terrainDef+=2},
  {id:'storm',name:'Storm Sigil',desc:'Mage splash +4 damage',apply:s=>s.mods.splash+=4},
  {id:'veil',name:'Shadow Veil',desc:'Rogue +4 ATK, +20% crit',apply:s=>{s.mods.rogueAtk+=4;s.mods.crit+=20}},
  {id:'chalice',name:'Sun Chalice',desc:'Cleric healing +6',apply:s=>s.mods.heal+=6},
  {id:'crown',name:'Broken Crown',desc:'+3 ATK, -1 DEF (glass cannon)',apply:s=>{s.mods.atk+=3;s.mods.def-=1}},
];
const T = {'.':{name:'Plain',cost:1,def:0},'F':{name:'Forest',cost:2,def:2},'M':{name:'Mountain',cost:3,def:2},'W':{name:'River',cost:99,def:0},'B':{name:'Bridge',cost:1,def:0},'T':{name:'Fort',cost:1,def:3,heal:4},'L':{name:'Lava',cost:2,def:0,hurt:4}};
export const TERRAIN = T;
export const MAPS = [
 {name:'1 · Ashen Ford',goal:'Rout the enemy',rows:['..........','.FF....FF.','..F.WW.F..','....BB....','..F.WW.F..','.FF....FF.','..........'],
  foes:[['grunt',8,1],['grunt',8,5],['slinger',9,3],['rider',7,3],['brute',8,3],['hexer',9,1],['acolyte',9,5]]},
 {name:'2 · Varg\'s Toll',goal:'Defeat VARG THE WARLORD',rows:['.F..MM..F.','....MM....','..F....F..','.T..FF..T.','..F....F..','....MM....','.F..MM..F.'],
  foes:[['warlord',8,3],['grunt',7,1],['grunt',7,5],['slinger',9,1],['acolyte',9,5],['brute',7,3],['rider',8,5],['hexer',9,3]]},
 {name:'3 · The Burning Bridge',goal:'Rout the enemy',rows:['..F.WW.F..','....WW....','.FF.WW.FF.','....BB....','.FF.WW.FF.','....WW....','..F.WW.F..'],
  foes:[['brute',8,3],['hexer',9,1],['hexer',9,5],['rider',7,2],['rider',7,4],['slinger',9,3],['grunt',7,3],['grunt',8,5],['acolyte',9,0]]},
 {name:'4 · Court of the Pyre Queen',goal:'Defeat PYRE QUEEN SABLE',rows:['.LL....LL.','..F.TT.F..','....FF....','.F......F.','....FF....','..F.TT.F..','.LL....LL.'],
  foes:[['pyrequeen',8,3],['hexer',7,1],['hexer',7,5],['brute',6,3],['acolyte',9,2],['acolyte',9,4],['rider',6,1],['rider',6,5],['grunt',7,3]]},
 {name:'5 · Emberfall Pass',goal:'Rout the enemy',rows:['MM..FF..MM','M....TT...','..F....F..','....LL....','..F....F..','...TT....M','MM..FF..MM'],
  foes:[['brute',8,1],['brute',8,5],['rider',7,3],['slinger',9,2],['slinger',9,4],['hexer',9,3],['grunt',6,3],['acolyte',9,1],['acolyte',9,5]]},
 {name:'6 · Throne of the Ember King',goal:'Defeat THE EMBER KING',rows:['.L..TT..L.','..F....F..','.F..LL..F.','....LL....','.F..LL..F.','..F....F..','.L..TT..L.'],
  foes:[['emberking',8,3],['brute',7,1],['hexer',7,5],['brute',6,2],['rider',6,4],['acolyte',9,3],['grunt',8,1],['grunt',8,5],['slinger',9,1]]},
];
export const DIFFS = {story:{name:'Story',mult:1.0},normal:{name:'Normal',mult:1.18},hard:{name:'Hard',mult:1.22}};
function rng(s){s.rng=(s.rng*1664525+1013904223)>>>0;return s.rng/4294967296}
function healParty(s,n){for(const u of s.units)if(u.side==='hero'&&u.hp>0)u.hp=Math.min(u.maxHp,u.hp+n)}
let uid=1;
function mkUnit(kind,x,y,side,s){
  const base=CLASSES[kind]||ENEMIES[kind]||BOSSES[kind];
  const mult=side==='foe'?DIFFS[s.difficulty].mult*(s.endless?1+s.wave*0.08:1):1;
  const hp=Math.round(base.hp*mult)+(side==='hero'?s.mods.hp:0);
  return {id:uid++,kind,x,y,side,name:base.name,icon:base.icon,color:base.color,
    hp,maxHp:hp,atk:Math.round(base.atk*mult),def:base.def,move:base.move,
    range:[...base.range],boss:!!base.boss,healer:!!base.healer,
    acted:false,moved:false,cd:0,shield:side==='hero'?s.mods.shield:0,burn:0,buffDef:0};
}
export function createGame(opts={}){
  const s={mapIdx:opts.mapIdx||0,difficulty:opts.difficulty||'normal',seed:opts.seed||1,
    rng:(opts.seed||1)>>>0,turn:1,phase:'player',units:[],log:[],over:null,
    endless:!!opts.endless,wave:opts.wave||1,mods:{atk:0,def:0,move:0,hp:0,crit:5,lifesteal:0,
    thorns:0,range:0,cd:0,burn:0,shield:0,terrainDef:0,splash:0,rogueAtk:0,heal:0},
    relics:[],noTerrain:!!opts.noTerrain,noSpecials:!!opts.noSpecials};
  for(const id of (opts.relics||[])) addRelic(s,id,true);
  const map=MAPS[s.mapIdx%MAPS.length];
  s.map=map; s.rows=map.rows;
  const spots=[[1,1],[1,5],[0,3],[1,3],[0,1],[0,5],[1,2],[1,4]];
  ['knight','archer','mage','cleric','rogue','paladin','lancer','druid'].forEach((k,i)=>s.units.push(mkUnit(k,spots[i][0],spots[i][1],'hero',s)));
  let foes=map.foes;
  if(s.endless){foes=[];const kinds=Object.keys(ENEMIES);const used=new Set();
    if(s.wave%3===0){foes.push([Object.keys(BOSSES)[s.wave/3%3|0],8,3]);used.add('8,3')}
    for(let i=0;i<Math.min(4+s.wave,9);i++){let x,y,tries=0;
      do{x=7+Math.floor(rng(s)*3);y=Math.floor(rng(s)*H)}while(used.has(x+','+y)&&++tries<20);
      if(used.has(x+','+y))continue;used.add(x+','+y);
      foes.push([kinds[Math.floor(rng(s)*kinds.length)],x,y])}}
  for(const [k,x,y] of foes){ if(unitAt(s,x,y))continue; s.units.push(mkUnit(k,x,y,'foe',s)); }
  s.log.push(map.name+' — '+map.goal);
  return s;
}
export function addRelic(s,id,silent){const r=RELICS.find(r=>r.id===id);if(!r||s.relics.includes(id))return false;
  s.relics.push(id);r.apply(s);if(!silent)s.log.push('Relic gained: '+r.name);return true}
export function draftChoices(s){const pool=RELICS.filter(r=>!s.relics.includes(r.id));const out=[];
  while(out.length<3&&pool.length){out.push(pool.splice(Math.floor(rng(s)*pool.length),1)[0])}return out}
export const tile=(s,x,y)=>(x<0||y<0||x>=W||y>=H)?null:s.rows[y][x];
export const unitAt=(s,x,y)=>s.units.find(u=>u.hp>0&&u.x===x&&u.y===y);
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function effMove(s,u){return u.move+(u.side==='hero'?s.mods.move:0)}
export function effRange(s,u){const r=[...u.range];
  if(u.side==='hero'&&['archer','mage','cleric','lancer','druid'].includes(u.kind))r[1]+=s.mods.range;
  if(u.kind==='archer'&&tile(s,u.x,u.y)==='M')r[1]+=1; return r}
export function effAtk(s,u){return u.atk+(u.side==='hero'?s.mods.atk+(u.kind==='rogue'?s.mods.rogueAtk:0):0)}
export function effDef(s,u){let d=u.def+u.buffDef+(u.side==='hero'?s.mods.def:0);
  if(!s.noTerrain)d+=T[tile(s,u.x,u.y)].def+(u.side==='hero'&&T[tile(s,u.x,u.y)].def>0?s.mods.terrainDef:0);
  return d}
export function reachable(s,u){
  const seen=new Map([[u.x+','+u.y,0]]),q=[[u.x,u.y,0]],out=new Map();
  while(q.length){const [x,y,c]=q.shift();
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,t=tile(s,nx,ny);
      if(!t)continue;const cost=s.noTerrain?1:T[t].cost;if(cost>50)continue;
      const nc=c+cost;if(nc>effMove(s,u))continue;
      const occ=unitAt(s,nx,ny);if(occ&&occ.side!==u.side)continue;
      const key=nx+','+ny;if(seen.has(key)&&seen.get(key)<=nc)continue;
      seen.set(key,nc);q.push([nx,ny,nc]);if(!occ)out.set(key,{x:nx,y:ny,cost:nc});}}
  return out;
}
export function targets(s,u){const [lo,hi]=effRange(s,u);
  return s.units.filter(v=>v.hp>0&&v.side!==u.side&&dist(u,v)>=lo&&dist(u,v)<=hi)}
export function healTargets(s,u){if(u.kind!=='cleric'&&u.kind!=='druid'&&!u.healer)return[];
  const [lo,hi]=effRange(s,u);
  return s.units.filter(v=>v.hp>0&&v.side===u.side&&v.hp<v.maxHp&&dist(u,v)<=hi)}
export function forecast(s,u,v){const base=Math.max(1,effAtk(s,u)-effDef(s,v));
  const crit=u.side==='hero'?s.mods.crit+(u.kind==='rogue'?15:0):5;
  return {dmg:base,critDmg:Math.round(base*1.5),crit,lethal:base>=v.hp+v.shield}}
function hurt(s,v,dmg,src){
  if(v.shield>0){const ab=Math.min(v.shield,dmg);v.shield-=ab;dmg-=ab}
  v.hp-=dmg;
  if(v.hp<=0){v.hp=0;s.log.push(v.name+' falls!');
    if(src&&src.side==='hero'&&s.mods.lifesteal)src.hp=Math.min(src.maxHp,src.hp+s.mods.lifesteal);}
  return dmg;
}
export function doMove(s,u,x,y){if(u.moved||u.acted)return false;
  if(!reachable(s,u).has(x+','+y))return false;u.x=x;u.y=y;u.moved=true;return true}
export function doAttack(s,u,v){
  if(u.acted||!targets(s,u).includes(v))return null;
  const f=forecast(s,u,v);const crit=rng(s)*100<f.crit;
  const dealt=hurt(s,v,crit?f.critDmg:f.dmg,u);
  s.log.push(u.name+' hits '+v.name+' for '+dealt+(crit?' CRIT!':''));
  if(u.side==='hero'&&s.mods.burn&&v.hp>0)v.burn=s.mods.burn;
  if(u.kind==='mage'){for(const w of s.units)if(w.hp>0&&w.side!==u.side&&w!==v&&dist(v,w)===1){
    hurt(s,w,3+(u.side==='hero'?s.mods.splash:0),u);s.log.push('Splash hits '+w.name)}}
  if(v.hp>0&&v.side==='hero'&&s.mods.thorns)hurt(s,u,s.mods.thorns,v);
  // counterattack if defender in range
  if(v.hp>0&&targets(s,v).includes(u)){const cf=forecast(s,v,u);
    hurt(s,u,Math.max(1,Math.round(cf.dmg/2)),v);s.log.push(v.name+' counters!')}
  u.acted=true;checkEnd(s);return {dealt,crit};
}
export function doHeal(s,u,v){if(u.acted||!healTargets(s,u).includes(v))return false;
  const n=Math.min(12+(u.side==='hero'?s.mods.heal:0),v.maxHp-v.hp);v.hp+=n;
  s.log.push(u.name+' heals '+v.name+' +'+n);u.acted=true;return true}
export function doSpecial(s,u,v){
  if(s.noSpecials||u.acted||u.cd>0)return false;
  const cdMax=Math.max(1,3+(u.side==='hero'?s.mods.cd:0));
  if(u.kind==='knight'){for(const a of s.units)if(a.hp>0&&a.side===u.side&&dist(u,a)<=2)a.buffDef+=6;
    s.log.push('Shield Wall! Party +6 DEF')}
  else if(u.kind==='archer'){const ts=targets(s,u);if(!ts.length)return false;
    for(const t of ts)hurt(s,t,Math.max(1,effAtk(s,u)-effDef(s,t)),u);
    s.log.push('Rain of Arrows hits '+ts.length+' foes')}
  else if(u.kind==='mage'){if(!v||!targets(s,u).includes(v))return false;
    for(const t of s.units)if(t.hp>0&&t.side!==u.side&&dist(v,t)<=1)
      hurt(s,t,Math.max(1,effAtk(s,u)+4-effDef(s,t)),u);
    s.log.push('Ember Nova!')}
  else if(u.kind==='cleric'){healParty(s,14+s.mods.heal);s.log.push('Dawn Prayer heals the party')}
  else if(u.kind==='rogue'){if(!v||v.hp<=0||v.side===u.side||dist(u,v)>4)return false;
    const spots=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[v.x+dx,v.y+dy])
      .filter(([x,y])=>tile(s,x,y)&&T[tile(s,x,y)].cost<50&&!unitAt(s,x,y));
    if(!spots.length)return false;[u.x,u.y]=spots[0];u.moved=true;
    hurt(s,v,Math.max(1,effAtk(s,u)+5-effDef(s,v)),u);s.log.push('Shadow Step strike!')}
  else if(u.kind==='paladin'){if(!v||!targets(s,u).includes(v))return false;
    hurt(s,v,Math.max(1,effAtk(s,u)+4-effDef(s,v)),u);
    for(const a of s.units)if(a.hp>0&&a.side===u.side&&dist(u,a)<=2)a.hp=Math.min(a.maxHp,a.hp+6);
    s.log.push('Radiant Smite! Allies healed')}
  else if(u.kind==='lancer'){if(!v||!targets(s,u).includes(v))return false;
    const dx=Math.sign(v.x-u.x),dy=Math.sign(v.y-u.y);
    hurt(s,v,Math.max(1,effAtk(s,u)+3-effDef(s,v)),u);
    const behind=unitAt(s,v.x+dx,v.y+dy);
    if(behind&&behind.side!==u.side)hurt(s,behind,Math.max(1,effAtk(s,u)-effDef(s,behind)),u);
    s.log.push('Piercing Charge!')}
  else if(u.kind==='druid'){healParty(s,8+s.mods.heal);
    for(const a of s.units)if(a.hp>0&&a.side===u.side)a.buffDef+=3;
    s.log.push('Thorn Grove! Party healed +3 DEF')}
  else return false;
  u.cd=cdMax;u.acted=true;checkEnd(s);return true;
}
export function checkEnd(s){
  if(s.over)return s.over;
  const foes=s.units.filter(u=>u.side==='foe'&&u.hp>0);
  const heroes=s.units.filter(u=>u.side==='hero'&&u.hp>0);
  const bossGoal=s.map.foes.some(([k])=>BOSSES[k])&&!s.endless;
  if(!heroes.length)s.over='defeat';
  else if(bossGoal&&!foes.some(u=>u.boss))s.over='victory';
  else if(!foes.length)s.over='victory';
  if(s.over)s.log.push(s.over==='victory'?'VICTORY on '+s.map.name:'DEFEAT');
  return s.over;
}
function aiAct(s,u){
  if(u.hp<=0||s.over)return;
  // heal first
  const ht=healTargets(s,u);if(ht.length){doHeal(s,u,ht.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]);return}
  let ts=targets(s,u);
  if(!ts.length){ // move toward nearest hero, best reachable tile
    const heroes=s.units.filter(v=>v.side==='hero'&&v.hp>0);
    if(!heroes.length)return;
    let best=null,bestScore=1e9;
    for(const t of reachable(s,u).values()){
      const d=Math.min(...heroes.map(h=>Math.abs(h.x-t.x)+Math.abs(h.y-t.y)));
      const defB=s.noTerrain?0:T[tile(s,t.x,t.y)].def;
      const [lo,hi]=effRange(s,u);
      const inRange=heroes.some(h=>{const dd=Math.abs(h.x-t.x)+Math.abs(h.y-t.y);return dd>=lo&&dd<=hi});
      const score=(inRange?-100:0)+d*10-defB; if(score<bestScore){bestScore=score;best=t}}
    if(best)doMove(s,u,best.x,best.y);
    ts=targets(s,u);
  }
  if(ts.length){ // focus lowest hp, prefer lethal
    ts.sort((a,b)=>(forecast(s,u,b).lethal-forecast(s,u,a).lethal)||a.hp-b.hp);
    doAttack(s,u,ts[0]);
  } else u.acted=true;
}
export function endPlayerPhase(s){
  if(s.over)return;
  for(const u of s.units)if(u.hp>0&&u.burn){hurt(s,u,u.burn,null);s.log.push(u.name+' burns for '+u.burn);u.burn=0}
  checkEnd(s);if(s.over)return;
  s.phase='enemy';
  for(const u of s.units.filter(u=>u.side==='foe')){u.acted=false;u.moved=false}
  for(const u of [...s.units.filter(u=>u.side==='foe')])aiAct(s,u);
  checkEnd(s);if(s.over)return;
  s.turn++;s.phase='player';
  for(const u of s.units){u.acted=false;u.moved=false;u.buffDef=0;if(u.cd>0)u.cd--;
    const t=T[tile(s,u.x,u.y)];
    if(u.hp>0&&t.heal)u.hp=Math.min(u.maxHp,u.hp+t.heal);
    if(u.hp>0&&t.hurt&&!s.noTerrain)hurt(s,u,t.hurt,null);}
  checkEnd(s);
}
// Greedy hero bot for validation sims (same rules as the player).
export function botHeroTurn(s){
  for(const u of s.units.filter(u=>u.side==='hero'&&u.hp>0)){
    if(s.over)break;
    const ht=healTargets(s,u);
    if(ht.length&&(u.kind==='cleric'||u.kind==='druid')){doHeal(s,u,ht[0]);continue}
    if(u.cd===0&&(u.kind==='archer'&&targets(s,u).length>=2)){doSpecial(s,u);continue}
    if(u.cd===0&&(u.kind==='cleric'||u.kind==='druid')&&s.units.some(v=>v.side==='hero'&&v.hp>0&&v.hp<v.maxHp*0.55)){doSpecial(s,u);continue}
    if(u.cd===0&&(u.kind==='paladin'||u.kind==='lancer')&&targets(s,u).length){doSpecial(s,u,targets(s,u)[0]);continue}
    let ts=targets(s,u);
    if(!ts.length){
      const foes=s.units.filter(v=>v.side==='foe'&&v.hp>0);if(!foes.length)break;
      let best=null,bs=1e9;
      for(const t of reachable(s,u).values()){
        const d=Math.min(...foes.map(f=>Math.abs(f.x-t.x)+Math.abs(f.y-t.y)));
        const inRange=foes.some(f=>{const dd=Math.abs(f.x-t.x)+Math.abs(f.y-t.y);
          const [lo,hi]=effRange(s,u);return dd>=lo&&dd<=hi});
        const score=(inRange?-100:0)+d*10-(s.noTerrain?0:T[tile(s,t.x,t.y)].def);
        if(score<bs){bs=score;best=t}}
      if(best)doMove(s,u,best.x,best.y);
      ts=targets(s,u);
    }
    if(ts.length){ts.sort((a,b)=>(b.boss-a.boss)||a.hp-b.hp);doAttack(s,u,ts[0])}
    else u.acted=true;
  }
  if(!s.over)endPlayerPhase(s);
}
export function simMap(mapIdx,seed,opts={}){
  const s=createGame({mapIdx,seed,difficulty:opts.difficulty||'normal',
    relics:opts.relics||[],noTerrain:opts.noTerrain,noSpecials:opts.noSpecials});
  let guard=0;
  while(!s.over&&guard++<60)botHeroTurn(s);
  return {win:s.over==='victory',turns:s.turn,
    heroesLeft:s.units.filter(u=>u.side==='hero'&&u.hp>0).length};
}
export function simCampaign(seed,opts={}){
  let relics=[];
  for(let m=0;m<MAPS.length;m++){
    const r=simMap(m,seed*97+m*13+7,{...opts,relics});
    if(!r.win)return {win:false,mapsCleared:m};
    if(opts.draft!==false&&m<MAPS.length-1){
      const s=createGame({mapIdx:m,seed:seed+m,relics});
      const c=draftChoices(s); if(c.length)relics=[...relics,c[0].id];
    }
  }
  return {win:true,mapsCleared:MAPS.length,relics};
}
export const CONTENT={maps:MAPS.length,classes:Object.keys(CLASSES).length,
  enemyTypes:Object.keys(ENEMIES).length,bosses:Object.keys(BOSSES).length,
  relics:RELICS.length,terrain:Object.keys(T).length};
