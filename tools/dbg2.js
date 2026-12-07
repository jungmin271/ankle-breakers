const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
const sb={};sb.window=sb;vm.createContext(sb);
vm.runInContext(`${stubSrc}
const mkEl=()=>stub();const els={};
window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
window.navigator={maxTouchPoints:0};
window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=(f)=>0;window.performance={now:()=>0};window.Math=Math;`,sb);
vm.runInContext(game,sb);const g=sb.__g,G=g.G,HX=0,HZ=-5.9;
const why={};
for(let t=0;t<100;t++){G.mode='2v2';G.diff='normal';g.newGame();G.pause=0;G.phase='play';G.net='host';
  const P=g.PL;G.cleared=true;const h=P[g.ME],m=P[g.ME^2];
  m.x=.7;m.z=HZ+1.5;m.vx=m.vz=0;P[m.i^1].x=4;P[m.i^1].z=0;h.x=0;h.z=1;
  g.passBall(h,true);let dunk=false,log=[];
  for(let i=0;i<60;i++){g.step(1/60);for(const e of g.outQ.splice(0))if(e.k==='t')log.push(e.txt);if(m.shootPhase==='dunk'){dunk=true;break;}if(g.ball.mode!=='pass')break;}
  if(!dunk){const k=g.ball.mode+'|'+(g.ball.mode==='held'?'holder team '+g.tm(g.ball.holder)+(g.ball.holder===m.i?' (mate caught, no dunk)':''):'')+'|'+log.join(',')+'|mate d2hoop '+Math.hypot(m.x-HX,m.z-HZ).toFixed(1)+' shootPhase '+m.shootPhase;why[k]=(why[k]||0)+1;}
}
console.log(why);
