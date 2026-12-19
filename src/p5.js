
/* ---------- tools ---------- */
const SEASONS=[['2026-11-27','الجمعة البيضاء (بلاك فرايداي)'],['2026-12-25','الكريسماس'],['2026-12-31','رأس السنة'],['2027-01-07','الكريسماس الشرقي'],['2027-02-08','بداية رمضان (تقريبي)'],['2027-02-14','عيد الحب'],['2027-03-09','عيد الفطر (تقريبي)'],['2027-03-21','عيد الأم'],['2027-05-16','عيد الأضحى (تقريبي)'],['2027-09-15','بداية الدراسة (تقريبي)']];
const TS=[['adcopy','نصوص إعلانات'],['calendar','تقويم محتوى'],['budget','ميزانية وتوقعات'],['seasons','مواسم وعروض'],['keywords','هاشتاجات وكلمات']];
function toolOut(key){return ((curBrand()||{}).tools||{})[key]}
function genBtn(act,label){return S.hasSample?`<button class="btn primary" data-act="${act}" ${S.busy?'disabled':''}>${label}</button>`:'<span class="muted small">محتاج Claude.</span>'}
function viewTools(){
  const b=curBrand();
  let h=`<div class="card"><div class="subtabs">${TS.map(([k,l])=>`<button class="pilltab" aria-pressed="${S.tsub===k}" data-act="tsub" data-id="${k}">${l}</button>`).join('')}</div></div>`;
  const o=toolOut(S.tsub);
  if(S.tsub==='adcopy'){
    h+=`<div class="card"><h2>صانع نصوص الإعلانات</h2><div class="grid">${sel('ac_plat','المنصة',['Meta (فيسبوك وإنستجرام)','TikTok','Google Search','Snapchat'],'Meta (فيسبوك وإنستجرام)')}${sel('ac_goal','الهدف',['مبيعات','ليدز / رسائل','زيارات','وعي','إعادة استهداف'],'مبيعات')}${sel('ac_tone','النبرة',['عامية مصرية','رسمية','شبابية مرحة','فاخرة'],'عامية مصرية')}${sel('ac_n','عدد النسخ',['3','5','8'],'5')}</div>
     ${fld('ac_offer','المنتج / العرض',null,{area:1,ph:'مثال: هودي مطبوع بسعر 650 جنيه، شحن مجاني فوق 1000'})}<div class="row">${genBtn('gen_adcopy','اكتب الإعلانات')}</div></div>`;
    if(o&&ARR(o.items).length)h+=`<div class="grid">${o.items.map(i=>`<div class="card"><div class="row between"><h3>${esc(i.angle)}</h3><button class="btn sm" data-act="copyad" data-id="${esc(String(o.items.indexOf(i)))}">نسخ</button></div><p><strong>${esc(i.headline)}</strong></p><p class="small">${esc(i.primary_text)}</p><p class="small muted">${esc(i.description||'')}</p><div class="row"><span class="chip">CTA: ${esc(i.cta)}</span></div><p class="small"><strong>فكرة الكريتيف:</strong> ${esc(i.creative_idea)}</p><p class="small muted">${esc(i.why)}</p></div>`).join('')}</div>${o.test_plan?`<div class="callout info"><strong>اختبار مقترح:</strong> ${esc(STR(o.test_plan))}</div>`:''}`;
  }
  if(S.tsub==='calendar'){
    h+=`<div class="card"><h2>تقويم المحتوى</h2><div class="grid">${sel('cal_days','المدة',[['14','14 يوم'],['30','30 يوم']],'14')}${fld('cal_plats','المنصات',Object.entries((b.socials||{})).filter(([k,v])=>v&&k!=='other').map(([k])=>(PLAT.find(p=>p[0]===k)||[0,k])[1]).join('، ')||'إنستجرام، فيسبوك')}</div>
     ${fld('cal_focus','تركيز (اختياري)',null,{area:1,ph:'منتج معين، عرض، مناسبة قريبة'})}<div class="row">${genBtn('gen_calendar','ولّد التقويم')}</div></div>`;
    if(o&&ARR(o.items).length){const L=o.items;
      h+=`<div class="card"><div class="row between"><h3>${L.length} يوم · ${esc(o.date)}</h3><div class="row"><button class="btn sm" data-act="calcopy">نسخ للجدول</button><button class="btn sm" data-act="calcsv">تحميل CSV</button></div></div><div class="tablewrap"><table><tr><th>اليوم</th><th>المنصة</th><th>الفورمات</th><th>العمود</th><th>الفكرة</th><th>الهوك</th><th>CTA</th></tr>${L.map(i=>`<tr><td class="num">${esc(i.day)}</td><td>${esc(i.platform)}</td><td>${esc(i.format)}</td><td>${esc(i.pillar)}</td><td>${esc(i.idea)}</td><td>${esc(i.hook)}</td><td>${esc(i.cta)}</td></tr>`).join('')}</table></div></div>`;}
  }
  if(S.tsub==='budget')h+=budgetView();
  if(S.tsub==='seasons'){
    const up=SEASONS.map(([d,l])=>({d,l,n:Math.ceil((new Date(d)-new Date(today()))/864e5)})).filter(x=>x.n>=0&&x.n<=220);
    h+=`<div class="card"><h2>المواسم القادمة</h2><p class="muted small">التواريخ الهجرية تقريبية وبتتأكد قبل التخطيط. جهّز الحملة قبل الموسم بـ 2 إلى 3 أسابيع.</p><div class="tablewrap"><table><tr><th>المناسبة</th><th>التاريخ</th><th>فاضل</th></tr>${up.map(x=>`<tr><td>${esc(x.l)}</td><td class="num">${x.d}</td><td class="num">${x.n} يوم</td></tr>`).join('')}</table></div><div class="row">${genBtn('gen_seasons','اقترح عروض وأفكار لمواسم الصناعة دي')}</div></div>`;
    if(o&&ARR(o.items).length)h+=`<div class="grid">${o.items.map(i=>`<div class="card"><div class="row between"><h3>${esc(i.occasion)}</h3><span class="chip">${esc(i.date||'')}</span></div><p class="small"><strong>العرض:</strong> ${esc(i.offer)}</p><p class="small"><strong>الفكرة:</strong> ${esc(i.idea)}</p><p class="small muted">القناة: ${esc(i.channel)} · ابدأ قبلها بـ ${esc(i.lead_time_days)} يوم</p></div>`).join('')}</div>`;
  }
  if(S.tsub==='keywords'){
    h+=`<div class="card"><h2>هاشتاجات وكلمات بحث</h2><div class="row">${genBtn('gen_keywords','ولّد')}</div></div>`;
    if(o&&o.hashtags)h+=`<div class="grid">${[['branded','هاشتاجات البراند'],['niche','هاشتاجات المجال'],['broad','واسعة'],['local','محلية']].map(([k,l])=>`<div class="card"><div class="row between"><h3>${l}</h3><button class="btn sm" data-act="copyht" data-id="${k}">نسخ</button></div><div class="row">${ARR(o.hashtags[k]).map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>
     <div class="card"><h3>كلمات بحث</h3><div class="tablewrap"><table><tr><th>الكلمة</th><th>النية</th><th>تستخدمها في</th></tr>${ARR(o.keywords).map(k=>`<tr><td>${esc(k.term)}</td><td>${esc(k.intent)}</td><td>${esc(k.use)}</td></tr>`).join('')}</table></div>${ARR(o.bio_suggestions).length?`<h4>اقتراحات للبايو</h4>${list(o.bio_suggestions)}`:''}</div>`;
  }
  return h;
}
function budgetDefaults(){
  const L=sortedSnaps().slice(-3).map(s=>calc(s)),av=k=>{const v=L.map(x=>x[k]).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  return {cpl:av('cpl'),conv:av('conv'),aov:av('aov')};
}
function budgetView(){
  const d=budgetDefaults(),v=id=>num(S.inp[id]);
  const B=v('bp_budget'),cpl=v('bp_cpl')??(d.cpl?Math.round(d.cpl):null),cl=v('bp_close')??(d.conv?Math.round(d.conv):null),aov=v('bp_aov')??(d.aov?Math.round(d.aov):null);
  let out='';
  if(B&&cpl&&cl&&aov){
    const sc=[['متحفظ (CPL أعلى 25%)',1.25],['أساسي',1],['متفائل (CPL أقل 20%)',.8]];
    out=`<div class="tablewrap"><table><tr><th>السيناريو</th><th>ليدز</th><th>مبيعات</th><th>الإيراد</th><th>ROAS</th><th>CPA</th></tr>${sc.map(([l,f])=>{const ld=B/(cpl*f),sl=ld*cl/100,rv=sl*aov;return `<tr><td>${l}</td><td class="num">${nf(Math.round(ld))}</td><td class="num">${nf(Math.round(sl*10)/10)}</td><td class="num">${cmpn(Math.round(rv))}</td><td class="num">${nf(Math.round(rv/B*100)/100)}x</td><td class="num">${sl?cmpn(Math.round(B/sl)):'—'}</td></tr>`}).join('')}</table></div>`;
  }
  const A=(snapById(S.snapId)||{}).analysis||{},pl=ARR((A.adsPlan||{}).platforms).filter(p=>p.budget_share_pct!=null);
  const split=pl.length?pl.map(p=>[p.platform,p.budget_share_pct]):[['اختبار جمهور بارد',55],['إعادة استهداف',25],['اختبارات كريتيف',20]];
  return `<div class="card"><h2>الميزانية والتوقعات</h2><p class="muted small">حسابات مباشرة من أرقامك. القيم الافتراضية من متوسط آخر فترات مسجلة فيها صرف وليدز، وتقدر تغيّرها.</p>
   <div class="grid kp">${fld('bp_budget','الميزانية الشهرية',null,{type:'number'})}${fld('bp_cpl','تكلفة الليد المتوقعة',cpl,{type:'number'})}${fld('bp_close','نسبة إغلاق الليد %',cl,{type:'number'})}${fld('bp_aov','متوسط قيمة الطلب',aov,{type:'number'})}</div>
   <div class="row"><button class="btn primary" data-act="bpcalc">احسب</button></div>${out||'<p class="muted small">دخّل الميزانية وكمّل الأرقام الناقصة واضغط احسب.</p>'}
   <h3>توزيع مقترح للميزانية</h3>${B?split.map(([l,p])=>`<div class="mini" style="grid-template-columns:150px 1fr 110px"><span>${esc(l)}</span><div class="meter"><i style="width:${p}%"></i></div><b>${p}% · ${cmpn(Math.round(B*p/100))}</b></div>`).join(''):'<p class="muted small">هيظهر بعد إدخال الميزانية.</p>'}
   <p class="muted small">${pl.length?'التوزيع من خطة الإعلانات في التحليل.':'توزيع عام افتراضي لحد ما تشغّل قسم الإعلانات في التحليل.'}</p></div>`;
}

/* ---------- strategy / compare ---------- */
function viewStrat(){
  const b=curBrand(),s=snapById(S.snapId);if(!s)return noSnap();const hist=ARR(b.strategies);
  let h=`<div class="card"><h2>استراتيجية وخطة محتوى للنمو</h2><p class="muted small">بتتعمل عند الطلب بس، والأفضل بعد التحليل الشامل.</p>
   <div class="grid">${snapPicker('strSel',S.snapId)}${sel('st_goal','الهدف',['زيادة الوعي والوصول','زيادة المبيعات والطلبات','جمع ليدز','بناء مجتمع وولاء','إطلاق منتج / خدمة جديدة'],'زيادة المبيعات والطلبات')}${sel('st_h','المدة',[['30','30 يوم'],['60','60 يوم'],['90','90 يوم']],'90')}${fld('st_budget','الميزانية الشهرية',null,{ph:'اختياري'})}</div>
   ${fld('st_focus','تركيز أو قيود (اختياري)',null,{area:1,ph:'منصات معينة، فريق صغير، موسم قريب'})}
   <div class="row">${genBtn('strategy','اعمل الاستراتيجية وخطة المحتوى')}</div></div>`;
  if(S.stream&&S.busy&&S.busy.kind==='strategy')h+=`<div class="card md" id="stream">${md(S.stream)}</div>`;
  h+=hist.map(x=>`<div class="card"><div class="row between"><h3>${esc(x.goal)} · ${esc(x.horizon)} يوم</h3><span class="muted small">${esc(x.date)} · ${esc(x.period||'')}</span></div><div class="md">${md(x.text)}</div></div>`).join('');
  return h;
}
function viewCompare(){
  const all=sortedSnaps();if(all.length<2)return `<div class="card empty"><h3>المقارنة محتاجة فترتين</h3><p class="muted">سجّل فترة تانية وهتظهر الجداول والرسوم هنا.</p><button class="btn primary" data-act="tab" data-id="snaps">روح للفترات</button></div>`;
  const last=all.slice(-6),rows=METRICS.filter(m=>last.some(s=>getM(s,m.k)!=null));
  const t=snapById(S.snapId)||all[all.length-1];
  const base=snapById(S.cmpBase)&&S.cmpBase!==t.id?snapById(S.cmpBase):prevOf(t);
  if(!rows.length)return `<div class="card empty"><h3>مفيش أرقام للمقارنة</h3><p class="muted">الفترات متسجلة من غير أرقام. عدّلها وضيف أرقام.</p></div>`;
  if(!MM[S.metric]||!all.some(s=>getM(s,S.metric)!=null))S.metric=rows[0].k;
  let h=`<div class="card"><div class="row between"><h2>تطور المؤشرات</h2><label class="f" for="metricSel" style="min-width:220px">المؤشر<select id="metricSel" data-sel="metric">${rows.map(m=>`<option value="${m.k}" ${m.k===S.metric?'selected':''}>${esc(m.l)}</option>`).join('')}</select></label></div>${lineChart(all.map(s=>({label:s.label,v:getM(s,S.metric)})),MM[S.metric].l)}</div>`;
  h+=`<div class="card"><h2>جدول الفترات (آخر ${last.length})</h2><div class="tablewrap"><table><tr><th>المؤشر</th>${last.map(s=>`<th>${esc(s.label||s.date)}</th>`).join('')}<th>التغيير الأخير</th></tr>${rows.map(m=>{const v=last.map(s=>getM(s,m.k));return `<tr><td>${esc(m.l)}</td>${v.map(x=>`<td class="num">${fmtV(m,x)}</td>`).join('')}<td class="num">${delta(v[v.length-1],v[v.length-2],m)}</td></tr>`}).join('')}</table></div></div>`;
  h+=`<div class="card"><h2>تحليل التغيير بين فترتين</h2><div class="row">${snapPicker('cmpTarget',t.id)}<label class="f" for="cmpBaseSel" style="max-width:300px">قارنها بـ<select id="cmpBaseSel" data-sel="cmpBase">${[...all].reverse().filter(s=>s.id!==t.id).map(s=>`<option value="${esc(s.id)}" ${base&&s.id===base.id?'selected':''}>${esc(s.label||s.date)}</option>`).join('')}</select></label>${S.hasSample?`<button class="btn primary" data-act="compare" ${S.busy?'disabled':''}>حلّل التغيير</button>`:''}</div>
   ${S.stream&&S.busy&&S.busy.kind==='compare'?`<div class="md" id="stream">${md(S.stream)}</div>`:''}
   ${t.comparison&&!(S.busy&&S.busy.kind==='compare')?`<div class="card flat"><div class="row between"><h3>آخر مقارنة محفوظة</h3><span class="muted small">${esc(t.comparison.date)} · مع ${esc(t.comparison.against||'')}</span></div><div class="md">${md(t.comparison.text)}</div></div>`:''}</div>`;
  return h;
}

/* ---------- client report ---------- */
const RCSS=`.rp{font-family:var(--f-body);line-height:1.8;color:var(--fg)}.rp h1{font-size:1.5rem;margin:0}.rp h2{font-size:1.1rem;margin:22px 0 8px;padding-bottom:4px;border-bottom:2px solid var(--accent)}.rp h3{font-size:.95rem;margin:10px 0 4px}.rp .sub{color:var(--muted);font-size:.85rem}
.rp .kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.rp .k{border:1px solid var(--line);border-radius:8px;padding:8px}.rp .k b{display:block;font-size:1.2rem}.rp table{width:100%;border-collapse:collapse;font-size:.85rem}.rp th,.rp td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:right;vertical-align:top}.rp th{background:var(--surface2)}
.rp .q{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px}.rp .q div{border:1px solid var(--line);border-radius:8px;padding:8px}.rp ul{margin:4px 0;padding-inline-start:1.2rem}.rp .up{color:var(--good)}.rp .down{color:var(--bad)}`;
function reportInner(b,s,prev){
  const A=s.analysis||{},hl=A.health||{},sw=A.swot||{};
  const ks=['d.followers','eng','reach','visits','leads','sales','revenue','d.roas','d.cpl'].filter(k=>getM(s,k)!=null||getM(prev,k)!=null);
  const L=a=>`<ul>${ARR(a).map(x=>`<li>${esc(itemText(x))}</li>`).join('')}</ul>`;
  return `<div class="rp"><h1>تقرير أداء ${esc(b.name)}</h1><p class="sub">${esc(b.industry||'')} · الفترة: ${esc(s.label)} · ${esc(s.date||'')}${prev?' · مقارنة بـ '+esc(prev.label):''}</p>
  ${A.summary?`<h2>الخلاصة</h2><p>${esc(A.summary)}</p>`:''}
  ${hl.overall!=null?`<p class="sub">درجة الصحة العامة: <strong>${nf(hl.overall)}/10</strong>${hl.social!=null?' · السوشيال '+nf(hl.social):''}${hl.website!=null?' · الموقع '+nf(hl.website):''}${hl.ads_readiness!=null?' · جاهزية الإعلانات '+nf(hl.ads_readiness):''}</p>`:''}
  ${ks.length?`<h2>المؤشرات الرئيسية</h2><div class="kp">${ks.map(k=>{const m=MM[k];return `<div class="k"><span class="sub">${esc(m.l)}</span><b>${fmtV(m,getM(s,k))}</b>${delta(getM(s,k),getM(prev,k),m)}</div>`}).join('')}</div>`:''}
  ${A.swot?`<h2>تحليل SWOT</h2><div class="q"><div><h3>القوة</h3>${L(sw.strengths)}</div><div><h3>الضعف</h3>${L(sw.weaknesses)}</div><div><h3>الفرص</h3>${L(sw.opportunities)}</div><div><h3>التهديدات</h3>${L(sw.threats)}</div></div>`:''}
  ${S.comps.length?`<h2>المنافسين</h2><table><tr><th>المنافس</th><th>النوع</th><th>قوته</th><th>فرصتنا</th></tr>${S.comps.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.type||'')}</td><td>${esc(c.edge||c.why||'')}</td><td>${esc(c.open||'')}</td></tr>`).join('')}</table>`:''}
  ${A.buyers?`<h2>المشترين</h2>${ARR(A.buyers.segments).map(g=>`<h3>${esc(g.name)}</h3><p class="sub">${esc(STR(g.motives))}</p>`).join('')}`:''}
  ${(A.adsPlan||A.ads)?`<h2>الإعلانات المقترحة</h2><table><tr><th>المنصة</th><th>الهدف</th><th>الفورمات</th></tr>${(ARR((A.adsPlan||{}).platforms).length?A.adsPlan.platforms:ARR(A.ads)).map(a=>`<tr><td>${esc(a.platform||a.name)}</td><td>${esc(a.objective)}</td><td>${esc(STR(a.format))}</td></tr>`).join('')}</table>`:''}
  ${ARR(A.improvements).length?`<h2>خطة التطوير</h2><table><tr><th>الأولوية</th><th>الإجراء</th><th>مؤشر النجاح</th></tr>${A.improvements.map(i=>`<tr><td>${esc(i.priority)}</td><td>${esc(i.action)}</td><td>${esc(i.kpi)}</td></tr>`).join('')}</table>`:''}
  <p class="sub" style="margin-top:20px">التقرير مبني على البيانات المسجلة ومعرفة عامة بالصناعة. أي حكم عام معلّم بكلمة "افتراض".</p></div>`;
}
function viewReport(){
  const b=curBrand(),s=snapById(S.snapId);if(!s)return noSnap();
  return `<div class="card"><div class="row between">${snapPicker('repSel',S.snapId)}<div class="row"><button class="btn primary" data-act="reportdl">تحميل التقرير (HTML)</button></div></div><p class="muted small">تقرير جاهز تبعته للعميل. حمّله وافتحه في أي متصفح، وتقدر تطبعه كـ PDF من هناك.</p></div><div class="card">${reportInner(b,s,prevOf(s))}</div>`;
}

/* ---------- profile ---------- */
function viewProfile(){
  const isNew=S.mode==='new';const b=isNew?{socials:{}}:(curBrand()||{socials:{}});const so=b.socials||{},G=b.goals||{};
  return `<div class="card"><h2>${isNew?'براند جديد':'ملف البراند'}</h2>
   <div class="grid">${fld('b_name','اسم البراند *',b.name)}${fld('b_industry','الصناعة / المجال *',b.industry,{list:'inds',ph:'اكتب أو اختار'})}${fld('b_country','البلد / السوق',b.country,{ph:'مصر'})}${fld('b_currency','العملة',b.currency||'جنيه')}</div>
   <datalist id="inds">${INDUSTRIES.map(i=>`<option value="${esc(i)}">`).join('')}</datalist>
   ${fld('b_desc','وصف البراند والمنتجات / الخدمات',b.description,{area:1,ph:'بيبيع إيه، بأي أسعار تقريبًا، ميزته إيه'})}${fld('b_aud','الجمهور المستهدف (لو معروف)',b.audience,{area:1})}
   <h3>الصفحات والموقع <span class="muted small">(اختياري)</span></h3>${fld('b_web','الموقع الإلكتروني',b.website,{type:'url',ph:'https://',hint:'سيبه فاضي لو مفيش موقع.'})}
   <div class="grid">${PLAT.map(([k,l])=>fld('b_s_'+k,l,so[k],{type:'url',ph:'رابط أو @اسم'})).join('')}</div>
   ${fld('b_comp','منافسين تعرفهم (واحد في كل سطر)',b.competitors,{area:1,ph:'بيتضافوا تلقائي لتبويب المنافسين'})}
   <h3>أهداف الفترة</h3><div class="grid kp">${[['followers','المتابعين'],['eng','التفاعل %'],['leads','الليدز'],['sales','المبيعات'],['revenue','الإيراد']].map(([k,l])=>fld('b_g_'+k,l,G[k],{type:'number'})).join('')}</div>
   ${fld('b_notes','ملاحظات داخلية',b.notes,{area:1})}
   <div class="row"><button class="btn primary" data-act="savebrand">${isNew?'إنشاء البراند':'حفظ التعديلات'}</button>${isNew?`<button class="btn" data-act="cancelnew">إلغاء</button>`:''}${!isNew&&b.id?`<button class="btn danger" data-act="delbrand">${S.confirm==='delbrand'?'اضغط تاني لتأكيد الحذف النهائي':'حذف البراند وكل بياناته'}</button>`:''}</div></div>`;
}

/* ---------- render ---------- */
function render(){
  const ae=document.activeElement;
  if(ae&&app.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='file'&&!S.forceRender){S.pending=true;return}
  S.pending=false;S.forceRender=false;const y=window.scrollY;
  if(S.nodb){app.innerHTML=`<div class="top"><h1>مكتب تحليل البراند</h1></div><div class="callout err">التخزين مش متاح في العرض ده. افتح الأداة من رابطها داخل Claude وأنت مسجل دخول.</div>`;return}
  if(!S.loaded){app.innerHTML=`<div class="card empty"><span class="spin"></span><p class="muted">بحمّل ملفات البراندات…</p>${S.slow?'<p class="callout">التحميل بياخد وقت. تأكد من الاتصال بالإنترنت.</p>':''}</div>`;return}
  let h=viewTop()+banner();
  if(!S.brands.length&&S.mode!=='new'&&S.tab!=='guide')h+=`<div class="card empty"><h2>ابدأ بأول براند</h2><p class="muted">كل براند بيتسجل في ملف لوحده.</p><button class="btn primary" data-act="newbrand">+ إنشاء براند</button></div>`;
  else if(S.mode==='new')h+=viewProfile();
  else{h+=viewTabs();const V={guide:viewGuide,dash:viewDash,analysis:viewAnalysis,comps:viewComps,snaps:viewSnaps,camps:viewCamps,plan:viewPlan,tools:viewTools,fc:viewFc,test:viewTest,strat:viewStrat,compare:viewCompare,report:viewReport,profile:viewProfile};h+=(V[S.tab]||viewDash)()}
  h+=`<footer>الأرقام والتحليلات محفوظة في الأداة نفسها. لاستخدامها من حساب Claude تاني: "تصدير" ثم "استيراد".</footer>`;
  app.innerHTML=h;window.scrollTo(0,y);
}
document.addEventListener('focusout',()=>{setTimeout(()=>{if(S.pending){const a=document.activeElement;if(!(a&&app.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)))render()}},50)});
