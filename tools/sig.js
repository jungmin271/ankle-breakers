// 4자리 코드 연결 검사: PeerJS 서버 규칙(OPEN/ID-TAKEN/src 붙여 전달/EXPIRE)을 흉내 낸 가짜 서버 + 가짜 WebRTC
const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
// ---- 가짜 PeerJS 서버 ----
const clients={};let relayed=0;const log=[];
function srvSend(id,m){const c=clients[id];if(c)setTimeout(()=>c.onmessage&&c.onmessage({data:JSON.stringify(m)}),5);}
class FakeWS{constructor(url){const q=new URL(url);this.id=q.searchParams.get('id');this.readyState=0;this.url=url;
  setTimeout(()=>{if(!q.searchParams.get('key')||!q.searchParams.get('token')){this.onmessage({data:'{"type":"ERROR"}'});return;}
    if(clients[this.id]){this.onmessage&&this.onmessage({data:'{"type":"ID-TAKEN","payload":{"msg":"ID is taken"}}'});this.close();return;}
    clients[this.id]=this;this.readyState=1;this.onmessage&&this.onmessage({data:'{"type":"OPEN"}'});},10);}
  send(d){const m=JSON.parse(d);m.src=this.id;if(m.type==='HEARTBEAT')return;relayed++;log.push(m.type+(m.payload&&m.payload.k?':'+m.payload.k:''));
    if(clients[m.dst])srvSend(m.dst,m);else if(m.type!=='LEAVE'&&m.type!=='EXPIRE')setTimeout(()=>{if(clients[m.dst])srvSend(m.dst,m);else srvSend(m.src,{type:'EXPIRE',src:m.dst,dst:m.src});},300);}
  close(){if(clients[this.id]===this)delete clients[this.id];this.readyState=3;}}
// ---- 가짜 WebRTC ----
const pcs={};let pcN=0;
class FakeDC{constructor(label,opts){this.label=label;this.opts=opts||{};this.readyState='connecting';this.peer=null;}
  send(d){if(this.readyState!=='open')throw new Error('not open');const p=this.peer;setTimeout(()=>p.onmessage&&p.onmessage({data:d}),2);}
  close(){this.readyState='closed';}}
class FakePC{constructor(cfg){this.cfg=cfg;this.id='pc'+(++pcN);pcs[this.id]=this;this.chs=[];this.iceGatheringState='complete';this.connectionState='new';}
  createDataChannel(l,o){const c=new FakeDC(l,o);this.chs.push(c);return c;}
  async createOffer(){return {type:'offer',sdp:'v=0 '+this.id+' '+'x'.repeat(800)};}
  async createAnswer(){return {type:'answer',sdp:'v=0 '+this.id+' '+'y'.repeat(800)};}
  async setLocalDescription(d){this.localDescription=d;}
  async setRemoteDescription(d){const other=pcs[d.sdp.split(' ')[1]];if(!other)throw new Error('bad sdp');this.remote=other;
    if(d.type==='answer'){// 호스트 쪽: 채널 연결
      for(const c of this.chs){const g=new FakeDC(c.label,c.opts);c.peer=g;g.peer=c;other.ondatachannel&&other.ondatachannel({channel:g});}
      setTimeout(()=>{this.connectionState=other.connectionState='connected';for(const c of this.chs){c.readyState=c.peer.readyState='open';}for(const c of this.chs){c.onopen&&c.onopen();c.peer.onopen&&c.peer.onopen();}},20);}}
  addEventListener(){} close(){this.connectionState='closed';}}
function inst(name){
  const sb={};sb.window=sb;sb.__name=name;
  vm.createContext(sb);
  Object.assign(sb,{setTimeout,clearTimeout,setInterval,clearInterval,URL,TextEncoder,TextDecoder,Response,CompressionStream,DecompressionStream,Uint8Array,ArrayBuffer,Promise,JSON,console});
  vm.runInContext(`${stubSrc}
  const mkEl=()=>stub();const els={};
  window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
  window.navigator={maxTouchPoints:0};
  window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
  window.THREE=stub();window.requestAnimationFrame=()=>{};window.performance={now:()=>Date.now()};
  window.btoa=s=>Buffer.from(s,'binary').toString('base64');window.atob=s=>Buffer.from(s,'base64').toString('binary');`,Object.assign(sb,{Buffer}));
  sb.WebSocket=FakeWS;sb.RTCPeerConnection=FakePC;
  vm.runInContext(game,sb);
  return sb;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,msg)=>{console.log((c?'OK  ':'FAIL')+' '+msg);if(!c)fails++;};
(async()=>{
  // 1) 정상 연결
  const H=inst('H'),G=inst('G');const hs=[],gs=[];
  const code=await H.__g.pjHost(t=>hs.push(t));
  ok(/^\d{4}$/.test(code),'방 코드 4자리: '+code);
  ok(!!clients['ankleb1-'+code],'서버에 방장 등록');
  await G.__g.pjJoin(code,t=>gs.push(t));
  await wait(200);
  ok(H.__g.net.open&&G.__g.net.open,'양쪽 연결 열림');
  ok(H.__g.net.role==='host'&&G.__g.net.role==='guest','역할 host/guest');
  ok(H.__g.net.u.opts.ordered===false&&H.__g.net.u.opts.maxRetransmits===0,'게임 채널은 직접·비신뢰(렉 최소) 그대로');
  ok(Object.keys(clients).length===0,'연결 후 짝짓기 서버 연결 끊김 (남은 접속 '+Object.keys(clients).length+')');
  ok(H.__g.net.guestChar!==undefined,'게스트 hello 도착');
  console.log('   서버로 오간 메시지:',log.join(' → '));
  // 실제 데이터가 서버를 안 거치는지
  const before=relayed;H.__g.net.u.send(JSON.stringify(H.__g.snapPack()));await wait(20);
  ok(relayed===before,'게임 데이터는 서버를 안 거침');
  // 2) 없는 코드
  const G2=inst('G2');let err='';try{await G2.__g.pjJoin('0000',()=>{});}catch(e){err=e.message;}
  ok(/못 찾았어요/.test(err),'없는 코드 → "'+err+'"');
  // 3) 이미 찬 방
  const H3=inst('H3'),G3=inst('G3'),G4=inst('G4');const c3=await H3.__g.pjHost(()=>{});
  await G3.__g.pjJoin(c3,()=>{});await wait(100);
  // 방장 연결되면 서버에서 빠지므로 세 번째 사람은 방을 못 찾음
  err='';try{await G4.__g.pjJoin(c3,()=>{});}catch(e){err=e.message;}
  ok(/못 찾았어요|이미/.test(err),'찬 방에 3번째 참가 → "'+err+'"');
  // 4) 코드 겹침 → 다른 코드로 재시도
  const real=Math.random;let k=0;const H5=inst('H5');vm.runInContext("Math",H5).random=()=>{k++;return k===1?0:real();};
  const fake=new FakeWS('wss://x/peerjs?key=peerjs&id=ankleb1-1000&token=t');await wait(30);
  const c5=await H5.__g.pjHost(()=>{});ok(c5!=='1000'&&/^\d{4}$/.test(c5),'코드 겹치면 새 코드: '+c5);
  console.log(fails?'실패 '+fails:'전부 통과');process.exit(fails?1:0);
})().catch(e=>{console.log('ERR',e);process.exit(1);});
