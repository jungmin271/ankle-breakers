const fs=require('fs');eval(fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0]);
const g=window.__g;const {G,P,step,newGame,setChar,CHAR_IDS}=g;G.mode='sim';G.diff='normal';G.target=11;
const N=+process.argv[2]||5;const rows=[];
for(const a of CHAR_IDS){const t={pts:0,tpa:0,tpm:0,dk:0,fga:0,stl:0,ank:0,g:0};
 for(let r=0;r<N;r++){const b=CHAR_IDS[(CHAR_IDS.indexOf(a)+1+r)%CHAR_IDS.length];newGame();setChar(P[0],a);setChar(P[1],b);
  for(let i=0;i<60*420&&G.state==='playing';i++)step(1/60);const x=G.box[0];for(const k in t)if(k!=='g')t[k]+=x[k]||0;t.g++;}
 rows.push(a.padEnd(7)+' 득점 '+(t.pts/t.g).toFixed(1)+' 3점시도 '+(t.tpa/t.g).toFixed(1)+' 덩크 '+(t.dk/t.g).toFixed(1)+' 스틸 '+(t.stl/t.g).toFixed(1)+' 꺾기 '+(t.ank/t.g).toFixed(1));}
console.log(rows.join('\n'));
