const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {G,P,ball,step,newGame,keys,pressA,releaseA,pressB,useSkill,SK,CHARS,setChar,evalBreak,doBreak}=g;
const HZ=-5.9;
// 1) all pairs: NaN / timeout / sig usage
for(const a of Object.keys(CHARS)){
 const sigs={};
 for(let r=0;r<4;r++){
  G.diff='normal';newGame();setChar(P[0],a);
  let i=0;
  for(;i<60*500&&G.state==='playing';i++){
    const h=P[0],o=P[1];
    keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;
    if(G.pause<=0){
      const tx=h.hasBall?0:o.x,tz=h.hasBall?HZ+3:o.z;
      if(tx>h.x+.2)keys.KeyD=true;if(tx<h.x-.2)keys.KeyA=true;if(tz>h.z+.2)keys.KeyS=true;if(tz<h.z-.2)keys.KeyW=true;
      if(i%40===0){for(const k of SK){if(useSkill(h,k)){sigs[k]=(sigs[k]||0)+1;}}}
      if(h.hasBall&&Math.hypot(h.x,h.z-HZ)<3.4&&!h.shootPhase&&i%7==0){pressA();setTimeout(()=>{},0);}
      if(h.shootPhase==='charge'&&h.charge>.86)releaseA();
    }
    step(1/60);
    for(const p of P)if(!isFinite(p.x+p.z+p.y+p.freezeT)){console.log('NaN',a);process.exit(1);}
  }
  if(G.state==='playing')console.log('timeout',a,P[1].ch.id);
 }
 console.log(a,'human skill uses',JSON.stringify(sigs));
}
// 2) evalBreak scenarios
newGame();G.state="playing";G.possT=5;
const p=P[0],o=P[1];
function setup(){p.x=0;p.z=0;p.dx=1;p.dz=0;p.vx=p.vz=0;o.x=1.5;o.z=0;o.vx=0;o.vz=0;o.jumpT=o.landT=o.freezeT=o.stealT=0;}
setup();o.vx=-3;o.vz=0; // defender moving toward -x; my break toward +z? first test: break direction opposite to defender motion
console.log('cross vs opposite-moving defender (break +z, def moving -z)', (()=>{setup();o.vz=-3;p.dx=1;p.dz=0;return evalBreak(p,o,0,1,'cross');})());
console.log('same direction defender (should be false)', (()=>{setup();o.vz=3;return evalBreak(p,o,0,1,'cross');})());
console.log('standing defender (false)', (()=>{setup();return evalBreak(p,o,0,1,'cross');})());
console.log('too far (false)', (()=>{setup();o.x=3.5;o.vz=-3;return evalBreak(p,o,0,1,'cross');})());
console.log('no direction change (false)', (()=>{setup();o.vz=-3;return evalBreak(p,o,1,0,'cross');})());
console.log('stepback rushing (true)', (()=>{setup();o.vx=-3;return evalBreak(p,o,-1,0,'step');})());
console.log('stepback idle (false)', (()=>{setup();return evalBreak(p,o,-1,0,'step');})());
setup();doBreak(p,o);console.log('freezeT',o.freezeT,'slow',G.slowT,'zoom',G.zoomT);
let n=0;while(o.freezeT>0&&n<200){step(1/60);n++;}
console.log('frozen steps (~60 expected, slow-mo stretches game-time)',n);
for(let t=0;t<30;t++){setup();doBreak(p,o);const ox=o.x;o.vx=0;let log=[];for(let i=0;i<30;i++){step(1/60);log.push([o.x.toFixed(2),o.freezeT.toFixed(2),p.x.toFixed(2),p.z.toFixed(2),o.z.toFixed(2),ball.mode,G.state,G.phase,G.pause.toFixed(2)].join(','));}
if(Math.abs(o.x-ox)>.05){console.log('MOVED try',t);console.log(log.join('\n'));break;}}
