const fs=require('fs');
const stub=()=>{const f=function(){};return new Proxy(f,{get:(t,k)=>{if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k==='length')return 0;if(k==='project'||k==='copy'||k==='addScaledVector'||k==='set'||k==='lookAt')return(...a)=>stub();return stub();},apply:()=>stub(),construct:()=>stub(),set:()=>true});};
const els={};
const mkEl=()=>{const e=stub();return e;};
global.window=global;
global.innerWidth=1280;global.innerHeight=720;global.devicePixelRatio=1;
global.addEventListener=()=>{};
global.navigator={maxTouchPoints:0};
global.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
global.THREE=stub();
global.requestAnimationFrame=()=>{};
global.setTimeout=(f)=>0;
global.performance={now:()=>0};
eval(fs.readFileSync('/tmp/game.js','utf8'));
const {G,P,ball,step,newGame}=window.__g;
let errs=0;
for(const diff of ['easy','normal','hard']){
 G.diff=diff;newGame();
 let steps=0,scores=[0,0],poss=[0,0],events={};
 // random human bot
 const keys=[];
 for(let i=0;i<60*600 && G.state==='playing';i++){
   // emulate human: random pressA/B via exposing? use P[0] direct manip is not exposed; simulate by calling AI for P[0]? skip
   step(1/60);steps++;
   for(const p of P){ if(!isFinite(p.x)||!isFinite(p.z)||!isFinite(p.y)) {console.log('NaN player');errs++;break;} }
   if(!isFinite(ball.x)||!isFinite(ball.y)||!isFinite(ball.z)){console.log('NaN ball',ball);errs++;break;}
 }
 console.log(diff,'steps',steps,'state',G.state,'score',G.score.join(':'));
}
console.log('errs',errs);
