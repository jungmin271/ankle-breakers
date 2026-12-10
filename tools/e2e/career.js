const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const p=await (await b.newContext({viewport:{width:1000,height:760}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
  await p.route('**/three.min.js',r=>r.fulfill({path:''+(process.env.THREE||'/tmp/three.min.js')+'',contentType:'application/javascript'}));
  await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('h1_tut30','1');localStorage.setItem('h1_gfx','"0"');});await p.reload();await p.waitForTimeout(800);
  // 라운드로빈 검사
  console.log('RR ok',await p.evaluate(()=>{const seen=new Set();for(let w=0;w<7;w++){const pr=__g.carPairs(w);const u=new Set(pr.flat());if(u.size!==8)return 'dup week '+w;for(const [a,b] of pr){const k=Math.min(a,b)+'-'+Math.max(a,b);if(seen.has(k))return 'repeat '+k;seen.add(k);}}return seen.size;}));
  await p.click('#careerBtn');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/car_new.png'});
  await p.click('[data-c="jet"]');await p.waitForTimeout(300);
  await p.click('[data-a="spd"]');await p.click('[data-a="shot"]');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/car_hub.png'});
  const play=async(win)=>{await p.click('#carGo');await p.waitForTimeout(500);
    await p.evaluate(win=>{const A=__g;let n=0;while(n<60*300&&A.G.state==='playing'){const q=Math.random(),me=A.PL[0];if(q<.02)A.hin('pressA',0);else if(q<.05&&me.shootPhase==='charge')A.hin('releaseA',0);if(win){A.G.score[1]=0;if(A.G.score[0]<A.G.target-2)A.G.score[0]=A.G.target-2;}else{A.G.score[0]=0;}A.step(1/60);n++;}if(A.G.state==='playing'){A.G.score[win?0:1]=A.G.target-2;A.scorePoint(win?0:1,2);}},win);await p.waitForTimeout(2700);
    const t=await p.evaluate(()=>document.getElementById('overCar').innerText.replace(/\n/g,' | '));await p.click('#againBtn');await p.waitForTimeout(300);return t;};
  for(let w=0;w<7;w++)console.log('w'+(w+1),await play(w!==2));
  console.log('hub:',await p.evaluate(()=>document.querySelector('#carCard .mut').textContent));
  await p.screenshot({path:'/tmp/car_po.png'});
  if(await p.$('#carGo')){console.log('semi',await play(true));if(await p.$('#carGo'))console.log('final',await play(true));}
  console.log('end:',await p.evaluate(()=>JSON.stringify({s:__g.CAR.season,t:__g.CAR.titles,hist:__g.CAR.hist,sp:__g.CAR.sp,ach:Object.keys(__g.ACHS)})));
  if(await p.$('#carNS')){await p.click('#carNS');await p.waitForTimeout(300);console.log('season2:',await p.evaluate(()=>__g.CAR.season+' week '+__g.CAR.week+' rivals '+__g.CAR.riv.map(r=>r.rt).join(',')));}
  console.log('rival',await p.evaluate(()=>__g.CAR.rival+' beatBy '+__g.CAR.beatBy));
  // 팀원 영입 → 2대2
  const mb=await p.$('[data-mate]');if(mb){await mb.click();await p.waitForTimeout(200);}
  console.log('mate',await p.evaluate(()=>__g.CAR.mate+' duo '+__g.CAR.duo+' sp '+__g.CAR.sp));
  await p.evaluate(()=>{const d=document.querySelector('.cst');if(d)d.open=true;});await p.screenshot({path:'/tmp/car_hub2.png',fullPage:true});
  console.log('s2w1',await play(true));
  console.log('2v2?',await p.evaluate(()=>__g.G.n4+' '+__g.PL.length+' st '+JSON.stringify(__g.CAR.st)));
  await p.click('#carBack');await p.waitForTimeout(300);console.log('lobby:',await p.evaluate(()=>__g.G.diff+' '+__g.G.target+' '+document.getElementById('careerInfo').textContent));
  console.log('errs',errs.slice(0,3));await b.close();})();
