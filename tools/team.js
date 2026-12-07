const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
function inst(){const sb={};sb.window=sb;vm.createContext(sb);
  vm.runInContext(`${stubSrc}
  const mkEl=()=>stub();const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=(f)=>0;window.performance={now:()=>0};window.Math=Math;`,sb);
  vm.runInContext(game,sb);return sb.__g;}
const g=inst();const {G}=g;
let wrap=(name)=>{const f=g[name];};
const SWEET=0.78;
const stats={games:0,steps:0,passes:0,alley:0,ints:0,errs:0,scores:[],ctlSwitch:0,maxStall:0};
// count events by wrapping toast through outQ? use G.net='host' trick: toast pushes to outQ when host
for(const diff of ['normal','hard','insane']){
 for(let gm=0;gm<4;gm++){
  G.mode='2v2';G.diff=diff;G.target=11;g.newGame();G.net='host';
  let lastME=g.ME,stall=0,lastScore='',wasP=false;
  for(let i=0;i<60*600&&G.state==='playing';i++){
    const P=g.PL,me=P[g.ME];
    for(const k of ['KeyW','KeyA','KeyS','KeyD'])g.keys[k]=false;
    if(G.pause<=0){
      if(me.hasBall){
        const dh=Math.hypot(me.x,me.z+5.9);
        if(!G.cleared){if(dh<7.3)g.keys.KeyS=true;}
        else{ if(Math.random()<.01)g.passOrSwitch(); else if(!me.shootPhase&&Math.random()<.03)g.pressA(); }
        if(me.shootPhase==='charge'&&me.charge>=SWEET)g.releaseA();
      }else if(G.off!==0){ const h=P[g.ball?0:0]; if(Math.random()<.003)g.passOrSwitch();
        const bh=g.ball.mode==='held'?P[g.ball.holder]:null;
        if(bh){const tx=bh.x,tz=bh.z-1.1;if(tx>me.x+.3)g.keys.KeyD=true;if(tx<me.x-.3)g.keys.KeyA=true;if(tz>me.z+.3)g.keys.KeyS=true;if(tz<me.z-.3)g.keys.KeyW=true;}
      }else{ if(Math.random()<.004)g.passOrSwitch(); }
    }
    try{g.step(1/60);}catch(e){stats.errs++;if(stats.errs<4)console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));}
    if(g.ME!==lastME){stats.ctlSwitch++;lastME=g.ME;}
    for(const e of g.outQ.splice(0)){if(e.k!=='t')continue;
      if(/앨리웁|ALLEY/.test(e.txt)&&/ALLEY|AI 앨리웁/.test(e.txt))stats.alley++;
      if(/패스 가로채기|패스 끊겼다/.test(e.txt))stats.ints++;}
    const pm=g.ball.mode==='pass';if(pm&&!wasP){stats.passes++;if(g.ball.P.lob)stats.lobs=(stats.lobs||0)+1;}wasP=pm;
    const sc=G.score.join(':');if(sc===lastScore)stall++;else{stall=0;lastScore=sc;}stats.maxStall=Math.max(stats.maxStall,stall);
    stats.steps++;
  }
  stats.games++;stats.scores.push(diff+' '+G.score.join(':')+' '+G.state);
 }
}
G.net=null;
console.log(JSON.stringify(stats,null,0));
// 4명 위치 유효성
const P=g.PL;console.log('players',P.length,P.map(p=>p.x.toFixed(1)+','+p.z.toFixed(1)).join(' '),'nan?',P.some(p=>isNaN(p.x)||isNaN(p.z)));
// 1대1 모드로 복귀 확인
G.mode='ai';g.newGame();console.log('back to 1v1: P len',g.PL.length,'n4',G.n4);
