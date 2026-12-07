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
vm.runInContext(game,sb);const g=sb.__g,G=g.G,b=g.ball;
G.mode='practice';g.newGame();G.net='host';G.pause=0;G.phase='play';
const P=g.PL,me=P[0];me.x=0;me.z=2;
function runFor(sec,keys,label,skillAt){
  for(const k in g.keys)g.keys[k]=false;Object.assign(g.keys,keys||{});
  const bounces=[];let miny=9,maxy=0,maxJump=0,px=b.x,py=b.y,pz=b.z,t=0,atContact=[];
  for(let i=0;i<sec*60;i++){
    if(skillAt&&i===skillAt[0]){me.cd[skillAt[1]]=0;me.lastT=99;g.useSkill(me,skillAt[1],1,-.3);}
    g.step(1/60);t+=1/60;G.pause=0;
    const jump=Math.hypot(b.x-px-me.vx/60,b.y-py,b.z-pz-me.vz/60);if(i>2)maxJump=Math.max(maxJump,jump);px=b.x;py=b.y;pz=b.z;
    miny=Math.min(miny,b.y);maxy=Math.max(maxy,b.y);
    for(const e of g.outQ.splice(0))if(e.k==='s'&&e.n==='bounce'){bounces.push(t);atContact.push(b.y.toFixed(2));}
  }
  const iv=bounces.slice(1).map((x,i)=>x-bounces[i]);
  console.log(label.padEnd(14),'bounces',bounces.length,'interval avg',iv.length?(iv.reduce((a,c)=>a+c,0)/iv.length).toFixed(3):'-','ball y',miny.toFixed(2)+'~'+maxy.toFixed(2),'y at sound',atContact.slice(0,4).join(','),'max per-frame jump',maxJump.toFixed(3),'impact v',b.dr?b.dr.vi.toFixed(2):'');
}
runFor(3,{},'standing');
runFor(3,{KeyD:true},'running');
me.turboT=3;runFor(2,{KeyA:true},'turbo');me.turboT=0;
runFor(1.2,{},'crossover',[10,'cross']);
runFor(1.2,{},'leg-through',[10,'leg']);
runFor(1.2,{},'stepback',[10,'step']);
// 공 높이/손 높이 동기 확인
let gap=0,n=0;for(let i=0;i<120;i++){g.step(1/60);G.pause=0;if(me.handY!=null&&b.y>me.handY-.5){gap=Math.max(gap,Math.abs((b.y+.2)-me.handY));n++;}}
console.log('hand-ball sync when ball near hand: max gap',gap.toFixed(3),'samples',n);
