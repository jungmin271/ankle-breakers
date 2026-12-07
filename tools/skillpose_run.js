// 미니 THREE로 실제 관절 변환을 계산해 포즈를 JSON으로 덤프 (렌더러 없이 눈으로 확인하려고)
const fs=require('fs'),vm=require('vm');
const stubSrc=fs.readFileSync('/tmp/t/run.js','utf8').split('\n')[1];
const game=fs.readFileSync('/tmp/game.js','utf8');
const sb={};sb.window=sb;vm.createContext(sb);
vm.runInContext(`${stubSrc}
class V3{constructor(x,y,z){this.x=x||0;this.y=y||0;this.z=z||0;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}setScalar(s){this.x=this.y=this.z=s;return this;}project(){return this;}multiplyScalar(){return this;}addScaledVector(){return this;}lerp(){return this;}copy(o){this.x=o.x;this.y=o.y;this.z=o.z;return this;}}
class Obj{constructor(){this.position=new V3();this.rotation=new V3();this.scale=new V3(1,1,1);this.children=[];this.parent=null;this.visible=true;}
 add(o){this.children.push(o);o.parent=this;return o;} remove(o){const i=this.children.indexOf(o);if(i>=0)this.children.splice(i,1);o.parent=null;}
 traverse(f){f(this);this.children.forEach(c=>c.traverse(f));} lookAt(){} }
class Mesh extends Obj{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true;}}
const geo=n=>class{constructor(...a){this.type=n;this.args=a;}dispose(){}};
const mat=class{constructor(o){o=o||{};this._c=o.color==null?0xffffff:o.color;const me=this;this.color=new Proxy({},{get:(t,k)=>k==='setHex'?(h=>{me._c=h;}):(k==='hex'?me._c:((...a)=>this.color)),set:()=>true});this.isMat=true;}dispose(){}};
class V2{constructor(x,y){this.x=x;this.y=y;}}
const C={Vector2:V2,Group:Obj,Object3D:Obj,Mesh,Vector3:V3,MeshStandardMaterial:mat,MeshBasicMaterial:mat};
['Cylinder','Sphere','Box','Lathe','Cone','Torus','Plane','Circle','Ring'].forEach(n=>C[n+'Geometry']=geo(n));
const base=stub();
window.THREE=new Proxy({},{get:(t,k)=>C[k]||base[k]});
const mkEl=()=>stub();const els={};
window.innerWidth=1280;window.innerHeight=720;window.devicePixelRatio=1;window.addEventListener=()=>{};
window.navigator={maxTouchPoints:0};
window.document={getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>stub(),querySelectorAll:()=>[]};
window.requestAnimationFrame=()=>{};window.setTimeout=(f)=>0;window.performance={now:()=>0};window.Math=Math;`,sb);
vm.runInContext(game,sb);const g=sb.__g,G=g.G,b=g.ball;
// 행렬
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const o=new Array(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
function local(o){const{x:a,y:b2,z:c}=o.rotation,sx=o.scale.x,sy=o.scale.y,sz=o.scale.z;
 const Rx=[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1];
 const Ry=[Math.cos(b2),0,-Math.sin(b2),0,0,1,0,0,Math.sin(b2),0,Math.cos(b2),0,0,0,0,1];
 const Rz=[Math.cos(c),Math.sin(c),0,0,-Math.sin(c),Math.cos(c),0,0,0,0,1,0,0,0,0,1];
 let R=mul(mul(Rx,Ry),Rz);const S=[sx,0,0,0,0,sy,0,0,0,0,sz,0,0,0,0,1];const T=I();T[12]=o.position.x;T[13]=o.position.y;T[14]=o.position.z;return mul(T,mul(R,S));}
function dump(p,extra){const out=[];
 (function rec(o,M,vis){const m=mul(M,local(o));const v=vis&&o.visible!==false;
  if(o.isMesh&&v&&o.geometry&&o.geometry.type&&['Cylinder','Sphere','Box','Lathe','Cone'].includes(o.geometry.type))out.push({t:o.geometry.type,a:o.geometry.args.map(x=>Array.isArray(x)?x.map(q=>q&&q.x!=null?[q.x,q.y]:q):x),m,c:o.material&&o.material._c});
  o.children.forEach(c=>rec(c,m,v));})(p.g,I(),true);
 return Object.assign({meshes:out},extra||{});}
function settle(n){for(let i=0;i<n;i++){g.step(1/60);G.pause=0;g.render(1/60);}}
const shots=[];
function snap(name,p){shots.push(Object.assign(dump(p,{name,ball:[b.x,b.y,b.z],ang:p.ang,px:p.x,pz:p.z}),{}));}
G.mode='practice';g.newGame();G.net='host';G.pause=0;G.phase='play';
const P=g.PL;

const ball=b;const p=P[0];g.setChar(p,"jet");G.net="host";
const out=[];
for(const mv of ['cross','leg','spin','step','dash']){
  G.mode='practice';g.newGame();G.net='host';G.pause=0;G.phase='play';
  p.x=0;p.z=2;p.ang=0;p.vx=p.vz=0;p.y=0;p.hasBall=true;ball.mode='held';ball.holder=0;
  for(const k in g.keys)g.keys[k]=false;
  settle(30);
  p.cd[mv]=0;p.lastT=99;g.useSkill(p,mv,1,-.3);
  let snapped=false;
  for(let i=0;i<40;i++){g.step(1/60);G.pause=0;g.render(1/60);
    if(!snapped&&p.drMv===mv&&p.drMvT>.45){snap(mv+' 기술중',p);snapped=true;}}
  if(!snapped)snap(mv+' 기술중(없음)',p);
}
fs.writeFileSync('/tmp/pose.json',JSON.stringify(shots));console.log('shots',shots.length);
