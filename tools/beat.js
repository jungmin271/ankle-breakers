// 결정성 검사: 기록한 경기를 새 인스턴스에서 기록(시드+입력)만으로 재생 → 1초마다 상태 지문 비교
// 실행: cd /tmp/t && node det.js   (MODES, GAMES 환경변수)
const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
function inst(){
  const sb={};sb.window=sb;vm.createContext(sb);
  vm.runInContext(`${stubSrc}
  const mkEl=()=>stub();const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=()=>0;window.performance={now:()=>0};window.Math=Math;`,sb);
  vm.runInContext(game,sb);return sb.__g;
}
const FIX=1/60;let hr=12345;const hrnd=()=>{hr=(hr*16807)%2147483647;return hr/2147483647;};   // 사람 흉내용(게임 난수와 별개)

// 리듬 드리블: 박자에 맞춰 누르는 봇 vs 아무 때나 누르는 봇 → 발목 꺾기·박자 성공 수 비교
function bot(A,onBeat){const me=A.PL[0];for(const k of ['KeyW','KeyA','KeyS','KeyD'])A.keys[k]=false;
  if(me.hasBall){A.keys.KeyW=Math.sin(A.G.time*1.3)>-.2;A.keys[Math.sin(A.G.time*.8)>0?'KeyA':'KeyD']=true;
    const want=hrnd()<(onBeat?.25:.035);const ok=!onBeat||A.beatErr(me)<=A.BEAT_W*.6;
    if(want&&ok)A.hin('sk',0,['cross','leg','step'][Math.floor(hrnd()*3)]);
    if(me.openT>0&&hrnd()<.05)A.hin('pressA',0);if(me.shootPhase==='charge'&&me.charge>.55)A.hin('releaseA',0);}
  else{A.keys.KeyW=me.z>-3;if(hrnd()<.01)A.hin('pressB',0);}}
for(const onBeat of [false,true]){let ank=0,beats=0,maxN=0,sk=0,pts=[0,0];
  for(let g=0;g<6;g++){const A=inst();A.G.mode='ai';A.G.diff='normal';A.G.target=11;A.newGame({seed:1000+g});let n=0;
    while(n<60*240&&A.G.state==='playing'){const b0=A.PL[0].beatN;bot(A,onBeat);A.step(FIX);n++;const b1=A.PL[0].beatN;if(b1>b0)beats++;maxN=Math.max(maxN,b1);}
    ank+=A.G.box[0].ank;sk+=A.REC.ev.filter(e=>e[1]==='sk').length;pts[0]+=A.G.score[0];pts[1]+=A.G.score[1];}
  console.log((onBeat?'박자 맞춤':'아무 때나').padEnd(6),'기술',sk,'ON BEAT',beats,'최대연속',maxN,'발목꺾기',ank,'점수합',pts.join(':'));}
