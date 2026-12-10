// 빠른 대전·이모지 검사: 먼저 로컬 MQTT(ws://localhost:8899, aedes+ws) 실행 필요
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl']});
const mk=async n=>{const p=await (await b.newContext({viewport:{width:900,height:700}})).newPage();p.on('pageerror',e=>console.log(n,'ERR',String(e).slice(0,150)));
 await p.route('**/three.min.js',r=>r.fulfill({path:''+(process.env.THREE||'/tmp/three.min.js')+'',contentType:'application/javascript'}));
 await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.evaluate(()=>{localStorage.setItem('h1_tut30','1');});await p.reload();await p.waitForTimeout(600);
 await p.evaluate(()=>{__g.MQ_URLS.splice(0,9,'ws://localhost:8899');__g.G.mode='net';document.getElementById('qmBtn').click();});return p;};
const A=await mk('A');await A.waitForTimeout(3000);const B=await mk('B');
for(let i=0;i<30;i++){await A.waitForTimeout(1000);const a=await A.evaluate(()=>[__g.net.open,__g.net.role,__g.G.state].join('/')),bb=await B.evaluate(()=>[__g.net.open,__g.net.role,__g.G.state].join('/'));
 if(i%3===0||a.includes('playing'))console.log(i,'A',a,'B',bb);if(a.includes('playing')&&bb.includes('playing'))break;}
console.log('A log',await A.evaluate(()=>document.getElementById('netLog')&&document.getElementById('netLog').textContent.split('\n').slice(-6).join(' | ')));
console.log('B log',await B.evaluate(()=>document.getElementById('netLog')&&document.getElementById('netLog').textContent.split('\n').slice(-6).join(' | ')));
console.log('QM',await A.evaluate(()=>__g.QM.on),await B.evaluate(()=>__g.QM.on));
await A.evaluate(()=>__g.emoSend(2));await B.waitForTimeout(300);
console.log('emo B sees',await B.evaluate(()=>document.getElementById('emoOp').textContent+' '+document.getElementById('emoOp').className),'bar',await B.evaluate(()=>document.getElementById('emoBar').style.display));
await B.evaluate(()=>__g.emoSend(1));await B.evaluate(()=>__g.emoSend(3));await A.waitForTimeout(300);console.log('A sees',await A.evaluate(()=>document.getElementById('emoOp').textContent));
await B.screenshot({path:'/tmp/qm_guest.png'});await b.close();process.exit(0);})();
