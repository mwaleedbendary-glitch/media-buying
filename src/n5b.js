
function seedDemo(L){
  const d=n=>{const x=new Date(Date.now()-n*864e5);return x.toISOString().slice(0,10)};
  const B='brands/demo-fashion',S0=L.store;
  const q=(t,w)=>({t,basis:w||'assumption'});
  S0.set(B,{name:'مثال: متجر الأناقة',industry:'موضة وملابس',country:'مصر',currency:'جنيه',website:'',social:'',description:'متجر ملابس نسائية أونلاين، توصيل لكل المحافظات.',audience:'سيدات 22–40، بيشتروا من الموبايل.',notes:'براند مثال لتجربة الأداة.',createdAt:Date.now(),products:[{id:'p1',name:'فستان صيفي',price:1200,share:50},{id:'p2',name:'عباية',price:1800,share:30},{id:'p3',name:'طقم كاجوال',price:1100,share:20}],metrics:[{id:'m1',name:'محادثات واتساب',type:'manual',unit:'',agg:'sum',dir:'up',target:20},{id:'m2',name:'معدل إتمام الطلب',type:'ratio',num:'sales',den:'clicks',mult:100,unit:'%',dir:'up',target:2}],
   plan:{ind:'موضة وملابس',plat:'meta',obj:'sales',src:'plan',fx:50,aov:1400,margin:45,cpm:180,ctr:1.5,cvr:2.2,budget:75000,bper:'month',days:7,sets:3,kill:2,sstart:2500,sstep:20,sint:3,sweeks:8,sdecay:8},
   analysis:{swot:{swot:{strengths:[q('منتج مرئي يناسب الفيديو القصير'),q('توصيل لكل المحافظات','data')],weaknesses:[q('مفيش محتوى UGC كفاية'),q('اعتماد على قناة إعلانية واحدة')],opportunities:[q('مواسم الأعياد والعروض'),q('إعادة استهداف زوار الموقع')],threats:[q('منافسة عالية على CPM'),q('حساسية السعر')]},tows:{so:['اعمل فيديوهات UGC للمنتجات الأكثر مبيعًا في المواسم'],wo:['اجمع تقييمات عملاء كمحتوى'],st:['ميّز الجودة والتوصيل في الإعلان'],wt:['ابدأ بميزانية تيست صغيرة وقواعد وقف واضحة']},key_insight:'فيديو UGC هو الزاوية الأوضح للتيست الأول. (مثال)'}}});
  const E=(n,day,name,ph,sp,im,cl,sl,rv,adset,ad,product,wa)=>S0.set(B+'/entries/e'+n,{date:d(day),name,adset,ad,product,phase:ph,platform:'meta',spend:sp,impressions:im,clicks:cl,leads:null,messages:null,sales:sl,revenue:rv,cm:wa!=null?{m1:wa}:undefined,createdAt:Date.now()+n});
  E(1,8,'تيست - فيديو UGC','test',2200,12000,190,4,5600,'جمهور واسع','فيديو 1','فستان صيفي',6);E(2,7,'تيست - فيديو UGC','test',2400,13000,205,5,7000,'جمهور واسع','فيديو 1','فستان صيفي',7);E(3,6,'تيست - فيديو UGC','test',2500,13500,215,6,8400,'جمهور واسع','فيديو 2','عباية',9);
  E(4,8,'تيست - صور منتج','test',2000,11000,130,1,1400,'اهتمامات','صورة 1','فستان صيفي',3);E(5,7,'تيست - صور منتج','test',2100,11500,140,2,2800,'اهتمامات','صورة 1','طقم كاجوال',2);E(6,6,'تيست - صور منتج','test',2200,12000,150,2,2800,'اهتمامات','صورة 2','عباية',3);
  E(7,7,'تيست - عرض خصم','test',1500,8000,120,0,0,'عملاء قدام','بانر خصم','طقم كاجوال',1);E(8,6,'تيست - عرض خصم','test',1600,8200,125,1,1300,'عملاء قدام','بانر خصم','طقم كاجوال',2);
  E(9,1,'سكيل - فيديو UGC','scale',3000,16000,250,7,9800,'جمهور واسع','فيديو 1','فستان صيفي',10);
  for(let k=0;k<4;k++){const day=5-k,u=1+k*.08;
    E(20+k,day,'تيست - فيديو UGC','test',Math.round(2300*u),Math.round(12500*u),Math.round(200*u),4+(k%2),5600+k*700,'جمهور واسع','فيديو 1','فستان صيفي',6+k);
    E(30+k,day,'تيست - صور منتج','test',Math.round(2000*u),Math.round(11000*u),Math.round(135*u),1+(k%2),1400+k*700,'اهتمامات','صورة 1','فستان صيفي',2+k);
    if(k>=1)E(40+k,day-1<1?1:day,'تيست - عرض خصم','test',900,4500,60,0,0,'عملاء قدام','بانر خصم','طقم كاجوال',1)}
  E(50,3,'سكيل - فيديو UGC','scale',3000,16000,255,6,8400,'جمهور واسع','فيديو 1','فستان صيفي',9);E(51,2,'سكيل - فيديو UGC','scale',3600,18500,290,8,11200,'جمهور واسع','فيديو 2','عباية',12);
  S0.set(B+'/competitors/c1',{name:'منافس مثال (غير حقيقي)',type:'مباشر',why:'مثال توضيحي.',confidence:'منخفضة',source:'user',createdAt:Date.now()});
  try{localStorage.setItem(LSEED,'1')}catch(e){}
  L.fire();
}
const errMsg=e=>{const c=e&&e.code;return (c&&ERR[c]!==undefined)?ERR[c]:'حصلت مشكلة. جرّب تاني.'};

/* ---------- data ---------- */
function selectBrand(id){
  S.brandId=id;S.entries=[];S.comps=[];S.err='';S.notice='';
  unsubs.forEach(u=>u());unsubs=[];
  if(!id||!db)return;
  const sub=(name,key)=>unsubs.push(db.collection('brands/'+id+'/'+name).onSnapshot(q=>{S[key]=q.docs.map(d=>({id:d.id,...d.data()}));render()},()=>{}));
  sub('entries','entries');sub('competitors','comps');
}
const bref=()=>db.doc('brands/'+S.brandId);
async function saveBrand(){
  const name=g('b_name'),industry=g('b_industry');
  if(!name||!industry){S.err='اسم البراند والصناعة مطلوبين.';return go()}
  const data={name,industry,country:g('b_country'),currency:g('b_currency')||'جنيه',website:g('b_web'),social:g('b_social'),description:g('b_desc'),audience:g('b_aud'),notes:g('b_notes')};
  try{
    if(S.mode==='new'){const r=db.collection('brands').doc();await r.set({...data,plan:{},analysis:{},createdAt:Date.now()});S.mode='';S.tab='forecast';selectBrand(r.id);S.notice='اتعمل ملف البراند. ابدأ بالتوقعات.'}
    else{await bref().update(data);S.notice='اتحفظ.'}
    clr('b_');S.err='';
  }catch(e){S.err='معرفتش أحفظ. جرّب تاني.'}
  go();
}
async function delBrand(){
  if(S.confirm!=='delbrand'){S.confirm='delbrand';return go()}
  S.confirm=null;const id=S.brandId;
  try{for(const [col,arr] of [['entries',S.entries],['competitors',S.comps]])for(const x of arr)await db.doc('brands/'+id+'/'+col+'/'+x.id).delete();await db.doc('brands/'+id).delete();S.notice='اتحذف البراند.'}catch(e){S.err='معرفتش أحذف.'}
  go();
}
async function savePlan(){
  const upd={};
  Object.keys(S.inp).filter(k=>k.startsWith('p_')).forEach(k=>{const key=k.slice(2),v=S.inp[k];if(v===''||v==null)return;if(['ind','plat','obj','src','bper'].includes(key))upd[key]=v;else{const n=num(v);if(n!=null)upd[key]=n}});
  try{if(Object.keys(upd).length)await bref().update({plan:upd});if(S.inp.b_cur&&S.inp.b_cur!==cur())await bref().update({currency:S.inp.b_cur});clr('p_');clr('b_cur');S.err='';S.notice='اتحسب واتحفظ.'}catch(e){S.err='معرفتش أحفظ.'}
  go();
}
async function resetPlan(){
  clr('p_');
  try{await bref().update({plan:{cpm:null,ctr:null,cvr:null,close:null}});S.notice='رجعت الافتراضات.'}catch(e){S.err='معرفتش أرجّع.'}
  go();
}
async function addEntry(){
  const name=g('e_name'),spend=gn('e_spend');
  if(!name||spend==null){S.err='اكتب اسم الحملة والصرف.';return go()}
  const d={date:g('e_date')||today(),name,adset:g('e_adset'),ad:g('e_ad'),product:g('e_product'),phase:g('e_phase')||'test',platform:g('e_plat')||'meta'};
  ['spend','impressions','clicks','leads','messages','sales','revenue'].forEach(k=>d[k]=gn('e_'+k));
  const cm={};CM().filter(x=>x.type!=='ratio').forEach(x=>{const v=gn('e_cm_'+x.id);if(v!=null)cm[x.id]=v});if(Object.keys(cm).length)d.cm=cm;
  try{await db.collection('brands/'+S.brandId+'/entries').doc().set({...d,createdAt:Date.now()});clr('e_');S.notice='اتسجلت النتيجة.';S.err=''}catch(e){S.err='معرفتش أسجل.'}
  go();
}
async function addProd(){
  const n=g('pr_name'),p=gn('pr_price');if(!n||p==null){S.err='اكتب اسم المنتج وسعره.';return go()}
  try{await bref().update({products:[...ARR((curBrand()||{}).products),{id:'p'+Date.now().toString(36),name:n,price:p,share:gn('pr_share')}]});clr('pr_');S.err=''}catch(e){S.err='معرفتش أضيف المنتج.'}go();
}
async function delProd(id){try{await bref().update({products:ARR((curBrand()||{}).products).filter(p=>p.id!==id)})}catch(e){S.err='معرفتش أحذف.'}go()}
async function addMetric(){
  const name=g('mt_name');if(!name){S.err='اكتب اسم المؤشر.';return go()}
  const type=g('mt_type')||'manual',mt={id:'m'+Date.now().toString(36),name,type,unit:g('mt_unit'),dir:g('mt_dir')||'up',target:gn('mt_target')};
  if(type==='ratio'){mt.num=g('mt_num')||'spend';mt.den=g('mt_den')||'clicks';mt.mult=gn('mt_mult')??1}else mt.agg=g('mt_agg')||'sum';
  try{await bref().update({metrics:[...CM(),mt]});clr('mt_');S.err='';S.notice='اتضاف المؤشر.'}catch(e){S.err='معرفتش أضيف المؤشر.'}go();
}
async function delMetric(id){
  if(S.confirm!=='mt:'+id){S.confirm='mt:'+id;return go()}
  S.confirm=null;try{await bref().update({metrics:CM().filter(x=>x.id!==id)})}catch(e){S.err='معرفتش أحذف.'}go();
}
async function genPerf(){
  await job('perf','بحلل الأداء…',async ctl=>{
    const m=model(),K=kp(sortedEntries(),m),G=groupList(m,'name').map(g=>({name:g.name,spend:Math.round(g.a.spend),results:g.cv,decision:g.v}));
    const o=await jcall(`${RULES}\nحلل أداء الحملات الإعلانية دي بالأرقام الفعلية بس.\n${ctx()}\nإجمالي: ${JSON.stringify({spend:Math.round(K.spend),results:K.conv,cost:K.cost&&Math.round(K.cost),roas:K.roas&&r2(K.roas),ctr:K.ctr&&r2(K.ctr),cvr:K.cvr&&r2(K.cvr)})}\nحسب الحملة: ${JSON.stringify(G)}\nالشكل: {"headline":"","wins":[""],"problems":[""],"actions":[{"do":"","why":"","priority":"عالية|متوسطة|منخفضة"}]}\nمتخترعش أرقام.`,ctl);
    if(!o||!Array.isArray(o.actions))throw {code:'invalid_json'};
    await bref().update({analysis:{...((curBrand()||{}).analysis||{}),perf:o}});S.notice='اتحلل الأداء.';
  });
}
async function delDoc(path,key){
  if(S.confirm!==key){S.confirm=key;return go()}
  S.confirm=null;try{await db.doc(path).delete()}catch(e){S.err='معرفتش أحذف.'}go();
}
async function addComp(){
  const n=g('c_name');if(!n)return;
  try{await db.collection('brands/'+S.brandId+'/competitors').doc().set({name:n,type:'مباشر',source:'user',createdAt:Date.now()});clr('c_')}catch(e){S.err='معرفتش أضيف.'}go();
}

/* ---------- AI ---------- */
async function job(kind,msg,fn){
  if(S.busy||!sample)return;
  const ctl=new AbortController();S.busy={kind,msg,ctl};S.err='';S.notice='';go();
  try{await fn(ctl)}catch(e){if(e&&e.code==='cancelled')S.notice='اتوقف.';else S.err=errMsg(e)}
  S.busy=null;go();
}
const jcall=(p,ctl)=>sample.json(p,{cache:false,signal:ctl.signal});
const RULES='اكتب بالعربي المصري المبسط. رجّع JSON صالح فقط بدون أي نص برا. متخترعش أرقام أو حقائق عن البراند. أي نقطة مش مبنية على البيانات المدخلة علّمها basis:"assumption"، والمبنية على البيانات basis:"data".';
function ctx(){
  const b=curBrand(),m=model(),a=m.A;
  return `البراند: ${b.name}\nالصناعة: ${b.industry}\nالسوق: ${b.country||'غير محدد'}\nالموقع: ${b.website||'مفيش'}\nالسوشيال: ${b.social||'مفيش'}\nوصف: ${b.description||'-'}\nالجمهور: ${b.audience||'-'}\nملاحظات: ${b.notes||'-'}\nالهدف: ${m.obj==='leads'?'ليدز':'مبيعات'}\n`+(m.base?`توقع ${costName(m)}: ${r2(m.base.cost)}، تعادل: ${m.beCost?r2(m.beCost):'غير محدد'}\n`:'')+(a.spend?`نتايج فعلية: صرف ${Math.round(a.spend)}، طلبات ${a.sales}، ليدز ${a.leads}\n`:'مفيش نتايج فعلية لسه (براند جديد).\n');
}
const PR={
 swot:()=>`${RULES}\nاعمل SWOT وTOWS للبراند ده:\n${ctx()}\nالشكل: {"swot":{"strengths":[{"t":"","basis":""}],"weaknesses":[],"opportunities":[],"threats":[]},"tows":{"so":["قرار"],"wo":[],"st":[],"wt":[]},"key_insight":""}\nكل قسم 3 إلى 5 نقاط.`,
 buyers:()=>`${RULES}\nحلل سلوك المشترين للبراند ده:\n${ctx()}\nالشكل: {"personas":[{"name":"","who":"","motivations":[""],"objections":[""],"triggers":[""]}],"journey":[{"stage":"","behavior":"","content":""}]}\n3 شخصيات و4 مراحل.`,
 ads:()=>`${RULES}\nاقترح أفكار إعلانات للتيست الأول للبراند ده مع مميزات كل فكرة:\n${ctx()}\nالشكل: {"angles":[{"name":"","hook":"","format":"","platform":"","why":"","priority":"عالية|متوسطة|منخفضة"}],"offers":[""]}\n6 إلى 8 زوايا.`
};
const OK={swot:o=>o&&o.swot&&o.tows,buyers:o=>o&&Array.isArray(o.personas)&&o.personas.length,ads:o=>o&&Array.isArray(o.angles)&&o.angles.length};
async function gen(k){
  await job('gen','بولّد القسم…',async ctl=>{
    const o=await jcall(PR[k](),ctl);if(!OK[k](o))throw {code:'invalid_json'};
    await bref().update({analysis:{...((curBrand()||{}).analysis||{}),[k]:o}});S.notice='اتولّد واتحفظ.';
  });
}
async function findComps(){
  await job('comps','بدوّر على منافسين…',async ctl=>{
    const have=S.comps.map(c=>c.name).join('، ')||'مفيش';
    const o=await jcall(`${RULES}\nاقترح منافسين حقيقيين معروفين للبراند ده. اذكر أسماء حقيقية بس، ولو مش متأكد رجّع أقل. متخترعش براندات.\n${ctx()}\nمنافسين موجودين: ${have}\nالشكل: {"competitors":[{"name":"","type":"مباشر|غير مباشر","why":"","confidence":"عالية|متوسطة|منخفضة"}]}`,ctl);
    const names=new Set(S.comps.map(c=>(c.name||'').toLowerCase()));let n=0;
    for(const c of ARR(o&&o.competitors)){const nm=String(c.name||'').trim();if(!nm||/^(غير|\[)/.test(nm)||names.has(nm.toLowerCase()))continue;names.add(nm.toLowerCase());await db.collection('brands/'+S.brandId+'/competitors').doc().set({name:nm,type:c.type||'',why:c.why||'',confidence:c.confidence||'',source:'ai',createdAt:Date.now()});n++}
    S.notice=n?`اتضاف ${n} منافس. راجعهم بنفسك.`:'معرفتش أقترح منافسين مؤكدين. ضيفهم بنفسك.';
  });
}

/* ---------- files ---------- */
async function saveFile(name,data){
  if(!downloads){if(S.local){dlFallback(name,data);return}S.err='التحميل مش متاح في العرض ده.';return go()}
  try{await downloads.save({filename:name,data});S.notice=''}catch(e){if(!e||e.code!=='declined'){S.err='معرفتش أحفظ الملف.';go()}}
}
const cleanName=n=>(n||'brand').replace(/[^\w؀-ۿ -]/g,'').trim()||'brand';
const strip=a=>a.map(x=>{const {id,...r}=x;return r});
function exportJson(){
  const b=curBrand();if(!b)return;const {id,...bd}=b;
  saveFile(cleanName(b.name)+'-file.json',JSON.stringify({format:'brand-desk-v3',exportedAt:today(),brand:bd,entries:strip(S.entries),competitors:strip(S.comps)},null,1));
}
async function importFile(file){
  try{
    const j=JSON.parse(await file.text());if(j.format!=='brand-desk-v3'||!j.brand)throw 0;
    const r=db.collection('brands').doc();await r.set({...j.brand,createdAt:Date.now()});
    for(const [col,arr] of [['entries',j.entries],['competitors',j.competitors]])for(const x of ARR(arr))await r.collection(col).doc().set(x);
    S.mode='';S.tab='dash';selectBrand(r.id);S.notice='اتستورد الملف بنجاح.';
  }catch(e){S.err='الملف ده مش ملف براند من النسخة الجديدة.'}go();
}

/* ---------- events ---------- */
document.addEventListener('input',e=>{const t=e.target;if(t.id&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.type!=='file')S.inp[t.id]=t.value});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,id=el.dataset.id;
  if(!/^(delbrand|delentry|compdel|delmetric)$/.test(a))S.confirm=null;
  switch(a){
   case'tab':S.tab=id;S.err='';S.notice='';go();window.scrollTo(0,0);break;
   case'newbrand':S.mode='new';S.err='';S.notice='';go();break;case'cancelnew':S.mode='';clr('b_');go();break;
   case'savebrand':saveBrand();break;case'delbrand':delBrand();break;
   case'saveplan':savePlan();break;case'resetplan':resetPlan();break;
   case'addentry':addEntry();break;case'addprod':addProd();break;case'delprod':delProd(id);break;case'addmetric':addMetric();break;case'delmetric':delMetric(id);break;case'genperf':genPerf();break;case'aigen':aiGen(id);break;case'delentry':delDoc('brands/'+S.brandId+'/entries/'+id,'ent:'+id);break;
   case'compadd':addComp();break;case'compdel':delDoc('brands/'+S.brandId+'/competitors/'+id,'cmp:'+id);break;
   case'gen':gen(id);break;case'compfind':findComps();break;
   case'stop':if(S.busy&&S.busy.ctl)S.busy.ctl.abort();break;
   case'exportjson':exportJson();break;case'import':{const f=$('#impFile');if(f)f.click();break}
   case'reseed':if(LOCAL){[...LOCAL.store.keys()].filter(k=>k.startsWith('brands/demo-fashion')).forEach(k=>LOCAL.store.delete(k));seedDemo(LOCAL);selectBrand('demo-fashion');S.notice='اتحمّل البراند المثال.';go()}break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='impFile'&&t.files&&t.files[0]){importFile(t.files[0]);return}
  const k=t.dataset&&t.dataset.sel;
  if(k==='brand'){S.mode='';selectBrand(t.value);S.tab='dash';go()}
  else if(k==='range'){S.range=t.value;go()}else if(k==='cmp'){S.cmp=t.value==='1';go()}else if(k==='msel'){S.msel=t.value;go()}else if(k==='grp'){S.grp=t.value;go()}
  else if(t.id==='mt_type'||t.id==='pb_ind')go();
});

/* ---------- init ---------- */
async function init(){
  render();const c=window.claude;
  const timer=setTimeout(()=>{if(!S.loaded){S.slow=true;render()}},10000);
  try{if(c&&c.use){db=await c.use('db');sample=await c.use('sample');downloads=await c.use('downloads')}}catch(e){}
  clearTimeout(timer);
  if(!db){
    S.local=true;sample=null;downloads=null;LOCAL=makeLocalDb();db=LOCAL.db;
    let seeded=false;try{seeded=!!localStorage.getItem(LSEED)}catch(e){}
    if(!seeded&&!LOCAL.store.size)seedDemo(LOCAL);
    S.tab='guide';
  }
  S.hasSample=!!sample;
  db.collection('brands').onSnapshot(q=>{
    if(q.metadata.fromCache&&q.empty&&!S.loaded)return;
    S.loaded=true;S.slow=false;
    S.brands=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.name||'').localeCompare(b.name||'','ar'));
    if(!S.brandId||!S.brands.find(b=>b.id===S.brandId))selectBrand(S.brands.length?S.brands[0].id:null);
    render();
  },()=>{S.loaded=true;S.nodb=true;render()});
}
init();
})();
</script>
