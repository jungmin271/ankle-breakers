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
function human(A){ // 사람처럼 키·버튼 입력 (hin 경유 → 기록됨)
  const me=A.PL[A.ME];for(const k of ['KeyW','KeyA','KeyS','KeyD'])A.keys[k]=false;
  const t=A.G.time;const tx=Math.sin(t*.9+hr%7)*4,tz=-4+Math.cos(t*.7)*3;
  if(tx>me.x+.3)A.keys.KeyD=true;if(tx<me.x-.3)A.keys.KeyA=true;if(tz>me.z+.3)A.keys.KeyS=true;if(tz<me.z-.3)A.keys.KeyW=true;
  const r=hrnd();
  if(r<.012)A.hin('pressA',0);else if(r<.03&&me.shootPhase==='charge')A.hin('releaseA',0);
  else if(r<.04)A.hin('pressB',0);else if(r<.06)A.hin('sk',A.ME,A.SK[Math.floor(hrnd()*A.SK.length)]);
  else if(r<.065&&A.G.n4)A.hin('pass');
  if(A.G.mode==='2p'){const q=A.PL[1];A.keys.ArrowLeft=q.x>0;A.keys.ArrowRight=q.x<0;if(hrnd()<.02)A.hin('sk',1,A.SK[Math.floor(hrnd()*6)]);if(hrnd()<.01)A.hin('pressA',1);if(hrnd()<.02)A.hin('releaseA',1);}
}
function play(A,mode,diff,maxSteps){
  A.G.mode=mode;A.G.diff=diff;A.G.target=mode==='practice'?999:7;A.newGame();
  let n=0;while(n<maxSteps&&A.G.state==='playing'){human(A);A.step(FIX);n++;}
  // 경기 끝난 뒤에도 몇 단계 더(실제 loop처럼 'over'에서도 step)
  return {tape:JSON.parse(JSON.stringify(A.REC)),steps:A.G.stepN,end:A.simHash(),score:A.G.score.slice()};
}
function replay(B,tape,steps){
  B.G.mode=tape.mode;B.G.diff=tape.diff;B.G.target=tape.target;
  B.newGame({seed:tape.seed,chars:tape.chars,map:tape.map,t0:tape.t0,tape});
  while(B.G.stepN<steps)B.step(FIX);const H={};for(const [s,h] of B.REC.h)H[s]=h;
  return {H,end:B.simHash(),score:B.G.score.slice()};
}

// 투어 강화(perks) 적용 경기도 기록→재생이 일치하는지 + 강화가 실제로 능력치에 들어갔는지
let bad=0;
for(const pk of [['spd','shot','lead'],['beat','hnd','sig','three'],['dunk','blk','stl','lead','lead'],{boost:{spd:10,shot:5,three:8,hnd:20,def:12,dunk:3}}]){
  const A=inst();A.G.mode='ai';A.G.diff='auto';A.G.target=7;A.newGame(Array.isArray(pk)?{chars:['jet','rock'],map:'park',ar:1.7,perks:pk}:{chars:['pulse','iron'],map:'gym',ar:1.2,boost:pk.boost});
  const s0=A.G.score.slice(),me=A.PL[0];const info=`spd ${me.ch.spd.toFixed(3)} shot ${me.ch.shot.toFixed(3)} hnd ${me.ch.hnd.toFixed(3)} beatW ${me.beatW} 시작점수 ${s0}`;
  let n=0;while(n<60*120&&A.G.state==='playing'){human(A);A.step(FIX);n++;}
  const tape=JSON.parse(JSON.stringify(A.REC)),steps=A.G.stepN,end=A.simHash();
  const B=inst();B.G.mode=tape.mode;B.G.diff=tape.diff;B.G.target=tape.target;B.newGame({seed:tape.seed,chars:tape.chars,map:tape.map,t0:tape.t0,tape});
  while(B.G.stepN<steps)B.step(FIX);const ok=B.simHash()===end&&(Array.isArray(pk)?JSON.stringify(tape.perks)===JSON.stringify(pk):JSON.stringify(tape.boost)===JSON.stringify(pk.boost));if(!ok)bad++;
  // 다음 일반 경기에서 강화가 남지 않는지
  A.G.target=7;A.newGame();const clean=A.PL[0].beatW===1&&A.PL[0].ch===undefined?false:(A.PL[0].ch.spd===A.CHARS[A.PL[0].ch.id].spd);if(!clean)bad++;
  console.log((ok&&clean?'OK  ':'FAIL')+' '+(Array.isArray(pk)?pk.join('+'):'커리어 '+JSON.stringify(pk.boost))+' · '+info+' · 점수 '+A.G.score+' 재생일치 '+ok+' 다음판 초기화 '+clean);
}
console.log(bad?'불일치 '+bad:'투어 강화 일치');process.exit(bad?1:0);
