
/* ---------- chrome ---------- */
function viewTop(){
  const opts=S.brands.map(x=>`<option value="${esc(x.id)}" ${x.id===S.brandId?'selected':''}>${esc(x.name||'بدون اسم')}</option>`).join('');
  return `<div class="top"><div><h1>مكتب تحليل البراند</h1><p class="muted small">ملف مستقل لكل براند، وقياس كل فترة مقارنة بالفترات اللي قبلها. ${S.local?'<span class="pill info">وضع تجربة محلي</span>':''}</p></div>
  <div class="brandpick">${S.brands.length?`<select id="brandSel" data-sel="brand" style="width:auto;min-width:170px" aria-label="اختار البراند">${opts}</select>`:''}
  <button class="btn primary" data-act="newbrand">+ براند جديد</button><button class="btn" data-act="import">استيراد</button>
  <input id="impFile" type="file" accept=".json,application/json">${curBrand()?`<button class="btn" data-act="exportjson">تصدير الملف</button>`:''}</div></div>`;
}
const TABS=[['guide','شرح الأداة'],['dash','لوحة القيادة'],['analysis','التحليل'],['comps','المنافسين'],['snaps','الفترات'],['camps','الحملات'],['plan','خطة العمل'],['tools','أدوات'],['fc','توقع CPC/CPA'],['test','توقع التيست'],['strat','الاستراتيجية'],['compare','المقارنة'],['report','التقرير'],['profile','ملف البراند']];
function viewTabs(){return `<div class="tabs" role="tablist">${TABS.map(([k,l])=>`<button class="tab" role="tab" aria-selected="${S.tab===k}" data-act="tab" data-id="${k}">${l}</button>`).join('')}</div>`}
function banner(){
  let h='';
  if(S.err)h+=`<div class="callout err" role="alert">${esc(S.err)}</div>`;
  if(S.notice)h+=`<div class="callout info">${esc(S.notice)}</div>`;
  if(S.busy)h+=`<div class="card flat"><div class="row between"><span><span class="spin"></span> ${esc(S.busy.msg)}</span><button class="btn sm" data-act="stop">إيقاف</button></div></div>`;
  return h;
}
function snapPicker(id,sel0){
  const l=[...sortedSnaps()].reverse();
  return `<label class="f" for="${id}" style="max-width:300px">الفترة<select id="${id}" data-sel="${id}">${l.map(s=>`<option value="${esc(s.id)}" ${s.id===sel0?'selected':''}>${esc(s.label||s.date||'فترة')}</option>`).join('')}</select></label>`;
}
const noSnap=()=>`<div class="card empty"><h3>محتاج فترة واحدة على الأقل</h3><p class="muted">سجّل أرقام أول فترة (حتى لو ناقصة) وبعدها كل الشاشات هتشتغل.</p><button class="btn primary" data-act="tab" data-id="snaps">سجّل فترة</button></div>`;

/* ---------- dashboard ---------- */
function viewDash(){
  const b=curBrand(),s=snapById(S.snapId);
  if(!s)return noSnap();
  const prev=prevOf(s),all=sortedSnaps(),A=s.analysis||{},hl=A.health||{};
  let h=`<div class="card"><div class="row between">${snapPicker('dashSel',S.snapId)}<span class="muted small">${prev?'مقارنة بـ '+esc(prev.label):'أول فترة مسجلة'} · ${esc(b.industry||'')}</span></div></div>`;
  h+=`<div class="card"><div class="hero"><div>${ring(hl.overall,'الصحة العامة')}</div><div style="display:flex;flex-direction:column;gap:10px;min-width:0">
   ${A.summary?`<p>${esc(A.summary)}</p>`:`<div class="callout">لسه ما اتعملش تحليل للفترة دي. شغّله من تبويب التحليل عشان تظهر الدرجات والخلاصة هنا.</div>`}
   ${[['social','السوشيال'],['website','الموقع'],['content','المحتوى'],['ads_readiness','جاهزية الإعلانات'],['brand','قوة البراند']].filter(([k])=>hl[k]!=null).map(([k,l])=>`<div class="mini"><span>${l}</span>${bar10(hl[k])}<b>${nf(hl[k])}</b></div>`).join('')}
  </div></div></div>`;
  const keys=['d.followers','eng','reach','visits','leads','sales','revenue','d.roas','d.cpl','d.cpa','d.ctr','d.conv'];
  const ks=keys.filter(k=>getM(s,k)!=null||getM(prev,k)!=null);
  h+=ks.length?`<div class="grid kp">${ks.map(k=>{const m=MM[k],c=getM(s,k),p=getM(prev,k);return `<div class="kpi"><span class="muted small">${esc(m.l)}</span><span class="kv">${fmtV(m,c)}</span><span class="small">${delta(c,p,m)}</span>${spark(all.map(x=>getM(x,k)))}</div>`}).join('')}</div>`
   :`<div class="callout">مفيش أرقام متسجلة للفترة دي. افتح تبويب الفترات وسجّل المتابعين والأداء عشان تظهر المؤشرات.</div>`;
  h+=`<div class="grid w2"><div class="card"><h3>قمع التحويل</h3>${funnel(s)}</div><div class="card"><h3>توزيع المتابعين</h3>${followersBars(s)}</div></div>`;
  h+=goalsCard(b,s);
  const imp=ARR(A.improvements).filter(i=>i.priority==='عالية').slice(0,3);
  h+=`<div class="grid w2"><div class="card"><div class="row between"><h3>أهم الأولويات</h3><button class="btn sm" data-act="tab" data-id="plan">خطة العمل</button></div>
   ${imp.length?imp.map((i,ix)=>`<div class="task"><strong>${esc(i.action)}</strong><span class="muted small">${esc(i.why)}</span><div class="row"><span class="pill bad">عالية</span><button class="btn sm" data-act="addtask" data-id="${ix}" data-k="high">+ أضف للخطة</button></div></div>`).join(''):'<p class="muted small">هتظهر بعد التحليل.</p>'}</div>
   <div class="card"><h3>SWOT في سطر</h3>${swotGlance(A.swot)}</div></div>`;
  h+=`<div class="grid w2"><div class="card"><div class="row between"><h3>المنافسين</h3><button class="btn sm" data-act="tab" data-id="comps">كل المنافسين</button></div>
   ${S.comps.length?S.comps.slice(0,4).map(c=>`<div class="task"><div class="row between"><strong>${esc(c.name)}</strong><span class="chip">${esc(c.type||'')}</span></div><span class="small muted">${esc(c.edge||c.why||'')}</span></div>`).join(''):`<p class="muted small">لسه مفيش منافسين. روح لتبويب المنافسين وضيفهم أو اطلب اقتراحات.</p>`}</div>
   <div class="card"><div class="row between"><h3>تقدم خطة العمل</h3><button class="btn sm" data-act="tab" data-id="plan">فتح</button></div>${taskProgress()}</div></div>`;
  return h;
}
function followersBars(s){
  const v=PLAT.slice(0,6).map(([k,l])=>({l,v:num((s.followers||{})[k])})).filter(x=>x.v!=null);
  if(!v.length)return '<p class="muted small">مفيش أرقام متابعين متسجلة.</p>';
  const mx=Math.max(...v.map(x=>x.v))||1;
  return v.map(x=>`<div class="mini"><span>${x.l}</span><div class="meter"><i style="width:${Math.max(3,x.v/mx*100)}%"></i></div><b>${cmpn(x.v)}</b></div>`).join('');
}
function goalsCard(b,s){
  const G=b.goals||{};const rows=[['d.followers','المتابعين','followers'],['eng','التفاعل %','eng'],['leads','الليدز','leads'],['sales','المبيعات','sales'],['revenue','الإيراد','revenue']]
   .map(([k,l,gk])=>({l,m:MM[k],t:num(G[gk]),c:getM(s,k)})).filter(x=>x.t);
  if(!rows.length)return `<div class="card"><div class="row between"><h3>الأهداف</h3><button class="btn sm" data-act="tab" data-id="profile">حدد أهدافك</button></div><p class="muted small">حط أهداف الفترة في ملف البراند وهتتابع التقدم هنا.</p></div>`;
  return `<div class="card"><h3>التقدم نحو الأهداف</h3>${rows.map(x=>{const p=x.c==null?0:x.c/x.t*100;const c=p>=90?'good':p>=50?'warn':'bad';
   return `<div class="mini" style="grid-template-columns:90px 1fr 120px"><span>${x.l}</span><div class="meter ${c}"><i style="width:${Math.min(100,p)}%"></i></div><span class="small">${fmtV(x.m,x.c)} / ${fmtV(x.m,x.t)}</span></div>`}).join('')}</div>`;
}
function swotGlance(sw){
  if(!sw)return '<p class="muted small">هيظهر بعد التحليل.</p>';
  const q=[['القوة','strengths','good'],['الضعف','weaknesses','bad'],['الفرص','opportunities','info'],['التهديدات','threats','warn']];
  return q.map(([l,k,c])=>`<div class="row"><span class="pill ${c}">${l} · ${ARR(sw[k]).length}</span><span class="small">${esc(itemText(ARR(sw[k])[0]))}</span></div>`).join('');
}
function taskProgress(){
  const t=S.tasks;if(!t.length)return '<p class="muted small">مفيش مهام. ضيف من أولويات التحليل أو يدوي.</p>';
  const d=t.filter(x=>x.status==='done').length,w=t.filter(x=>x.status==='doing').length;
  return `<div class="meter good"><i style="width:${d/t.length*100}%"></i></div><p class="small">${d} تمت · ${w} جارية · ${t.length-d-w} للتنفيذ</p>`;
}

/* ---------- analysis ---------- */
const SUBS=[['core','نظرة عامة'],['swot','SWOT'],['buyers','المشترين'],['ads','الإعلانات'],['plan','التطوير']];
function hasSec(A,k){return k==='core'?!!A.summary:k==='swot'?!!A.swot:k==='buyers'?!!A.buyers:k==='ads'?!!(A.adsPlan||ARR(A.ads).length):!!ARR(A.improvements).length}
function secHead(k,title){return `<div class="row between"><h2>${title}</h2>${S.hasSample?`<button class="btn sm" data-act="gensec" data-id="${k}" ${S.busy?'disabled':''}>إعادة توليد</button>`:''}</div>`}
function secEmpty(k,title){return `<div class="card empty"><h3>${title} لسه ما اتولّدش</h3><p class="muted">كل قسم بيتولد ويتحفظ لوحده، فلو قسم فشل تعيده من غير ما تخسر الباقي.</p>${S.hasSample?`<button class="btn primary" data-act="gensec" data-id="${k}" ${S.busy?'disabled':''}>ولّد ${title}</button>`:''}</div>`}
function viewAnalysis(){
  const s=snapById(S.snapId);if(!s)return noSnap();
  const A=s.analysis||{};
  let h=`<div class="card"><div class="row between">${snapPicker('anaSel',S.snapId)}<div class="row">${S.hasSample?`<button class="btn primary" data-act="analyze" ${S.busy?'disabled':''}>${Object.keys(A).length?'أعد التحليل الشامل':'ابدأ التحليل الشامل'}</button>`:'<span class="muted small">التحليل محتاج Claude.</span>'}</div></div>
   <div class="subtabs">${SUBS.map(([k,l])=>`<button class="pilltab" aria-pressed="${S.sub===k}" data-act="sub" data-id="${k}">${l}${hasSec(A,k)?' ✓':''}</button>`).join('')}</div>
   <p class="muted small">التحليل بيبني على اللي مسجل في الملف ومعرفة Claude بالصناعة. مش بيفتح الصفحات ولا بيسحب أرقام لايف، وأي حكم عام بيتعلّم "افتراض". لتحليل أدق: الصق نصوص صفحاتك أو ارفع لقطات شاشة في تبويب الفترات.</p></div>`;
  if(!hasSec(A,S.sub))return h+secEmpty(S.sub,SUBS.find(x=>x[0]===S.sub)[1]);
  return h+({core:anaCore,swot:anaSwot,buyers:anaBuyers,ads:anaAds,plan:anaPlan})[S.sub](A);
}
function anaCore(A){
  const hl=A.health||{},w=A.website||{};
  return `<div class="card">${secHead('core','الخلاصة والصحة العامة')}<p>${esc(A.summary)}</p>
   <div class="grid kp">${[['overall','العامة'],['social','السوشيال'],['website','الموقع'],['content','المحتوى'],['ads_readiness','الإعلانات'],['brand','البراند']].filter(([k])=>hl[k]!=null).map(([k,l])=>`<div style="display:flex;justify-content:center">${ring(hl[k],l)}</div>`).join('')}</div>
   ${ARR(A.data_gaps).length?`<div class="callout"><strong>بيانات ناقصة تحسّن التحليل لو اتسجلت:</strong>${list(A.data_gaps)}</div>`:''}</div>
   <div class="card"><h2>صفحات السوشيال</h2><div class="grid">${ARR(A.social).map(p=>`<div class="card flat"><div class="row between"><h3>${esc(p.platform)}</h3>${p.score!=null?`<span class="chip">${esc(p.score)}/10</span>`:''}</div><p>${esc(p.observations)}</p><p class="small"><strong>الخطوة الجاية:</strong> ${esc(p.next_step)}</p></div>`).join('')||'<span class="muted">مفيش صفحات.</span>'}</div></div>
   <div class="card"><div class="row between"><h2>الموقع الإلكتروني</h2><span class="pill ${w.has_site?'good':'warn'}">${w.has_site?'موجود':'غير موجود'}</span></div><p>${esc(w.assessment)}</p>${list(w.recommendations)}</div>`;
}
function anaSwot(A){
  const sw=A.swot,q=[['S','القوة','strengths','s'],['W','الضعف','weaknesses','w'],['O','الفرص','opportunities','o'],['T','التهديدات','threats','t']];
  const tw=sw.tows||{};
  return `${secHead('swot','تحليل SWOT')}${sw.key_insight?`<div class="callout info"><strong>الخلاصة:</strong> ${esc(sw.key_insight)}</div>`:''}
  <div class="swotgrid">${q.map(([L,l,k,c])=>`<div class="sw ${c}"><h3><span class="ltr">${L}</span>${l} <span class="muted small">(${ARR(sw[k]).length})</span></h3>${list(sw[k])}</div>`).join('')}</div>
  <div class="card"><h3>استراتيجيات مقترحة من تقاطع الخانات (TOWS)</h3><div class="grid w2">
   ${[['so','نستخدم القوة عشان نستغل الفرص'],['wo','نعالج الضعف عشان نستغل الفرص'],['st','نستخدم القوة عشان نواجه التهديدات'],['wt','نقلل الضعف ونتجنب التهديدات']].map(([k,l])=>`<div class="card flat"><h4>${l}</h4>${list(tw[k])}</div>`).join('')}</div></div>
  <p class="muted small">علامة "افتراض" معناها إن النقطة مبنية على معرفة عامة بالصناعة مش على بيانات مسجلة للبراند.</p>`;
}
function anaBuyers(A){
  const by=A.buyers;
  return `<div class="card">${secHead('buyers','سلوك المشترين')}<div class="grid">${ARR(by.segments).map(sg=>`<div class="card flat"><h3>${esc(sg.name)}</h3>${sg.size_hint?`<span class="chip">${esc(sg.size_hint)}</span>`:''}
   <p class="small"><strong>دوافعهم:</strong> ${esc(STR(sg.motives))}</p><p class="small"><strong>اعتراضاتهم:</strong> ${esc(STR(sg.objections))}</p>
   <p class="small"><strong>بيدوّروا فين:</strong> ${esc(STR(sg.preferred_channels||sg.channels))}</p><p class="small"><strong>اللي بيحسم القرار:</strong> ${esc(STR(sg.decision_trigger||sg.trigger))}</p>
   ${ARR(sg.hooks).length?`<h4>رسائل تشتغل معاهم</h4>${list(sg.hooks)}`:''}</div>`).join('')}</div></div>
  ${ARR(by.journey).length?`<div class="card"><h3>رحلة الشراء</h3><div class="tablewrap"><table><tr><th>المرحلة</th><th>تفكيره</th><th>المحتوى المناسب</th><th>القناة</th><th>مؤشر</th></tr>${ARR(by.journey).map(j=>`<tr><td><strong>${esc(j.stage)}</strong></td><td>${esc(j.mindset)}</td><td>${esc(j.content)}</td><td>${esc(j.channel)}</td><td>${esc(j.kpi)}</td></tr>`).join('')}</table></div></div>`:''}
  <div class="card"><h3>ملاحظات على السلوك</h3>${list(by.behavior_notes)}${ARR(by.barriers).length?`<h4>عوائق الشراء</h4>${list(by.barriers)}`:''}</div>`;
}
function anaAds(A){
  const P=A.adsPlan||{},pl=ARR(P.platforms).length?ARR(P.platforms):ARR(A.ads);
  return `<div class="card">${secHead('ads','الإعلانات المناسبة للبراند')}<div class="grid">${pl.map(a=>`<div class="card flat"><div class="row between"><h3>${esc(a.platform||a.name)}</h3>${a.budget_share_pct!=null?`<span class="chip">${esc(a.budget_share_pct)}% من الميزانية</span>`:''}</div>
   ${a.funnel_stage?`<span class="pill info">${esc(a.funnel_stage)}</span>`:''}<p class="small"><strong>الهدف:</strong> ${esc(a.objective)}</p><p class="small"><strong>الفورمات:</strong> ${esc(STR(a.format))}</p>
   ${a.audience?`<p class="small"><strong>الجمهور:</strong> ${esc(STR(a.audience))}</p>`:''}<p class="small"><strong>الميزة:</strong> ${esc(STR(a.advantage))}</p>
   <h4>أفكار إعلانات</h4>${list(a.ideas)}${a.kpi_target?`<p class="small"><strong>هدف القياس:</strong> ${esc(STR(a.kpi_target))}</p>`:''}${a.budget_hint?`<p class="small muted">${esc(a.budget_hint)}</p>`:''}</div>`).join('')}</div></div>
  ${ARR(P.testing_plan).length?`<div class="card"><h3>خطة اختبار الإعلانات</h3>${list(P.testing_plan)}</div>`:''}
  ${P.retargeting?`<div class="card"><h3>إعادة الاستهداف</h3><p>${esc(P.retargeting)}</p></div>`:''}`;
}
function anaPlan(A){
  const im=ARR(A.improvements);
  return `<div class="card">${secHead('plan','اقتراحات التطوير')}
   <div class="row"><button class="btn sm" data-act="addtask" data-k="all">+ أضف كل الاقتراحات لخطة العمل</button></div>
   <div class="tablewrap"><table><tr><th>الأولوية</th><th>الإجراء</th><th>ليه</th><th>مؤشر النجاح</th><th>الجهد/الأثر</th><th></th></tr>
   ${im.map((i,ix)=>`<tr><td><span class="pill ${pillFor(i.priority)}">${esc(i.priority)}</span></td><td>${esc(i.action)}</td><td>${esc(i.why)}</td><td>${esc(i.kpi)}</td><td class="num">${esc(i.effort||'')} / ${esc(i.impact||'')}${i.timeframe?'<br><span class="muted small">'+esc(i.timeframe)+'</span>':''}</td><td><button class="btn sm" data-act="addtask" data-id="${ix}" data-k="one">+ خطة</button></td></tr>`).join('')}</table></div>
   ${ARR(A.quick_wins).length?`<h4>مكاسب سريعة</h4>${list(A.quick_wins)}`:''}
   ${ARR(A.kpis).length?`<h4>مؤشرات تتابعها كل فترة</h4><div class="row">${ARR(A.kpis).map(k=>`<span class="chip">${esc(STR(k))}</span>`).join('')}</div>`:''}</div>`;
}
