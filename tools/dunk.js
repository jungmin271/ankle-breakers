const fs=require('fs');
eval(fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0]);
const {G,P,ball,step,newGame,useSkill}=window.__g;
let made=0,blk=0,other=0,skip=0,fail=0;
for(let r=0;r<200;r++){
  newGame();for(let i=0;i<60;i++)step(1/60);
  P[0].x=1;P[0].z=-3;P[1].x=-3;P[1].z=2;
  const s0=G.score[0];
  if(!P[0].hasBall){skip++;continue;}   // 1초 안에 공을 뺏긴 판은 건너뜀
  const ok=useSkill(P[0],'dunk');
  if(!ok){fail++;continue;}
  for(let i=0;i<120;i++)step(1/60);
  if(G.score[0]>s0)made++;else other++;
}
console.log('dunk made',made,'other',other,'skip',skip,'fail',fail,'state',G.state);
