const fs=require('fs');
let s=fs.readFileSync('net.js','utf8');
s=s.replace("for(let i=0;i<60*240&&A.G.state==='playing';i++){","let log=0;for(let i=0;i<60*30&&A.G.state==='playing';i++){if(i%300===0)console.log(i/60|0,'s off',A.G.off,'cleared',A.G.cleared,'P0',A.P[0].x.toFixed(1),A.P[0].z.toFixed(1),A.P[0].hasBall,A.P[0].shootPhase,'P1',A.P[1].x.toFixed(1),A.P[1].z.toFixed(1),A.P[1].hasBall,'remote',A.net.remote.mx,A.net.remote.mz,'ball',A.ball.mode);");
fs.writeFileSync('net_dbg.js',s);
