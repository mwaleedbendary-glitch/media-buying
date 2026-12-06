
/* ---------- data ---------- */
function selectBrand(id){
  S.brandId=id;S.snapId=null;S.editSnap=null;S.editComp=null;S.editCamp=null;S.cmpBase=null;S.stream='';S.err='';S.notice='';
  unsubs.forEach(u=>u());unsubs=[];S.snaps=[];S.comps=[];S.tasks=[];S.camps=[];
  if(!id||!db)return;
  const sub=(name,key,after)=>unsubs.push(db.collection('brands/'+id+'/'+name).onSnapshot(q=>{S[key]=q.docs.map(d=>({id:d.id,...d.data()}));if(after)after();render()},()=>{}));
  sub('snapshots','snaps',()=>{if(!S.snapId||!S.snaps.find(s=>s.id===S.snapId)){const l=sortedSnaps();S.snapId=l.length?l[l.length-1].id:null}});
  sub('competitors','comps');sub('tasks','tasks');sub('campaigns','camps');
}
const errMsg=e=>{const c=e&&e.code;return (c&&ERR[c]!==undefined)?ERR[c]:'حصلت مشكلة. جرّب تاني.'};
async function job(kind,msg,fn){
  if(S.busy||!sample)return;
  const ctl=new AbortController();S.busy={kind,msg,ctl};S.err='';S.notice='';S.stream='';go();
  try{await fn(ctl)}catch(e){if(e&&e.code==='cancelled')S.notice='اتوقف.';else S.err=errMsg(e)}
  S.busy=null;S.stream='';go();
}
const jcall=(p,ctl,o)=>sample.json(p,{cache:false,signal:ctl.signal,...(o||{})});
async function stream(p,ctl){return sample(p,{cache:false,signal:ctl.signal,onText:({text})=>{S.stream=text;const el=$('#stream');if(el)el.innerHTML=md(text);else go()}})}
const bref=()=>db.doc('brands/'+S.brandId);
const sref=id=>db.doc('brands/'+S.brandId+'/snapshots/'+id);

async function saveBrand(){
  const name=g('b_name'),industry=g('b_industry');
  if(!name||!industry){S.err='اسم البراند والصناعة مطلوبين.';return go()}
  const socials={};PLAT.forEach(([k])=>{socials[k]=g('b_s_'+k)});
  const goals={};['followers','eng','leads','sales','revenue'].forEach(k=>{goals[k]=gn('b_g_'+k)});
  const data={name,industry,country:g('b_country'),currency:g('b_currency'),description:g('b_desc'),audience:g('b_aud'),website:g('b_web'),socials,competitors:g('b_comp'),goals,notes:g('b_notes')};
  try{
    if(S.mode==='new'){const r=db.collection('brands').doc();await r.set({...data,strategies:[],createdAt:Date.now()});S.mode='';S.tab='snaps';selectBrand(r.id);await seedUserComps(r.id,data.competitors,[]);S.notice='اتعمل ملف البراند. ضيف أول فترة.'}
    else{await bref().update(data);await seedUserComps(S.brandId,data.competitors,S.comps);S.notice='اتحفظ.'}
    clr('b_');S.err='';
  }catch(e){S.err='معرفتش أحفظ. جرّب تاني.'}
  go();
}
async function seedUserComps(bid,text,existing){
  const have=new Set(existing.map(c=>(c.name||'').trim().toLowerCase()));
  for(const n of lines(text)){if(have.has(n.toLowerCase()))continue;have.add(n.toLowerCase());await db.collection('brands/'+bid+'/competitors').doc().set({name:n,type:'مباشر',source:'user',createdAt:Date.now()})}
}
const SF=['eng','posts','reach','impressions','clicks','visits','spend','leads','sales','revenue'];
async function saveSnap(){
  const label=g('s_label');if(!label){S.err='اكتب اسم الفترة.';return go()}
  const followers={};PLAT.slice(0,6).forEach(([k])=>{followers[k]=gn('s_f_'+k)});
  const data={label,date:g('s_date')||today(),followers,pageText:g('s_page'),notes:g('s_notes')};SF.forEach(k=>{data[k]=gn('s_'+k)});
  try{
    if(S.editSnap==='new'){const r=db.collection('brands/'+S.brandId+'/snapshots').doc();await r.set({...data,createdAt:Date.now()});S.snapId=r.id}
    else await sref(S.editSnap).update(data);
    S.editSnap=null;clr('s_');S.err='';S.notice='اتحفظت الفترة.';
  }catch(e){S.err='معرفتش أحفظ الفترة.'}
  go();
}
async function delDoc(path,key){
  if(S.confirm!==key){S.confirm=key;return go()}
  S.confirm=null;try{await db.doc(path).delete()}catch(e){S.err='معرفتش أحذف.'}go();
}
async function delBrand(){
  if(S.confirm!=='delbrand'){S.confirm='delbrand';return go()}
  S.confirm=null;const id=S.brandId;
  try{for(const [col,arr] of [['snapshots',S.snaps],['competitors',S.comps],['tasks',S.tasks],['campaigns',S.camps]])for(const x of arr)await db.doc('brands/'+id+'/'+col+'/'+x.id).delete();await db.doc('brands/'+id).delete();S.notice='اتحذف البراند.'}catch(e){S.err='معرفتش أحذف كل البيانات.'}
  go();
}
async function saveComp(){
  const name=g('c_name');if(!name){S.err='اكتب اسم المنافس.';return go()}
  const d={name,type:g('c_type'),url:g('c_url'),why:g('c_why'),edge:g('c_edge'),weak:g('c_weak'),open:g('c_open'),fol:gn('c_fol'),eng:gn('c_eng'),ppw:gn('c_ppw'),price:gn('c_price'),ads:gn('c_ads'),notes:g('c_notes')};
  try{
    if(S.editComp==='new')await db.collection('brands/'+S.brandId+'/competitors').doc().set({...d,source:'user',createdAt:Date.now()});
    else await db.doc('brands/'+S.brandId+'/competitors/'+S.editComp).update(d);
    S.editComp=null;clr('c_');S.err='';S.notice='اتحفظ المنافس.';
  }catch(e){S.err='معرفتش أحفظ.'}go();
}
async function saveCamp(){
  const name=g('k_name');if(!name){S.err='اكتب اسم الحملة.';return go()}
  const d={name,plat:g('k_plat'),status:g('k_status'),tag:g('k_tag'),start:g('k_start'),end:g('k_end'),notes:g('k_notes')};['spend','impressions','clicks','leads','sales','revenue'].forEach(k=>d[k]=gn('k_'+k));
  try{
    if(S.editCamp==='new')await db.collection('brands/'+S.brandId+'/campaigns').doc().set({...d,createdAt:Date.now()});
    else await db.doc('brands/'+S.brandId+'/campaigns/'+S.editCamp).update(d);
    S.editCamp=null;clr('k_');S.err='';
  }catch(e){S.err='معرفتش أحفظ الحملة.'}go();
}
async function addTasks(items,src){
  const have=new Set(S.tasks.map(t=>t.title));let n=0;
  for(const i of items){const title=itemText(i.action||i);if(!title||have.has(title))continue;have.add(title);n++;
    await db.collection('brands/'+S.brandId+'/tasks').doc().set({title,why:i.why||'',kpi:i.kpi||'',priority:i.priority||'متوسطة',due:i.due||'',status:'todo',source:src||'manual',createdAt:Date.now()})}
  S.notice=n?`اتضاف ${n} للخطة.`:'المهام دي موجودة بالفعل.';go();
}
async function saveTask(){
  const title=g('t_title');if(!title){S.err='اكتب المهمة.';return go()}
  await addTasks([{action:title,priority:g('t_pri'),due:g('t_due')}],'manual');clr('t_');
}

/* ---------- Claude context ---------- */
const RULES=`أنت استراتيجي سوشيال ميديا وميديا باير محترف بتشتغل مع براندات في مصر والوطن العربي. اكتب بعربي مهني مبسط.
قواعد صارمة:
- اعتمد على البيانات المرفقة ومعرفتك العامة بالصناعة. ممنوع تدّعي إنك تصفحت الإنترنت وممنوع تخترع أرقام أو معلومات عن البراند نفسه.
- لو معلومة ناقصة اكتب "غير متوفر" واذكرها في data_gaps.
- أي حكم مبني على معرفة عامة بالصناعة مش على بيانات البراند ابدأه بكلمة "افتراض:".
- كن محدد وقابل للتنفيذ وتجنب الكلام العام. استخدم أسماء المنتجات والأسعار الموجودة في البيانات.`;
function brandCtx(b){const so={};PLAT.forEach(([k])=>{if(b.socials&&b.socials[k])so[k]=b.socials[k]});
  return {name:b.name,industry:b.industry,country:b.country||null,currency:b.currency||null,description:b.description||null,target_audience:b.audience||null,website:b.website||null,social_links:so,goals:b.goals||null,internal_notes:b.notes||null}}
function snapCtx(s){if(!s)return null;const f={};PLAT.slice(0,6).forEach(([k])=>{if(s.followers&&s.followers[k]!=null)f[k]=s.followers[k]});
  const o={period:s.label,date:s.date,followers:f,page_texts:(s.pageText||'').slice(0,6000)||null,notes:s.notes||null};SF.forEach(k=>{if(s[k]!=null)o[k]=s[k]});
  const c=calc(s);Object.keys(c).forEach(k=>{if(c[k]!=null)o['calc_'+k]=Math.round(c[k]*100)/100});return o}
function ctx(extra){const b=curBrand(),s=snapById(S.snapId);
  return JSON.stringify({brand:brandCtx(b),current_period:snapCtx(s),previous_period:snapCtx(prevOf(s)),
   competitors:S.comps.map(c=>({name:c.name,type:c.type,strength:c.edge||null,weakness:c.weak||null,metrics:compMetrics(c)})),
   campaigns:S.camps.slice(0,12).map(c=>({name:c.name,platform:c.plat,spend:c.spend,leads:c.leads,sales:c.sales,revenue:c.revenue})),...(extra||{})});}

/* ---------- analysis sections ---------- */
const pick=(o,ks)=>{for(const k of ks)if(o&&o[k]!=null)return ARR(o[k]);return []};
const bad=()=>{throw {code:'invalid_json'}};
const SEC={
 core:{msg:'الصحة العامة والصفحات والموقع',p:c=>`${RULES}\n\nالبيانات:\n${c}\n\nالمطلوب JSON فقط بالعربي:\n{"summary":"3-4 جمل","health":{"overall":0-10,"social":0-10,"website":0-10,"content":0-10,"ads_readiness":0-10,"brand":0-10},"data_gaps":["بيانات ناقصة"],"social":[{"platform":"","observations":"","score":0-10,"next_step":""}],"website":{"has_site":true,"assessment":"","recommendations":[""]}}\n- social: عنصر لكل صفحة متسجلة، ولو مفيش اقترح أهم منصتين للصناعة بعلامة "افتراض:".\n- لو فيه فترة سابقة اربط الملاحظات بالتغيير.`,
  save:r=>{if(!r||!r.summary)bad();return {summary:r.summary,health:r.health||{},data_gaps:ARR(r.data_gaps),social:ARR(r.social),website:r.website||{}}}},
 swot:{msg:'SWOT',p:c=>`${RULES}\n\nالبيانات:\n${c}\n\nاعمل SWOT عميق ومخصص للبراند ده تحديدًا (منتجاته وأسعاره وقنواته)، مش كلام عام. JSON فقط بالعربي:\n{"strengths":[{"t":"","basis":"data|assumption"}],"weaknesses":[...],"opportunities":[...],"threats":[...],"tows":{"so":["استراتيجية"],"wo":[],"st":[],"wt":[]},"key_insight":"أهم استنتاج في جملتين"}\n- 4 إلى 6 نقاط لكل خانة، وكل نقطة فيها دليل من البيانات أو علامة basis=assumption.\n- tows: 2 إلى 3 استراتيجيات لكل خانة، قابلة للتنفيذ.`,
  save:r=>{const sw={strengths:pick(r,['strengths','strength','S']),weaknesses:pick(r,['weaknesses','weakness','W']),opportunities:pick(r,['opportunities','opportunity','O']),threats:pick(r,['threats','threat','T']),tows:(r&&r.tows)||{},key_insight:(r&&r.key_insight)||''};
   if(!sw.strengths.length&&!sw.weaknesses.length&&!sw.opportunities.length&&!sw.threats.length)bad();return {swot:sw}}},
 buyers:{msg:'سلوك المشترين',p:c=>`${RULES}\n\nالبيانات:\n${c}\n\nJSON فقط بالعربي:\n{"segments":[{"name":"","size_hint":"","motives":"","objections":"","channels":"","trigger":"","hooks":["رسالة تشتغل معاهم"]}],"journey":[{"stage":"","mindset":"","content":"","channel":"","kpi":""}],"behavior_notes":[""],"barriers":[""]}\n- 2 إلى 3 شرائح، ورحلة من 4 مراحل (اكتشاف، اهتمام، قرار، ولاء).`,
  save:r=>{if(!r||!ARR(r.segments).length)bad();return {buyers:r}}},
 ads:{msg:'الإعلانات المناسبة',p:c=>`${RULES}\n\nالبيانات:\n${c}\n\nJSON فقط بالعربي:\n{"platforms":[{"platform":"","objective":"","funnel_stage":"وعي|اهتمام|تحويل|إعادة استهداف","format":"","audience":"","advantage":"ميزتها للبراند ده","ideas":["3 أفكار إعلان محددة"],"budget_share_pct":0-100,"kpi_target":"","budget_hint":"افتراض: ..."}],"testing_plan":["اختبار A/B محدد"],"retargeting":"خطة إعادة الاستهداف"}\n- 3 إلى 4 منصات، ومجموع budget_share_pct = 100.`,
  save:r=>{if(!r||!ARR(r.platforms).length)bad();return {adsPlan:r}}},
 plan:{msg:'اقتراحات التطوير',p:c=>`${RULES}\n\nالبيانات:\n${c}\n\nJSON فقط بالعربي:\n{"improvements":[{"priority":"عالية|متوسطة|منخفضة","action":"","why":"","kpi":"","effort":"منخفض|متوسط|عالي","impact":"منخفض|متوسط|عالي","timeframe":"أسبوع|شهر|ربع"}],"quick_wins":["مكاسب خلال 7 أيام"],"kpis":["مؤشرات تتابعها كل فترة"]}\n- 6 إلى 8 اقتراحات مرتبة بالأولوية ومبنية على الفجوات والمنافسين.`,
  save:r=>{if(!r||!ARR(r.improvements).length)bad();return {improvements:r.improvements,quick_wins:ARR(r.quick_wins),kpis:ARR(r.kpis)}}}
};
async function genSection(key,ctl,acc){
  const sid=S.snapId,def=SEC[key];
  if(S.busy)S.busy.msg='بولّد: '+def.msg+'…';go();
  const extra=acc&&Object.keys(acc).length?{previous_sections:JSON.stringify(acc).slice(0,9000)}:{};
  const r=await jcall(def.p(ctx(extra)),ctl);const out=def.save(r);
  await sref(sid).update({analysis:{...out,[key+'At']:Date.now()}});
  Object.assign(acc||{},out);return out;
}
async function genCompetitors(ctl,hint){
  const b=curBrand();if(S.busy)S.busy.msg='بدوّر على المنافسين…';go();
  const names=S.comps.map(c=>c.name);
  const P=`${RULES}\n\nالبراند:\n${JSON.stringify(brandCtx(b))}\nمنافسين متسجلين بالفعل (لا تكررهم): ${JSON.stringify(names)}\nتلميح من المستخدم: ${hint||'لا يوجد'}\n\nرشّح منافسين حقيقيين للبراند ده في سوقه (${b.country||'مصر'}). قواعد المنافسين:\n- اكتب أسماء براندات أو متاجر حقيقية بس لو عارفها فعلًا من معرفتك. ممنوع تخترع اسم. لو مش متأكد من وجود الاسم ما تكتبوش.\n- ممنوع أوصاف عامة زي "متاجر ملابس أطفال". لازم اسم محدد.\n- confidence: high لو متأكد إنه شغال ومنافس، medium لو معروف بس مش متأكد من نشاطه الحالي، low لو مش متأكد.\n- لو معرفتش 3 أسماء حقيقية على الأقل رجّع اللي تعرفه بس وسيب الباقي.\n- search_queries: 5 عبارات بحث بالعربي يستخدمها المستخدم على جوجل/إنستجرام/فيسبوك عشان يلاقي منافسين تانيين.\nJSON فقط:\n{"items":[{"name":"","type":"مباشر|غير مباشر","confidence":"high|medium|low","url":"","why":"","edge":"","weak":"","open":""}],"search_queries":[""]}`;
  const r=await jcall(P,ctl);const items=ARR(r&&r.items).filter(i=>i&&i.name&&!/^(غير متوفر|\[)/.test(String(i.name)));
  const have=new Set(S.comps.map(c=>(c.name||'').trim().toLowerCase()));let n=0;
  for(const i of items){const k=String(i.name).trim().toLowerCase();if(have.has(k))continue;have.add(k);n++;
    await db.collection('brands/'+S.brandId+'/competitors').doc().set({name:String(i.name).trim(),type:i.type||'مباشر',url:/^https?:/.test(i.url||'')?i.url:'',why:i.why||'',edge:i.edge||'',weak:i.weak||'',open:i.open||'',confidence:i.confidence||'low',source:'ai',createdAt:Date.now()})}
  await bref().update({compSearch:ARR(r&&r.search_queries).map(String).slice(0,6)});
  S.notice=n?`اتضاف ${n} منافس مقترح. اتأكد منهم بروابط الإعلانات والبحث قبل ما تبني عليهم.`:'Claude معرفش منافسين جدد بأسماء مؤكدة. جرّب عبارات البحث المقترحة أو ضيفهم يدوي.';
}
async function analyze(){
  const b=curBrand(),s=snapById(S.snapId);if(!b||!s)return;
  await job('analysis','بدأ التحليل الشامل…',async ctl=>{
    await seedUserComps(S.brandId,b.competitors,S.comps);
    const acc={},fails=[];
    for(const k of ['core','swot','buyers','competitors','ads','plan']){
      if(ctl.signal.aborted)break;
      try{if(k==='competitors'){if(S.comps.length<3)await genCompetitors(ctl,'')}else await genSection(k,ctl,acc)}
      catch(e){if(e&&e.code==='cancelled')throw e;fails.push((SEC[k]||{msg:'المنافسين'}).msg)}
    }
    S.notice=fails.length?'التحليل خلص ما عدا: '+fails.join('، ')+'. افتح القسم واضغط "إعادة توليد".':'التحليل الشامل جاهز ومتسجل.';
  });
}
