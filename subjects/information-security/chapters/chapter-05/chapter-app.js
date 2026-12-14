import { P, maps } from './data/nodes.js';
import { nodeLearning } from './data/node-learning.js';
window.chapterNodeLearning = nodeLearning;

const svg=document.getElementById('mapSvg'),details=document.getElementById('details');let current='overview',selected=null;
function draw(){const m=maps[current];document.getElementById('mapTitle').textContent=m.title;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.map===current));const maxX=Math.max(...m.nodes.map(n=>n.x+n.w))+70,maxY=Math.max(...m.nodes.map(n=>n.y+n.h))+70;svg.setAttribute('viewBox',`0 0 ${maxX} ${maxY}`);svg.style.minWidth=Math.max(1300,maxX*.78)+'px';let s='<defs><marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0 L0 6 L9 3z" fill="#8ba5c8"/></marker></defs>';for(const [a,b,label] of m.edges){const A=m.nodes.find(n=>n.id===a),B=m.nodes.find(n=>n.id===b);if(!A||!B)continue;const acx=A.x+A.w/2,acy=A.y+A.h/2,bcx=B.x+B.w/2,bcy=B.y+B.h/2,dx=bcx-acx,dy=bcy-acy;let sx=acx,sy=acy,tx=bcx,ty=bcy;if(Math.abs(dx)>Math.abs(dy)){sx=acx+Math.sign(dx)*A.w/2;tx=bcx-Math.sign(dx)*B.w/2;}else{sy=acy+Math.sign(dy)*A.h/2;ty=bcy-Math.sign(dy)*B.h/2;}const mx=(sx+tx)/2,my=(sy+ty)/2;s+=`<path class="edge" d="M${sx} ${sy} Q${mx} ${my} ${tx} ${ty}"/><text class="edge-label" x="${mx}" y="${my-8}">${label}</text>`;}for(const n of m.nodes){const d=P[n.id];if(!d)continue;s+=`<g class="node ${selected===n.id?'selected':''}" data-id="${n.id}" tabindex="0"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="15" fill="${n.c}" stroke="#7892b8"/><text class="en" x="${n.x+n.w/2}" y="${n.y+31}">${d.en}</text><text class="ar" x="${n.x+n.w/2}" y="${n.y+56}">${d.ar}</text><text class="mini" x="${n.x+n.w/2}" y="${n.y+77}">SLIDE ${d.slides}</text></g>`;}svg.innerHTML=s;svg.querySelectorAll('.node').forEach(g=>{g.onclick=()=>show(g.dataset.id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(g.dataset.id)}}});}
function show(id){selected=id;const d=P[id];draw();details.innerHTML=`<div class="kicker">SLIDE ${d.slides}</div><h2>${d.en}</h2><div class="translation">${d.ar}</div><div class="definition">${d.def}</div><p>${d.desc}</p><div class="examples"><b>مثال سريع</b><p>${d.example}</p></div><div class="meta"><span class="tag">ملخص مختصر</span><span class="tag">Source slide ${d.slides}</span></div>`;document.getElementById('path').innerHTML=`<span>${d.en}</span><i>→</i><span>${d.ar}</span>`;}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{current=t.dataset.map;selected=null;draw();details.innerHTML='<div class="kicker">CONCEPT EXPLORER</div><h2>اختاري مفهومًا</h2><div class="translation">التفاصيل موزعة داخل الخريطة</div><p>اتبعي الأسهم؛ كل بطاقة تمثل جزءًا من الفكرة، واللوحة الجانبية تعرض تعريفًا ومثالًا مختصرين فقط.</p><div class="meta"><span class="tag">English + عربي</span><span class="tag">Slide-based</span></div>';});
document.getElementById('chapterBtn').onclick=()=>document.getElementById('chapterMenu').classList.toggle('open');document.addEventListener('click',e=>{if(!e.target.closest('.chapter'))document.getElementById('chapterMenu').classList.remove('open')});document.querySelectorAll('[data-coming]').forEach(b=>b.onclick=()=>modal('Chapter '+b.dataset.coming,'هذا الفصل ظاهر في قائمة التنقل، لكن محتواه لم يُضف بعد. ما راح أعبي الخرائط بمعلومات تخمينية؛ نضيفه من ملف الشابتر نفسه.'));
function modal(title,html){document.getElementById('modalTitle').textContent=title;document.getElementById('modalBody').innerHTML=html;document.getElementById('modalbg').classList.add('show')}document.getElementById('close').onclick=()=>document.getElementById('modalbg').classList.remove('show');document.getElementById('modalbg').onclick=e=>{if(e.target.id==='modalbg')e.currentTarget.classList.remove('show')};
const content={
compare:`<h3>ACL vs Capabilities</h3><ul><li><b>ACL — قائمة التحكم بالوصول:</b> Object-based (مرتبطة بالمورد)، Column-wise (عمودية). أسرع في سؤال: من المستخدمون المسموح لهم على هذا المورد؟</li><li><b>Capabilities — قدرات الوصول:</b> Subject-based (مرتبطة بالمستخدم)، Row-wise (أفقية). أسرع في سؤال: ما الموارد التي يستطيع هذا المستخدم الوصول لها؟ والـ Token غير قابل للتزوير ويحميه نظام التشغيل.</li></ul><h3>Backup vs Archive</h3><ul><li><b>Backup — النسخ الاحتياطي:</b> نسخ دورية للاستعادة.</li><li><b>Archive — الأرشفة:</b> الاحتفاظ طويل المدى للوصول إلى بيانات قديمة.</li></ul><h3>Identification vs Authentication vs Authorization</h3><ul><li><b>Identification — تحديد الهوية:</b> أقول من أنا.</li><li><b>Authentication — المصادقة:</b> أثبت أني فعلًا أنا.</li><li><b>Authorization — تحديد الصلاحيات:</b> النظام يحدد وش أقدر أسوي.</li></ul>`,
traps:`<ul><li><b>Logging ≠ Prevention:</b> السجلات تساعد في تحديد التهديد والتعافي، لكنها لا تمنع الحدث.</li><li><b>Identification ≠ Authentication:</b> كتابة اسم المستخدم لا تثبت ملكية الهوية.</li><li><b>Authentication ≠ Authorization:</b> نجاح الدخول لا يعني امتلاك كل الصلاحيات.</li><li><b>ACL ≠ Capabilities:</b> ACL من منظور Object؛ Capabilities من منظور Subject.</li><li><b>Backup ≠ Archive:</b> الاستعادة الدورية تختلف عن الاحتفاظ طويل المدى.</li><li><b>EFS ≠ BitLocker:</b> EFS للملفات والمجلدات؛ BitLocker لتشفير القرص كاملًا.</li><li><b>FRR vs FAR:</b> FRR يرفض المستخدم الصحيح؛ FAR يقبل غير المصرح له.</li><li><b>CER:</b> نقطة تساوي FRR وFAR، وليست معدلًا ثالثًا مستقلًا عن تقاطعهما.</li></ul>`,
quick:`<ul><li><b>OS — نظام التشغيل:</b> وسيط بين المستخدم والعتاد وبيئة لتشغيل البرامج.</li><li><b>OS Security — أمن النظام:</b> يمنع انتهاك الصلاحيات وتأثير البرامج الخاطئة على غيرها ويرفع الاعتمادية.</li><li><b>Hardening — التقوية:</b> إزالة غير الضروري، ضبط المستخدمين والصلاحيات، تثبيت الضوابط، ثم الاختبار.</li><li><b>Logging — السجلات:</b> تحديد وتحليل ما حدث بعد الحدث.</li><li><b>Backup — النسخ الاحتياطي:</b> نسخ دورية. <b>Archive — الأرشفة:</b> احتفاظ طويل المدى.</li><li><b>Access Control — التحكم بالوصول:</b> من يستخدم أي مورد وكيف.</li><li><b>Four Functions — الوظائف الأربع:</b> Identification → Authentication → Authorization → Accountability.</li><li><b>Matrix — المصفوفة:</b> Subjects × Objects × Rights.</li><li><b>ACL:</b> Object / Column. <b>Capabilities:</b> Subject / Row.</li><li><b>RBAC:</b> User → Role → Privileges.</li><li><b>Biometrics:</b> FRR, FAR, CER؛ في جدول الأخطاء LOW أفضل.</li></ul>`
};

function learningView(mode){
 const d=selected && nodeLearning[selected];
 if(!d){modal('اختاري مفهومًا أولًا','<p>حددي بطاقة من الخريطة، وبعدها بتظهر أسئلتها ومقارنتها والفخاخ المرتبطة فيها.</p>');return;}
 if(mode==='recall'){
  const q=d.quiz;let chosen=false;
  modal('اختبري فهمك · '+P[selected].en,'<div id="nodeQuiz"></div>');
  const root=document.getElementById('nodeQuiz');
  root.innerHTML='<p>'+q.question+'</p>'+q.options.map((o,i)=>'<button class="choice" data-i="'+i+'">'+o+'</button>').join('')+'<p id="nodeFeedback"></p>';
  root.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
   if(chosen)return;chosen=true;const ok=Number(b.dataset.i)===q.answer;
   b.classList.add(ok?'correct':'wrong');root.querySelectorAll('.choice')[q.answer].classList.add('correct');
   document.getElementById('nodeFeedback').textContent=(ok?'إجابة صحيحة. ':'مو صحيح. ')+q.explanation;
  });
 }else if(mode==='compare'){
  if(!d.compare){modal('المقارنة · '+P[selected].en,'<p>ما فيه مقارنة مباشرة مناسبة لهذا المفهوم؛ الأفضل فهم تعريفه وعلاقته بالمفاهيم المتصلة بدل فرض مقارنة غير دقيقة.</p>');return;}
  const c=d.compare;modal('مقارنة · '+P[selected].en,'<h3>'+c.left.name+'</h3><p>'+c.left.role+'</p><h3>'+c.right.name+'</h3><p>'+c.right.role+'</p><p><b>العلاقة:</b> '+c.relationship+'</p><p>'+c.note+'</p>');
 }else if(mode==='traps'){
  if(!d.trap){modal('فخاخ · '+P[selected].en,'<p>ما فيه فخ شائع موثق لهذا المفهوم ضمن بيانات المراجعة الحالية.</p>');return;}
  modal('انتبهي للفخ · '+P[selected].en,'<p><b>العبارة المضللة:</b> '+d.trap.statement+'</p><p><b>التصحيح:</b> '+d.trap.correction+'</p>');
 }else{
  const p=P[selected];modal('مراجعة سريعة · '+p.en,'<p>'+p.def+'</p><p>'+p.desc+'</p><p><b>مثال:</b> '+p.example+'</p>');
 }
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));
 learningView(b.dataset.mode);
});
draw();
