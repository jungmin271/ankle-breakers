// 앱용 www 폴더 만들기: index.html·아이콘 복사, three.js는 앱 안에 넣어 오프라인 실행, 서비스 워커는 앱에선 끔
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'),W=path.join(R,'www');
fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(path.join(W,'vendor'),{recursive:true});
const three=[path.join(R,'node_modules/three/build/three.min.js'),process.env.THREE].find(f=>f&&fs.existsSync(f));
if(!three){console.error('three.min.js 없음: 먼저 npm install');process.exit(1);}
fs.copyFileSync(three,path.join(W,'vendor/three.min.js'));
let h=fs.readFileSync(path.join(R,'index.html'),'utf8');
const cdn='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" crossorigin="anonymous"></script>';
if(!h.includes(cdn)){console.error('three.js 스크립트 태그를 못 찾음');process.exit(1);}
h=h.replace(cdn,'<script src="vendor/three.min.js"></script>');
h=h.replace(/<script>if\('serviceWorker' in navigator[^<]*<\/script>/,'');
h=h.replace(/<link rel="manifest"[^>]*>/,'');
fs.writeFileSync(path.join(W,'index.html'),h);
fs.cpSync(path.join(R,'icons'),path.join(W,'icons'),{recursive:true});
console.log('www 준비 완료:',fs.readdirSync(W).join(', '));
