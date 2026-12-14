import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { P } from './data/nodes.js';
import { nodeLearning } from './data/node-learning.js';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ac7d2);
scene.fog=new THREE.FogExp2(0x9ac7d2,0.0035);
const camera=new THREE.PerspectiveCamera(88,innerWidth/innerHeight,.1,1500);
camera.position.set(0,1.75,8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;
scene.add(new THREE.HemisphereLight(0xe6f7ff,0x334a40,2.1));
const sun=new THREE.DirectionalLight(0xffe6bf,2.2);sun.position.set(-35,65,30);sun.castShadow=false;scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x426d61),roadMat=mat(0x354653),edgeMat=mat(0xe0c98f);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,1400),groundMat);ground.rotation.x=-Math.PI/2;ground.position.set(0,-.12,-480);scene.add(ground);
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
const road=new THREE.Mesh(new THREE.PlaneGeometry(34,1100),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,.015,-480);road.receiveShadow=true;scene.add(road);
for(const x of [-17,17]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.22,.18,1100),edgeMat);curb.position.set(x,.1,-480);scene.add(curb)}
for(let z=18;z>-1040;z-=32){const dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,3.2),mat(0xd8d4b5));dash.position.set(0,.04,z);scene.add(dash)}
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
 for(const s of stations){if(s.index>completed)continue;const d=camera.position.distanceTo(new THREE.Vector3(s.point.x,1.5,s.point.z));if(d<dist){best=s;dist=d}}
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

const pointNotes={
 os:[
 'المقصود أن نظام التشغيل لا يشغّل البرنامج فقط؛ بل يوفّر له البيئة والخدمات التي يحتاجها ليعمل دون أن يتعامل مباشرة مع تفاصيل العتاد.',
 'ينظّم استخدام المعالج والذاكرة والملفات والأجهزة بين المستخدمين والبرامج حتى لا يتعارض عملها.',
 'الحماية تمنع المستخدم أو البرنامج من تجاوز حدود الصلاحيات المحددة له عمدًا.',
 'إذا تعطل برنامج أو تصرف بشكل خاطئ، يفترض ألا يمتد أثره إلى بقية البرامج أو يفسد عملها.'
 ],
 functions:[
 'هذه أنشطة تمكّن النظام من معرفة المستخدم، وتنظيم الملفات والعمليات، والتواصل بين البرامج، ثم تحرير الموارد وإعادة استخدامها.',
 'هذه وظائف الحماية نفسها: تحديد من يدخل، وإدارة هويته وبيانات اعتماده، وضبط انتقال المعلومات، وتسجيل الاستخدام وحماية سلامة البيانات.',
 'كلما زاد عدد المستخدمين والمهام التي تعمل معًا، زادت نقاط التداخل المحتملة وأصبحت إدارة الصلاحيات والعزل أهم.'
 ],
 objects:[
 'الذاكرة مورد مشترك؛ يجب عزل مساحة برنامج عن مساحة برنامج آخر حتى لا يقرأ بياناته أو يغيّرها دون إذن.',
 'بعض الأجهزة مثل الأقراص يمكن أن تخدم أكثر من مستخدم، لذلك يجب ضبط من يستطيع الوصول إلى محتوياتها.',
 'أجهزة مثل الطابعة قد يستخدمها طرف واحد في اللحظة نفسها؛ النظام ينظّم الدور ويمنع تداخل الاستخدام.',
 'الحماية تشمل البرامج والشبكات والبيانات المشتركة، وليس الملفات وحدها.',
 'الفصل يعني أن بيانات كل مستخدم تبقى معزولة عن الآخرين ما لم توجد صلاحية تسمح بالمشاركة.',
 'المشاركة لا تعني إعطاء الجميع كل الصلاحيات؛ يمكن السماح بالقراءة لفئة ومنع التعديل عنها.'
 ],
 hard:[
 'أوقفي الخدمات والبروتوكولات والتطبيقات التي لا يحتاجها الجهاز؛ كل خدمة تعمل قد تكون مدخلًا إضافيًا للهجوم.',
 'إعدادات التثبيت الافتراضية تهدف غالبًا إلى سهولة التشغيل والتوافق، لا إلى أعلى مستوى حماية؛ لذلك يجب مراجعتها.',
 'راجعي الحسابات الافتراضية والمستخدمين والمجموعات وطرق تسجيل الدخول، واحذفي أو غيّري ما لا يلزم.',
 'لا تمنحي صلاحيات المدير إلا لمن يحتاجها، ويفضل استخدامها عند الحاجة فقط بدل العمل بها طوال الوقت.',
 'حددي صلاحيات الملفات والموارد، ثم أضيفي الضوابط الأمنية المناسبة لطبيعة النظام.',
 'بعد التقوية افحصي الإعدادات والثغرات المعروفة، وكرري الفحص دوريًا لأن النظام يتغير مع التحديثات.'
 ],
 apps:[
 'حددي أماكن حفظ ملفات التطبيق وبياناته بوضوح؛ التخزين العشوائي قد يعرّض البيانات أو يوسّع الصلاحيات.',
 'غيّري الإعدادات الافتراضية التي لا تناسب بيئة التشغيل الآمنة.',
 'راجعي البيانات التجريبية والسكربتات والحسابات التي تأتي مع التطبيق؛ لا تتركي عناصر افتراضية غير لازمة.',
 'إذا كان خادم الويب يحتاج قراءة الملفات ليعرضها، فهذا لا يعني أنه يحتاج صلاحية تعديلها. قللي الكتابة إلى أضيق نطاق.'
 ],
 encryption:[
 'عند انتقال البيانات عبر الشبكة، تساعد بروتوكولات مثل TLS أو IPsec على حماية الاتصال، مع الحاجة إلى مفاتيح مناسبة.',
 'في SSH تُستخدم مفاتيح العميل والخادم للتحقق وتأمين الاتصال؛ لا يكفي تفعيل الخدمة دون إعداد المفاتيح.',
 'أنظمة تشفير الملفات تحمي البيانات وهي مخزنة على الجهاز، حتى لو وصل شخص إلى وسيط التخزين.',
 'المفاتيح نفسها حساسة؛ يجب إنشاؤها وحفظها وتدويرها والتحكم في الوصول إليها، وإلا ضعف أثر التشفير.'
 ],
 logging:[
 'قد تأتي الأحداث من نظام التشغيل أو الشبكة أو التطبيقات؛ جمع المصادر المختلفة يعطي صورة أوضح عما حدث.',
 'حددي مسبقًا الأحداث والحقول التي تحتاجين تسجيلها؛ تسجيل كل شيء بلا هدف قد يستهلك المساحة ويصعّب التحليل.',
 'السجلات قد تتراكم بسرعة، لذلك يلزم تقدير مساحة التخزين ومدة الاحتفاظ بها.',
 'وجود السجل وحده لا يكفي؛ يجب مراقبته وتحليله لاكتشاف الأنماط أو النشاط غير المعتاد.',
 'التحليل الآلي يساعد على التعامل مع كميات كبيرة من السجلات والتنبيه عند ظهور مؤشرات مهمة.'
 ],
 backup:[
 'تُنشأ النسخ وفق جدول منتظم، وليس فقط بعد وقوع المشكلة؛ انتظام النسخ يقلل مقدار البيانات التي قد نفقدها.',
 'النسخة الاحتياطية تتيح استعادة البيانات إذا حُذفت أو تلفت، ولذلك تدعم سلامة بيانات النظام والمستخدم.',
 'حددي سياسة النسخ أثناء التخطيط: ما الذي ينسخ؟ كم مرة؟ وكم مدة الاحتفاظ؟ ومن المسؤول عن الاستعادة؟',
 'Online يسهل الوصول للنسخة لكنه قد يعرّضها لبعض الهجمات المتصلة؛ Offline يعزلها. والمحلي أسرع عادة، والبعيد يفيد عند تعطل الموقع.'
 ],
 archive:[
 'الأرشفة تحتفظ بالبيانات لفترة طويلة، حتى بعد أن تتوقف عن كونها بيانات تشغيل يومي.',
 'الغرض الرجوع إلى السجلات القديمة عند تدقيق أو متطلب قانوني أو حاجة تشغيلية.',
 'اختيار التخزين المتصل أو غير المتصل، والمحلي أو البعيد، يحدد سهولة الاسترجاع ومخاطر الوصول.',
 'التخزين الأسهل قد يكون أعلى تكلفة أو أكثر تعرضًا؛ أما التخزين المعزول فقد يكون أكثر حماية لكنه أبطأ في الاسترجاع.'
 ],
 windows:[
 'Windows Update مناسب لتحديث الأجهزة الفردية، بينما WSUS يتيح للمنظمة إدارة توزيع تحديثات Windows مركزيًا.',
 'تستخدم Windows ضوابط وصول إلى الموارد، كما أضيفت مستويات سلامة في الإصدارات الحديثة لتقييد تفاعل العمليات مع الكائنات.',
 'مستويات السلامة تشمل Low وMedium وHigh وSystem؛ الفكرة أن العملية ذات المستوى الأقل لا ينبغي أن تعدّل كائنًا بمستوى أعلى.',
 'امتيازات النظام صلاحيات واسعة تُمنح للحسابات، لذا يجب تقليلها إلى الحد اللازم.',
 'Share permissions تضبط الوصول عبر المشاركة الشبكية، وNTFS تضبط صلاحيات الملف أو المجلد على نظام الملفات؛ اجتماعها قد يقيّد الوصول أكثر.',
 'UAC يطلب رفع الصلاحية عند تنفيذ مهمة إدارية بدل تشغيل كل شيء بصلاحيات المدير طوال الوقت.',
 'الخدمات طويلة التشغيل لا تحتاج غالبًا إلى صلاحيات مدير كاملة؛ الحساب منخفض الامتياز يقلل الضرر إذا تم استغلال الخدمة.',
 'Registry قاعدة إعدادات Windows والتطبيقات، وتنظيمها في مفاتيح وقيم يعني أن تغيير قيمة قد يغيّر سلوك النظام؛ لذلك يجب الحذر.',
 'برامج مكافحة الفيروسات والتجسس والجدار الناري تساعد في الكشف والحماية، ويجب ضبطها وتحديثها.',
 'EFS يشفّر ملفات أو مجلدات محددة، أما BitLocker فيحمي محتويات القرص بالكامل؛ الفرق في نطاق التشفير.',
 'هذه الأداة تفحص إعدادات النظام وتقارنها بتوصيات Microsoft، فتساعد على كشف الإعدادات غير المتوافقة.'
 ],
 access:[
 'الضوابط التقنية تنفذ سياسة الوصول داخل الأنظمة تلقائيًا، خصوصًا عندما لا يكون هناك شخص يراجع كل طلب يدويًا.',
 'نحتاج توازنًا: إتاحة المعلومات لمن يحتاجها، مع الحفاظ على سريتها وسلامتها.',
 'Subject هو الطرف الذي يطلب الوصول؛ قد يكون مستخدمًا أو عملية أو نظامًا.',
 'Object هو المورد المطلوب مثل ملف أو سجل قاعدة بيانات أو جهاز.',
 'قرار الوصول يحدد هل يسمح أم لا، وما نوع الاستخدام، وفي أي وقت ومن أي موقع أو مصدر.'
 ],
 models:[
 'MAC يفرض تصنيفًا أمنيًا منظّمًا للمعلومات والمستخدمين؛ القرار لا يتركه لمالك الملف وحده.',
 'DAC يتيح لمالك المورد أو المستخدم المخوّل تقدير من يشارك المورد معه.',
 'في التحكم غير التقديري، جهة مركزية هي التي تضع الصلاحيات بدل أن يقرر كل مالك مورد بشكل مستقل.',
 'LBAC ينظم الصلاحيات عبر مستويات أو شبكة من التصنيفات والتفويضات، وهو شكل من التحكم المركزي غير التقديري.',
 'RBAC يربط الصلاحيات بالدور الوظيفي؛ الموظف يأخذ صلاحيات الدور الذي يؤديه.',
 'TBAC يربط الوصول بمهمة محددة؛ قد يسمح النظام بموارد أثناء تنفيذ المهمة ثم ينتهي هذا السماح.',
 'ABAC يتخذ القرار بناءً على صفات المستخدم أو النظام أو المورد، مثل القسم أو الموقع أو وقت الطلب.'
 ],
 four:[
 'Identification: يعلن المستخدم المعرّف الذي يدّعي أنه يمثله؛ هذه خطوة تقديم الهوية فقط.',
 'Authentication: يتحقق النظام من أن الشخص هو فعلًا صاحب الهوية المعلنة.',
 'Authorization: بعد التحقق، يقرر النظام ما الذي يسمح لهذا المستخدم بفعله.',
 'Accountability: يسجل النظام الاستخدام بحيث يمكن تتبع من قام بالفعل ومتى.'
 ],
 ident:[
 'قد يتكون المعرّف من أكثر من جزء مثل رمز القسم ورقم عشوائي؛ الهدف تكوين قيمة تميز الحساب عن غيره.',
 'قد تستخدم الجهة اسمًا كاملًا أو الحرف الأول مع اسم العائلة إذا كان فريدًا ضمن النظام.',
 'في هذه المرحلة لم تثبت الهوية بعد؛ إدخال اسم المستخدم لا يثبت أن صاحبه الحقيقي هو من أدخله.'
 ],
 authentication:[
 'شيء تعرفينه مثل كلمة المرور أو الرقم السري؛ يعتمد على سر يفترض ألا يعرفه غيرك.',
 'شيء تملكينه مثل بطاقة ذكية أو رمز أمني؛ يعتمد على حيازة عنصر معين.',
 'شيء يميزك مثل بصمة الإصبع أو قزحية العين أو الوجه؛ يعتمد على خاصية حيوية.',
 'هذه العوامل تثبت الهوية، لكنها لا تحدد ما الملفات أو العمليات المسموح لك بها؛ ذلك دور Authorization.'
 ],
 authorization:[
 'يبدأ تحديد الصلاحيات بعد التحقق من الهوية؛ النظام يربط الحساب بالموارد والسياسات المطبقة عليه.',
 'نجاح تسجيل الدخول لا يعني السماح بكل شيء؛ قد يسمح النظام بالقراءة ويمنع التعديل أو الحذف.',
 'قد تختلف الصلاحية حسب المورد أو العملية أو الوقت أو مصدر الاتصال، وليس حسب اسم المستخدم وحده.'
 ],
 accountability:[
 'تسجيل النشاط يوفر أثرًا يمكن الرجوع إليه لمعرفة ما الذي حدث داخل النظام.',
 'ربط الأحداث بهوية المستخدم ووقتها يساعد في التحقيق وتحديد المسؤولية.',
 'السجلات تحتاج مراجعة وحماية من العبث؛ وإلا قد تفقد قيمتها كدليل.'
 ],
 matrix:[
 'مصفوفة التحكم بالوصول تتقاطع فيها Subjects مع Objects؛ كل خانة توضح حقوق ذلك الطرف على ذلك المورد.',
 'يمكن قراءة المصفوفة بحسب الصف لمعرفة موارد مستخدم معين، أو بحسب العمود لمعرفة من يصل إلى مورد محدد.',
 'القوائم والقدرات تمثلان طرقًا عملية لتخزين أو عرض الحقوق بدل الاحتفاظ بمصفوفة ضخمة كاملة.'
 ],
 acl:[
 'قائمة التحكم مرتبطة بالمورد نفسه؛ افتحي سجل المورد لتعرفي أي مستخدم أو مجموعة تملك أي حق.',
 'كل مدخل يربط Subject بصلاحية مثل القراءة أو الكتابة أو التنفيذ.',
 'لذلك ACL تجيب عن سؤال: من يستطيع الوصول إلى هذا الملف أو المورد؟'
 ],
 capabilities:[
 'قائمة القدرات مرتبطة بالفاعل أو المستخدم؛ تعرض الموارد التي يستطيع الوصول إليها.',
 'كل Capability تمثل حق وصول يحمله الفاعل إلى مورد محدد.',
 'لذلك تسأل capabilities: ما الموارد التي يستطيع هذا المستخدم الوصول إليها؟ وهذا عكس منظور ACL.'
 ],
 biometrics:[
 'الصفة الحيوية يجب أن تكون موجودة لدى الأشخاص ضمن الفئة المستهدفة حتى يمكن استخدامها.',
 'يجب أن تميز الصفة شخصًا عن آخر؛ إذا تشابهت القياسات كثيرًا تقل فائدتها في التعرف.',
 'يفضل أن تبقى الصفة مستقرة مع الزمن حتى لا تتغير نتيجة المطابقة باستمرار.',
 'يجب أن يمكن جمع العينة وقياسها عمليًا دون صعوبة غير مقبولة.',
 'الأداء يقيس مدى دقة وسرعة النظام في المطابقة، وليس مجرد قدرته على التقاط العينة.',
 'قبول المستخدم مهم؛ فقد يرفض الناس وسيلة دقيقة إذا كانت مزعجة أو متطفلة.',
 'يجب النظر إلى إمكانية خداع النظام أو تجاوز آلية القياس، لأن ذلك يؤثر في موثوقيته.'
 ]
};
function explainPoint(id,index,concept){
 return pointNotes[id]?.[index] || ('هذه النقطة تفصّل جانبًا من مفهوم '+concept.ar+'. اربطيها بالتعريف أعلاه: '+concept.desc);
}

function openStation(s){
 document.exitPointerLock?.();activeIndex=s.index;const d=P[s.id];panelOpen=true;backdrop.classList.add('open');prompt.classList.remove('show');
 document.querySelector('#stationNumber').textContent='STATION '+String(s.index+1).padStart(2,'0')+' / '+route.length+' · SLIDE '+d.slides;
 document.querySelector('#stationTitle').textContent=d.en;document.querySelector('#stationArabic').textContent=d.ar;
 document.querySelector('#stationDefinition').textContent=d.def;document.querySelector('#stationDescription').textContent=d.desc;
 document.querySelector('#stationPoints').innerHTML=(d.points||[]).map((x,i)=>'<li class="point-card"><strong>'+x+'</strong><p>'+explainPoint(s.id,i,d)+'</p></li>').join('');
 document.querySelector('#stationExample').textContent=d.example||'';
 currentQuiz={questions:makeStationQuestions(s.id),index:0,correct:0,answered:false};renderQuiz();
 const btn=document.querySelector('#completeStation');btn.textContent=s.index<completed?'تم اجتياز هذه المحطة ✓':'أنهيت المحطة — افتحي الطريق التالي';btn.disabled=s.index<completed;btn.hidden=true;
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
