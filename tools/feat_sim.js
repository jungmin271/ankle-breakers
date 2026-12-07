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
for(const mode of ['ai','2v2'])for(const diff of ['normal','insane']){
  const N=+(process.env.N||16);let fires=0,viol=0,mp=0,tot={pts:0,fga:0,fgm:0,tpa:0,tpm:0,dk:0,ast:0,stl:0,blk:0,ank:0,to:0},comeback=0,firstFireWins=0,ff=0;
  for(let n=0;n<N;n++){
    G.mode=mode;G.diff=diff;G.target=11;g.newGame();G.mode=mode==='2v2'?'sim':'sim';G.net='host';let firstFire=-1;
    for(let i=0;i<60*400&&G.state==='playing';i++){g.step(1/60);
      for(const e of g.outQ.splice(0)){if(e.k!=='t')continue;if(/ON FIRE/.test(e.txt)){fires++;}if(/바이얼레이션/.test(e.txt))viol++;if(/MATCH POINT/.test(e.txt))mp++;}
      if(firstFire<0){if(G.fire[0])firstFire=0;else if(G.fire[1])firstFire=1;}}
    for(const t of [0,1])for(const k in tot)tot[k]+=G.box[t][k];
    if(firstFire>=0){ff++;if((G.score[0]>G.score[1]?0:1)===firstFire)firstFireWins++;}
  }
  const per=k=>(tot[k]/N/2).toFixed(1);
  console.log(mode,diff,'| per game: ON FIRE',(fires/N).toFixed(1),'shotclock viol',(viol/N).toFixed(1),'matchpoint',(mp/N).toFixed(1),
   '| per team: pts',per('pts'),'FG',(tot.fgm/tot.fga*100).toFixed(0)+'%','3P',(tot.tpm/Math.max(1,tot.tpa)*100).toFixed(0)+'%','dunk',per('dk'),'ast',per('ast'),'stl',per('stl'),'blk',per('blk'),'ank',per('ank'),'TO',per('to'),
   '| first-fire team won',firstFireWins+'/'+ff);
}
