// 레그스루 상체 기울기: 좌/우로 레그스루할 때 머리가 이동 방향 쪽으로 기우는지(우리 팀·상대 팀 둘 다)
const fs=require('fs');const src=fs.readFileSync('/tmp/t/pose.js','utf8');
const pre=src.split('const shots=[];')[0];
eval(pre+`
function wpos(o){const ch=[];let q=o;while(q){ch.unshift(q);q=q.parent;}let M=I();for(const x of ch)M=mul(M,local(x));return [M[12],M[13],M[14]];}
let bad=0;
for(const pi of [0,1])for(const dir of [1,-1]){
  G.mode='ai';g.newGame();G.pause=0;G.phase='play';const p=P_(pi);
  for(const q of g.PL){q.hasBall=false;}p.hasBall=true;b.mode='held';b.holder=pi;G.off=pi;G.cleared=true;G.possT=5;p.x=0;p.z=2;p.ang=pi?0:Math.PI;
  for(let i=0;i<30;i++){g.step(1/60);G.pause=0;p.x=0;p.z=2;g.render(1/60);}
  const rx=Math.cos(p.ang),rz=-Math.sin(p.ang);
  p.cd.leg=0;const okS=g.useSkill(p,'leg',rx*dir,rz*dir);if(!okS)console.log('skill fail',pi);let mx=0;
  for(let i=0;i<14;i++){g.step(1/60);G.pause=0;g.render(1/60);
    const h=wpos(p.head),o=[p.g.position.x,p.g.position.z];const lat=(h[0]-o[0])*rx+(h[2]-o[1])*rz;if(Math.abs(lat)>Math.abs(mx))mx=lat;}
  const ok=Math.sign(mx)===dir&&Math.abs(mx)>.05;if(!ok)bad++;
  console.log((ok?'OK  ':'FAIL')+' 선수'+pi+' 방향'+(dir>0?'오른쪽':'왼쪽')+' 머리 옆 이동 '+mx.toFixed(3)+'m legSide '+p.legSide);
}
console.log(bad?'불일치 '+bad:'레그스루 기울기 정상');
`.replace('P_(pi)','g.PL[pi]'));
