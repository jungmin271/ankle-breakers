const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
const sb={};sb.window=sb;vm.createContext(sb);
const store={};
vm.runInContext(`${stubSrc}
const mkEl=()=>stub();const els={};
window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
window.navigator={maxTouchPoints:0};
window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=(f,t)=>{f();return 0;};window.performance={now:()=>0};window.Math=Math;`,sb);
vm.runInContext(game,sb);const g=sb.__g,G=g.G;
console.log('start',JSON.stringify(g.PROG));
// 시뮬 경기 몇 판 → XP 획득량
const xs=[];
for(const [mode,diff] of [['ai','easy'],['ai','normal'],['ai','insane'],['2v2','normal']]){
  for(let n=0;n<3;n++){G.mode=mode;G.diff=diff;G.target=11;g.newGame();G.mode='sim';const lv0=g.PROG.lv,xp0=g.PROG.xp;
    for(let i=0;i<60*400&&G.state==='playing';i++)g.step(1/60);
    G.mode=mode;g.showXP(G.score[0]>G.score[1]?0:1);xs.push(mode+'/'+diff+' '+G.score.join(':')+' → Lv'+g.PROG.lv+' xp'+g.PROG.xp);}
}
console.log(xs.join('\n'));
const r=g.gainXP(5000);console.log('big gain → lv',r.lv,'unlocks',r.un.join(' | '));
for(const k in g.BALLS)g.setBall(k);console.log('ball skins set ok');
