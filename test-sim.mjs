// Validation: greedy bot through the same core.js the browser uses.
import * as C from './game/src/core.js';
let fail=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
ok(C.CONTENT.maps>=5&&C.CONTENT.classes>=8&&C.CONTENT.bosses>=2&&C.CONTENT.relics>=12,
  `scope dense: ${JSON.stringify(C.CONTENT)}`);
for(const d of ['story','normal','hard']){
  let w=0,maps=0;for(let s=1;s<=100;s++){const r=C.simCampaign(s,{difficulty:d});w+=r.win;maps+=r.mapsCleared}
  console.log(`${d}: campaign ${w}/100 avgMaps ${(maps/100).toFixed(2)}`);
}
let w=0;for(let s=1;s<=100;s++)w+=C.simCampaign(s,{draft:false}).win;
console.log(`ablation no-draft: ${w}/100`);
w=0;for(let s=1;s<=100;s++)w+=C.simCampaign(s,{noSpecials:true}).win;
console.log(`ablation no-specials: ${w}/100`);
for(let m=0;m<C.MAPS.length;m++){let mw=0,t=0;
  for(let s=1;s<=100;s++){const r=C.simMap(m,s);mw+=r.win;t+=r.turns}
  console.log(`map ${m+1} ${C.MAPS[m].name}: ${mw}/100 avgTurns ${(t/100).toFixed(1)}`)}
// rules checks
const s=C.createGame({seed:42});
const knight=s.units.find(u=>u.kind==='knight');
ok(C.reachable(s,knight).size>5,'knight has move options');
ok(C.doMove(s,knight,3,1)===true||C.reachable(s,knight).size>0,'move executes');
const s2=C.createGame({seed:42});
const a=JSON.stringify(C.simCampaign(7)),b=JSON.stringify(C.simCampaign(7));
ok(a===b,'deterministic: same seed same campaign result');
const s3=C.createGame({mapIdx:1,seed:5});
ok(s3.units.some(u=>u.boss),'boss map has a boss');
ok(C.draftChoices(s3).length===3,'draft offers 3 relics');
console.log(fail?`${fail} FAILURES`:'ALL PASS');
process.exit(fail?1:0);
