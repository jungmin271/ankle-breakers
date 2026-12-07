const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {G,P,ball,step,newGame,useSkill,SK,setChar,evalBreak}=g;
const HZ=-5.9;
console.log('SK',SK.join());
newGame();setChar(P[0],'jet');
const p=P[0],o=P[1];
function reset(){G.state='playing';G.pause=0;G.cleared=true;G.off=0;G.phase='ready';p.hasBall=true;ball.mode='held';ball.holder=0;
 p.x=0;p.z=0;p.vx=p.vz=0;p.dx=1;p.dz=0;o.x=1.8;o.z=0;o.vx=o.vz=0;o.freezeT=0;o.jumpT=o.landT=0;
 for(const q of P){for(const k in q.cd)q.cd[k]=0;q.lastT=99;q.lastK='';q.cbBoost=q.cbPerf=0;q.wm=0;q.shootPhase=null;q.fakeT=q.whiffT=q.stealT=0;}}
// leg->step combo
reset();console.log('leg',useSkill(p,'leg',0,1));for(let i=0;i<20;i++)step(1/60);
console.log('step',useSkill(p,'step',0,1),'cbBoost',p.cbBoost,'cbPerf',p.cbPerf,'openT',p.openT.toFixed(2));
// expiry
for(let i=0;i<60*4;i++)step(1/60);console.log('boost after 4s',p.cbBoost);
// too slow -> no combo
reset();useSkill(p,'leg',0,1);for(let i=0;i<90;i++)step(1/60);useSkill(p,'step',0,1);console.log('late step boost (0 expected)',p.cbBoost);
// double relax: defender moving slowly same side
reset();o.vz=1.2;useSkill(p,'cross',0,1);for(let i=0;i<10;i++)step(1/60);o.x=p.x+1.5;o.z=p.z;o.vz=1.2;o.vx=0;p.dx=0;p.dz=1;
console.log('double lastK',p.lastK,'combo break check',evalBreak(p,o,1,0,'cross',true),'normal',evalBreak(p,o,1,0,'cross',false));
// windmill
reset();p.x=0;p.z=HZ+2.5;o.x=4;o.z=2;useSkill(p,'cross',1,0);for(let i=0;i<8;i++)step(1/60);
console.log('dunk',useSkill(p,'dunk'),'wm',p.wm);
for(let i=0;i<60&&p.shootPhase;i++)step(1/60);console.log('after dunk wm reset',p.wm,'score',G.score.join(':'));
reset();p.z=HZ+2.5;useSkill(p,'dash',1,0);for(let i=0;i<8;i++)step(1/60);useSkill(p,'dunk');console.log('dash->dunk wm',p.wm);
// AI breaks human
reset();G.off=1;ball.holder=1;p.hasBall=false;o.hasBall=true;ball.mode='held';
const ai=o,h=p;ai.x=0;ai.z=0;ai.dx=1;ai.dz=0;h.x=1.5;h.z=0.0;h.vx=0;h.vz=-3.2;
console.log('AI evalBreak vs lunging human',evalBreak(ai,h,0,1,'cross'));
useSkill(ai,'cross',0,1);console.log('human freezeT after AI cross',h.freezeT);
// AI vs wandering human over many games: count freezes
let freezes=0,cb=0;const origToast=document&&0;
for(const diff of ['easy','normal','hard']){let fz=0;
 for(let r=0;r<3;r++){G.diff=diff;newGame();let prev=0;
  for(let i=0;i<60*300&&G.state==='playing';i++){
   const hh=P[0],a=P[1];
   const k=(c,v)=>{window.__g.keys[c]=v;};
   for(const c of ['KeyW','KeyA','KeyS','KeyD'])k(c,false);
   // defender human chases AI aggressively
   if(G.off===1){if(a.x>hh.x+.2)k('KeyD',1);if(a.x<hh.x-.2)k('KeyA',1);if(a.z>hh.z+.2)k('KeyS',1);if(a.z<hh.z-.2)k('KeyW',1);}
   else{const tx=0,tz=HZ+3;if(tx>hh.x+.2)k('KeyD',1);if(tx<hh.x-.2)k('KeyA',1);if(tz>hh.z+.2)k('KeyS',1);if(tz<hh.z-.2)k('KeyW',1);}
   step(1/60);
   if(hh.freezeT>0&&prev<=0)fz++;prev=hh.freezeT;
   if(!isFinite(hh.x+a.x))throw 'NaN';
  }}
 console.log(diff,'AI-induced human freezes in 3 games:',fz);}
