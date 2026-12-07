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
const res={};const ok=(k,v)=>{res[k]=res[k]||[0,0];res[k][v?0:1]++;};
function setup(){G.mode='2v2';G.diff='normal';g.newGame();G.pause=0;G.phase='play';for(const k in g.keys)g.keys[k]=false;}
function run(n){for(let i=0;i<n;i++)g.step(1/60);}
for(let t=0;t<40;t++){
  // 1) AI 팀원이 실제로 골밑 컷을 하는지 (사람이 공 들고 가만히 있을 때)
  setup();{const P=g.PL;G.cleared=true;const h=P[g.ME],m=P[g.ME^2];let cut=false;
   for(let i=0;i<60*6;i++){h.vx=h.vz=0;g.step(1/60);if(!h.hasBall)break;if(Math.hypot(m.x-HX,m.z-HZ)<3)cut=true;}
   ok('AI mate cuts to rim within 6s',cut);}
  // 2) 수비 전환
  setup();G.off=1;const ball=g.ball;   // 상대 공격으로
  {const P=g.PL;const h=P[1];g.ball.mode='held';for(const p of P)p.hasBall=false;g.ball.holder=1;h.hasBall=true;
   const m0=g.ME;g.passOrSwitch();ok('switch on defense',g.ME===(m0^2)&&g.tm(g.ME)===0);}
  // 3) 사람이 골밑의 AI 팀원에게 패스 → 앨리웁 덩크
  setup();{const P=g.PL;G.cleared=true;const h=P[g.ME],m=P[g.ME^2];
   m.x=.7;m.z=HZ+1.5;m.vx=m.vz=0;P[m.i^1].x=4;P[m.i^1].z=0;h.x=0;h.z=1;
   G.net='host';g.outQ.length=0;g.passBall(h,true);const lob=g.ball.P&&g.ball.P.lob;let dunk=false,sc0=G.score[0];
   for(let i=0;i<120;i++){g.step(1/60);if(m.shootPhase==='dunk')dunk=true;}
   if(!dunk)console.log('FAIL alley:',g.outQ.filter(e=>e.k==='t').map(e=>e.txt).slice(0,4).join(','),'lob',lob,'ball',g.ball.mode,'holder',g.ball.holder,'m',m.i,'ME',g.ME,'G.pause',G.pause.toFixed(2),'phase',G.phase,'state',G.state,'m pos',m.x.toFixed(1),m.z.toFixed(1));
   ok('pass to rim → lob',!!lob);ok('lob → alley dunk',dunk);ok('control → dunker',g.ME===m.i||G.phase==='scored');ok('alley scores (blocks possible)',G.score[0]>sc0);}
  // 4) 패스 받은 사람이 조작됨 / 사람이 패스하면 조작이 팀원으로
  setup();{const P=g.PL;const h=P[g.ME];if(h.hasBall){const tgt=g.ME^2;g.passBall(h,true);run(60);ok('control follows pass',g.ball.mode!=='held'||g.tm(g.ball.holder)!==0||g.ME===g.ball.holder);}}
  // 5) 1대1에서 E 눌러도 아무 일 없음
  G.mode='ai';g.newGame();G.pause=0;const b0=g.ball.mode;g.passOrSwitch();ok('E ignored in 1v1',g.ball.mode===b0&&g.PL.length===2);
}
console.log(JSON.stringify(res));
