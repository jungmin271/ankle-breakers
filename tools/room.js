const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
// ---- mock Claude room hub ----
const rooms={};let peerN=0,deliveries=0,maxBytes=0;
function mkApi(){
  const me='p'+(++peerN);
  function roomObj(name){
    const R=rooms[name]=rooms[name]||{pres:{},hs:[]};
    const o={name,
      presence(patch){const cur=Object.assign({},R.pres[me]||{});for(const k in patch){if(patch[k]===null)delete cur[k];else cur[k]=patch[k];}
        const b=Buffer.byteLength(JSON.stringify(cur));maxBytes=Math.max(maxBytes,b);if(b>4096)return Promise.reject({code:'invalid_argument'});
        R.pres[me]=Object.freeze(JSON.parse(JSON.stringify(cur)));R.dirty=true;return Promise.resolve();},
      onPeers(h){const e={h,me};R.hs.push(e);return()=>{R.hs=R.hs.filter(x=>x!==e);};},
      leave(){delete R.pres[me];R.hs=R.hs.filter(x=>x.me!==me);R.dirty=true;return Promise.resolve();},
      peers(){return []},connected:()=>true};
    return o;
  }
  const api=roomObj('lobby');api.join=async n=>roomObj(n);return api;
}
function flush(){for(const n in rooms){const R=rooms[n];if(!R.dirty)continue;R.dirty=false;
  for(const e of R.hs){const peers=Object.keys(R.pres).map(p=>({peer:p,sameTab:p===e.me,isMe:p===e.me,presence:R.pres[p]}));deliveries++;e.h({peers,joined:[],left:[],updated:[]});}}}
function inst(){
  const sb={};sb.window=sb;
  vm.createContext(sb);
  vm.runInContext(`${stubSrc}
  const mkEl=()=>stub();const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=(f)=>0;window.performance={now:()=>0};
  window.Math=Math;`,sb);sb.TextEncoder=TextEncoder;
  sb.claude={use:async n=>n==='room'?mkApi():null};
  vm.runInContext(game,sb);return sb.__g;
}
(async()=>{
const A=inst(),B=inst();
const tick=()=>new Promise(r=>setImmediate(r));
A.G.mode='net';B.G.mode='net';
await A.roomEnter('host','4821');
await B.roomEnter('guest','4821');
for(let i=0;i<5;i++){flush();await tick();}
console.log('open host',A.net.open,'guest',B.net.open,'host sees guestChar',A.net.guestChar,'kinds',A.net.kind,B.net.kind);
B.setChar&&0;
A.newGame();
for(let i=0;i<5;i++){flush();await tick();}
console.log('guest started',B.G.state,'G.net',B.G.net,'ME guest chars',B.P[0].ch.id,B.P[1].ch.id);
const HZ=-5.9,dt=1/60;let threes=0;
for(let i=0;i<60*240&&A.G.state==='playing';i++){
  const h=A.P[0],o=A.P[1];
  for(const k of ['KeyW','KeyA','KeyS','KeyD']){A.keys[k]=false;B.keys[k]=false;}
  if(A.G.pause<=0){let tx=h.hasBall?Math.sin(A.G.time*.7)*5:o.x,tz=h.hasBall?HZ+(A.G.cleared?7.2:9):o.z;
    if(tx>h.x+.2)A.keys.KeyD=true;if(tx<h.x-.2)A.keys.KeyA=true;if(tz>h.z+.2)A.keys.KeyS=true;if(tz<h.z-.2)A.keys.KeyW=true;
    if(h.hasBall&&A.G.cleared&&!h.shootPhase&&Math.random()<.05)A.pressA();
    if(h.shootPhase==='charge'&&h.charge>.86)A.releaseA();}
  const me=B.P[1],op=B.P[0];
  if(B.G.pause<=0){let tx,tz;if(me.hasBall){tx=0;tz=B.G.cleared?HZ+3:HZ+9;}else{tx=op.x;tz=op.z-1.2;}
    if(tx>me.x+.2)B.keys.KeyD=true;if(tx<me.x-.2)B.keys.KeyA=true;if(tz>me.z+.2)B.keys.KeyS=true;if(tz<me.z-.2)B.keys.KeyW=true;
    if(me.hasBall&&B.G.cleared&&Math.hypot(me.x,me.z-HZ)<3.4&&!me.shootPhase&&Math.random()<.1)B.pressA();
    if(me.shootPhase==='charge'&&me.charge>.86)B.releaseA();}
  const s0=A.G.score.slice();
  A.step(dt);A.netHostTick(dt);B.guestFrame(dt);
  if(A.G.score[0]-s0[0]===3||A.G.score[1]-s0[1]===3)threes++;
  if(i%2===0){flush();await tick();}
  A.fxTick(dt);B.fxTick(dt);
}
for(let i=0;i<5;i++){flush();await tick();}
console.log('host',A.G.state,A.G.score.join(':'),'| guest',B.G.state,B.G.score.join(':'),'threes',threes);
console.log('pos diff P0',Math.hypot(A.P[0].x-B.P[0].x,A.P[0].z-B.P[0].z).toFixed(2),'P1',Math.hypot(A.P[1].x-B.P[1].x,A.P[1].z-B.P[1].z).toFixed(2),'guest moved host P1:',A.P[1].x.toFixed(1),A.P[1].z.toFixed(1));
console.log('max presence bytes',maxBytes,'deliveries',deliveries,'reliable seq host',A.RM.seq,'guest seen',B.RM.seen);
// guest leaves
await B.roomEnter('host','9999');flush();await tick();flush();await tick();
console.log('after guest left: host open',A.net.open,'host role',A.net.role,'code',A.RM.code);
})().catch(e=>{console.error('ERR',e);process.exit(1);});
