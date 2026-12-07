const fs=require('fs');
const pre=fs.readFileSync('/tmp/p10/audio3.js','utf8');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
eval(pre.replace(/^const /gm,'var '));
const SR=44100;
SND.a={sampleRate:SR,createBuffer:(c,n)=>{const ch=[...Array(c)].map(()=>new Float32Array(n));return {getChannelData:i=>ch[i]};}};
function gen(name,dur,v){return sndBuf(name,v).getChannelData(0);}
function wav(path,ch){ // ch: [L,R]
  const n=ch[0].length,buf=Buffer.alloc(44+n*4);
  buf.write('RIFF',0);buf.writeUInt32LE(36+n*4,4);buf.write('WAVE',8);buf.write('fmt ',12);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);
  buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(n*4,40);
  for(let i=0;i<n;i++)for(let c=0;c<2;c++)buf.writeInt16LE(Math.round(clamp(ch[c][i],-1,1)*32767),44+i*4+c*2);
  fs.writeFileSync(path,buf);}
// 데모: 체육관(실내 잔향) 장면
const T=9,L=new Float32Array(SR*T),R=new Float32Array(SR*T);
function add(sig,t,g,pan,rate){rate=rate||1;const p=(pan||0)*.7,gl=g*Math.cos((p+1)*Math.PI/4),gr=g*Math.sin((p+1)*Math.PI/4),o=Math.floor(t*SR);
  for(let i=0;i<sig.length/rate;i++){const j=i*rate,k=Math.floor(j),f=j-k,v=(sig[k]||0)*(1-f)+(sig[k+1]||0)*f;if(o+i<L.length){L[o+i]+=v*gl;R[o+i]+=v*gr;}}}
const bW=[1,2,3].map(v=>gen('bounce',.32,v)),sq=[0,1,2].map(v=>gen('squeak',.2,v)),sw=gen('swish',.5),rim=gen('rim',1.1),bd=gen('board',.4),ct=gen('catch',.1);
let t=.3;
// 제자리 드리블 4번 (0.55초)
for(let i=0;i<4;i++){add(bW[i%3],t,.8,-.3,.98+Math.random()*.06);t+=.55;}
// 달리며 드리블 4번 (0.38초)
for(let i=0;i<4;i++){add(bW[i%3],t,.85,-.1+i*.08,1.0+Math.random()*.05);t+=.38;}
// 크로스오버: 끼익 + 낮고 빠른 바운스
add(sq[1],t-.05,.35,.1);add(bW[0],t+.05,.95,.15,1.08);t+=.26;add(bW[2],t,.75,.2,1.0);t+=.45;
// 점프슛 → 스윙
add(ct,t,.6,.2);t+=.9;add(sw,t,.9,0);t+=1.1;
// 미스: 백보드 → 림 → 바닥 바운스들
add(bd,t,.8,0);add(rim,t+.04,.7,0);let h=.8;for(let i=0;i<4;i++){t+=.35*h+.15;add(bW[i%3],t,.7*h,.3,1.0);h*=.7;}
// 간단한 체육관 잔향 (콤 필터 + 올패스)
function reverb(x,mix){const y=new Float32Array(x.length);const combs=[1557,1617,1491,1422].map(d=>({d,b:new Float32Array(d),i:0,fb:.84}));
  for(let n=0;n<x.length;n++){let s=0;for(const c of combs){const o=c.b[c.i];c.b[c.i]=x[n]+o*c.fb*0.98;c.i=(c.i+1)%c.d;s+=o;}y[n]=x[n]+s*mix/4;}return y;}
const Lr=reverb(L,.35),Rr=reverb(R,.33);
let pk=0;for(let i=0;i<Lr.length;i++)pk=Math.max(pk,Math.abs(Lr[i]),Math.abs(Rr[i]));for(let i=0;i<Lr.length;i++){Lr[i]*=.9/pk;Rr[i]*=.9/pk;}
wav('/tmp/snd/sound_demo_gym.wav',[Lr,Rr]);
console.log('ok peak',pk.toFixed(2));
