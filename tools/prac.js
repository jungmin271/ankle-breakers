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
vm.runInContext(game,sb);const g=sb.__g,G=g.G;
G.mode='practice';g.newGame();G.net='host';
let steals=0,blocks=0,aiHeldLong=0,possTo1=0,ballMe=0,heldT=0;
const P=g.PL,me=P[0];
// 봇: 이동→아크 밖→슛, 가끔 스킬
for(let i=0;i<60*240;i++){
  for(const k in g.keys)g.keys[k]=false;
  if(G.pause<=0&&me.hasBall){const dh=Math.hypot(me.x,me.z+5.9);
    if(!G.cleared||dh<7.2){g.keys.KeyS=true;}
    else{const r=Math.random();
      if(r<.01)g.useSkill(me,'cross',Math.random()<.5?1:-1,-.3);else if(r<.02)g.useSkill(me,'step');else if(r<.025)g.useSkill(me,'leg',1,-.3);
      else if(r<.03){g.keys.KeyW=true;}else if(!me.shootPhase&&r<.06)g.pressA();}
    if(me.shootPhase==='charge'&&me.charge>=.78)g.releaseA();}
  else if(G.pause<=0&&g.ball.mode==='loose'){g.keys.KeyW=g.ball.z<me.z;g.keys.KeyS=g.ball.z>me.z;g.keys.KeyA=g.ball.x<me.x;g.keys.KeyD=g.ball.x>me.x;}
  g.step(1/60);
  for(const e of g.outQ.splice(0)){if(e.k!=='t')continue;if(/스틸당했다/.test(e.txt))steals++;if(/블록당했다|덩크 막혔다/.test(e.txt))blocks++;}
  if(g.ball.mode==='held'&&g.ball.holder===1){heldT+=1/60;if(heldT>1)aiHeldLong++;}else heldT=0;
}
console.log('practice: AI steals',steals,'AI blocks',blocks,'AI held >1s frames',aiHeldLong,'score',G.score.join(':'),'shotclock',G.sc,'tasks',Object.keys(g.prac||{}).join(','));
// 일시정지: G.paused 면 루프가 step을 안 부르는지 → togglePause 상태만 확인
G.state='playing';g.togglePause(true);console.log('paused',G.paused);g.togglePause(false);console.log('resumed',!G.paused);
G.mode='net';g.togglePause(true);console.log('online pause keeps running',G.paused===false);g.togglePause(false);
G.mode='ai';g.newGame();console.log('after practice target',G.target,'prac hidden ok');
