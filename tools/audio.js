const fs=require('fs');
const calls=[],bufs=[];
const param=()=>({setValueAtTime(){calls.push('p');},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},value:0});
const node=()=>({connect(){},start(){},stop(){},frequency:param(),gain:param(),Q:{},type:'',buffer:null});
class AC{constructor(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};}
 createOscillator(){calls.push('osc');return node();} createGain(){return node();} createBiquadFilter(){return node();}
 createBufferSource(){calls.push('noise');const n=node();n.playbackRate={value:1};return n;} createBuffer(c,n){const ch=[...Array(c)].map(()=>new Float32Array(n));bufs.push(ch);return {sampleRate:8000,getChannelData:i=>ch[i]};} resume(){}}
global.AudioContext=AC;
let src=fs.readFileSync('/tmp/t/run.js','utf8').split("const {G,P")[0].replace("global.window=global;","global.window=global;");
eval(src);
const {G,P,ball,step,newGame,SFX}=window.__g;
for(const k of ['bounce','swish','rim','steal','block','whiff','buzz'])SFX[k](.8,1);
SFX.swish(.1);
newGame();for(let i=0;i<600;i++)step(1/60);
let bad=0;for(const b of bufs)for(const c of b)for(const v of c)if(!isFinite(v)||Math.abs(v)>1.01)bad++;
console.log('buffers',bufs.length,'bad samples',bad);
console.log('audio calls: osc',calls.filter(c=>c==='osc').length,'noise',calls.filter(c=>c==='noise').length,'ok');
