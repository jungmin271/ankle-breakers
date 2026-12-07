const fs=require('fs');
let src=fs.readFileSync('/tmp/t/pose.js','utf8');
const head=src.split("const ids=g.CHAR_IDS;")[0];
const tail=`
const ball=b;const p=P[0];g.setChar(p,"jet");G.net="host";
const out=[];
for(const mv of ['cross','leg','spin','step','dash']){
  G.mode='practice';g.newGame();G.net='host';G.pause=0;G.phase='play';
  p.x=0;p.z=2;p.ang=0;p.vx=p.vz=0;p.y=0;p.hasBall=true;ball.mode='held';ball.holder=0;
  for(const k in g.keys)g.keys[k]=false;
  settle(30);
  p.cd[mv]=0;p.lastT=99;g.useSkill(p,mv,1,-.3);
  let snapped=false;
  for(let i=0;i<40;i++){g.step(1/60);G.pause=0;g.render(1/60);
    if(!snapped&&p.drMv===mv&&p.drMvT>.45){snap(mv+' 기술중',p);snapped=true;}}
  if(!snapped)snap(mv+' 기술중(없음)',p);
}
fs.writeFileSync('/tmp/pose.json',JSON.stringify(shots));console.log('shots',shots.length);
`;
fs.writeFileSync('/tmp/t/skillpose_run.js',head+tail);
