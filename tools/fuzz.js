// 무작위 입력 퍼저 + 불변조건 검사
const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
const SEED=+(process.env.SEED||1);let rs=SEED;const rnd=()=>{rs=(rs*1103515245+12345)%2147483648;return rs/2147483648;};
const sb={};sb.window=sb;vm.createContext(sb);
vm.runInContext(`${stubSrc}
const mkEl=()=>stub();const els={};
window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
window.navigator={maxTouchPoints:0};
window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
window.THREE=stub();window.requestAnimationFrame=()=>{};window.setTimeout=(f)=>0;window.performance={now:()=>0};`,sb);
sb.Math=Object.create(Math);sb.Math.random=rnd;   // 재현 가능한 난수
vm.runInContext(game,sb);const g=sb.__g,G=g.G;
const SK=g.SK,KEYS=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const V={};let vcount=0;
function viol(k,msg){V[k]=V[k]||{n:0,first:null};V[k].n++;if(!V[k].first)V[k].first=msg;vcount++;}
const MODES=(process.env.MODES||'ai,2v2,2p,sim,practice').split(',');
const GAMES=+(process.env.GAMES||6);
let steps=0,errs=0,games=0,overs=0;
for(const mode of MODES)for(let gi=0;gi<GAMES;gi++){
  const diff=['easy','normal','hard','insane'][gi%4];
  G.mode=mode==='sim'?'ai':mode;G.diff=diff;G.target=[7,11,15][gi%3];
  try{g.newGame(process.env.OB?{ob:+process.env.OB}:undefined);}catch(e){viol('newGame-throw',mode+' '+e.message);continue;}
  if(mode==='sim')G.mode='sim';
  G.net='host';games++;
  let lastSc=[0,0],noScore=0,modeT=0,lastMode='',pauseT=0,ctlKeys={},prevPhase='',prevPause=0,heldKey='',ballHeldT=0;
  const fuzzy=gi%2===0;   // 반은 완전 무작위, 반은 그럴듯한 봇
  for(let i=0;i<60*(mode==='practice'?120:900)&&G.state==='playing';i++){
    const P=g.PL,ME=g.ME;
    // ---- 입력 ----
    if(fuzzy){
      if(rnd()<.08)for(const k of KEYS)g.keys[k]=rnd()<.25;
      const r=rnd();
      if(r<.02)g.pressA();else if(r<.04)g.releaseA();else if(r<.05)g.pressB();
      else if(r<.06)g.useSkill(P[ME],SK[Math.floor(rnd()*SK.length)]);
      else if(r<.0705){g.togglePause(true);g.togglePause(false);}
      else if(r<.07&&G.n4)g.passOrSwitch();else if(r<.075&&G.n4)g.callScreen();
      if(mode==='2p'&&g.ball.mode==='loose'){const q=g.PL[1];g.keys.ArrowRight=g.ball.x>q.x+.3;g.keys.ArrowLeft=g.ball.x<q.x-.3;g.keys.ArrowDown=g.ball.z>q.z+.3;g.keys.ArrowUp=g.ball.z<q.z-.3;}
      if(mode==='2p'&&rnd()<.03){const q=rnd();if(q<.4)g.pressA(1);else if(q<.7)g.releaseA(1);else if(q<.85)g.pressB(1);else g.useSkill(P[1],SK[Math.floor(rnd()*SK.length)]);}
    }else{
      const me=P[ME];for(const k of KEYS)g.keys[k]=false;
      if(me.hasBall){const dh=Math.hypot(me.x,me.z+5.9);
        if(!G.cleared){if(dh<7.3)g.keys.KeyS=true;}
        else{if(dh>4){g.keys.KeyW=true;}if(rnd()<.02)g.useSkill(me,SK[Math.floor(rnd()*SK.length)]);if(G.n4&&rnd()<.01)g.passOrSwitch();if(G.n4&&rnd()<.006)g.callScreen();else if(!me.shootPhase&&rnd()<.025)g.pressA();}
        if(me.shootPhase==='charge'&&me.charge>=.6+rnd()*.4)g.releaseA();
      }else{const bh=g.ball.mode==='held'?P[g.ball.holder]:null;
        if(bh&&g.tm(bh.i)!==g.tm(ME)){const tx=bh.x,tz=bh.z-1.1;if(tx>me.x+.3)g.keys.KeyD=true;if(tx<me.x-.3)g.keys.KeyA=true;if(tz>me.z+.3)g.keys.KeyS=true;if(tz<me.z-.3)g.keys.KeyW=true;
          if(rnd()<.01)g.pressB();if(bh.shootPhase==='charge'&&rnd()<.05)g.pressA();}
        else if(g.ball.mode==='loose'){if(g.ball.x>me.x+.3)g.keys.KeyD=true;if(g.ball.x<me.x-.3)g.keys.KeyA=true;if(g.ball.z>me.z+.3)g.keys.KeyS=true;if(g.ball.z<me.z-.3)g.keys.KeyW=true;}
        if(G.n4&&rnd()<.004)g.passOrSwitch();}
    }
    // ---- 한 스텝 ----
    prevPhase=G.phase;prevPause=G.pause;
    try{g.step(1/60);if(i%3===0){g.render(1/20);g.updButtons();g.updSkills();g.updOpp();g.ui();}}catch(e){errs++;viol('throw',mode+' '+(e.stack||e).toString().split('\n').slice(0,3).join(' | '));break;}
    steps++;g.outQ.length=0;
    if(process.env.EXIT&&rnd()<.0004){try{g.showLobby();for(let k=0;k<20;k++)g.render(1/60);const nm=['ai','2v2','2p'][Math.floor(rnd()*3)];G.mode=nm;g.newGame();G.net='host';lastSc=[0,0];noScore=0;}catch(e){viol('exit-restart-throw',(e.stack||e).toString().split('\n').slice(0,3).join(' | '));break;}continue;}
    const b=g.ball,Pn=g.PL,meI=g.ME,tag=mode+'/'+diff+' g'+gi+' t='+(i/60).toFixed(1);
    // ---- 불변조건 ----
    for(const p of Pn){
      for(const k of ['x','y','z','vx','vz','ang','charge'])if(!isFinite(p[k])){viol('nan-player',tag+' p'+p.i+'.'+k+'='+p[k]);}
      if(Math.abs(p.x)>7.3||p.z<-7.3||p.z>4.5)viol('out-of-bounds',tag+' p'+p.i+' '+p.x.toFixed(2)+','+p.z.toFixed(2));
      if(p.y<-.01||p.y>2)viol('bad-height',tag+' p'+p.i+' y='+p.y);
      if(p.hasBall&&!(b.mode==='held'&&b.holder===p.i))viol('hasBall-mismatch',tag+' p'+p.i+' hasBall but ball '+b.mode+' holder '+b.holder+' shootPhase '+p.shootPhase);
      if(p.shootPhase==='charge'&&!p.hasBall)viol('charge-without-ball',tag+' p'+p.i);
      for(const k in p.cd)if(p.cd[k]<0||!isFinite(p.cd[k]))viol('bad-cd',tag+' '+k);
    }
    for(const k of ['x','y','z'])if(!isFinite(b[k]))viol('nan-ball',tag+' '+k+'='+b[k]);
    if(b.mode==='held'){
      const h=Pn[b.holder];
      if(!h)viol('holder-missing',tag+' holder '+b.holder+' P.len '+Pn.length);
      else{if(!h.hasBall)viol('holder-no-flag',tag+' holder p'+h.i);
        if(G.phase!=='scored'&&g.tm(h.i)!==G.off&&G.pause<=0)viol('off-team-mismatch',tag+' holder p'+h.i+' team '+g.tm(h.i)+' G.off '+G.off);}
      if(Pn.filter(p=>p.hasBall).length!==1)viol('multi-hasBall',tag+' n='+Pn.filter(p=>p.hasBall).length);
    }
    if(b.mode==='pass'&&!b.P)viol('pass-noP',tag);
    if(b.mode!==lastMode){lastMode=b.mode;modeT=0;}else modeT+=1/60;
    {const k=b.mode==='held'?('h'+G.off):'x';if(k!==heldKey||G.pause>0){heldKey=k;ballHeldT=0;}else ballHeldT+=1/60;}
    if(b.mode==='pass'&&modeT>2)viol('pass-stuck',tag);
    if(b.mode==='flight'&&modeT>3.5)viol('flight-stuck',tag);
    if(b.mode==='loose'&&modeT>20&&G.pause<=0)viol('loose-stuck',tag+' ball '+b.x.toFixed(1)+','+b.y.toFixed(1)+','+b.z.toFixed(1)+' pickCd '+b.pickCd);
    if(G.pause>0){pauseT+=1/60;if(pauseT>5)viol('pause-stuck',tag+' phase '+G.phase);}else pauseT=0;
    if(G.n4){if(!(meI>=0&&meI<4)||g.tm(meI)!==0)viol('bad-ME',tag+' ME='+meI);if(Pn.length!==4)viol('n4-len',tag);}
    else if(Pn.length!==2)viol('n2-len',tag+' len '+Pn.length);
    if(G.score[0]<lastSc[0]||G.score[1]<lastSc[1])viol('score-decrease',tag);
    if(!(G.sc>=0&&G.sc<=12.001))viol('shotclock-range',tag+' sc='+G.sc);
    if((G.score[0]!==lastSc[0]||G.score[1]!==lastSc[1])&&prevPhase==='scored'&&prevPause>0.05)viol('score-during-pause',tag+' '+G.score.join(':'));
    if(G.box){for(const t of [0,1]){const b=G.box[t];if(b.pts!==G.score[t])viol('box-pts',tag+' t'+t+' box '+b.pts+' score '+G.score[t]);
      if(b.fgm>b.fga||b.tpm>b.tpa||b.tpm>b.fgm)viol('box-shots',tag+' '+JSON.stringify(b));}}
    if(ballHeldT>12.5&&G.pause<=0&&mode!=='practice')viol('held-beyond-shotclock',tag+' held '+ballHeldT.toFixed(1));
    if(G.score[0]===lastSc[0]&&G.score[1]===lastSc[1])noScore+=1/60;else{noScore=0;lastSc=G.score.slice();}
    if(noScore>120&&mode!=='practice'&&mode!=='2p'){viol('no-score-120s',tag+' ball '+b.mode+' holder '+b.holder+' cleared '+G.cleared+' off '+G.off);noScore=0;}
  }
  if(G.state==='over'||mode==='practice')overs++;else viol('game-not-finished',mode+'/'+diff+' g'+gi+' score '+G.score.join(':'));
}
// 1v1로 복귀 확인
G.mode='ai';G.net=null;g.newGame();if(g.PL.length!==2||G.n4)viol('return-1v1','len '+g.PL.length);
console.log('SEED',SEED,'games',games,'finished',overs,'steps',steps,'throws',errs,'violations',vcount);
for(const k in V)console.log('  '+k.padEnd(22),String(V[k].n).padStart(6),' first:',V[k].first);
