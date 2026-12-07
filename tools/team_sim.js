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
vm.runInContext(game,sb);const g=sb.__g,G=g.G;
for(const diff of ['normal','insane']){
 let w=[0,0],passes=0,alley=0,dunks=0,threes=0,steps=0,poss=0;
 for(let n=0;n<+(process.env.N||20);n++){
  G.mode='2v2';G.diff=diff;G.target=11;g.newGame();G.mode='sim';G.net='host';let wasP=false,lastOff=-1;
  for(let i=0;i<60*400&&G.state==='playing';i++){g.step(1/60);steps++;
    const pm=g.ball.mode==='pass';if(pm&&!wasP)passes++;wasP=pm;
    for(const e of g.outQ.splice(0)){if(e.k!=='t')continue;if(/ALLEY|AI 앨리웁/.test(e.txt))alley++;if(/DUNK|SLAM/.test(e.txt))dunks++;if(/3점/.test(e.txt)||/^AI \+3/.test(e.txt))threes++;if(/공격!|AI 공격/.test(e.txt))poss++;}}
  if(G.state==='over')w[G.score[0]>G.score[1]?0:1]++;
 }
 console.log(diff,'team0 wins',w[0],'team1',w[1],'| per game: passes',(passes/(+(process.env.N||20))).toFixed(1),'alley',(alley/20).toFixed(1),'dunks',(dunks/20).toFixed(1),'3pt',(threes/20).toFixed(1),'poss',(poss/20).toFixed(1),'avg sec',(steps/20/60).toFixed(0));
}
