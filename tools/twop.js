const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {G,P,ball,step,newGame,keys,pressA,releaseA,pressB,useSkill,SK,setChar,MET}=g;
const HZ=-5.9;
G.mode='2p';newGame();
console.log('mode',G.mode,'P2 char',P[1].ch.id,'spd',P[1].spd);
// scripted keyboard bots for both
function bot(i,map,shootKey){
  const h=P[i],o=P[1-i];
  for(const c of Object.values(map.move))keys[c]=false;
  if(G.pause>0)return;
  let tx,tz;
  if(h.hasBall){tx=0;tz=HZ+(G.cleared?3:6.5)+ (G.cleared?0:2);}else{tx=o.x;tz=o.z;}
  if(tx>h.x+.2)keys[map.move.r]=true;if(tx<h.x-.2)keys[map.move.l]=true;if(tz>h.z+.2)keys[map.move.d]=true;if(tz<h.z-.2)keys[map.move.u]=true;
  if(h.hasBall&&G.cleared&&Math.hypot(h.x,h.z-HZ)<3.4&&!h.shootPhase&&Math.random()<.2)pressA(i);
  if(h.shootPhase==='charge'&&h.charge>.86)releaseA(i);
  if(!h.hasBall&&G.off!==i&&Math.hypot(h.x-o.x,h.z-o.z)<1.1&&Math.random()<.03)pressB(i);
}
const m1={move:{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD'}},m2={move:{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}};
let sawM2=false,skills=0,end=false;
for(let i=0;i<60*600&&G.state==='playing';i++){
  bot(0,m1);bot(1,m2);
  if(i%25===0)for(const k of SK){if(useSkill(P[i%50?0:1],k))skills++;}
  step(1/60);
  if(P[1].shootPhase==='charge')sawM2=true;
  for(const p of P)if(!isFinite(p.x+p.z))throw 'NaN';
}
console.log('final',G.score.join(':'),'state',G.state,'P2 charged shot',sawM2,'skills',skills);
// input isolation
for(const k in keys)keys[k]=false;G.state='playing';G.pause=0;
keys.ArrowRight=true;console.log('P1 input from arrows (0 expected)',g.humanInp(0).mx,'P2',g.humanInp(1).mx);
keys.ArrowRight=false;keys.KeyD=true;console.log('P1',g.humanInp(0).mx,'P2 (0 expected)',g.humanInp(1).mx);
// AI mode still works
G.mode='ai';newGame();let n=0;for(let i=0;i<600;i++){step(1/60);n++;}console.log('ai mode ok',G.state);
