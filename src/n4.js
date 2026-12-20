
/* ---------- actual vs expected ---------- */
function actual(m){
  const A=m.A,cv=convOf(A,m.obj);
  if(!A.spend)return null;
  const rev=A.rev>0?A.rev:(cv&&m.uv?cv*m.uv:null);
  return {spend:A.spend,cv,cpm:A.imp?A.spend/A.imp*1000:null,ctr:A.imp?A.clk/A.imp*100:null,cpc:A.clk?A.spend/A.clk:null,cvr:A.clk&&cv!=null?cv/A.clk*100:null,cost:cv?A.spend/cv:null,roas:rev!=null?rev/A.spend:null,aov:A.sales&&A.rev?A.rev/A.sales:null};
}
function verdict(m,rows){
  const a=agg(rows),cv=convOf(a,m.obj),tg=tgtCost(m),t=tp(m);
  if(!tg)return {v:'—',cls:'info',why:'كمّل التوقعات الأول عشان أحدد القرار.',a,cv};
  if(!cv){return a.spend>=tg*t.kill?{v:'أوقف',cls:'bad',why:`صرف ${money(a.spend)} (${nf(t.kill)}× المستهدف) من غير نتيجة.`,a,cv}:{v:'استنى',cls:'info',why:`لسه تحت حد الوقف ${money(tg*t.kill)}.`,a,cv}}
  const cost=a.spend/cv,roas=m.uv?cv*m.uv/a.spend:null;
  const w=`التكلفة ${money(cost)} مقابل مستهدف ${money(tg)}${roas?` · ROAS ${nf(r2(roas))}x`:''}.`;
  if(cost<=tg)return (m.beRoas&&roas>=m.beRoas*1.3&&cv>=15)?{v:'اسكيل',cls:'good',why:w,a,cv}:{v:'كمّل',cls:'good',why:w+(cv<15?' استنى 15 نتيجة قبل الاسكيل.':''),a,cv};
  if(cost<=tg*1.25)return {v:'كمّل وراقب',cls:'warn',why:w,a,cv};
  return {v:'أوقف أو عدّل',cls:'bad',why:w,a,cv};
}
function groupList(m,key,rws){
  const map=new Map();(rws||S.entries).forEach(e=>{const k=(e[key]!=null&&e[key]!==''?String(e[key]):'(غير محدد)');if(!map.has(k))map.set(k,[]);map.get(k).push(e)});
  return [...map].map(([name,rows])=>({name,rows,phase:rows.some(r=>r.phase==='scale')?'scale':'test',...verdict(m,rows)})).sort((a,b)=>b.a.spend-a.a.spend);
}
const campList=m=>groupList(m,'name');
function diagnosis(m,ac){
  const b=m.base,out=[];if(!ac||!b)return out;
  const chk=(k,lab,low,msg)=>{if(ac[k]==null)return;const r=low?b[k]/ac[k]:ac[k]/b[k];if(r<.85)out.push([r,`${lab} أضعف من المتوقع (${nf(r2(ac[k]))} مقابل ${nf(r2(b[k]))}). ${msg}`])};
  chk('ctr','الـCTR','',' الكريتيف أو الهوك مش بيشد: جرّب أول 3 ثواني وزوايا جديدة.');
  chk('cpm','الـCPM','1',' الجمهور ضيق أو المنافسة عالية: وسّع الاستهداف أو غيّر التوقيت.');
  chk('cvr','التحويل','',' المشكلة بعد النقرة: صفحة الهبوط أو السعر أو العرض أو سرعة الموقع.');
  if(ac.aov!=null&&m.f.aov[0]&&ac.aov<m.f.aov[0]*.85)out.push([ac.aov/m.f.aov[0],`متوسط قيمة الطلب أقل من المتوقع (${money(ac.aov)} مقابل ${money(m.f.aov[0])}). جرّب باقات وعروض زيادة قيمة السلة.`]);
  return out.sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
}
function priorities(m,ac,camps){
  const p=[],t=tp(m);
  if(!m.sc.length)p.push('اكمل التوقعات: اختار نوع المجال ودخّل سعر الدولار أو CPM بتاعك.');
  else{
    if(!m.uv)p.push('اختياري: دخّل قيمة الـ'+OBJ[m.obj].cn+' (أو منتجاتك) عشان أحسبلك التعادل والـROAS. من غيرها هتشوف التكاليف بس.');
    else if(m.base.cost>m.beCost)p.push(`التوقع الأساسي فوق التعادل (${money(m.base.cost)} مقابل ${money(m.beCost)}): حسّن العرض أو السعر قبل ما تصرف.`);
    if(t.daily&&m.base){const per=t.daily*t.days/t.sets/m.base.cost;if(per<30)p.push(`ميزانية التيست تكفي لـ${nf(Math.round(per))} نتيجة لكل مجموعة بس: زوّدها أو قلّل المجموعات.`)}
  }
  if(!S.entries.length)p.push('ابدأ التيست وسجّل أول نتايج في "النتايج الفعلية" عشان نقارن بالمتوقع.');
  else{
    camps.filter(c=>c.v==='اسكيل').forEach(c=>p.push(`سكّل «${c.name}» حسب خطة الاسكيل.`));
    camps.filter(c=>c.v==='أوقف'||c.v==='أوقف أو عدّل').forEach(c=>p.push(`راجع أو أوقف «${c.name}»: ${c.why}`));
  }
  return p.slice(0,5);
}
function cmpRow(l,e,a,dir,f){
  if(a==null||e==null)return '';
  const r=a/e,cl=dir>0?(r>=1?'good':r>=.85?'warn':'bad'):(r<=1?'good':r<=1.15?'warn':'bad');
  return `<tr><td>${l}</td><td class="num">${f(e)}</td><td class="num"><b>${f(a)}</b></td><td>${pill(cl,cl==='good'?'أحسن':cl==='warn'?'قريب':'أضعف')}</td></tr>`;
}

/* ---------- profile ---------- */
function viewProfile(){
  const isNew=S.mode==='new',b=isNew?{}:(curBrand()||{});
  return `<div class="card"><h2>${isNew?'براند جديد':'ملف البراند'}</h2><datalist id="inds">${INDUSTRIES.map(x=>`<option value="${x}">`).join('')}</datalist>
   <div class="grid">${fld('b_name','اسم البراند *',b.name)}${fld('b_industry','الصناعة / المجال *',b.industry,{list:'inds',ph:'اكتب أو اختار'})}${fld('b_country','الدولة / السوق',b.country)}${(()=>{const c=b.currency||'جنيه',o=CURRENCIES.slice();if(!o.some(x=>x[0]===c))o.push([c,c]);return sel('b_currency','العملة',o,c)})()}${fld('b_web','الموقع (اختياري)',b.website,{type:'url'})}${fld('b_social','صفحات السوشيال (اختياري)',b.social,{ph:'روابط أو أسماء'})}</div>
   ${fld('b_desc','عن البراند / المنتج',b.description,{area:1})}${fld('b_aud','الجمهور المستهدف',b.audience,{area:1})}${fld('b_notes','ملاحظات',b.notes,{area:1})}
   <div class="row"><button class="btn primary" data-act="savebrand">${isNew?'إنشاء البراند':'حفظ التعديلات'}</button>${isNew?'<button class="btn" data-act="cancelnew">إلغاء</button>':''}${!isNew&&b.id?`<button class="btn danger" data-act="delbrand">${S.confirm==='delbrand'?'اضغط تاني لتأكيد الحذف':'حذف البراند وكل بياناته'}</button>`:''}</div></div>`;
}

/* ---------- analysis (AI) ---------- */
const txt=x=>typeof x==='string'?x:(x&&(x.t||x.text||x.point||x.name))||STR(x);
const bl=a=>{a=ARR(a);return a.length?`<ul class="tight">${a.map(x=>`<li>${esc(txt(x))}${x&&x.basis==='assumption'?' <span class="chip">افتراض</span>':''}</li>`).join('')}</ul>`:'<span class="muted small">—</span>'};
const SECS=[['swot','SWOT وTOWS'],['buyers','سلوك المشترين'],['ads','أفكار الإعلانات للتيست']];
function secBody(k,o){
  if(k==='swot'){const q=[['strengths','نقاط القوة','good'],['weaknesses','نقاط الضعف','bad'],['opportunities','الفرص','info'],['threats','التهديدات','warn']],T=o.tows||{};
    return `<div class="grid">${q.map(([a,l,cl])=>`<div class="card flat" style="border-top:3px solid var(--${cl})"><h4>${l}</h4>${bl((o.swot||{})[a])}</div>`).join('')}</div>${o.tows?`<h4>TOWS: قرارات من التقاطع</h4><div class="grid">${[['so','قوة + فرصة'],['wo','ضعف + فرصة'],['st','قوة + تهديد'],['wt','ضعف + تهديد']].map(([a,l])=>`<div class="card flat"><b>${l}</b>${bl(T[a])}</div>`).join('')}</div>`:''}${o.key_insight?`<div class="callout info">${esc(txt(o.key_insight))}</div>`:''}`}
  if(k==='buyers')return `<div class="grid">${ARR(o.personas).map(p=>`<div class="card flat"><h4>${esc(p.name)}</h4><p class="small">${esc(p.who)}</p><b class="small">دوافعه</b>${bl(p.motivations)}<b class="small">اعتراضاته</b>${bl(p.objections)}<b class="small">إيه بيحركه</b>${bl(p.triggers)}</div>`).join('')}</div>${ARR(o.journey).length?`<h4>رحلة الشراء</h4><div class="tablewrap"><table><tr><th>المرحلة</th><th>السلوك</th><th>المحتوى المناسب</th></tr>${ARR(o.journey).map(j=>`<tr><td>${esc(j.stage)}</td><td>${esc(j.behavior)}</td><td>${esc(j.content)}</td></tr>`).join('')}</table></div>`:''}`;
  return `<div class="tablewrap"><table><tr><th>الزاوية</th><th>الهوك</th><th>الفورمات / المنصة</th><th>ليه هتنجح</th><th>أولوية</th></tr>${ARR(o.angles).map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.hook)}</td><td>${esc(a.format)} · ${esc(a.platform)}</td><td class="small">${esc(a.why)}</td><td>${pill(a.priority==='عالية'?'good':'info',a.priority||'—')}</td></tr>`).join('')}</table></div>${ARR(o.offers).length?`<h4>عروض تتجرب</h4>${bl(o.offers)}`:''}`;
}
const adlib=n=>'https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=ALL&q='+encodeURIComponent(n);
const gq=n=>'https://www.google.com/search?q='+encodeURIComponent(n);
function viewAnalysis(){
  const b=curBrand(),A=b.analysis||{};
  let h=`<div class="card"><h2>التحليل</h2><p class="muted small">تحليل بالذكاء الاصطناعي لكل قسم لوحده ومتحفظ في الحفظ. بيتبني على بيانات البراند والتوقعات. اللي مش مبني على بياناتك متعلّم "افتراض".</p>
   <div class="row">${S.hasSample?SECS.map(([k,l])=>`<button class="btn ${A[k]?'':'primary'}" data-act="gen" data-id="${k}" ${S.busy?'disabled':''}>${A[k]?'أعد ':'اعمل '}${l}</button>`).join('')+`<button class="btn" data-act="compfind" ${S.busy?'disabled':''}>اقترح منافسين</button>`:'<span class="muted small">التحليل بالذكاء الاصطناعي بيشتغل لما تفتح الأداة داخل Claude. باقي الأدوات شغالة هنا عادي.</span>'}</div></div>`;
  SECS.forEach(([k,l])=>{if(A[k])h+=`<div class="card"><h3>${l}</h3>${secBody(k,A[k])}</div>`});
  h+=`<div class="card"><h3>المنافسين</h3><div class="row">${fld('c_name','اسم منافس',null,{ph:'اكتب الاسم'})}<button class="btn" data-act="compadd">+ ضيف</button></div>${S.comps.length?`<div class="tablewrap"><table><tr><th>المنافس</th><th>النوع</th><th>ليه</th><th>تأكد</th><th></th></tr>${S.comps.map(x=>`<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.type||'')}</td><td class="small">${esc(x.why||'')}</td><td><a class="chip" href="${adlib(x.name)}" target="_blank" rel="noopener">مكتبة إعلانات ميتا</a> <a class="chip" href="${gq(x.name)}" target="_blank" rel="noopener">جوجل</a></td><td><button class="btn sm danger" data-act="compdel" data-id="${esc(x.id)}">${S.confirm==='cmp:'+x.id?'تأكيد؟':'حذف'}</button></td></tr>`).join('')}</table></div>`:'<p class="muted small">مفيش منافسين لسه.</p>'}<p class="muted small">أسماء الاقتراح بتتراجع بنفسك: افتح مكتبة الإعلانات وجوجل قبل ما تبني عليها.</p></div>`;
  return h;
}

/* ---------- guide ---------- */
function viewGuide(){
  const G=[['الأولويات','لوحة القيادة','ملخص التوقع، الفعلي مقابل المتوقع، قرار كل حملة وأهم الأولويات.'],['١','التوقعات','CPM وCTR وCPC وCPA وROAS المتوقعين من الصفر حسب المجال والمنصة، ونقطة التعادل.'],['٢','التيست','هتصرف كام وهتجيب كام، وهل الميزانية كفاية، وقواعد الوقف والكمّل.'],['٣','الاسكيل','خطة زيادة الميزانية خطوة خطوة وأقصى ميزانية مربحة.'],['٤','النتايج الفعلية','سجّل أرقام الحملات والأداة تقارنها بالمتوقع.'],['+','التحليل','SWOT وسلوك المشترين وأفكار إعلانات ومنافسين (داخل Claude).']];
  const GL=[['CTR','النقرات ÷ الظهور × 100'],['CPC','الصرف ÷ النقرات'],['CPM','الصرف ÷ الظهور × 1000'],['CPA / CPL','الصرف ÷ الطلبات أو الليدز'],['ROAS','الإيراد ÷ الصرف'],['ROAS التعادل','100 ÷ هامش الربح %']];
  return `<div class="card"><h2>شرح الأداة</h2><p>ابدأ بالتوقعات قبل ما تصرف جنيه، ثم خطة التيست، ثم الاسكيل. بعد الإطلاق سجّل النتايج الفعلية والأداة تقارنها بالمتوقع.</p>
   ${S.local?'<div class="callout info"><b>وضع التجربة المحلي:</b> بياناتك في المتصفح بس، وفيه براند مثال جاهز. التحليل بالذكاء الاصطناعي بيشتغل داخل Claude. تقدر تنقل بياناتك بـ"تصدير" و"استيراد".</div>':''}
   <div class="grid">${G.map(([n,t,d])=>`<div class="card flat"><h4>${n} · ${t}</h4><p class="small">${d}</p></div>`).join('')}</div>
   ${S.local?'<div class="row"><button class="btn" data-act="reseed">إعادة تحميل البراند المثال</button></div>':''}</div>
   <div class="card"><h3>دليل المؤشرات</h3><div class="tablewrap"><table><tr><th>المؤشر</th><th>المعادلة</th></tr>${GL.map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table></div><p class="muted small">متوسطات المجال افتراضات عامة مش بيانات حية. دايمًا استبدلها بأرقام حسابك.</p></div>`;
}

/* ---------- chrome ---------- */
const TABS=[['dash','لوحة القيادة'],['forecast','التوقعات'],['test','التيست'],['scale','الاسكيل'],['play','استراتيجيات المجال'],['plan','مساعد الحملات'],['entries','النتايج الفعلية'],['analysis','التحليل'],['profile','ملف البراند'],['guide','شرح']];
function viewTop(){
  const opts=S.brands.map(x=>`<option value="${esc(x.id)}" ${x.id===S.brandId?'selected':''}>${esc(x.name||'بدون اسم')}</option>`).join('');
  return `<div class="top"><div><h1>مكتب تحليل البراند</h1><p class="muted small">توقع، تيست، اسكيل، ومتابعة. ${S.local?'<span class="pill info">وضع تجربة محلي</span>':''}</p></div>
  <div class="brandpick">${S.brands.length?`<select id="brandSel" data-sel="brand" style="width:auto;min-width:170px" aria-label="اختار البراند">${opts}</select>`:''}<button class="btn primary" data-act="newbrand">+ براند جديد</button><button class="btn" data-act="import">استيراد</button><input id="impFile" type="file" accept=".json,application/json">${curBrand()?'<button class="btn" data-act="exportjson">تصدير</button>':''}</div></div>`;
}
function banner(){
  let h='';
  if(S.err)h+=`<div class="callout err" role="alert">${esc(S.err)}</div>`;
  if(S.notice)h+=`<div class="callout info">${esc(S.notice)}</div>`;
  if(S.busy)h+=`<div class="card flat"><div class="row between"><span><span class="spin"></span> ${esc(S.busy.msg)}</span><button class="btn sm" data-act="stop">إيقاف</button></div></div>`;
  return h;
}
const viewTabs=()=>`<div class="tabs" role="tablist">${TABS.map(([k,l])=>`<button class="tab" role="tab" aria-selected="${S.tab===k}" data-act="tab" data-id="${k}">${l}</button>`).join('')}</div>`;
function render(){
  const ae=document.activeElement;
  if(ae&&app.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='file'&&!S.forceRender){S.pending=true;return}
  S.pending=false;S.forceRender=false;const y=window.scrollY;
  if(S.nodb){app.innerHTML='<div class="top"><h1>مكتب تحليل البراند</h1></div><div class="callout err">التخزين مش متاح في العرض ده. افتح الأداة من رابطها داخل Claude وأنت مسجل دخول.</div>';return}
  if(!S.loaded){app.innerHTML=`<div class="card empty"><span class="spin"></span><p class="muted">بحمّل ملفات البراندات…</p>${S.slow?'<p class="callout">التحميل بياخد وقت. تأكد من الاتصال.</p>':''}</div>`;return}
  let h=viewTop()+banner();
  if(S.mode==='new')h+=viewProfile();
  else if(!S.brands.length&&S.tab!=='guide')h+='<div class="card empty"><h2>ابدأ بأول براند</h2><p class="muted">كل براند في ملف لوحده.</p><button class="btn primary" data-act="newbrand">+ إنشاء براند</button></div>';
  else{h+=viewTabs();const V={dash:viewDash,forecast:viewForecast,test:viewTest,scale:viewScale,plan:viewAI,play:viewPlaybook,entries:viewEntries,analysis:viewAnalysis,profile:viewProfile,guide:viewGuide};h+=(V[S.tab]||viewDash)()}
  h+='<footer>البيانات محفوظة في الأداة نفسها. لاستخدامها من حساب Claude تاني: "تصدير" ثم "استيراد".</footer>';
  app.innerHTML=h;window.scrollTo(0,y);
}
document.addEventListener('focusout',()=>{setTimeout(()=>{if(S.pending){const a=document.activeElement;if(!(a&&app.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)))render()}},50)});
