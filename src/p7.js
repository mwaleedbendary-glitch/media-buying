
/* ---------- more Claude jobs ---------- */
async function compDeep(id){
  const c=S.comps.find(x=>x.id===id),b=curBrand();if(!c)return;
  await job('compdeep','بحلل '+c.name+'…',async ctl=>{
    const P=`${RULES}\n\nالبراند بتاعنا: ${JSON.stringify(brandCtx(b))}\nالمنافس: ${JSON.stringify({name:c.name,type:c.type,url:c.url,why:c.why,strength:c.edge,weakness:c.weak,notes:c.notes,metrics:compMetrics(c)})}\n\nحلل المنافس ده من معرفتك العامة وبيانات المنافس اللي فوق بس. لو مش عارف حاجة عنه قول "غير متوفر" وماتخترعش. JSON فقط بالعربي:\n{"positioning":"","content_approach":"","ads_approach":"","pricing_view":"","how_to_win":["3-5 خطوات"],"watch":["حاجات تراقبها"]}`;
    const r=await jcall(P,ctl);if(!r||!r.positioning)bad();
    await db.doc('brands/'+S.brandId+'/competitors/'+id).update({deep:{positioning:r.positioning,content_approach:r.content_approach,ads_approach:r.ads_approach,pricing_view:r.pricing_view,how_to_win:ARR(r.how_to_win),watch:ARR(r.watch)}});
  });
}
async function streamSave(kind,msg,prompt,save){
  await job(kind,msg,async ctl=>{const r=await stream(prompt,ctl);await save(r.text);S.notice=r.truncated?'اتحفظ، لكن الرد اتقطع. قلّل المدخلات وجرّب تاني.':'اتحفظ.'});
}
const compGap=()=>{const b=curBrand(),s=snapById(S.snapId);return streamSave('compgap','بحلل موقفك قصاد المنافسين…',`${RULES}\n\nالبيانات:\n${ctx()}\n\nاكتب تحليل Markdown بالعربي بالأقسام:\n## وين إحنا قصاد المنافسين (بالأرقام المتاحة بس)\n## فجوات في المحتوى والعروض عندهم نقدر نستغلها\n## زاوية تميز مقترحة للبراند (positioning)\n## 5 خطوات هجوم/دفاع للفترة الجاية\nلا تخترع أرقام. اللي مش متاح اكتب "غير متوفر".`,t=>bref().update({compGap:{text:t,date:today()}}))};
const campAI=()=>streamSave('campai','بقرا الحملات…',`${RULES}\n\nالبيانات:\n${ctx({all_campaigns:S.camps.map(c=>({name:c.name,platform:c.plat,status:c.status,spend:c.spend,impressions:c.impressions,clicks:c.clicks,leads:c.leads,sales:c.sales,revenue:c.revenue,notes:c.notes,calc:calc(c)}))})}\n\nاكتب Markdown بالعربي:\n## إيه اللي شغال وإيه اللي لأ (بالأرقام)\n## نوقف إيه ونكبّر إيه\n## 3 اختبارات للفترة الجاية\nمتستنتجش أسباب كأنها حقيقة، اكتبها فرضيات.`,t=>bref().update({campInsight:{text:t,date:today()}}));
function strategy(){
  const b=curBrand(),s=snapById(S.snapId);if(!s)return;
  const goal=g('st_goal'),hz=g('st_h')||'90',bud=g('st_budget'),focus=g('st_focus');
  const ana=s.analysis?JSON.stringify(s.analysis).slice(0,12000):'لا يوجد تحليل شامل.';
  return streamSave('strategy','بكتب الاستراتيجية وخطة المحتوى…',`${RULES}\n\nالبيانات:\n${ctx()}\nالتحليل الشامل: ${ana}\nالهدف: ${goal} | المدة: ${hz} يوم | الميزانية الشهرية: ${bud||'غير محددة'} | قيود: ${focus||'لا يوجد'}\n\nاكتب خطة نمو Markdown بالعربي بالأقسام:\n## 1. الهدف والمؤشرات (تقديرات معقولة بالنسبة لأرقام الفترة، وحدد إنها تقديرات)\n## 2. الجمهور والرسائل الأساسية\n## 3. أعمدة المحتوى (4-5 مع نسبة كل عمود)\n## 4. توزيع المنصات وعدد المنشورات أسبوعيًا\n## 5. تقويم محتوى أول 4 أسابيع (جدول: الأسبوع | اليوم | المنصة | الفورمات | الفكرة | CTA)\n## 6. خطة الإعلانات (مراحل، جمهور، ميزانية بنسب، اختبارات)\n## 7. القياس والمراجعة\nابدأ مباشرة من القسم الأول.`,
   t=>bref().update({strategies:[{date:today(),goal,horizon:hz,period:s.label,text:t},...ARR(b.strategies)].slice(0,6)}));
}
function compare(){
  const all=sortedSnaps(),t=snapById(S.snapId)||all[all.length-1];
  const base=snapById(S.cmpBase)&&S.cmpBase!==t.id?snapById(S.cmpBase):prevOf(t);if(!t||!base)return;
  const rows=METRICS.map(m=>{const c=getM(t,m.k),p=getM(base,m.k);return c==null&&p==null?null:{metric:m.l,previous:p,current:c,change_pct:pct(c,p)==null?null:Math.round(pct(c,p)*10)/10}}).filter(Boolean);
  return streamSave('compare','بقارن بين الفترتين…',`${RULES}\n\nالبراند: ${JSON.stringify(brandCtx(curBrand()))}\nالفترة السابقة: ${base.label} ${base.notes||''}\nالفترة الحالية: ${t.label} ${t.notes||''}\nالأرقام: ${JSON.stringify(rows)}\n\nاكتب مقارنة Markdown بالعربي:\n## الخلاصة (3 جمل)\n## اللي اتحسن واللي ساء (بالأرقام الفعلية)\n## أسباب محتملة (فرضيات بس)\n## نكرر إيه ونوقف إيه\n## أولويات الفترة الجاية (3 إلى 5)`,
   x=>sref(t.id).update({comparison:{text:x,against:base.label,date:today()}}));
}
function genTool(key,msg,prompt,ok,extra){
  return job('tool',msg,async ctl=>{const r=await jcall(prompt,ctl);if(!ok(r))bad();await bref().update({tools:{[key]:{...r,date:today(),...(extra||{})}}});S.notice='اتولّد واتحفظ.'});
}
const toolBase=()=>`${RULES}\n\nالبيانات:\n${ctx()}\n`;
const genAdcopy=()=>genTool('adcopy','بكتب الإعلانات…',`${toolBase()}\nاكتب ${g('ac_n')||5} نسخ إعلان لمنصة ${g('ac_plat')}، الهدف: ${g('ac_goal')}، النبرة: ${g('ac_tone')}. المنتج/العرض: ${g('ac_offer')||'من بيانات البراند'}.\nكل نسخة بزاوية (angle) مختلفة. استخدم أسماء المنتجات والأسعار الحقيقية من البيانات. لا تعد بنتائج مضمونة.\nJSON فقط:\n{"items":[{"angle":"","headline":"","primary_text":"","description":"","cta":"","creative_idea":"","why":""}],"test_plan":"كيف تختبر النسخ دي"}`,r=>r&&ARR(r.items).length);
const genCalendar=()=>genTool('calendar','بعمل التقويم…',`${toolBase()}\nاعمل تقويم محتوى لمدة ${g('cal_days')||14} يوم على المنصات: ${g('cal_plats')}. تركيز: ${g('cal_focus')||'لا يوجد'}. تاريخ اليوم الأول: ${today()}.\nوزّع أعمدة المحتوى، ونوّع الفورمات، وكل منشور له hook (أول جملة) وCTA.\nJSON فقط:\n{"items":[{"day":1,"platform":"","format":"","pillar":"","idea":"","hook":"","cta":""}]}`,r=>r&&ARR(r.items).length);
const genSeasons=()=>genTool('seasons','بدوّر على أفكار المواسم…',`${toolBase()}\nالمواسم القادمة (تقريبية): ${JSON.stringify(SEASONS)}\nاقترح عروض وأفكار حملات لـ 5 مواسم مناسبة لصناعة البراند ده تحديدًا. تاريخ اليوم ${today()}.\nJSON فقط:\n{"items":[{"occasion":"","date":"","offer":"","idea":"","channel":"","lead_time_days":14}]}`,r=>r&&ARR(r.items).length);
const genKeywords=()=>genTool('keywords','بجهز الهاشتاجات…',`${toolBase()}\nولّد هاشتاجات وكلمات بحث للبراند ده في سوقه، عربي وإنجليزي حسب اللي بيستخدمه الجمهور.\nJSON فقط:\n{"hashtags":{"branded":[""],"niche":[""],"broad":[""],"local":[""]},"keywords":[{"term":"","intent":"شراء|مقارنة|معلومة","use":"بايو|كابشن|إعلان|موقع"}],"bio_suggestions":[""]}`,r=>r&&r.hashtags);
async function readShots(files){
  if(!sample||!files||!files.length)return;
  await job('shot','بقرا لقطة الشاشة…',async ctl=>{
    const lim=await sample.limits().catch(()=>({}));const mx=(lim.images&&lim.images.maxCount)||4;
    const r=await jcall(`الصور دي لقطات شاشة من لوحة إحصائيات أو إعلانات لبراند. استخرج الأرقام الظاهرة فعلًا في الصور فقط. أي رقم مش ظاهر بوضوح اكتبه null. ممنوع التخمين. الأعداد بالأرقام الإنجليزية من غير فواصل (مثلًا 12.5K = 12500).\nJSON فقط:\n{"followers":{"facebook":null,"instagram":null,"tiktok":null,"youtube":null,"linkedin":null,"x":null},"eng":null,"posts":null,"reach":null,"impressions":null,"clicks":null,"visits":null,"spend":null,"leads":null,"sales":null,"revenue":null,"notes":"ملاحظة قصيرة عن اللي ظهر"}`,ctl,{images:Array.from(files).slice(0,mx)});
    let n=0;const set=(id,v)=>{if(v!=null&&!isNaN(+v)){S.inp[id]=String(v);n++}};
    PLAT.slice(0,6).forEach(([k])=>set('s_f_'+k,(r.followers||{})[k]));SF.forEach(k=>set('s_'+k,r[k]));
    if(r.notes)S.inp.s_notes=((S.inp.s_notes||g('s_notes')||'')+' '+r.notes).trim();
    S.notice=n?`اتقرا ${n} رقم من الصور. راجعهم قبل الحفظ.`:'معرفتش ألاقي أرقام واضحة في الصور.';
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
  saveFile(cleanName(b.name)+'-file.json',JSON.stringify({format:'brand-desk-v2',exportedAt:today(),brand:bd,snapshots:strip(sortedSnaps()),competitors:strip(S.comps),tasks:strip(S.tasks),campaigns:strip(S.camps)},null,1));
}
async function importFile(file){
  try{
    const j=JSON.parse(await file.text());if(!/^brand-desk-v[12]$/.test(j.format)||!j.brand)throw 0;
    const r=db.collection('brands').doc();await r.set({...j.brand,createdAt:Date.now()});
    for(const [col,arr] of [['snapshots',j.snapshots],['competitors',j.competitors],['tasks',j.tasks],['campaigns',j.campaigns]])for(const x of ARR(arr))await r.collection(col).doc().set(x);
    S.mode='';S.tab='dash';selectBrand(r.id);S.notice='اتستورد الملف بنجاح.';
  }catch(e){S.err='الملف ده مش ملف براند صالح من الأداة.'}go();
}
function reportDownload(){
  const b=curBrand(),s=snapById(S.snapId);if(!b||!s)return;
  const L=':root{--bg:#fff;--fg:#13222c;--muted:#566873;--line:#d3dde3;--surface2:#eef3f6;--accent:#0f766e;--good:#15803d;--bad:#b91c1c;--f-body:system-ui,"Segoe UI",Tahoma,sans-serif}body{margin:0;padding:24px;background:#fff;color:#13222c;font-family:var(--f-body);max-width:900px;margin-inline:auto}';
  saveFile(cleanName(b.name)+'-'+cleanName(s.label)+'-report.html',`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تقرير ${esc(b.name)}</title><style>${L}${RCSS}</style></head><body>${reportInner(b,s,prevOf(s))}</body></html>`);
}
function calRows(){const o=toolOut('calendar');return o?ARR(o.items).map(i=>[i.day,i.platform,i.format,i.pillar,i.idea,i.hook,i.cta]):[]}

/* ---------- events ---------- */
document.addEventListener('input',e=>{const t=e.target;if(t.id&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.type!=='file')S.inp[t.id]=t.value});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,id=el.dataset.id,k=el.dataset.k;
  if(!/^(delbrand|snapdel|compdel|campdel|taskdel)$/.test(a))S.confirm=null;
  const A=(S.snaps.find(x=>x.id===S.snapId)||{}).analysis||{};
  switch(a){
   case'tab':S.tab=id;S.mode='';S.err='';S.notice='';S.editSnap=S.editComp=S.editCamp=null;go();break;
   case'sub':S.sub=id;go();break;case'tsub':S.tsub=id;S.err='';S.notice='';go();break;
   case'newbrand':S.mode='new';S.err='';S.notice='';go();break;case'cancelnew':S.mode='';clr('b_');go();break;
   case'savebrand':saveBrand();break;case'delbrand':delBrand();break;
   case'snapnew':S.editSnap='new';clr('s_');go();break;case'snapedit':S.editSnap=id;clr('s_');go();break;case'snapcancel':S.editSnap=null;clr('s_');go();break;
   case'snapsave':saveSnap();break;case'snapdel':delDoc('brands/'+S.brandId+'/snapshots/'+id,'del'+id);break;
   case'goanalyze':S.snapId=id;S.tab='analysis';S.err='';S.notice='';go();break;
   case'analyze':analyze();break;
   case'gensec':job('sec','بولّد القسم…',ctl=>genSection(id,ctl,{})).then(()=>{if(!S.err)S.notice='اتولّد واتحفظ.';go()});break;
   case'compnew':S.editComp='new';clr('c_');go();break;case'compedit':S.editComp=id;clr('c_');go();break;case'compcancel':S.editComp=null;clr('c_');go();break;
   case'compsave':saveComp();break;case'compdel':delDoc('brands/'+S.brandId+'/competitors/'+id,'c'+id);break;
   case'compfind':job('compfind','بدوّر على منافسين…',ctl=>genCompetitors(ctl,g('cs_hint')));break;
   case'compdeep':compDeep(id);break;case'compgap':compGap();break;
   case'campnew':S.editCamp='new';clr('k_');go();break;case'campedit':S.editCamp=id;clr('k_');go();break;case'campcancel':S.editCamp=null;clr('k_');go();break;
   case'campsave':saveCamp();break;case'campdel':delDoc('brands/'+S.brandId+'/campaigns/'+id,'k'+id);break;case'campai':campAI();break;
   case'tasksave':saveTask();break;case'taskdel':delDoc('brands/'+S.brandId+'/tasks/'+id,'t'+id);break;
   case'taskmove':db.doc('brands/'+S.brandId+'/tasks/'+id).update({status:k});break;
   case'addtask':{const im=ARR(A.improvements);addTasks(k==='all'?im:k==='high'?im.filter(i=>i.priority==='عالية').slice(0,3).filter((x,i)=>id==null||String(i)===id):[im[+id]].filter(Boolean),'analysis');break}
   case'gen_adcopy':genAdcopy();break;case'gen_calendar':genCalendar();break;case'gen_seasons':genSeasons();break;case'gen_keywords':genKeywords();break;
   case'bpcalc':case'fccalc':go();break;case'fcreset':clr('fc_');go();break;case'strategy':strategy();break;case'compare':compare();break;
   case'copyad':{const i=ARR((toolOut('adcopy')||{}).items)[+id];if(i)copyText([i.headline,i.primary_text,i.description,'CTA: '+i.cta].filter(Boolean).join('\n'));break}
   case'copyht':{const o=toolOut('keywords');if(o&&o.hashtags)copyText(ARR(o.hashtags[id]).join(' '));break}
   case'calcopy':copyText(calRows().map(r=>r.join('\t')).join('\n'));break;
   case'calcsv':saveFile(cleanName((curBrand()||{}).name)+'-calendar.csv','﻿اليوم,المنصة,الفورمات,العمود,الفكرة,الهوك,CTA\n'+calRows().map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n'));break;
   case'shotpick':{const f=$('#shotFile');if(f)f.click();break}
   case'stop':if(S.busy&&S.busy.ctl)S.busy.ctl.abort();break;
   case'exportjson':exportJson();break;case'reportdl':reportDownload();break;
   case'import':{const f=$('#impFile');if(f)f.click();break}
   case'reseed':if(LOCAL){for(const k of [...LOCAL.store.keys()])if(k.startsWith('brands/demo-cafe'))LOCAL.store.delete(k);seedDemo(LOCAL);S.notice='اتحمّل البراند المثال.';S.tab='dash';selectBrand('demo-cafe');go()}break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='impFile'&&t.files&&t.files[0]){importFile(t.files[0]);return}
  if(t.id==='shotFile'&&t.files&&t.files.length){readShots(t.files);return}
  const k=t.dataset&&t.dataset.sel;if(!k)return;
  if(k==='brand'){S.mode='';selectBrand(t.value);S.tab='dash'}
  else if(['dashSel','anaSel','strSel','cmpTarget','repSel'].includes(k)){S.snapId=t.value;S.cmpBase=null}
  else if(k==='cmpBase')S.cmpBase=t.value;else if(k==='metric')S.metric=t.value;
  go();
});

/* ---------- init ---------- */
async function init(){
  const st=document.createElement('style');st.textContent=RCSS;document.head.appendChild(st);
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
  if(sample){try{const l=await sample.limits();S.canImg=!!(l&&l.images)}catch(e){}}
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
