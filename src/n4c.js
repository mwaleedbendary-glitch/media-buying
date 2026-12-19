
/* ---------- AI campaign assistant ---------- */
const CC={'مصر':'EG','السعودية':'SA','الإمارات':'AE','الكويت':'KW','قطر':'QA','الأردن':'JO','البحرين':'BH','عمان':'OM'};
const AIK=[['creatives','أفضل الكريتيف في المجال'],['teststruct','استراكشر كامبين التيست'],['scalestruct','استراكشر كامبين الاسكيل'],['targeting','الاستهدافات والإنترست']];
function aiSetup(){
  const b=curBrand()||{},m=model();
  return {plat:S.inp.ai_plat||(['meta','tiktok','youtube','linkedin'].includes(m.plat)?m.plat:'meta'),market:S.inp.ai_market!==undefined?S.inp.ai_market:(b.country||''),note:S.inp.ai_note||'',ind:S.inp.ai_ind!==undefined?S.inp.ai_ind:(m.ind==='عام'?(b.industry||'عام'):m.ind)};
}
function aiCtx(k){
  const m=model(),t=tp(m),a=aiSetup(),b=curBrand(),c=cur();
  let x=`${ctx()}المجال: ${a.ind}\nالمنصة: ${PLNAME[a.plat]||a.plat}\nالسوق: ${a.market||'غير محدد'}\nالهدف: ${OBJ[m.obj].lab}\nميزانية يومية للتيست: ${t.daily?Math.round(t.daily)+' '+c:'غير محددة'}، مجموعات: ${t.sets}، إعلانات لكل مجموعة: ${t.ads}، أيام: ${t.days}\nمنتجات: ${ARR(b.products).map(p=>p.name+' '+p.price).join('، ')||'غير محددة'}\nملاحظات: ${a.note||'-'}\n`;
  if(k==='scalestruct'){
    const G=groupList(m,'name').map(g=>({name:g.name,spend:Math.round(g.a.spend),results:g.cv,decision:g.v}));
    x+=G.length?`نتايج التيست الفعلية: ${JSON.stringify(G)}\n`:'مفيش نتايج فعلية مسجلة، اعتمد على خطة التيست والتوقعات.\n';
  }
  return x;
}
const AIR='اكتب بالعربي المصري المبسط. رجّع JSON صالح فقط. إنت مش متصل بالإنترنت ومعندكش بيانات لحظية، فاعتمد على معرفتك العامة بأنماط الإعلانات الناجحة وعلّم كل حاجة مش مؤكدة basis:"assumption". متخترعش أسماء براندات أو أرقام.';
const AIP={
 creatives:()=>`${AIR}\nحدد أنواع الكريتيف اللي بتشتغل غالبًا في المجال ده على المنصة دي حاليًا حسب معرفتك العامة (مش بيانات لحظية).\n${aiCtx('creatives')}\nالشكل: {"summary":"","formats":[{"name":"","why_works":"","hook_example":"","platform_notes":"","priority":"عالية|متوسطة|منخفضة","basis":"assumption"}],"hooks":[""],"avoid":[""]}\n6 فورمات و6 هوكس.`,
 teststruct:()=>`${AIR}\nاقترح استراكشر كامبين التيست الأول بالتفصيل.\n${aiCtx('teststruct')}\nالشكل: {"objective":"","optimization_event":"","budget_type":"CBO|ABO","ad_sets":[{"name":"","audience":"","budget_share":"","placements":"","notes":""}],"ads_per_set":0,"creative_plan":[""],"naming":"","duration_days":0,"decision_rules":[""],"checklist":[""]}`,
 scalestruct:()=>`${AIR}\nاقترح استراكشر كامبين الاسكيل بعد التيست بناءً على النتايج.\n${aiCtx('scalestruct')}\nالشكل: {"decision":"","vertical":[{"step":"","action":""}],"horizontal":[{"name":"","audience":"","why":""}],"budget_plan":[{"phase":"","daily_budget":"","condition":""}],"creative_refresh":[""],"retargeting":[""],"stop_rules":[""]}`,
 targeting:()=>`${AIR}\nاقترح أهم الاهتمامات والاستهدافات عشان نوصل لأفضل جمهور.\n${aiCtx('targeting')}\nالشكل: {"strategy":"","audiences":[{"name":"","type":"اهتمامات|سلوكيات|لوك أليك|واسع|ريتارجتنج|كلمات بحث","details":[""],"why":"","priority":"عالية|متوسطة|منخفضة"}],"lookalike_seeds":[""],"exclusions":[""],"demographics":{"age":"","gender":"","locations":""},"notes":""}\nاستخدم أسماء الاهتمامات زي ما بتظهر في المنصة، وعلّم إنها لازم تتأكد منها جوه Ads Manager.`
};
const AIOK={creatives:o=>o&&Array.isArray(o.formats)&&o.formats.length,teststruct:o=>o&&Array.isArray(o.ad_sets)&&o.ad_sets.length,scalestruct:o=>o&&o.decision!==undefined&&Array.isArray(o.budget_plan),targeting:o=>o&&Array.isArray(o.audiences)&&o.audiences.length};
async function aiGen(k){
  await job('ai','بجهّز الاقتراح…',async ctl=>{
    const o=await jcall(AIP[k](),ctl);if(!AIOK[k](o))throw {code:'invalid_json'};
    await bref().update({analysis:{...((curBrand()||{}).analysis||{}),[k]:o,[k+'_at']:today()}});S.notice='اتجهز واتحفظ.';
  });
}
const ul=a=>bl(a);
function aiBody(k,o){
  if(k==='creatives')return `${o.summary?`<p>${esc(txt(o.summary))}</p>`:''}<div class="tablewrap"><table><tr><th>الفورمات</th><th>ليه بتشتغل</th><th>مثال هوك</th><th>ملاحظات المنصة</th><th>أولوية</th></tr>${ARR(o.formats).map(f=>`<tr><td><b>${esc(f.name)}</b></td><td class="small">${esc(f.why_works)}</td><td class="small">${esc(f.hook_example)}</td><td class="small">${esc(f.platform_notes)}</td><td>${pill(f.priority==='عالية'?'good':'info',f.priority||'—')}</td></tr>`).join('')}</table></div><div class="grid"><div><b>هوكس تتجرب</b>${ul(o.hooks)}</div><div><b>تجنّب</b>${ul(o.avoid)}</div></div>`;
  if(k==='teststruct')return `<div class="grid kp">${kpi('الهدف',esc(o.objective||'—'))}${kpi('حدث التحسين',esc(o.optimization_event||'—'))}${kpi('نوع الميزانية',esc(o.budget_type||'—'))}${kpi('إعلانات لكل مجموعة',nf(num(o.ads_per_set)))}${kpi('مدة التيست',nf(num(o.duration_days))+' يوم')}</div><div class="tablewrap"><table><tr><th>المجموعة</th><th>الجمهور</th><th>حصة الميزانية</th><th>أماكن الظهور</th><th>ملاحظات</th></tr>${ARR(o.ad_sets).map(a=>`<tr><td><b>${esc(a.name)}</b></td><td class="small">${esc(a.audience)}</td><td>${esc(a.budget_share)}</td><td class="small">${esc(a.placements)}</td><td class="small">${esc(a.notes)}</td></tr>`).join('')}</table></div><div class="grid"><div><b>خطة الكريتيف</b>${ul(o.creative_plan)}</div><div><b>قواعد القرار</b>${ul(o.decision_rules)}</div></div>${o.naming?`<p class="small"><b>تسمية الحملات:</b> ${esc(o.naming)}</p>`:''}<b>قبل ما تشغّل</b>${ul(o.checklist)}`;
  if(k==='scalestruct')return `${o.decision?`<div class="callout info">${esc(txt(o.decision))}</div>`:''}<div class="grid"><div><b>اسكيل رأسي (زيادة ميزانية)</b>${ARR(o.vertical).length?`<ul class="tight">${ARR(o.vertical).map(v=>`<li><b>${esc(v.step)}:</b> ${esc(v.action)}</li>`).join('')}</ul>`:'—'}</div><div><b>اسكيل أفقي (جمهور وكريتيف جديد)</b>${ARR(o.horizontal).length?`<ul class="tight">${ARR(o.horizontal).map(v=>`<li><b>${esc(v.name)}:</b> ${esc(v.audience)} — ${esc(v.why)}</li>`).join('')}</ul>`:'—'}</div></div><div class="tablewrap"><table><tr><th>المرحلة</th><th>الميزانية اليومية</th><th>الشرط</th></tr>${ARR(o.budget_plan).map(r=>`<tr><td>${esc(r.phase)}</td><td>${esc(r.daily_budget)}</td><td class="small">${esc(r.condition)}</td></tr>`).join('')}</table></div><div class="grid"><div><b>تجديد الكريتيف</b>${ul(o.creative_refresh)}</div><div><b>ريتارجتنج</b>${ul(o.retargeting)}</div></div><b>قواعد الوقف</b>${ul(o.stop_rules)}`;
  const d=o.demographics||{};
  return `${o.strategy?`<p>${esc(txt(o.strategy))}</p>`:''}<div class="tablewrap"><table><tr><th>الجمهور</th><th>النوع</th><th>التفاصيل (اهتمامات / سلوكيات)</th><th>ليه</th><th>أولوية</th></tr>${ARR(o.audiences).map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.type)}</td><td class="small">${ARR(a.details).map(x=>`<span class="chip">${esc(txt(x))}</span>`).join(' ')}</td><td class="small">${esc(a.why)}</td><td>${pill(a.priority==='عالية'?'good':'info',a.priority||'—')}</td></tr>`).join('')}</table></div><div class="grid kp">${kpi('السن',esc(d.age||'—'))}${kpi('النوع',esc(d.gender||'—'))}${kpi('المواقع',esc(d.locations||'—'))}</div><div class="grid"><div><b>مصادر لوك أليك</b>${ul(o.lookalike_seeds)}</div><div><b>استبعادات</b>${ul(o.exclusions)}</div></div>${o.notes?`<p class="muted small">${esc(txt(o.notes))}</p>`:''}`;
}
function viewAI(){
  const b=curBrand(),A=b.analysis||{},a=aiSetup(),cc=CC[(a.market||'').trim()]||'ALL',q=encodeURIComponent(a.ind);
  let h=`<div class="card"><h2>مساعد الحملات</h2><p class="muted small">اكتب المجال والمنصة والسوق، وClaude يقترحلك أفضل الكريتيف وبنية كامبين التيست ثم الاسكيل والاستهدافات. الاقتراحات من معرفة عامة بأنماط الإعلانات وليست بيانات لحظية، فتأكد منها من مكتبات الإعلانات تحت.</p>
   <div class="grid kp">${fld('ai_ind','المجال',a.ind)}${sel('ai_plat','المنصة',Object.entries(PLNAME).filter(x=>['meta','tiktok','google','youtube','snapchat','linkedin'].includes(x[0])),a.plat)}${fld('ai_market','السوق (الدولة)',a.market)}</div>${fld('ai_note','ملاحظات (اختياري)',a.note,{area:1,ph:'المنتج، الجمهور، العرض، حاجة مهمة تعرفها...'})}
   ${S.hasSample?`<div class="row">${AIK.map(([k,l])=>`<button class="btn ${A[k]?'':'primary'}" data-act="aigen" data-id="${k}" ${S.busy?'disabled':''}>${A[k]?'أعد ':'اعمل '}${l}</button>`).join('')}</div><p class="muted small">الاسكيل بيقرا نتايج التيست المسجلة في "النتايج الفعلية". الأفضل تسجّلها الأول.</p>`:'<div class="callout info">اقتراحات الذكاء الاصطناعي بتشتغل لما تفتح الأداة داخل Claude. باقي الأداة شغالة هنا.</div>'}
   <p class="small"><b>تأكد من الكريتيف اللي شغال فعلًا:</b> <a class="chip" href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=${cc}&q=${q}" target="_blank" rel="noopener">مكتبة إعلانات ميتا</a> <a class="chip" href="https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en" target="_blank" rel="noopener">أفضل إعلانات تيك توك</a> <a class="chip" href="https://adstransparency.google.com/" target="_blank" rel="noopener">شفافية إعلانات جوجل</a></p></div>`;
  AIK.forEach(([k,l])=>{if(A[k])h+=`<div class="card"><div class="row between"><h3>${l}</h3><span class="muted small">${A[k+'_at']?'اتولّد '+esc(A[k+'_at']):''}</span></div>${aiBody(k,A[k])}</div>`});
  return h;
}
