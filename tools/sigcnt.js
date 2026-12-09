const fs=require('fs');eval(fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0]);
const g=window.__g;const {G,P,step,newGame,setChar,CHAR_IDS}=g;G.mode='sim';G.diff='normal';G.target=11;
const N=+process.argv[2]||6;const out={};
for(const a of CHAR_IDS){let uses=0,sec=0;for(let r=0;r<N;r++){const b=CHAR_IDS[(CHAR_IDS.indexOf(a)+1+r)%CHAR_IDS.length];newGame();setChar(P[0],a);setChar(P[1],b===a?CHAR_IDS[0]:b);P[0].cd.sig=P[0].ch.sig.cd*.5;
 let prev=P[0].cd.sig,i=0;for(;i<60*420&&G.state==='playing';i++){step(1/60);const c=P[0].cd.sig;if(c>prev+1)uses++;prev=c;}sec+=i/60;}
 out[a]=(uses/N).toFixed(1)+'회 (쿨 '+P[0].ch.sig.cd+'s, '+(sec/N).toFixed(0)+'s)';}
console.log(out);
