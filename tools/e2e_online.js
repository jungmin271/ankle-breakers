// 실행: MODE=normal|freeze|kill node tools/e2e_online.js <index.html 절대경로>  (THREE 로컬 경로는 스크립트 안에서 수정)
// 진짜 크롬 2개 + 진짜 WebRTC, PeerJS 서버만 Playwright routeWebSocket으로 흉내
const {chromium}=require('playwright');
const HTML=process.argv[2];
const clients={};const log=[];
const MODE=process.env.MODE||'normal';const toks={};let freezeUntil=0,hostId='';
function deliver(t,m){const d=JSON.stringify(m);if(m.dst===hostId&&Date.now()<freezeUntil){setTimeout(()=>{const t2=clients[m.dst];if(t2)t2.send(d);},freezeUntil-Date.now());return;}t.send(d);}
function server(ws){
  const u=new URL(ws.url());const id=u.searchParams.get('id'),tok=u.searchParams.get('token');
  if(clients[id]&&toks[id]!==tok){ws.send('{"type":"ID-TAKEN"}');ws.close();return;}
  clients[id]=ws;toks[id]=tok;ws.send('{"type":"OPEN"}');if(!id.includes('-g'))hostId=id;
  ws.onMessage(d=>{const m=JSON.parse(d);m.src=id;if(m.type==='HEARTBEAT')return;log.push(id.slice(-6)+'>'+m.type+':'+(m.payload&&m.payload.k));
    const t=clients[m.dst];if(t)deliver(t,m);else setTimeout(()=>{const t2=clients[m.dst];if(t2)deliver(t2,m);else ws.send(JSON.stringify({type:'EXPIRE',src:m.dst,dst:id}));},500);});
  ws.onClose(()=>{if(clients[id]===ws)delete clients[id];});
  if(MODE==='kill'&&id===hostId&&!server.killed){server.killed=1;setTimeout(()=>{log.push('[방장 소켓 끊음]');delete clients[id];ws.close();},700);}
}
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const mk=async(name)=>{const c=await b.newContext({viewport:{width:1000,height:700}});const p=await c.newPage();
    p.on('pageerror',e=>console.log(name,'PAGEERR',String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')console.log(name,'console',m.text().slice(0,200));});
    await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/claude-0/s/314727921722/scratchpad/three/package/build/three.min.js',contentType:'application/javascript'}));
    await p.routeWebSocket(/peerjs/,server);
    await p.goto('file://'+HTML);await p.waitForTimeout(800);
    await p.evaluate(()=>document.querySelector('[data-m="net"]').click());await p.waitForTimeout(200);return p;};
  const H=await mk('H'),G=await mk('G');
  const msg=p=>p.evaluate(()=>document.getElementById('netMsg').textContent);
  await H.evaluate(()=>document.getElementById('netHostBtn').click());
  await H.waitForTimeout(1500);
  const code=await H.evaluate(()=>{const e=document.querySelector('.roomCode');return e?e.textContent:null;});
  console.log('방장 코드',code,'|',await msg(H));
  if(MODE==='freeze'){freezeUntil=Date.now()+10000;log.push('[방장 10초 멈춤]');}
  await G.evaluate(()=>document.getElementById('netJoinBtn').click());await G.waitForTimeout(300);
  await G.evaluate(c=>{document.getElementById('codeIn').value=c;document.getElementById('joinGo').click();},code);
  for(let i=0;i<60;i++){await H.waitForTimeout(500);
    const s=await Promise.all([H,G].map(p=>p.evaluate(()=>[__g.net.open,__g.net.pc&&__g.net.pc.connectionState,__g.net.pc&&__g.net.pc.iceConnectionState])));
    if(i%4===0||s[0][0])console.log((i/2).toFixed(1)+'s','H',JSON.stringify(s[0]),'G',JSON.stringify(s[1]));
    if(s[0][0]&&s[1][0])break;}
  console.log('H log:\n'+await H.evaluate(()=>(document.getElementById('netLog')||{}).textContent));console.log('G log:\n'+await G.evaluate(()=>(document.getElementById('netLog')||{}).textContent));
  console.log('H msg:',await msg(H));console.log('G msg:',await msg(G));console.log('server:',log.join(' '));
  // 경기 시작해서 데이터 흐르는지
  await H.evaluate(()=>document.getElementById('startBtn').click());await H.waitForTimeout(2500);
  console.log('게스트 상태',await G.evaluate(()=>[__g.G.net,__g.G.state,Math.round(__g.net.ping*1000)+'ms']),'방장 핑',await H.evaluate(()=>Math.round(__g.net.ping*1000)+'ms'));
  await b.close();
})();
