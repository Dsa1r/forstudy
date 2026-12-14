import { P, maps } from './data/nodes.js';
import { nodeLearning } from './data/node-learning.js';
window.chapterNodeLearning = nodeLearning;

const svg=document.getElementById('mapSvg'),details=document.getElementById('details');
let current='overview',selected=null;
function edgeCurve(A,B){
 const ax=A.x+A.w/2, ay=A.y+A.h/2, bx=B.x+B.w/2, by=B.y+B.h/2;
 const dx=bx-ax,dy=by-ay;let sx=ax,sy=ay,tx=bx,ty=by;
 if(Math.abs(dx)>Math.abs(dy)){sx=ax+Math.sign(dx)*A.w/2;tx=bx-Math.sign(dx)*B.w/2;}
 else{sy=ay+Math.sign(dy)*A.h/2;ty=by-Math.sign(dy)*B.h/2;}
 const mx=(sx+tx)/2,my=(sy+ty)/2;
 return {d:'M'+sx+' '+sy+' Q'+mx+' '+my+' '+tx+' '+ty,x:mx,y:my};
}
function roots(m){return m.nodes.filter(n=>!m.edges.some(e=>e[1]===n.id));}
function draw(){
 const m=maps[current];document.getElementById('mapTitle').textContent=m.title;
 document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.map===current));
 const maxX=Math.max(...m.nodes.map(n=>n.x+n.w))+90,maxY=Math.max(...m.nodes.map(n=>n.y+n.h))+95;
 svg.setAttribute('viewBox','0 0 '+maxX+' '+maxY);svg.style.minWidth=Math.max(1300,maxX*.78)+'px';
 const incoming=selected?m.edges.filter(e=>e[1]===selected).map(e=>e[0]):[];
 const outgoing=selected?m.edges.filter(e=>e[0]===selected).map(e=>e[1]):[];
 let s='<defs><marker id="roadArrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0 0 L0 6 L8 3z" fill="#f8e7ad"/></marker></defs>';
 for(const e of m.edges){
  const A=m.nodes.find(n=>n.id===e[0]),B=m.nodes.find(n=>n.id===e[1]);if(!A||!B)continue;
  const p=edgeCurve(A,B),focus=selected&&(e[0]===selected||e[1]===selected);
  const cls=selected?(focus?'road-edge active':'road-edge faded'):'road-edge';
  s+='<path class="'+cls+'" d="'+p.d+'"/><path class="road-center '+(focus?'active':'')+'" d="'+p.d+'"/>';
  s+='<text class="edge-label" x="'+p.x+'" y="'+(p.y-10)+'">'+e[2]+'</text>';
 }
 const rootSet=new Set(roots(m).map(n=>n.id));
 m.nodes.forEach((n,i)=>{
  const d=P[n.id];if(!d)return;
  let state=selected===n.id?'selected':incoming.includes(n.id)?'upstream':outgoing.includes(n.id)?'downstream':'';
  const dim=selected&&selected!==n.id&&!incoming.includes(n.id)&&!outgoing.includes(n.id);
  s+='<g class="node '+state+(dim?' dim':'')+'" data-id="'+n.id+'" tabindex="0" role="button" aria-label="'+d.en+'">';
  if(rootSet.has(n.id))s+='<g class="start-sign"><rect x="'+(n.x+n.w/2-47)+'" y="'+(n.y-31)+'" width="94" height="23" rx="11"/><text x="'+(n.x+n.w/2)+'" y="'+(n.y-15)+'">بداية المسار</text></g>';
  s+='<rect class="station-card" x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" rx="20" fill="'+n.c+'"/>';
  s+='<circle class="station-badge" cx="'+(n.x+23)+'" cy="'+(n.y+23)+'" r="14"/><text class="station-number" x="'+(n.x+23)+'" y="'+(n.y+27)+'">'+(i+1)+'</text>';
  s+='<text class="en" x="'+(n.x+n.w/2)+'" y="'+(n.y+37)+'">'+d.en+'</text><text class="ar" x="'+(n.x+n.w/2)+'" y="'+(n.y+62)+'">'+d.ar+'</text><text class="mini" x="'+(n.x+n.w/2)+'" y="'+(n.y+81)+'">SLIDE '+d.slides+'</text></g>';
 });
 svg.innerHTML=s;
 svg.querySelectorAll('.node').forEach(g=>{g.onclick=()=>show(g.dataset.id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(g.dataset.id)}}});
}
function show(id){
 selected=id;const m=maps[current],d=P[id];draw();
 const incoming=m.edges.filter(e=>e[1]===id),outgoing=m.edges.filter(e=>e[0]===id);
 const relation=(title,items,source)=>'<section class="relation-group"><h3>'+title+'</h3>'+(items.length?items.map(e=>{const target=source?e[0]:e[1],label=source?e[2]:e[2];return '<button class="relation-link" data-jump="'+target+'"><span>'+P[target].en+'</span><small>'+label+'</small></button>';}).join(''):'<p class="no-relation">ما فيه روابط مباشرة في هذا الاتجاه داخل الخريطة.</p>')+'</section>';
 details.innerHTML='<div class="kicker">ROAD STOP · SLIDE '+d.slides+'</div><h2>'+d.en+'</h2><div class="translation">'+d.ar+'</div><div class="definition">'+d.def+'</div><p>'+d.desc+'</p><div class="examples"><b>مثال من الواقع</b><p>'+d.example+'</p></div>'+relation('وش يرتبط به قبله؟',incoming,true)+relation('وش يطلع منه بعده؟',outgoing,false)+'<div class="meta"><span class="tag">محطة في الطريق</span><span class="tag">Source slide '+d.slides+'</span></div>';
 details.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>show(b.dataset.jump));
 document.getElementById('path').innerHTML='<span>المحطة الحالية</span><i>→</i><span>'+d.en+'</span><i>→</i><span>'+outgoing.length+' روابط تالية</span>';
}
function resetDetails(){
 details.innerHTML='<div class="kicker">YOUR ROADMAP</div><h2>اختاري محطتك الأولى</h2><div class="translation">كل محطة توصلك لفكرة بعدها</div><p>ابدئي من المحطات المعلّمة ببداية المسار، ثم اتبعي الطرق. عند اختيار أي محطة ستظهر الروابط الداخلة إليها والخارجة منها.</p><div class="examples"><b>كيف تقرئين الطريق؟</b><p>الخطوط توضّح اتجاه العلاقة، والكلمات فوق الطريق تشرح نوعها. بعض العلاقات تمهيد أو تطبيق، وليست كلها متطلبات إلزامية.</p></div><div class="meta"><span class="tag">🟢 بداية المسار</span><span class="tag">🛣️ علاقة واتجاه</span><span class="tag">📍 محطة تفاعلية</span></div>';
 document.getElementById('path').innerHTML='<span>ابدئي من نقطة البداية</span><i>→</i><span>اتبعي الطريق</span>';
}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{current=t.dataset.map;selected=null;draw();resetDetails();});
document.getElementById('chapterBtn').onclick=()=>document.getElementById('chapterMenu').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('.chapter'))document.getElementById('chapterMenu').classList.remove('open')});
document.querySelectorAll('[data-coming]').forEach(b=>b.onclick=()=>modal('Chapter '+b.dataset.coming,'هذا الفصل ظاهر في قائمة التنقل، لكن محتواه لم يُضف بعد. ما راح أعبي الخرائط بمعلومات تخمينية؛ نضيفه من ملف الشابتر نفسه.'));
function modal(title,html){document.getElementById('modalTitle').textContent=title;document.getElementById('modalBody').innerHTML=html;document.getElementById('modalbg').classList.add('show')}
document.getElementById('close').onclick=()=>document.getElementById('modalbg').classList.remove('show');
document.getElementById('modalbg').onclick=e=>{if(e.target.id==='modalbg')e.currentTarget.classList.remove('show')};
document.querySelector('[data-action="start"]').onclick=()=>{
 const m=maps[current],first=roots(m)[0];if(first)show(first.id);
};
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
