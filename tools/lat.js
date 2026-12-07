// 직접 연결(WebRTC) 지연 시뮬레이션: 왕복 지연 LAT(초), 흔들림 JIT(초), 화면 FPS
// 측정: 표시된 핑 vs 실제 왕복, 게스트 화면에서 상대가 늦게 보이는 정도, 호스트 화면에서 게스트가 늦게 보이는 정도, 버퍼 고갈(끊김) 프레임
const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync(process.env.GAME||'/tmp/game.js','utf8');
const LAT=+(process.env.LAT||.06),JIT=+(process.env.JIT||.01),FPS=+(process.env.FPS||60),SEC=+(process.env.SEC||60),LOSS=+(process.env.LOSS||0);
let NOW=0,seed=+(process.env.SEED||7);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
function inst(){
  const sb={};sb.window=sb;
  sb.__now=()=>NOW*1000;vm.createContext(sb);
  vm.runInContext(`${stubSrc}
  const mkEl=()=>stub();const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();window.requestAnimationFrame=()=>{};
  window.setTimeout=(f)=>0;window.Math=Math;window.performance={now:()=>__now()};
  window.btoa=s=>Buffer.from(s,'binary').toString('base64');window.atob=s=>Buffer.from(s,'base64').toString('binary');`,sb);
  vm.runInContext(game,sb);
  sb.performance={now:()=>NOW*1000};
  return sb.__g;
}
const A=inst(),B=inst();
const Q=[];let lastR={A:0,B:0},bytes=0,msgs=0;
function chan(to,rel){return {readyState:'open',send:d=>{bytes+=d.length;msgs++;
  if(!rel&&rnd()<LOSS)return;
  let t=NOW+LAT/2+rnd()*JIT;if(rel){t=Math.max(t,lastR[to]);lastR[to]=t;}
  Q.push({t,to,d});}};}
A.net.u=chan('B',0);A.net.r=chan('B',1);B.net.u=chan('A',0);B.net.r=chan('A',1);
A.net.open=B.net.open=true;A.net.role='host';B.net.role='guest';A.G.mode='net';B.G.mode='net';
A.netMsg({t:'hello',char:'vex'});A.newGame();
function deliver(){Q.sort((a,b)=>a.t-b.t);while(Q.length&&Q[0].t<=NOW){const q=Q.shift();(q.to==='A'?A:B).netMsg(JSON.parse(q.d));}}
const HZ=-5.9;
function bot(X,me,op,t){for(const k of ['KeyW','KeyA','KeyS','KeyD'])X.keys[k]=false;
  const tx=Math.sin(t*1.3+me.i)*4,tz=-2+Math.cos(t*.9+me.i*2)*3;
  if(tx>me.x+.2)X.keys.KeyD=true;if(tx<me.x-.2)X.keys.KeyA=true;if(tz>me.z+.2)X.keys.KeyS=true;if(tz<me.z-.2)X.keys.KeyW=true;}
const hA=[],hB=[];let acc=0,starve=0,gf=0;const errs=[];
const FIX=1/60;
for(let f=0;f<SEC*FPS;f++){
  const dt=1/FPS+(rnd()-.5)*.0012;NOW+=dt;
  deliver();
  try{
    // 호스트(실제 loop와 같은 순서)
    bot(A,A.P[0],A.P[1],NOW);
    if(A.G.state==='playing'){acc+=dt;let n=0;while(acc>=FIX&&n<6){A.step(FIX);acc-=FIX;n++;}}
    A.netHostTick(dt);
    hA.push([NOW,A.P[0].x,A.P[0].z,A.P[1].x,A.P[1].z]);
    // 게스트
    if(B.G.net==='guest'){bot(B,B.P[1],B.P[0],NOW+5);B.guestFrame(dt);gf++;
      const last=B.net.buf.length?B.net.buf[B.net.buf.length-1].t:0;if(B.net.rt>=last-1e-6&&B.net.buf.length)starve++;
      hB.push([NOW,B.P[0].x,B.P[0].z,B.P[1].x,B.P[1].z]);}
  }catch(e){errs.push(String(e).slice(0,120));if(errs.length>3)break;}
  if(A.G.state!=='playing'){A.G.state='playing';A.G.pause=0;}
}
// 늦게 보이는 정도: 보는 쪽 화면 위치(t) ≈ 원본 위치(t-L) 가 되는 L 찾기
function lag(view,vi,src,si){let best=[1e9,0];
  for(let L=0;L<=.5;L+=.005){let s=0,n=0,j=0;
    for(let k=120;k<view.length;k+=3){const t=view[k][0]-L;while(j<src.length-1&&src[j+1][0]<=t)j++;if(src[j][0]>t)continue;s+=Math.hypot(view[k][vi]-src[j][si],view[k][vi+1]-src[j][si+1]);n++;}
    if(n&&s/n<best[0])best=[s/n,L];}
  return best;}
const g=lag(hB,1,hA,1),h=lag(hA,3,hB,3);
console.log(`LAT ${(LAT*1000)|0}ms JIT ${(JIT*1000)|0}ms FPS ${FPS} LOSS ${LOSS}`);
console.log(`핑 표시: 호스트 ${Math.round(A.net.ping*1000)}ms 게스트 ${Math.round(B.net.ping*1000)}ms (실제 왕복 평균 ${Math.round((LAT+JIT)*1000)}ms, 시뮬은 프레임 단위 전달이라 +10~16ms)`);
console.log(`게스트 화면 상대 지연 ${Math.round(g[1]*1000)}ms (오차 ${g[0].toFixed(2)}) · 호스트 화면 게스트 지연 ${Math.round(h[1]*1000)}ms (오차 ${h[0].toFixed(2)})`);
console.log(`버퍼 고갈 프레임 ${(starve/Math.max(1,gf)*100).toFixed(1)}% · 전송 ${(bytes/SEC/1024).toFixed(1)}KB/s ${Math.round(msgs/SEC)}개/s · errs ${errs.length} ${errs[0]||''}`);
