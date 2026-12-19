
/* ---------- local mode: storage in the browser + demo data ---------- */
const LKEY='brand-desk-v2-local',LSEED='brand-desk-v2-seeded';
function makeLocalDb(){
  let store=new Map();const ls=[];
  try{const raw=localStorage.getItem(LKEY);if(raw)store=new Map(JSON.parse(raw))}catch(e){}
  const cl=x=>JSON.parse(JSON.stringify(x)),par=p=>p.split('/').slice(0,-1).join('/');
  const persist=()=>{try{localStorage.setItem(LKEY,JSON.stringify([...store]))}catch(e){}};
  const dsnap=p=>({id:p.split('/').pop(),exists:store.has(p),data:()=>store.has(p)?cl(store.get(p)):undefined,metadata:{fromCache:false}});
  const qsnap=p=>{const docs=[...store.keys()].filter(k=>par(k)===p).map(dsnap);return {docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}}};
  const fire=()=>{persist();ls.slice().forEach(l=>l.cb(l.t==='d'?dsnap(l.p):qsnap(l.p)))};
  const merge=(a,b)=>{for(const k in b){const v=b[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],v);else a[k]=cl(v)}return a};
  const listen=(t,p,cb)=>{const l={t,p,cb};ls.push(l);setTimeout(()=>cb(t==='d'?dsnap(p):qsnap(p)),0);return()=>{const i=ls.indexOf(l);if(i>=0)ls.splice(i,1)}};
  const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>dsnap(p),set:async d=>{store.set(p,cl(d));fire()},update:async d=>{store.set(p,merge(store.get(p)||{},d));fire()},delete:async()=>{store.delete(p);fire()},onSnapshot:cb=>listen('d',p,cb),collection:c=>col(p+'/'+c)});
  const col=p=>({path:p,doc:id=>doc(p+'/'+(id||Math.random().toString(36).slice(2,12))),onSnapshot:cb=>listen('c',p,cb)});
  return {db:{doc,collection:col},store,fire};
}
function demoData(){
  const B='brands/demo-cafe';const d={};
  d[B]={name:'مثال: كافيه الركن',industry:'مطاعم وكافيهات',country:'مصر',currency:'جنيه',description:'بيانات مثال للتجربة فقط. كافيه تخصصي بيقدم قهوة مختصة وحلويات. احذف البراند ده وابدأ ببراندك.',audience:'موظفين وطلبة 20-35 سنة في المدينة',website:'',socials:{instagram:'https://instagram.com/example',facebook:'https://facebook.com/example'},competitors:'',goals:{followers:6000,leads:300,sales:120},strategies:[],createdAt:1,compSearch:['كافيهات قهوة مختصة في مدينتي','best specialty coffee cafes near me']};
  d[B+'/snapshots/s1']={label:'أكتوبر (مثال)',date:'2026-10-25',createdAt:1,followers:{facebook:1800,instagram:3100},eng:2.4,posts:18,reach:26000,impressions:48000,clicks:1100,visits:700,spend:5000,leads:160,sales:70,revenue:21000};
  d[B+'/snapshots/s2']={label:'نوفمبر (مثال)',date:'2026-11-25',createdAt:2,followers:{facebook:2100,instagram:3900},eng:3.1,posts:24,reach:38000,impressions:69000,clicks:1700,visits:1050,spend:7000,leads:240,sales:105,revenue:34000,pageText:'مثال: منيو القهوة المختصة من 60 إلى 120 جنيه. توصيل خلال 40 دقيقة.',notes:'عرض الجمعة البيضاء',
   analysis:{summary:'كافيه في نمو واضح: المتابعين والتفاعل والمبيعات زادوا عن الشهر اللي قبله، وتكلفة الليد في نزول. أكبر فرصة هي تحويل التفاعل العالي على إنستجرام لطلبات توصيل متكررة. (بيانات مثال)',health:{overall:7,social:7.5,website:4,content:7,ads_readiness:6,brand:7},data_gaps:['هامش الربح لكل صنف','نسبة العملاء المتكررين'],
    social:[{platform:'Instagram',observations:'تفاعل 3.1% أعلى من المتوسط الشائع للكافيهات (افتراض:)، والريلز هي الأقوى وصولًا.',score:8,next_step:'ريل أسبوعي لتحضير مشروب مميز مع كود خصم للتوصيل.'},{platform:'Facebook',observations:'نمو بطيء والوصول عضوي ضعيف.',score:5,next_step:'استخدمه للإعلانات الموجهة بدل المحتوى العضوي.'}],
    website:{has_site:false,assessment:'مفيش موقع. افتراض: صفحة طلب بسيطة أو منيو رقمي بكفي لحد دلوقتي بشرط تتبع الطلبات.',recommendations:['صفحة منيو وطلب واتساب مع رابط في البايو','تركيب بكسل للقياس']},
    swot:{strengths:[{t:'تفاعل عالي على إنستجرام',basis:'data'},{t:'نمو المبيعات 50% عن الشهر السابق',basis:'data'},{t:'منتج مميز (قهوة مختصة)',basis:'assumption'}],weaknesses:[{t:'مفيش موقع أو قناة طلب مباشرة',basis:'data'},{t:'الاعتماد على قناة واحدة',basis:'assumption'}],opportunities:[{t:'طلبات توصيل المكاتب وقت الغدا',basis:'assumption'},{t:'اشتراكات قهوة شهرية',basis:'assumption'}],threats:[{t:'منافسة الكافيهات القريبة وعروضها',basis:'assumption'},{t:'ارتفاع تكلفة البن المستورد',basis:'assumption'}],
     tows:{so:['ريلز أسبوعية بكود توصيل للمكاتب'],wo:['صفحة طلب مباشرة لتقليل الاعتماد على الوسطاء'],st:['اشتراك شهري يربط العميل'],wt:['تنويع القنوات وتقليل تكلفة الاكتساب']},key_insight:'النمو موجود، والخطوة التالية هي بناء قناة طلب مباشرة وتكرار الشراء.'},
    buyers:{segments:[{name:'موظفين المكاتب',size_hint:'الشريحة الأكبر (افتراض:)',motives:'قهوة جيدة سريعة وقت الاستراحة',objections:'السعر ووقت التوصيل',channels:'إنستجرام وواتساب',trigger:'عرض غدا + قهوة بتوصيل سريع',hooks:['قهوتك على مكتبك في 30 دقيقة']},{name:'طلبة وشباب',size_hint:'متوسطة',motives:'مكان للمذاكرة والتصوير',objections:'الأسعار',channels:'إنستجرام وتيك توك',trigger:'خصم طلبة وجلسة مناسبة',hooks:['ركنك المفضل للمذاكرة']}],journey:[{stage:'اكتشاف',mindset:'فضول',content:'ريلز تحضير',channel:'إنستجرام',kpi:'الوصول'},{stage:'قرار',mindset:'مقارنة',content:'منيو وأسعار وتقييمات',channel:'واتساب',kpi:'الطلبات'}],behavior_notes:['الطلب بيزيد وقت الغدا وأيام الأسبوع (افتراض:)'],barriers:['وقت التوصيل','السعر']},
    adsPlan:{platforms:[{platform:'Meta',objective:'طلبات توصيل',funnel_stage:'تحويل',format:'ريلز قصيرة وستوري',audience:'نطاق 5 كم حول الكافيه',advantage:'استهداف جغرافي دقيق',ideas:['عرض غدا المكاتب','تجربة منتج جديد'],budget_share_pct:70,kpi_target:'CPA أقل من 70 جنيه',budget_hint:'افتراض: ابدأ بميزانية اختبار صغيرة'},{platform:'TikTok',objective:'وعي',funnel_stage:'وعي',format:'فيديو عفوي',audience:'18-28 سنة',advantage:'وصول رخيص',ideas:['ASMR تحضير القهوة'],budget_share_pct:30,kpi_target:'مشاهدات كاملة'}],testing_plan:['اختبار عرضين مختلفين على نفس الجمهور'],retargeting:'استهداف من تفاعل مع الريلز بعرض أول طلب توصيل.'},
    improvements:[{priority:'عالية',action:'إطلاق صفحة طلب واتساب مع تتبع المصدر',why:'قناة طلب مباشرة تقلل الاعتماد على الوسطاء',kpi:'عدد الطلبات المباشرة',effort:'منخفض',impact:'عالي',timeframe:'أسبوع'},{priority:'عالية',action:'ريل أسبوعي ثابت بكود توصيل',why:'الريلز أقوى قناة وصول',kpi:'الوصول والطلبات بالكود',effort:'متوسط',impact:'عالي',timeframe:'شهر'},{priority:'متوسطة',action:'برنامج اشتراك قهوة شهري',why:'يرفع تكرار الشراء',kpi:'نسبة العملاء المتكررين',effort:'متوسط',impact:'متوسط',timeframe:'ربع'}],quick_wins:['تثبيت رابط الطلب في البايو'],kpis:['CPA','نسبة العملاء المتكررين','تفاعل الريلز']}};
  d[B+'/competitors/c1']={name:'منافس مثال (كافيه قريب)',type:'مباشر',why:'مثال: كافيه في نفس المنطقة بنفس الفئة السعرية',edge:'موقع أفضل وعروض أسبوعية',weak:'خدمة التوصيل ضعيفة',open:'تفوق في التوصيل السريع',fol:5200,eng:2.1,ppw:4,price:3,ads:6,source:'user',createdAt:1};
  d[B+'/competitors/c2']={name:'منافس مثال (سلسلة كبيرة)',type:'غير مباشر',why:'مثال: سلسلة معروفة بتجذب نفس الجمهور',edge:'ميزانية إعلانات كبيرة وفروع كتير',weak:'تجربة أقل تخصيصًا',open:'التميز بالجودة والعلاقة الشخصية',fol:48000,eng:1.4,ppw:7,price:4,ads:25,source:'user',createdAt:2};
  d[B+'/tasks/t1']={title:'إطلاق صفحة طلب واتساب',why:'قناة طلب مباشرة',kpi:'طلبات مباشرة',priority:'عالية',status:'doing',source:'analysis',createdAt:1};
  d[B+'/tasks/t2']={title:'ريل أسبوعي بكود توصيل',why:'أقوى قناة وصول',kpi:'الوصول',priority:'عالية',status:'todo',source:'analysis',createdAt:2};
  d[B+'/tasks/t3']={title:'تثبيت رابط الطلب في البايو',why:'مكسب سريع',priority:'متوسطة',status:'done',source:'manual',createdAt:3};
  d[B+'/campaigns/k1']={name:'عرض الجمعة البيضاء (مثال)',plat:'Meta',status:'done',tag:'winner',start:'2026-11-20',end:'2026-11-28',spend:3000,impressions:34000,clicks:900,leads:120,sales:60,revenue:19500,notes:'ريلز + ستوري لنطاق 5 كم',createdAt:1};
  d[B+'/campaigns/k2']={name:'اختبار تيك توك (مثال)',plat:'TikTok',status:'paused',tag:'test',start:'2026-11-10',spend:1500,impressions:60000,clicks:700,leads:40,sales:12,revenue:3600,notes:'وعي بدون عرض واضح',createdAt:2};
  return d;
}
function seedDemo(L){for(const [k,v] of Object.entries(demoData()))L.store.set(k,v);L.fire();try{localStorage.setItem(LSEED,'1')}catch(e){}}
function dlFallback(name,data){
  const type=/\.html$/.test(name)?'text/html':/\.csv$/.test(name)?'text/csv':'application/json';
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},800);
}

/* ---------- guide ---------- */
const GUIDE=[
 ['dash','لوحة القيادة','ملخص الفترة في شاشة واحدة: درجة الصحة، مؤشرات الأداء مع نسبة التغيير عن الفترة اللي قبلها، قمع التحويل، التقدم نحو الأهداف، وأهم الأولويات.','اختار الفترة من القايمة. الأسهم الخضرا تحسن والحمرا تراجع (والعكس في التكاليف).'],
 ['analysis','التحليل','5 أقسام بتتولد وتتحفظ لوحدها: نظرة عامة، SWOT مع TOWS، سلوك المشترين، الإعلانات المناسبة، واقتراحات التطوير.','اضغط "ابدأ التحليل الشامل". لو قسم فشل أعد توليده لوحده. (بالذكاء الاصطناعي داخل Claude)'],
 ['comps','المنافسين','قايمة منافسين لكل براند: تضيفهم بنفسك أو تطلب اقتراحات بدرجة ثقة، وتحليل معمّق لكل واحد، وجدول مقارنة بالأرقام، وروابط للتأكد منهم.','اتأكد من أي اسم مقترح بمكتبة إعلانات ميتا وبحث جوجل قبل ما تبني عليه.'],
 ['snaps','الفترات','كل شهر (أو أسبوع) تسجله لوحده بأرقامه: متابعين، تفاعل، وصول، نقرات، زيارات، صرف، ليدز، مبيعات، إيراد.','سجّل الأرقام من Insights. الصق نصوص صفحاتك لتحليل أدق.'],
 ['camps','الحملات','متتبع بيحسب CTR وCPL وCPA وROAS لكل حملة وللإجمالي، مع الصرف حسب المنصة.','سجّل كل حملة بنتايجها وعلّم الرابحة والخاسرة.'],
 ['plan','خطة العمل','لوحة مهام (للتنفيذ، جاري، تم) تقدر تملاها من اقتراحات التحليل.','حرّك المهمة بين الأعمدة وتابع نسبة الإنجاز في لوحة القيادة.'],
 ['fc','توقع CPC/CPA','بتحسب CPC وCPA (أو CPL) المتوقع بـ3 سيناريوهات، ونقطة التعادل، وجدول حساسية للـCTR والتحويل.','القيم بتتعبّى من آخر فترات عندك أو افتراضات عامة، فاكتب أرقام حسابك.'],
 ['test','توقع التيست','هتصرف كام في مرحلة التيست، هتجيب كام نتيجة، وROAS وصافي الربح المتوقع، وهل الميزانية كفاية، وقواعد الوقف والتوسيع.','حدد الميزانية اليومية والأيام وعدد المجموعات واضغط احسب.'],
 ['tools','أدوات','نصوص إعلانات، تقويم محتوى، حاسبة ميزانية وتوقعات، مواسم قادمة، هاشتاجات وكلمات بحث.','حاسبة الميزانية والمواسم شغالة في أي وضع، والباقي بالذكاء الاصطناعي.'],
 ['strat','الاستراتيجية','خطة نمو وتقويم محتوى بتتعمل عند الطلب بس حسب الهدف والمدة والميزانية.','اعملها بعد التحليل الشامل عشان تتبني عليه.'],
 ['compare','المقارنة','رسم خطي لأي مؤشر عبر الفترات، وجدول آخر 6 فترات، وتحليل للتغيير بين فترتين.','محتاجة فترتين على الأقل.'],
 ['report','التقرير','تقرير جاهز للعميل بتحمّله ملف HTML وتطبعه PDF من المتصفح.','اختار الفترة وحمّله.']
];
const GLOSS=[['CTR','نسبة النقر','النقرات ÷ الظهور × 100','كل ما زادت كان الإعلان أجذب'],['CPC','تكلفة النقرة','الصرف ÷ النقرات','أقل أحسن'],['CPM','تكلفة 1000 ظهور','الصرف ÷ الظهور × 1000','مؤشر غلاء الجمهور'],['CPL','تكلفة الليد','الصرف ÷ الليدز','أقل أحسن'],['CPA','تكلفة الطلب','الصرف ÷ المبيعات','لازم تكون أقل من هامش الربح للطلب'],['ROAS','العائد على الإعلان','الإيراد ÷ الصرف','فوق 1 يعني الإيراد غطى الصرف، والحد الحقيقي حسب هامشك'],['التحويل','ليد لبيع','المبيعات ÷ الليدز × 100','بيقيس جودة المتابعة والعرض'],['AOV','متوسط قيمة الطلب','الإيراد ÷ المبيعات','رفعه بيحسن الربحية']];
function viewGuide(){
  const mode=S.local?`<div class="callout info"><strong>أنت في وضع التجربة المحلي.</strong> بياناتك بتتخزن في متصفحك بس (مش بتتبعت لأي حد)، وفيه براند مثال جاهز تفتحه. ميزات التحليل بالذكاء الاصطناعي بتشتغل لما تفتح الأداة داخل Claude. تقدر تنقل بياناتك بين الوضعين بـ "تصدير" و"استيراد".</div>`
   :`<div class="callout info"><strong>أنت داخل Claude.</strong> التخزين والتحليل بالذكاء الاصطناعي شغالين، وبياناتك محفوظة في حسابك.</div>`;
  return `<div class="card"><h2>شرح الأداة</h2><p>أداة لميديا باير بتسجّل كل براند في ملف مستقل، وتحلله، وتقارن أداءه فترة بفترة، وتطلّعلك الإعلانات والخطط المناسبة.</p>${mode}
   <div class="row">${S.brands.length?`<button class="btn primary" data-act="tab" data-id="dash">افتح لوحة القيادة</button>`:''}<button class="btn" data-act="newbrand">+ براند جديد</button>${S.local?`<button class="btn" data-act="reseed">إعادة تحميل البراند المثال</button>`:''}</div></div>
  <div class="card"><h2>ابدأ في 4 خطوات</h2><div class="grid kp">
   ${[['1','اعمل ملف براند','الاسم والصناعة بس مطلوبين، والباقي اختياري (موقع، صفحات، منافسين، أهداف).'],['2','سجّل أول فترة','أرقام الشهر من Insights وصفحة الإعلانات، حتى لو ناقصة.'],['3','شغّل التحليل','SWOT والمشترين والإعلانات والتطوير، وبعدها المنافسين.'],['4','قارن كل فترة','سجّل الفترة الجديدة وتابع التغيير وحدّث خطة العمل.']].map(([n,t,x])=>`<div class="card flat"><span class="pill info" style="align-self:flex-start">${n}</span><h3>${t}</h3><p class="small">${x}</p></div>`).join('')}</div></div>
  <div class="card"><h2>الشاشات وإزاي تستخدمها</h2><div class="grid">${GUIDE.map(([k,t,w,h])=>`<div class="card flat"><div class="row between"><h3>${t}</h3><button class="btn sm" data-act="tab" data-id="${k}">افتح</button></div><p class="small">${w}</p><p class="small muted">${h}</p></div>`).join('')}</div></div>
  <div class="card"><h2>دليل المؤشرات</h2><div class="tablewrap"><table><tr><th>المؤشر</th><th>معناه</th><th>المعادلة</th><th>إزاي تقرأه</th></tr>${GLOSS.map(r=>`<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div></div>
  <div class="card"><h2>إزاي تقرأ SWOT و TOWS</h2><div class="grid"><div class="card flat"><h3>SWOT</h3><p class="small">قوة وضعف من جوه البراند، وفرص وتهديدات من السوق. كل نقطة معلّمة "افتراض" لو مبنية على معرفة عامة بالصناعة مش على بياناتك.</p></div><div class="card flat"><h3>TOWS</h3><p class="small">بيقاطع الخانات عشان يطلّع قرارات: نستخدم قوتنا في الفرص، نعالج الضعف قبل الفرص، نواجه التهديدات بقوتنا، ونقلل الضعف والتهديدات.</p></div></div></div>
  <div class="card"><h2>أسئلة شائعة</h2>
   <details><summary>فين بياناتي بتتخزن؟</summary><p class="small">داخل Claude: في حسابك. في الوضع المحلي: في متصفحك على نفس الجهاز، ولو مسحت بيانات الموقع هتتمسح. صدّر ملف البراند عشان نسخة احتياطية.</p></details>
   <details><summary>التحليل دقيق قد إيه؟</summary><p class="small">مبني على الأرقام والنصوص اللي سجلتها ومعرفة Claude بالصناعة، ومش بيفتح صفحاتك ولا بيسحب أرقام لايف. كل ما تسجل أرقام ونصوص أكتر بيبقى أدق.</p></details>
   <details><summary>المنافسين المقترحين مضمونين؟</summary><p class="small">لا. بيتعلّموا بدرجة ثقة، واتأكد منهم من مكتبة إعلانات ميتا وبحث جوجل قبل ما تبني عليهم.</p></details>
   <details><summary>أنقل بياناتي لحساب تاني أو جهاز تاني إزاي؟</summary><p class="small">"تصدير الملف" من البراند، وفي المكان التاني "استيراد". بيتنقل كل شيء: الفترات والمنافسين والحملات والمهام.</p></details></div>`;
}
