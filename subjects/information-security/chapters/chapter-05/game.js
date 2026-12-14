import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { P } from './data/nodes.js';
import { nodeLearning } from './data/node-learning.js';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ac7d2);
scene.fog=new THREE.FogExp2(0x9ac7d2,0.009);
const camera=new THREE.PerspectiveCamera(80,innerWidth/innerHeight,.1,900);
camera.position.set(0,1.75,8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;
scene.add(new THREE.HemisphereLight(0xe6f7ff,0x334a40,2.1));
const sun=new THREE.DirectionalLight(0xffe6bf,2.2);sun.position.set(-35,65,30);sun.castShadow=false;scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x426d61),roadMat=mat(0x354653),edgeMat=mat(0xe0c98f),stoneMat=mat(0x82969a);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,1400),groundMat);ground.rotation.x=-Math.PI/2;ground.position.set(0,-.12,-480);ground.receiveShadow=true;scene.add(ground);
const route=Object.keys(P);
const progressKey='derasmap-ch05-firstperson-progress';
let completed=Math.max(0,Math.min(route.length,Number(localStorage.getItem(progressKey)||0)));
const stations=[];
function routePoint(i){return {x:Math.sin(i*.58)*8+Math.sin(i*.17)*3,z:-8-i*27};}
function makeLabel(text,color='#ffffff'){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='rgba(5,18,30,.82)';ctx.strokeStyle='rgba(180,240,240,.8)';ctx.lineWidth=5;
 const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke()};
 rr(8,8,496,112,24);ctx.fillStyle=color;ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text.slice(0,34),256,65);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 sprite.scale.set(12,3,1);return sprite;
}
function addTree(x,z,scale=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.32*scale,2.2*scale,7),mat(0x604b38));trunk.position.set(x,1.05*scale,z);trunk.castShadow=true;scene.add(trunk);
 for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.35-j*.18)*scale,2.3*scale,7),mat(j%2?0x2d705d:0x347d67));crown.position.set(x,(2.4+j*.7)*scale,z);crown.castShadow=true;scene.add(crown)}
}
function addRock(x,z,s){const o=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),stoneMat);o.position.set(x,s*.55,z);o.rotation.set(Math.random(),Math.random(),Math.random());o.castShadow=true;scene.add(o)}
for(let z=20;z>-900;z-=36){addTree(-27-Math.sin(z*.02)*4,z,.8+Math.abs(Math.sin(z))*.4);addTree(27+Math.cos(z*.025)*4,z,.8+Math.abs(Math.cos(z))*.4);if(z%44===0){addRock(-22,z-9,1.3);addRock(22,z-4,1.1)}}
const road=new THREE.Mesh(new THREE.PlaneGeometry(34,1100),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,.015,-480);road.receiveShadow=true;scene.add(road);
for(const x of [-17,17]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.22,.18,1100),edgeMat);curb.position.set(x,.1,-480);scene.add(curb)}
for(let z=18;z>-1040;z-=18){const dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,3.2),mat(0xd8d4b5));dash.position.set(0,.04,z);scene.add(dash)}
route.forEach((id,i)=>{
 const p=routePoint(i),data=P[id],group=new THREE.Group();group.position.set(p.x,0,p.z);scene.add(group);
 const glow=new THREE.Mesh(new THREE.TorusGeometry(3.25,.12,12,64),new THREE.MeshBasicMaterial({color:i<completed?0x79edb7:0x74e7ed}));glow.rotation.x=Math.PI/2;glow.position.y=.18;group.add(glow);
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3,.35,32),new THREE.MeshStandardMaterial({color:i<completed?0x277b65:0x2a5266,metalness:.3,roughness:.55}));pad.position.y=.1;pad.castShadow=true;pad.receiveShadow=true;group.add(pad);
 const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,5.8,12),new THREE.MeshStandardMaterial({color:i<completed?0x6ee5b0:0x8cecf0,emissive:i<completed?0x145b3e:0x164d5a,emissiveIntensity:1.3,metalness:.35}));pillar.position.y=3.1;group.add(pillar);
 const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),new THREE.MeshStandardMaterial({color:i<completed?0x8affc9:0xc4ffff,emissive:i<completed?0x27a86c:0x3bced6,emissiveIntensity:1.8,metalness:.3}));orb.position.y=6.5;group.add(orb);
 const label=makeLabel(data.en,i<completed?'#8dffca':'#ffffff');label.position.set(0,9.2,0);group.add(label);
 stations.push({id,index:i,group,orb,glow,point:new THREE.Vector3(p.x,0,p.z)});
});
const player={velocity:new THREE.Vector3(),yaw:0,pitch:0,speed:10};
const keys={};let panelOpen=false,activeIndex=-1,started=false;
const prompt=document.querySelector('#prompt'),panel=document.querySelector('#stationPanel'),backdrop=document.querySelector('#panelBackdrop');
function updateHud(){document.querySelector('#progressText').textContent=completed+' / '+route.length+' محطة';document.querySelector('#progressFill').style.width=(completed/route.length*100)+'%'}
function closestStation(){
 let best=null,dist=Infinity;
 for(const s of stations){if(s.index!==completed)continue;const d=camera.position.distanceTo(new THREE.Vector3(s.point.x,1.5,s.point.z));if(d<dist){best=s;dist=d}}
 return dist<9?best:null;
}
let currentQuiz={questions:[],index:0,correct:0,answered:false};
function makeStationQuestions(id){
 const d=P[id],learning=nodeLearning[id]||{};
 const first=learning.quiz||{question:'Which statement best describes '+d.en+'?',options:[d.def,'It is unrelated to operating-system security.','It automatically grants every user full access.'],answer:0,explanation:d.desc};
 const correct=(d.points&&d.points.length?d.points[0]:d.def);
 const otherPoints=route.filter(other=>other!==id).map(other=>P[other].points?.[0]).filter(Boolean);
 const distractors=otherPoints.slice((route.indexOf(id)*2)%Math.max(1,otherPoints.length));
 const choices=[correct,...distractors.slice(0,2)];
 const answer=(route.indexOf(id)+1)%3;
 const rotated=choices.map((_,i)=>choices[(i-answer+3)%3]);
 return [first,{question:'أي عبارة تمثل نقطة أساسية ضمن '+d.en+'؟',options:rotated,answer,explanation:'هذه العبارة واردة ضمن النقاط الأساسية لهذا المفهوم: '+correct}];
}
function renderQuiz(){
 const host=document.querySelector('#quizArea');
 const q=currentQuiz.questions[currentQuiz.index];
 if(!q){host.innerHTML='<div class="quiz-done">✓ أجبتِ عن السؤالين بشكل صحيح. تقدرين تفتحين الطريق للمحطة التالية.</div>';document.querySelector('#completeStation').hidden=false;return;}
 document.querySelector('#completeStation').hidden=true;
 host.innerHTML='<div class="quiz-head"><span>اختبار المحطة</span><b>السؤال '+(currentQuiz.index+1)+' من 2</b></div><p class="quiz-question"></p><div class="quiz-options"></div><div class="quiz-feedback" aria-live="polite"></div>';
 host.querySelector('.quiz-question').textContent=q.question;
 const options=host.querySelector('.quiz-options'),feedback=host.querySelector('.quiz-feedback');
 q.options.forEach((option,index)=>{const button=document.createElement('button');button.className='quiz-option';button.textContent=option;button.onclick=()=>{if(currentQuiz.answered)return;currentQuiz.answered=true;if(index===q.answer){currentQuiz.correct++;button.classList.add('correct');feedback.textContent='إجابة صحيحة. '+(q.explanation||'');const next=document.createElement('button');next.className='quiz-next';next.textContent=currentQuiz.index===1?'عرض النتيجة':'السؤال التالي';next.onclick=()=>{currentQuiz.index++;currentQuiz.answered=false;renderQuiz()};host.append(next)}else{button.classList.add('wrong');feedback.textContent='مو صحيح، حاولي مرة ثانية. '+(q.explanation||'');const retry=document.createElement('button');retry.className='quiz-next';retry.textContent='إعادة المحاولة';retry.onclick=()=>{currentQuiz.answered=false;renderQuiz()};host.append(retry)}};options.append(button)});
}
function openStation(s){
 document.exitPointerLock?.();activeIndex=s.index;const d=P[s.id];panelOpen=true;backdrop.classList.add('open');prompt.classList.remove('show');
 document.querySelector('#stationNumber').textContent='STATION '+String(s.index+1).padStart(2,'0')+' / '+route.length+' · SLIDE '+d.slides;
 document.querySelector('#stationTitle').textContent=d.en;document.querySelector('#stationArabic').textContent=d.ar;
 document.querySelector('#stationDefinition').textContent=d.def;document.querySelector('#stationDescription').textContent=d.desc;
 document.querySelector('#stationPoints').innerHTML=(d.points||[]).map(x=>'<li>'+x+'</li>').join('');
 document.querySelector('#stationExample').textContent=d.example||'';
 currentQuiz={questions:makeStationQuestions(s.id),index:0,correct:0,answered:false};renderQuiz();
 const btn=document.querySelector('#completeStation');btn.textContent=s.index<completed?'تم اجتياز هذه المحطة ✓':'أنهيت المحطة — افتحي الطريق التالي';btn.disabled=s.index<completed;btn.hidden=s.index>=completed;
}
function closePanel(){panelOpen=false;backdrop.classList.remove('open');if(started)canvas.requestPointerLock?.();}
document.querySelector('#closePanel').onclick=closePanel;
document.querySelector('#completeStation').onclick=()=>{
 if(activeIndex===completed){completed++;localStorage.setItem(progressKey,String(completed));updateHud();const s=stations[activeIndex];s.glow.material.color.set(0x79edb7);s.orb.material.color.set(0x8affc9);closePanel();
 if(completed===route.length){document.querySelector('#promptTitle').textContent='أنهيتِ رحلة الشابتر بالكامل!';document.querySelector('#promptHint').textContent='مبروك! استكشفتي كل المحطات.';prompt.classList.add('show')}
 }
};
function startGame(){started=true;document.querySelector('#startScreen').style.display='none';canvas.requestPointerLock?.();canvas.focus()}
document.querySelector('#startButton').onclick=startGame;
document.addEventListener('pointerlockchange',()=>{});
canvas.addEventListener('click',()=>{if(started&&!panelOpen)canvas.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!panelOpen){player.yaw-=e.movementX*.0022;player.pitch=Math.max(-1.1,Math.min(1.1,player.pitch-e.movementY*.0022));camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&started&&!panelOpen){const s=closestStation();if(s)openStation(s)}if(e.code==='Escape'&&panelOpen)closePanel()});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(evt=>b.addEventListener(evt,()=>keys[k]=false))});
function animate(t){
 requestAnimationFrame(animate);const dt=Math.min(.04,(t-(animate.last||t))/1000);animate.last=t;
 stations.forEach((s,i)=>{if(i<=completed+2){s.orb.position.y=6.5+Math.sin(t*.0018+i)*.28;s.glow.rotation.z=t*.00045+i*.12}});
 if(started&&!panelOpen){
  const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
  const move=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp)move.add(forward);if(keys.KeyS||keys.ArrowDown)move.sub(forward);if(keys.KeyD||keys.ArrowRight)move.add(right);if(keys.KeyA||keys.ArrowLeft)move.sub(right);
  if(move.lengthSq())move.normalize().multiplyScalar(player.speed*dt);
  camera.position.add(move);camera.position.y=1.75;camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  const s=closestStation();if(s){const d=P[s.id];document.querySelector('#promptTitle').textContent=d.en+' · '+d.ar;document.querySelector('#promptHint').innerHTML='اضغطي <span class="key">E</span> لاستكشاف المحطة';prompt.classList.add('show')}else if(completed<route.length){prompt.classList.remove('show')}
 }
 renderer.render(scene,camera);
}
updateHud();requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
