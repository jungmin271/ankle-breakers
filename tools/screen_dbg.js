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
const R={set:0,hit:0,dodge:0,roll:0,req:0,tries:0,score:0};
for(let t=0;t<40;t++){
  G.mode='2v2';G.diff='normal';g.newGame();G.pause=0;G.phase='play';G.net='host';G.cleared=true;
  const P=g.PL,h=P[g.ME],m=P[g.ME^2],d=P[h.i^1];
  h.x=0;h.z=1.5;d.x=0;d.z=.6;m.x=4;m.z=-2;
  R.tries++;g.callScreen();if(g.AIS[m.i].ob==='screen')R.req++;
  let planted=false,hit=false,rolled=false;const trace=[];const sc0=G.score[0];
  for(let i=0;i<60*4;i++){
    for(const k in g.keys)g.keys[k]=false;
    if(planted&&!hit){ // 사람 핸들러: 스크린 반대쪽으로 돌파 → 수비가 따라오다 걸림
      if(m.x>h.x)g.keys.KeyA=true;else g.keys.KeyD=true;g.keys.KeyW=true;}
    g.step(1/60);
    if(m.screenT>0)planted=true;if(i%20===0)trace.push(g.AIS[m.i].ob+':'+m.x.toFixed(1)+','+m.z.toFixed(1));
    for(const e of g.outQ.splice(0)){if(e.k!=='t')continue;if(/스크린!/.test(e.txt))hit=true;if(/피함|피했다/.test(e.txt))R.dodge++;}
    if(planted&&g.AIS[m.i].ob==='roll'&&Math.hypot(m.x,m.z+5.9)<2.5)rolled=true;
  }
  if(!planted&&t<40)console.log('noplant ob',g.AIS[m.i].ob,'m',m.x.toFixed(2),m.z.toFixed(2),'d',d.x.toFixed(2),d.z.toFixed(2),'h',h.x.toFixed(2),h.z.toFixed(2),'hasBall',h.hasBall,'ball',g.ball.mode,'ME',g.ME,'h.i',h.i,'trace',trace.slice(0,8).join(' '));
  if(planted)R.set++;if(hit)R.hit++;if(rolled)R.roll++;
}
console.log(JSON.stringify(R));
