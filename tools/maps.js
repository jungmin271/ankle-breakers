const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {MAPS,applyMap,G,P,step,newGame,useSkill,SK,setChar,CHAR_IDS,evalBreak,keys,ball}=g;
for(const m of MAPS){applyMap(m.id);}
console.log('maps ok',MAPS.length,'chars',CHAR_IDS.join());
// all pairs x maps sim
const HZ=-5.9;
let sigU={};
for(const a of CHAR_IDS){for(let r=0;r<2;r++){
  G.diff='normal';newGame();setChar(P[0],a);
  for(let i=0;i<60*300&&G.state==='playing';i++){
    const h=P[0],o=P[1];
    keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;
    if(G.pause<=0){const tx=h.hasBall?0:o.x,tz=h.hasBall?HZ+3:o.z;
      if(tx>h.x+.2)keys.KeyD=true;if(tx<h.x-.2)keys.KeyA=true;if(tz>h.z+.2)keys.KeyS=true;if(tz<h.z-.2)keys.KeyW=true;
      if(i%30===0)for(const k of SK)if(useSkill(h,k))sigU[a+k]=1;
      if(h.hasBall&&Math.hypot(h.x,h.z-HZ)<3.4&&!h.shootPhase&&i%7==0)g.pressA();
      if(h.shootPhase==='charge'&&h.charge>.86)g.releaseA();}
    step(1/60);
    for(const p of P)if(!isFinite(p.x+p.z+p.y)){console.log('NaN',a);process.exit(1);}
  }
  if(G.state==='playing')console.log('timeout',a,P[1].ch.id);
}}
console.log('sig used by',CHAR_IDS.filter(a=>sigU[a+'sig']).join());
// AI char sigs: each AI char plays vs bot, count AI sig use
const cnt={};
for(const id of CHAR_IDS){
  G.diff='hard';newGame();setChar(P[1],id);P[1].cd.sig=0;
  const orig=P[1].cd;let used=0;let last=0;
  for(let i=0;i<60*120&&G.state==='playing';i++){
    const h=P[0];keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;
    if(P[1].hasBall){} 
    step(1/60);
    if(P[1].cd.sig>last+.5)used++;last=P[1].cd.sig;
  }
  cnt[id]=used;
}
console.log('AI sig uses in 120s idle-human',JSON.stringify(cnt));
// new-ability checks
newGame();G.state='playing';G.pause=0;
setChar(P[0],'vex');P[0].cd.sig=0;P[0].hasBall=true;G.off=0;G.cleared=true;ball.mode='held';ball.holder=0;P[0].x=0;P[0].z=0;P[1].x=3;
console.log('vex sig',useSkill(P[0],'sig'),'opp invT',P[1].invT);
setChar(P[0],'titan');P[0].cd.sig=0;P[0].hasBall=true;P[0].x=0;P[0].z=HZ+5.5;P[0].shootPhase=null;P[0].lastT=99;
console.log('titan before sig dunk ok?',useSkill(P[0],'dunk'));
P[0].shootPhase=null;P[0].cd.dunk=0;useSkill(P[0],'sig');console.log('slamT',P[0].slamT,'dunk ok',useSkill(P[0],'dunk'));
for(let i=0;i<60;i++)step(1/60);console.log('slam score',G.score.join(':'));
