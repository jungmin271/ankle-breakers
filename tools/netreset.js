const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
function inst(){
  const sb={};sb.window=sb;
  const els={};
  const boot=`
  ${stubSrc}
  const mkEl=()=>stub();
  const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;
  window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();
  window.requestAnimationFrame=()=>{};
  window.setTimeout=(f)=>{window.__timers=(window.__timers||[]);window.__timers.push(f);return 0;};
  window.performance={now:()=>0};
  window.btoa=s=>Buffer.from(s,'binary').toString('base64');window.atob=s=>Buffer.from(s,'base64').toString('binary');
  window.Math=Math;
  `;
  vm.createContext(sb);
  vm.runInContext(boot,sb);
  vm.runInContext(game,sb);
  return sb.__g;
}
const A=inst(),B=inst();   // A=host, B=guest
console.log('instances ok');
// wire channels
const DQ=[];let NOW=0;function chan(peerGet,lat){return {readyState:'open',send:d=>{const m=JSON.parse(d);if(lat)DQ.push([NOW+lat,()=>peerGet().netMsg(m)]);else peerGet().netMsg(m);}};}
A.net.u=chan(()=>B);A.net.r=chan(()=>B);B.net.u=chan(()=>A,.15);B.net.r=chan(()=>A,.15);
A.net.open=B.net.open=true;A.net.role='host';B.net.role='guest';
A.G.mode='net';B.G.mode='net';
B.net.guestChar='jet';
A.netMsg({t:'hello',char:'vex'});
A.newGame();
console.log('host G.net',A.G.net,'guest G.net',B.G.net,'guest ME start state',B.G.state,'P chars guest',B.P[0].ch.id,B.P[1].ch.id,'host',A.P[0].ch.id,A.P[1].ch.id);

const HZ=-5.9,dt=1/60;
function hostTick(){A.net.u.send(JSON.stringify(A.snapPack()));if(A.outQ.length)A.net.r.send(JSON.stringify({t:'ev',q:A.outQ.splice(0)}));}
let acc=0,evCount=0;
// guest bot controls P[1] (its own), moves toward opponent when defending / hoop when offense
function guestBot(i){
  const me=B.P[1],op=B.P[0];
  for(const k of ['KeyW','KeyA','KeyS','KeyD'])B.keys[k]=false;
  if(B.G.pause>0)return;
  let tx,tz;
  if(me.hasBall){tx=0;tz=B.G.cleared?HZ+3:HZ+9;}else{tx=op.x+Math.sin(B.G.time)*1.2;tz=op.z-1.4;}
  if(tx>me.x+.2)B.keys.KeyD=true;if(tx<me.x-.2)B.keys.KeyA=true;if(tz>me.z+.2)B.keys.KeyS=true;if(tz<me.z-.2)B.keys.KeyW=true;
  // emulate humanInp->send input at 30Hz inside guestFrame
  if(me.hasBall&&B.G.cleared&&Math.hypot(me.x,me.z-HZ)<3.4&&!me.shootPhase&&Math.random()<.1)B.pressA();
  if(me.shootPhase==='charge'&&me.charge>.86)B.releaseA();
  if(i%90===0)for(const k of B.SK)B.useSkill(B.P[1],k);
}

let resets=0,bad=0,maxJump=0,lastSc='0:0',watch=null;
for(let i=0;i<60*400&&A.G.state==='playing';i++){
  NOW+=dt;while(DQ.length&&DQ[0][0]<=NOW)DQ.shift()[1]();
  const h=A.P[0],o=A.P[1];
  for(const k of ['KeyW','KeyA','KeyS','KeyD'])A.keys[k]=false;
  if(A.G.pause<=0){let tx=h.hasBall?Math.sin(A.G.time*.7)*3:o.x,tz=h.hasBall?HZ+(A.G.cleared?3:9):o.z;
    if(tx>h.x+.2)A.keys.KeyD=true;if(tx<h.x-.2)A.keys.KeyA=true;if(tz>h.z+.2)A.keys.KeyS=true;if(tz<h.z-.2)A.keys.KeyW=true;
    if(h.hasBall&&A.G.cleared&&Math.hypot(h.x,h.z-HZ)<3.4&&!h.shootPhase&&Math.random()<.1)A.pressA();
    if(h.shootPhase==='charge'&&h.charge>.86)A.releaseA();}
  guestBot(i);
  const ph0=A.G.phase;A.step(dt);
  if(ph0!=='ready'&&A.G.phase==='ready'&&A.G.score.join(':')!==lastSc){lastSc=A.G.score.join(':');resets++;watch={x:o.x,z:o.z,t:0};}
  if(watch){watch.t+=dt;if(watch.t>1.1){const j=Math.hypot(o.x-watch.x,o.z-watch.z);maxJump=Math.max(maxJump,j);if(j>2.5)bad++;watch=null;}}
  if(i%2===0)hostTick();
  B.guestFrame(dt);
}
console.log('득점 후 초기화',resets,'회 · 손님 선수가 옛 자리로 끌려감',bad,'회 · 최대 이동',maxJump.toFixed(2),'m');
