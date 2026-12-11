// 실제 공개 서버(0.peerjs.com·MQTT)로 4자리 코드 연결 검사. MODE=both|peer|mqtt, HTTPS_PROXY 있으면 사용. THREE 경로는 파일 안에서 수정
// 실제 공개 서버로 4자리 코드 연결 검사. MODE=both|peer|mqtt
const {chromium}=require('playwright');const MODE=process.env.MODE||'both';
(async()=>{const b=await chromium.launch({...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--use-gl=swiftshader','--enable-webgl']});
const mk=async n=>{const c=await b.newContext({viewport:{width:800,height:600},ignoreHTTPSErrors:true});const p=await c.newPage();
 p.on('pageerror',e=>console.log(n,'ERR',String(e).slice(0,150)));
 await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE||'/tmp/three.min.js',contentType:'application/javascript'}));
 if(MODE==='mqtt')await p.route(/peerjs/,r=>r.abort());
 await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.evaluate(()=>localStorage.setItem('h1_tut30','1'));await p.reload();await p.waitForTimeout(600);
 if(MODE==='peer')await p.evaluate(()=>__g.MQ_URLS.splice(0,9));
 await p.evaluate(()=>{window._log=[];const d=document.createElement('pre');d.id='netLog';d.style.display='none';document.body.appendChild(d);});return p;};
const A=await mk('A'),B=await mk('B');const t0=Date.now();
const code=await A.evaluate(()=>__g.pjHost(t=>window._log.push(t)).then(c=>c,e=>'ERR '+e));
console.log(MODE,'방 코드',code,((Date.now()-t0)/1000).toFixed(1)+'s');
const t1=Date.now();const j=await B.evaluate(c=>Promise.race([__g.pjJoin(c,t=>window._log.push(t)).then(()=>'ok',e=>'ERR '+e),new Promise(r=>setTimeout(()=>r('timeout'),40000))]),code);
await A.waitForTimeout(1500);
console.log('참가',j,((Date.now()-t1)/1000).toFixed(1)+'s','A open',await A.evaluate(()=>__g.net.open),'B open',await B.evaluate(()=>__g.net.open));
for(const [n,P] of [['A',A],['B',B]])console.log(n+'로그',await P.evaluate(()=>{const e=document.getElementById('netLog');return (e?e.textContent:'(없음)').split('\n').slice(-10).join(' | ')+' || st:'+window._log.slice(-3).join(' / ');}));
await b.close();process.exit(0);})();
