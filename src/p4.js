
/* ---------- competitors ---------- */
const CC=[['مصر','EG'],['سعود','SA'],['إمارات','AE'],['امارات','AE'],['كويت','KW'],['قطر','QA'],['بحرين','BH'],['عمان','OM'],['أردن','JO'],['اردن','JO'],['لبنان','LB'],['مغرب','MA'],['تونس','TN'],['جزائر','DZ'],['عراق','IQ']];
function ccode(b){const c=(b&&b.country)||'';for(const [k,v] of CC)if(c.includes(k))return v;return 'EG'}
const adLib=(b,n)=>`https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=${ccode(b)}&q=${encodeURIComponent(n)}&search_type=keyword_unordered&media_type=all`;
const googleQ=q=>`https://www.google.com/search?q=${encodeURIComponent(q)}`;
const safeUrl=u=>/^https?:\/\//i.test(u||'')?u:'';
function compMetrics(c){return {followers:c.fol??null,engagement_pct:c.eng??null,posts_per_week:c.ppw??null,price_level_1to5:c.price??null,active_ads:c.ads??null}}
function compForm(c){
  const n=c==='new';c=n?{}:c;
  return `<div class="card"><h2>${n?'منافس جديد':'تعديل المنافس'}</h2><div class="grid">
   ${fld('c_name','اسم المنافس *',c.name)}${sel('c_type','النوع',['مباشر','غير مباشر'],c.type||'مباشر')}${fld('c_url','رابط صفحته أو موقعه',c.url,{type:'url',ph:'https://'})}</div>
   ${fld('c_why','ليه هو منافس؟',c.why,{area:1})}
   <div class="grid">${fld('c_edge','نقطة قوته',c.edge,{area:1})}${fld('c_weak','نقطة ضعفه',c.weak,{area:1})}${fld('c_open','فرصتك قدامه',c.open,{area:1})}</div>
   <h3>أرقام للمقارنة (اختياري)</h3><div class="grid kp">${fld('c_fol','المتابعين',c.fol,{type:'number'})}${fld('c_eng','التفاعل %',c.eng,{type:'number'})}${fld('c_ppw','بوستات/أسبوع',c.ppw,{type:'number'})}${fld('c_price','مستوى السعر 1-5',c.price,{type:'number'})}${fld('c_ads','إعلانات نشطة',c.ads,{type:'number',hint:'من مكتبة الإعلانات'})}</div>
   ${fld('c_notes','ملاحظات',c.notes,{area:1})}
   <div class="row"><button class="btn primary" data-act="compsave">حفظ</button><button class="btn" data-act="compcancel">إلغاء</button></div></div>`;
}
function viewComps(){
  const b=curBrand(),s=snapById(S.snapId);
  let h=`<div class="card"><h2>المنافسين</h2>
   <p class="muted small">الأداة مش بتتصفح الإنترنت، فالمنافسين المقترحين من معرفة Claude بالسوق وبيتعلّموا بدرجة ثقة. اتأكد منهم بالروابط (مكتبة إعلانات ميتا وبحث جوجل) وعدّل أو احذف أي اسم مش مظبوط.</p>
   <div class="row"><button class="btn primary" data-act="compnew">+ أضف منافس</button></div>
   ${S.hasSample?`<div class="grid">${fld('cs_hint','تلميح للاقتراح (اختياري)',null,{ph:'مثال: براندات هوديز مطبوعة بسعر 500-900 جنيه على إنستجرام'})}</div>
   <div class="row"><button class="btn" data-act="compfind" ${S.busy?'disabled':''}>اقترح منافسين بالذكاء الاصطناعي</button></div>`:''}
   ${ARR(b.compSearch).length?`<div><span class="muted small">عبارات بحث تلاقي بيها منافسين تانيين (بتفتح جوجل):</span><div class="row">${ARR(b.compSearch).map(q=>`<a class="chip" href="${esc(googleQ(q))}" target="_blank" rel="noopener">${esc(q)}</a>`).join('')}</div></div>`:''}</div>`;
  if(S.editComp)h+=compForm(S.editComp==='new'?'new':(S.comps.find(c=>c.id===S.editComp)||'new'));
  if(!S.comps.length&&!S.editComp)h+=`<div class="card empty"><h3>لسه مفيش منافسين</h3><p class="muted">ضيف منافس تعرفه، أو اطلب اقتراحات. وبعدها اضغط "تحليل معمّق" على أي منافس.</p></div>`;
  h+=`<div class="grid w2">${S.comps.map(c=>{
    const conf={high:['good','ثقة عالية'],medium:['warn','ثقة متوسطة'],low:['bad','ثقة منخفضة']}[c.confidence];const d=c.deep;
    return `<div class="card"><div class="row between"><h3>${esc(c.name)}</h3><div class="row"><span class="chip">${esc(c.type||'')}</span>${conf?`<span class="pill ${conf[0]}">${conf[1]}</span>`:''}${c.source==='ai'?'<span class="chip">مقترح</span>':''}</div></div>
    ${c.why?`<p class="small"><strong>ليه منافس:</strong> ${esc(c.why)}</p>`:''}${c.edge?`<p class="small"><strong>قوته:</strong> ${esc(c.edge)}</p>`:''}${c.weak?`<p class="small"><strong>ضعفه:</strong> ${esc(c.weak)}</p>`:''}${c.open?`<p class="small"><strong>فرصتك:</strong> ${esc(c.open)}</p>`:''}
    ${c.notes?`<p class="small muted">${esc(c.notes)}</p>`:''}
    <div class="row">${safeUrl(c.url)?`<a class="btn sm" href="${esc(c.url)}" target="_blank" rel="noopener">فتح الصفحة</a>`:''}
     <a class="btn sm" href="${esc(adLib(b,c.name))}" target="_blank" rel="noopener">إعلاناته (ميتا)</a>
     <a class="btn sm" href="${esc(googleQ(c.name+' '+(b.country||'')))}" target="_blank" rel="noopener">بحث جوجل</a></div>
    ${d?`<details><summary>التحليل المعمّق</summary><div class="small" style="display:flex;flex-direction:column;gap:6px;margin-top:8px"><p><strong>التمركز:</strong> ${esc(d.positioning)}</p><p><strong>المحتوى:</strong> ${esc(d.content_approach)}</p><p><strong>الإعلانات:</strong> ${esc(d.ads_approach)}</p><p><strong>التسعير:</strong> ${esc(d.pricing_view)}</p><h4>إزاي تتفوق عليه</h4>${list(d.how_to_win)}<h4>راقب</h4>${list(d.watch)}</div></details>`:''}
    <div class="row">${S.hasSample?`<button class="btn sm" data-act="compdeep" data-id="${esc(c.id)}" ${S.busy?'disabled':''}>${d?'أعد التحليل':'تحليل معمّق'}</button>`:''}<button class="btn sm" data-act="compedit" data-id="${esc(c.id)}">تعديل</button><button class="btn sm danger" data-act="compdel" data-id="${esc(c.id)}">${S.confirm==='c'+c.id?'تأكيد الحذف':'حذف'}</button></div></div>`}).join('')}</div>`;
  if(S.comps.length){
    const me=s?{name:b.name+' (أنت)',fol:getM(s,'d.followers'),eng:num(s.eng),ppw:s.posts!=null?num(s.posts)/4.3:null}:null;
    const rows=[...(me?[me]:[]),...S.comps];const mx=Math.max(1,...rows.map(r=>num(r.fol)||0));
    h+=`<div class="card"><h2>مقارنة بالأرقام</h2><div class="tablewrap"><table><tr><th>البراند</th><th>المتابعين</th><th>التفاعل %</th><th>بوستات/أسبوع</th><th>مستوى السعر</th><th>إعلانات نشطة</th></tr>
     ${rows.map((r,i)=>`<tr ${i===0&&me?'class="tot"':''}><td>${esc(r.name)}</td><td class="num">${cmpn(num(r.fol))}</td><td class="num">${nf(num(r.eng))}</td><td class="num">${nf(r.ppw!=null?Math.round(r.ppw*10)/10:null)}</td><td class="num">${nf(num(r.price))}</td><td class="num">${nf(num(r.ads))}</td></tr>`).join('')}</table></div>
     <h4>حجم المتابعين</h4>${rows.filter(r=>num(r.fol)).map(r=>`<div class="mini" style="grid-template-columns:140px 1fr 50px"><span>${esc(r.name)}</span><div class="meter"><i style="width:${Math.max(3,num(r.fol)/mx*100)}%"></i></div><b>${cmpn(num(r.fol))}</b></div>`).join('')||'<p class="muted small">ضيف أرقام المتابعين للمنافسين عشان يظهر الرسم.</p>'}</div>`;
    h+=`<div class="card"><div class="row between"><h2>موقفك قصاد المنافسين</h2>${S.hasSample?`<button class="btn primary" data-act="compgap" ${S.busy||!s?'disabled':''}>حلّل الفجوات والفرص</button>`:''}</div>
     ${S.stream&&S.busy&&S.busy.kind==='compgap'?`<div class="md" id="stream">${md(S.stream)}</div>`:(b.compGap?`<span class="muted small">${esc(b.compGap.date)}</span><div class="md">${md(b.compGap.text)}</div>`:'<p class="muted small">هيتحفظ هنا بعد ما تشغّله.</p>')}</div>`;
  }
  return h;
}

/* ---------- periods ---------- */
function snapForm(s){
  const n=s==='new';s=n?{}:s;const f=s.followers||{};
  return `<div class="card"><h2>${n?'فترة جديدة':'تعديل الفترة'}</h2>
   ${S.hasSample&&S.canImg?`<div class="callout info"><strong>اختصار:</strong> ارفع لقطة شاشة من Insights أو صفحة الإعلانات وClaude يملّى الأرقام. راجعها قبل الحفظ.<div class="row" style="margin-top:8px"><button class="btn sm" data-act="shotpick" ${S.busy?'disabled':''}>رفع لقطة شاشة</button><input id="shotFile" type="file" accept="image/*" multiple></div></div>`:''}
   <div class="grid">${fld('s_label','اسم الفترة *',s.label,{ph:'نوفمبر 2026'})}${fld('s_date','تاريخ القياس',s.date||today(),{type:'date'})}</div>
   <h3>المتابعين</h3><div class="grid kp">${PLAT.slice(0,6).map(([k,l])=>fld('s_f_'+k,l,f[k],{type:'number'})).join('')}</div>
   <h3>الأداء والإعلانات</h3><div class="grid kp">${[['eng','التفاعل %'],['posts','عدد البوستات'],['reach','الوصول'],['impressions','مرات الظهور'],['clicks','النقرات'],['visits','زيارات الموقع'],['spend','الصرف الإعلاني'],['leads','ليدز / رسائل'],['sales','طلبات / مبيعات'],['revenue','إيراد المبيعات']].map(([k,l])=>fld('s_'+k,l,s[k],{type:'number'})).join('')}</div>
   ${fld('s_page','نصوص من الصفحات أو الموقع (اختياري)',s.pageText,{area:1,hint:'الصق البايو، آخر الكابشنات، أسماء المنتجات والأسعار، سياسة الشحن. كل ما تدّي تفاصيل أكتر التحليل يبقى أدق.'})}
   ${fld('s_notes','ملاحظات الفترة',s.notes,{area:1,ph:'حملات اشتغلت، عروض، مواسم، مشاكل'})}
   <div class="row"><button class="btn primary" data-act="snapsave">حفظ الفترة</button><button class="btn" data-act="snapcancel">إلغاء</button></div></div>`;
}
function viewSnaps(){
  const list_=[...sortedSnaps()].reverse();
  let h=S.editSnap?snapForm(S.editSnap==='new'?'new':snapById(S.editSnap)||'new'):`<div class="row"><button class="btn primary" data-act="snapnew">+ فترة جديدة</button></div>`;
  if(!list_.length&&!S.editSnap)h+=`<div class="card empty"><h3>لسه مفيش فترات</h3><p class="muted">أضف أول قياس. كل فترة بتتخزن لوحدها وبعدين تقارنها بالفترات اللي قبلها.</p></div>`;
  h+=list_.map(s=>{
    const chips=['d.followers','eng','reach','visits','leads','sales','revenue','spend','d.roas'].map(k=>{const v=getM(s,k);return v==null?'':`<span class="chip">${esc(MM[k].l)}: ${fmtV(MM[k],v)}</span>`}).join(' ');
    return `<div class="card"><div class="row between"><div><h3>${esc(s.label||'فترة')}</h3><span class="muted small">${esc(s.date||'')} ${s.analysis&&Object.keys(s.analysis).length?'· <span class="pill good">اتحللت</span>':''}</span></div>
     <div class="row"><button class="btn sm primary" data-act="goanalyze" data-id="${esc(s.id)}">${s.analysis?'عرض التحليل':'حلّل الفترة'}</button><button class="btn sm" data-act="snapedit" data-id="${esc(s.id)}">تعديل</button><button class="btn sm danger" data-act="snapdel" data-id="${esc(s.id)}">${S.confirm==='del'+s.id?'تأكيد الحذف':'حذف'}</button></div></div>
     <div class="row">${chips||'<span class="muted small">مفيش أرقام متسجلة</span>'}</div>${s.pageText?`<span class="muted small">فيه ${s.pageText.length} حرف من نصوص الصفحات</span>`:''}</div>`}).join('');
  return h;
}

/* ---------- campaigns ---------- */
function campForm(c){
  const n=c==='new';c=n?{}:c;
  return `<div class="card"><h2>${n?'حملة جديدة':'تعديل الحملة'}</h2><div class="grid">${fld('k_name','اسم الحملة *',c.name)}
   ${sel('k_plat','المنصة',['Meta','TikTok','Google','Snapchat','YouTube','مؤثرين','عضوي','أخرى'],c.plat||'Meta')}${sel('k_status','الحالة',[['active','شغالة'],['paused','موقوفة'],['done','انتهت']],c.status||'active')}
   ${sel('k_tag','النتيجة',[['','—'],['winner','رابحة'],['loser','خاسرة'],['test','اختبار']],c.tag||'')}${fld('k_start','البداية',c.start,{type:'date'})}${fld('k_end','النهاية',c.end,{type:'date'})}</div>
   <div class="grid kp">${[['spend','الصرف'],['impressions','الظهور'],['clicks','النقرات'],['leads','ليدز'],['sales','مبيعات'],['revenue','الإيراد']].map(([k,l])=>fld('k_'+k,l,c[k],{type:'number'})).join('')}</div>
   ${fld('k_notes','ملاحظات (الجمهور، الكريتيف، العرض)',c.notes,{area:1})}
   <div class="row"><button class="btn primary" data-act="campsave">حفظ</button><button class="btn" data-act="campcancel">إلغاء</button></div></div>`;
}
function viewCamps(){
  const b=curBrand();const L=[...S.camps].sort((a,z)=>(z.start||'').localeCompare(a.start||''));
  let h=`<div class="card"><div class="row between"><div><h2>متتبع الحملات</h2><p class="muted small">سجّل كل حملة بأرقامها والأداة تحسب CTR وCPL وCPA وROAS.</p></div><button class="btn primary" data-act="campnew">+ حملة</button></div></div>`;
  if(S.editCamp)h+=campForm(S.editCamp==='new'?'new':S.camps.find(c=>c.id===S.editCamp)||'new');
  if(!L.length)return h+`<div class="card empty"><h3>لسه مفيش حملات</h3></div>`;
  const T={};['spend','impressions','clicks','leads','sales','revenue'].forEach(k=>T[k]=L.reduce((a,c)=>a+(num(c[k])||0),0));const tc=calc(T);
  const roasPill=r=>r==null?'—':`<span class="pill ${r>=3?'good':r>=1?'warn':'bad'}">${nf(r)}x</span>`;
  h+=`<div class="card"><div class="tablewrap"><table><tr><th>الحملة</th><th>المنصة</th><th>الحالة</th><th>الصرف</th><th>ليدز</th><th>مبيعات</th><th>الإيراد</th><th>CTR</th><th>CPL</th><th>CPA</th><th>ROAS</th><th></th></tr>
   ${L.map(c=>{const k=calc(c);return `<tr><td><strong>${esc(c.name)}</strong>${c.tag?` <span class="pill ${c.tag==='winner'?'good':c.tag==='loser'?'bad':'info'}">${({winner:'رابحة',loser:'خاسرة',test:'اختبار'})[c.tag]}</span>`:''}<br><span class="muted small">${esc(c.start||'')}</span></td><td>${esc(c.plat)}</td><td>${({active:'شغالة',paused:'موقوفة',done:'انتهت'})[c.status]||''}</td>
    <td class="num">${cmpn(num(c.spend))}</td><td class="num">${cmpn(num(c.leads))}</td><td class="num">${cmpn(num(c.sales))}</td><td class="num">${cmpn(num(c.revenue))}</td><td class="num">${k.ctr==null?'—':nf(k.ctr)+'%'}</td><td class="num">${cmpn(k.cpl)}</td><td class="num">${cmpn(k.cpa)}</td><td>${roasPill(k.roas)}</td>
    <td><div class="row"><button class="btn sm" data-act="campedit" data-id="${esc(c.id)}">تعديل</button><button class="btn sm danger" data-act="campdel" data-id="${esc(c.id)}">${S.confirm==='k'+c.id?'تأكيد':'حذف'}</button></div></td></tr>`}).join('')}
   <tr class="tot"><td>الإجمالي</td><td></td><td></td><td class="num">${cmpn(T.spend)}</td><td class="num">${cmpn(T.leads)}</td><td class="num">${cmpn(T.sales)}</td><td class="num">${cmpn(T.revenue)}</td><td class="num">${tc.ctr==null?'—':nf(tc.ctr)+'%'}</td><td class="num">${cmpn(tc.cpl)}</td><td class="num">${cmpn(tc.cpa)}</td><td>${roasPill(tc.roas)}</td><td></td></tr></table></div>
   <p class="muted small">ألوان ROAS إرشادية (3 فأكتر أخضر، من 1 لـ 3 أصفر). الحد الحقيقي للربح بيعتمد على هامشك.</p></div>`;
  const byP={};L.forEach(c=>{const p=c.plat||'أخرى';byP[p]=byP[p]||{spend:0,revenue:0};byP[p].spend+=num(c.spend)||0;byP[p].revenue+=num(c.revenue)||0});
  const mx=Math.max(1,...Object.values(byP).map(x=>x.spend));
  h+=`<div class="grid w2"><div class="card"><h3>الصرف حسب المنصة</h3>${Object.entries(byP).map(([p,x])=>`<div class="mini" style="grid-template-columns:90px 1fr 70px"><span>${esc(p)}</span><div class="meter"><i style="width:${Math.max(3,x.spend/mx*100)}%"></i></div><b>${cmpn(x.spend)}</b></div>`).join('')}</div>
   <div class="card"><div class="row between"><h3>قراءة الحملات</h3>${S.hasSample?`<button class="btn primary" data-act="campai" ${S.busy?'disabled':''}>حلّل واقترح</button>`:''}</div>
   ${S.stream&&S.busy&&S.busy.kind==='campai'?`<div class="md" id="stream">${md(S.stream)}</div>`:(b.campInsight?`<span class="muted small">${esc(b.campInsight.date)}</span><div class="md">${md(b.campInsight.text)}</div>`:'<p class="muted small">هيظهر هنا بعد التشغيل.</p>')}</div></div>`;
  return h;
}

/* ---------- action plan ---------- */
function viewPlan(){
  const cols=[['todo','للتنفيذ'],['doing','جاري'],['done','تم']];
  let h=`<div class="card"><div class="row between"><div><h2>خطة العمل</h2><p class="muted small">حوّل اقتراحات التحليل لمهام وتابع حالتها من فترة للتانية.</p></div></div>
   <div class="grid kp">${fld('t_title','مهمة جديدة',null,{ph:'اكتب المهمة'})}${sel('t_pri','الأولوية',['عالية','متوسطة','منخفضة'],'متوسطة')}${fld('t_due','الموعد',null,{type:'date'})}</div>
   <div class="row"><button class="btn primary" data-act="tasksave">+ أضف</button></div>${taskProgress()}</div>`;
  h+=`<div class="kan">${cols.map(([st,l])=>{const L=S.tasks.filter(t=>(t.status||'todo')===st).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
   return `<div class="card"><h3>${l} <span class="muted small">(${L.length})</span></h3>${L.map(t=>`<div class="task"><strong>${esc(t.title)}</strong>${t.why?`<span class="small muted">${esc(t.why)}</span>`:''}${t.kpi?`<span class="small">مؤشر: ${esc(t.kpi)}</span>`:''}
    <div class="row"><span class="pill ${pillFor(t.priority)}">${esc(t.priority||'')}</span>${t.due?`<span class="chip">${esc(t.due)}</span>`:''}</div>
    <div class="row">${cols.filter(c=>c[0]!==st).map(c=>`<button class="btn sm" data-act="taskmove" data-id="${esc(t.id)}" data-k="${c[0]}">${c[1]}</button>`).join('')}<button class="btn sm danger" data-act="taskdel" data-id="${esc(t.id)}">${S.confirm==='t'+t.id?'تأكيد':'حذف'}</button></div></div>`).join('')||'<span class="muted small">—</span>'}</div>`}).join('')}</div>`;
  return h;
}
