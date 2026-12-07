const fs=require('fs');
const src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0];
eval(src);
const g=window.__g;const {G,P,step,newGame,setChar,CHAR_IDS}=g;
const N=+process.argv[2]||10, DIFFN=process.argv[3]||'normal';
const ids=CHAR_IDS;
const res={};for(const a of ids){res[a]={w:0,g:0,pf:0,pa:0};}
const mat={};for(const a of ids){mat[a]={};for(const b of ids)mat[a][b]=[0,0];}
let time=0,games=0,timeouts=0;
G.mode='sim';G.diff=DIFFN;G.target=11;
for(let ai=0;ai<ids.length;ai++)for(let bi=ai+1;bi<ids.length;bi++){
  const A=ids[ai],B=ids[bi];
  for(let r=0;r<N;r++){
    const swap=r%2; // A as P0 or P1
    newGame();
    setChar(P[swap?1:0],A);setChar(P[swap?0:1],B);
    for(const p of P){p.cd.sig=Math.random()*4;}
    let i=0;
    for(;i<60*420&&G.state==='playing';i++)step(1/60);
    if(G.state==='playing'){timeouts++;continue;}
    const sa=G.score[swap?1:0],sb=G.score[swap?0:1];
    res[A].g++;res[B].g++;res[A].pf+=sa;res[A].pa+=sb;res[B].pf+=sb;res[B].pa+=sa;
    if(sa>sb){res[A].w++;mat[A][B][0]++;}else{res[B].w++;mat[B][A][0]++;}
    mat[A][B][1]++;mat[B][A][1]++;
    time+=i/60;games++;
  }
}
console.log('diff',DIFFN,'games',games,'timeouts',timeouts,'avg game sec',(time/games).toFixed(0));
const rows=ids.map(a=>({a,wr:res[a].w/res[a].g,pf:res[a].pf/res[a].g,pa:res[a].pa/res[a].g})).sort((x,y)=>y.wr-x.wr);
for(const r of rows)console.log(r.a.padEnd(7),(r.wr*100).toFixed(1).padStart(5)+'%','PF',r.pf.toFixed(1),'PA',r.pa.toFixed(1));

const ex=[];for(const a of ids)for(const b of ids)if(a<b){const t=mat[a][b][1];if(!t)continue;const w=mat[a][b][0]/t;if(w>.62||w<.38)ex.push(a+' vs '+b+': '+(w*100).toFixed(0)+'% ('+t+')');}
console.log('lopsided pairs:',ex.length?ex.join(' | '):'none');
