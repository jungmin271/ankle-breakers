const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {G,P,ball,step,newGame,keys,pressA,releaseA,pressB,useSkill,SK}=g;
let used={};
let tally={toast:0};
const HZ=-5.9;
for(const diff of ['easy','normal','hard','insane']){
 let wins=0,N=6,tot=0;
 for(let r=0;r<N;r++){
  G.diff=diff;newGame();
  let heldA=false,shootT=0;
  for(let i=0;i<60*400&&G.state==='playing';i++){
    const h=P[0],a=P[1];
    // bot human: reset keys
    keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;
    if(G.pause<=0){
     if(h.hasBall){
       if(!G.cleared){ // go out
         const dx=h.x-0,dz=h.z-HZ,l=Math.hypot(dx,dz)||1;
         const tx=dx/l*7.8,tz=Math.max(dz/l,.35)*7.8+HZ;
         if(h.x<tx-.2)keys.KeyD=true;if(h.x>tx+.2)keys.KeyA=true;if(h.z<tz-.2)keys.KeyW=true;if(h.z>tz+.2)keys.KeyS=true;
       } else {
         // drive toward hoop then shoot
         const d=Math.hypot(h.x,h.z-HZ);
         if(d>3.2&&!h.shootPhase){ if(h.z>HZ+1.5)keys.KeyW=true; }
         if(!h.shootPhase&&h.fakeT<=0&&d<=3.3&&i%5==0){pressA();shootT=0;heldA=true;}
         if(h.shootPhase==='charge'&&heldA){ if(h.charge>=.86+ (Math.random()-.5)*.1){releaseA();heldA=false;} }
       }
     } else if(G.off===1){
       // defend: move toward AI, steal sometimes
       if(a.x>h.x+.2)keys.KeyD=true;if(a.x<h.x-.2)keys.KeyA=true;if(a.z>h.z+.2)keys.KeyS=true;if(a.z<h.z-.2)keys.KeyW=true;
       if(a.shootPhase==='charge'&&a.charge>.7&&Math.random()<.2)pressA();
       if(Math.hypot(a.x-h.x,a.z-h.z)<1.1&&Math.random()<.02)pressB();
     } else {
       // loose ball chase
       if(ball.x>h.x+.2)keys.KeyD=true;if(ball.x<h.x-.2)keys.KeyA=true;if(ball.z>h.z+.2)keys.KeyS=true;if(ball.z<h.z-.2)keys.KeyW=true;
     }
    }
    if(G.pause<=0&&i%20===0&&Math.random()<.5){const k=SK[Math.floor(Math.random()*5)];if(useSkill(h,k))used[k]=(used[k]||0)+1;}
    step(1/60);
    for(const p of [h,a]){ if(!isFinite(p.x+p.z+p.y)){console.log('NaN');process.exit(1);} }
    if(!isFinite(ball.x+ball.y+ball.z)){console.log('NaN ball');process.exit(1);}
  }
  tot+=G.score[0]-G.score[1];
  if(G.score[0]>G.score[1])wins++;
  if(G.state==='playing')console.log('timeout',G.score,G.phase,ball.mode);
 }
 console.log(diff,'bot wins',wins,'/',N,'avg diff',(tot/N).toFixed(1));
}

console.log('human skill uses',JSON.stringify(used));