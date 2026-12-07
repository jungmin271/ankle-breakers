const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
// ---- mock Claude room hub ----
const rooms={};let peerN=0,deliveries=0,maxBytes=0,NOW=0;const LAT=+(process.env.LAT||0);const Q=[];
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
function flush(){for(const n in rooms){const R=rooms[n];if(R.dirty){R.dirty=false;const tt=Math.max(NOW+LAT+Math.random()*(+(process.env.JIT||0)),Q.length?Q[Q.length-1].t:0);Q.push({t:tt,R,pres:Object.assign({},R.pres)});}}
  while(Q.length&&Q[0].t<=NOW){const q=Q.shift();for(const e of q.R.hs){const peers=Object.keys(q.pres).map(p=>({peer:p,sameTab:p===e.me,isMe:p===e.me,presence:q.pres[p]}));deliveries++;e.h({peers,joined:[],left:[],updated:[]});}}}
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
for(let i=0;i<30;i++){NOW+=.05;flush();await tick();}
console.log('open host',A.net.open,'guest',B.net.open,'host sees guestChar',A.net.guestChar,'kinds',A.net.kind,B.net.kind);
B.setChar&&0;
A.newGame();
for(let i=0;i<30;i++){NOW+=.05;flush();await tick();}
console.log('guest started',B.G.state,'G.net',B.G.net,'ME guest chars',B.P[0].ch.id,B.P[1].ch.id);
const dt=1/60;
// 깨끗한 측정: P0 멀리, 게스트가 오른쪽 1.2초 → 정지 0.8초 → 왼쪽 1.2초 → 정지
A.P[0].x=-6;A.P[0].z=3;A.G.off=0;
let rows=[],peak=0,pv={},J={op:0,me:0,host:0};
const pat=t=>{t-=.6;return t<0?0:(t<1.2?1:(t<2?0:(t<3.2?-1:0)));};
let firstMoveLocal=-1,firstMoveHost=-1;const x0=B.P[1].x;
for(let i=0;i<60*5.1;i++){
  const t=i*dt;A.G.pause=0;B.G.pause=0;
  for(const k of ['KeyW','KeyA','KeyS','KeyD']){B.keys[k]=false;A.keys[k]=false;}
  if(Math.sin(t*2)>0)A.keys.KeyD=true;else A.keys.KeyA=true;A.keys.KeyW=Math.cos(t*2)>0;A.keys.KeyS=!A.keys.KeyW;
  const d=pat(t);if(d>0)B.keys.KeyD=true;if(d<0)B.keys.KeyA=true;
  A.step(dt);A.netHostTick(dt);B.guestFrame(dt);NOW+=dt;flush();if(i%2===0)await tick();
  if(firstMoveLocal<0&&Math.abs(B.P[1].x-x0)>.05)firstMoveLocal=t;
  if(firstMoveHost<0&&Math.abs(A.P[1].x-x0)>.05)firstMoveHost=t;
  const e=Math.hypot(A.P[1].x-B.P[1].x,A.P[1].z-B.P[1].z);peak=Math.max(peak,e);
  if(i>60){const so=Math.hypot(B.P[0].x-pv.ox,B.P[0].z-pv.oz),sm=Math.hypot(B.P[1].x-pv.mx,B.P[1].z-pv.mz),sh=Math.hypot(A.P[1].x-pv.hx,A.P[1].z-pv.hz);
    const lim=6*dt*1.6;if(so>lim)J.op++;if(sm>lim)J.me++;if(sh>lim)J.host++;}
  pv={ox:B.P[0].x,oz:B.P[0].z,mx:B.P[1].x,mz:B.P[1].z,hx:A.P[1].x,hz:A.P[1].z};
  if(Math.abs(t-1.95)<dt/2||Math.abs(t-4.4)<dt/2)rows.push('t='+t.toFixed(2)+' err '+e.toFixed(2));
}
console.log('jerky frames (guest sees opp / guest own / host sees guest):',J.op,J.me,J.host);console.log('LAT',LAT,'guest sees own move at',firstMoveLocal.toFixed(2),'s | host applies at',firstMoveHost.toFixed(2),'s | peak err',peak.toFixed(2),'|',rows.join(' , '),'| host P1 x',A.P[1].x.toFixed(2),'guest',B.P[1].x.toFixed(2));
})().catch(e=>{console.error('ERR',e);process.exit(1);});
