
/* ---------- model: forecast from zero ---------- */
const agg=rows=>{const s=k=>rows.reduce((a,e)=>a+(num(e[k])||0),0);return {spend:s('spend'),imp:s('impressions'),clk:s('clicks'),leads:s('leads'),msgs:s('messages'),sales:s('sales'),rev:s('revenue'),n:rows.length}};
const PL=()=>(curBrand()||{}).plan||{};
const pvn=k=>{const t=num(S.inp['p_'+k]);return t!=null?t:num(PL()[k])};
const pvs=(k,d)=>{const t=S.inp['p_'+k];if(t!==undefined&&t!=='')return t;const v=PL()[k];return v!=null&&v!==''?v:d};
function model(){
  const b=curBrand()||{};
  const ind=pvs('ind',INDUSTRIES.includes(b.industry)?b.industry:'عام'),plat=pvs('plat','meta'),obj=pvs('obj','sales'),src=pvs('src','plan');
  const fxd=FXDEF[cur()],fx=pvn('fx')??(/دولار|usd/i.test(cur())?1:(fxd?fxd[0]:null));
  const A=agg(S.entries),cv=convOf(A,obj);
  const H=(src==='hist'&&A.spend>0&&A.imp>0&&A.clk>0)?{cpm:A.spend/A.imp*1000,ctr:A.clk/A.imp*100,cvr:cv?cv/A.clk*100:null,aov:A.sales&&A.rev?A.rev/A.sales:null,close:A.leads&&A.sales?A.sales/A.leads*100:null}:{};
  const P=FCP[ind]||FCP_DEF,pm=FCPL.find(x=>x[0]===plat)||FCPL[0];
  const pre={cpm:fx?P[0]*pm[2]*fx:null,ctr:P[1]*pm[3],cvr:(obj!=='sales'?P[3]:P[2])*pm[4],close:20};
  const prods=ARR(b.products).filter(p=>num(p.price)>0),ptot=prods.reduce((a,p)=>a+(num(p.share)||1),0),pAov=prods.length?prods.reduce((a,p)=>a+num(p.price)*(num(p.share)||1),0)/ptot:null;
  const pick=k=>{const t=pvn(k);if(t!=null)return [t,'أدخلته'];if(H[k]!=null)return [r2(H[k]),'من نتايجك'];if(k==='aov'&&pAov!=null)return [r2(pAov),'من المنتجات'];if(pre[k]!=null)return [r2(pre[k]),'افتراض المجال'];return [null,'']};
  const f={};['cpm','ctr','cvr','close','aov','lv'].forEach(k=>f[k]=pick(k));
  const margin=pvn('margin')??40;
  const m={ind,plat,obj,src,fx,f,margin,A,prods,sc:[]};
  const uv=obj==='sales'?f.aov[0]:(f.lv[0]||(f.aov[0]&&f.close[0]?f.aov[0]*f.close[0]/100:null));
  m.uv=uv;m.beCost=uv?uv*margin/100:null;m.beRoas=margin?100/margin:null;
  const [cpm,ctr,cvr]=[f.cpm[0],f.ctr[0],f.cvr[0]];
  if(cpm&&ctr&&cvr)m.sc=FCSC.map(([l,a,b2,c,cls])=>{const s={l,cls,cpm:cpm*a,ctr:ctr*b2,cvr:cvr*c};s.cpc=s.cpm/(10*s.ctr);s.cost=s.cpc/(s.cvr/100);s.roas=uv?uv/s.cost:null;return s});
  m.base=m.sc[1]||null;
  return m;
}
const cvName=m=>OBJ[m.obj].cn;
const costName=m=>OBJ[m.obj].cost;
function budgetDaily(){const b=pvn('budget');if(b==null)return null;return pvs('bper','month')==='month'?b/30:b}
const isUsd=()=>/دولار|usd/i.test(cur());
function curSel(id){const c=cur(),o=CURRENCIES.slice();if(!o.some(x=>x[0]===c))o.push([c,c]);return sel(id,'العملة',o,c)}
function modelInputs(m){
  const F=m.f,o=(k,l,h)=>fld('p_'+k,l,F[k][0],{type:'number',hint:F[k][1]||h});
  const d=budgetDaily(),per=pvs('bper','month'),sales=m.obj==='sales',cn=OBJ[m.obj].cn;
  return `<div class="grid kp">${sel('p_ind','نوع المجال',[...INDUSTRIES,['عام','مجال تاني (متوسط عام)']],m.ind)}${sel('p_obj','هدف الحملة',Object.entries(OBJ).map(([k,v])=>[k,v.lab]),m.obj)}${curSel('b_cur')}${sales?o('aov','سعر البيع / متوسط قيمة الطلب (اختياري)',m.prods.length?'':'لو لسه معرفتش سيبه فاضي'):o('lv',`قيمة الـ${cn} عندك (اختياري)`,'لو عارف الليد بيجيب كام')}</div>
  <div class="grid kp">${fld('p_budget',`الميزانية (${cur()})`,d!=null?Math.round(per==='month'?d*30:d):null,{type:'number',hint:'اكتب اللي ناوي تصرفه'})}${sel('p_bper','الميزانية دي',[['month','شهرية'],['day','يومية']],per)}</div>
  <details><summary>إعدادات متقدمة (المنصة وأرقام الإعلان) — اختياري</summary><div class="grid kp">${fld('p_margin','هامش الربح % (اختياري)',pvn('margin'),{type:'number',hint:'كام % من الإيراد ربح قبل الإعلان. لو سبته فاضي بنفترض 40% في حسابات نقطة التعادل والربح.'})}${sel('p_plat','المنصة',FCPL.map(x=>[x[0],x[1]]),m.plat)}${sel('p_src','مصدر التوقع',[['plan','متوسطات المجال'],['hist','من نتايجي الفعلية']],m.src)}${o('cpm','تكلفة 1000 ظهور (CPM)')}${o('ctr','نسبة النقر (CTR) %')}${o('cvr',`من كل 100 نقرة كام ${cn} %`)}${isUsd()?'':fld('p_fx',`سعر الدولار بالـ${cur()}`,m.fx,{type:'number',hint:(FXDEF[cur()]?`مكتوب تلقائيًا (${FXDEF[cur()][1]}) وده مش سعر حي، فعدّله لو اتغير. `:'اكتبه بنفسك. ')+'بنستخدمه بس عشان نحوّل متوسطات المجال (بالدولار) لعملتك.'})}${sales?'':o('aov','متوسط قيمة الطلب لو الليد بيشتري')}${sales?'':o('close','من كل 100 '+cn+' كام بيشتري %')}</div></details>`;
}
function productsCard(m){
  const b=curBrand(),P=ARR(b.products);
  return `<div class="card"><h3>المنتجات في الحملة (اختياري)</h3><p class="muted small">لو بتشتغل على أكتر من منتج: ضيف كل منتج بسعره ونسبة مبيعاته المتوقعة، وهيتحسب متوسط قيمة الطلب منهم. وتقدر تسجّل نتايج كل منتج لوحده.</p>
   ${P.length?`<div class="tablewrap"><table><tr><th>المنتج</th><th>السعر</th><th>نسبة من المبيعات %</th><th></th></tr>${P.map(p=>`<tr><td>${esc(p.name)}</td><td class="num">${money(num(p.price))}</td><td class="num">${nf(num(p.share)||0)}</td><td><button class="btn sm danger" data-act="delprod" data-id="${esc(p.id)}">حذف</button></td></tr>`).join('')}</table></div>${m.f.aov[1]==='من المنتجات'?`<p class="small">متوسط قيمة الطلب من المنتجات: <b>${money(m.f.aov[0])} ${esc(cur())}</b></p>`:''}`:''}
   <div class="grid kp">${fld('pr_name','اسم المنتج',null)}${fld('pr_price',`السعر (${cur()})`,null,{type:'number'})}${fld('pr_share','نسبة من المبيعات %',null,{type:'number',hint:'اختياري'})}</div><div class="row"><button class="btn" data-act="addprod">+ ضيف منتج</button></div></div>`;
}
function summaryCard(m,daily){
  const c=cur(),monthly=daily*30,cn=OBJ[m.obj].cn,cnp=OBJ[m.obj].cnp;
  const R=m.sc.map(s=>{const cv=monthly/s.cost,rev=m.uv?cv*m.uv:null;return {s,cv,rev,profit:rev!=null?rev*m.margin/100-monthly:null}}),b=R[1];
  let v='';
  if(b.profit!=null)v=b.profit>=0?`<div class="callout info">بالأرقام دي المتوقع تكسب حوالي <b>${money(b.profit)} ${esc(c)}</b> في الشهر بعد خصم الإعلان.</div>`:`<div class="callout">بالأرقام دي المتوقع تخسر حوالي <b>${money(-b.profit)} ${esc(c)}</b> في الشهر. راجع السعر أو الكريتيف أو العرض قبل ما تصرف.</div>`;
  else v='<div class="callout">دخّل سعر البيع عشان أحسبلك الإيراد والربح.</div>';
  return `<div class="card"><h3>لو صرفت ${money(monthly)} ${esc(c)} في الشهر (${money(daily)} يوميًا)</h3><div class="grid kp">${R.map(r=>`<div class="kpi">${pill(r.s.cls,r.s.l)}<b>${nf(Math.round(r.cv))} ${cnp}</b><span class="muted small">تكلفة ${cn}: ${money(r.s.cost)} ${esc(c)}</span>${r.rev!=null?`<span class="muted small">إيراد: ${money(r.rev)} · ربح: ${r.profit>=0?'+':'−'}${money(Math.abs(r.profit))}</span>`:''}</div>`).join('')}</div>${v}<p class="muted small">ده توقع تقريبي من متوسطات المجال مش ضمان. "أساسي" هو الأقرب للمتوقع، "متحفظ" لو الأداء أضعف، "متفائل" لو أحسن.</p></div>`;
}
const needFx=m=>`<div class="callout">دخّل سعر الدولار أو اكتب CPM بتاعك بالـ${esc(cur())} عشان يبدأ الحساب.</div>`;

function viewForecast(){
  const m=model(),c=cur(),cn=cvName(m),nm=costName(m);
  let h=`<div class="card"><h2>التوقعات من الأول</h2><p class="muted small">ابدأ بنوع المجال وأرقام المنتج. من غير أي حملة سابقة هتتحسب التوقعات من متوسطات المجال والمنصة (افتراضات عامة مش بيانات حية)، فعدّل أي رقم بأرقام حسابك.</p>
   ${m.src==='hist'&&!m.A.spend?'<div class="callout info">مفيش نتايج مسجلة لسه، فبستخدم متوسطات المجال.</div>':''}${modelInputs(m)}
   <div class="row"><button class="btn primary" data-act="saveplan">احسب واحفظ</button><button class="btn" data-act="resetplan">رجّع الافتراضي</button></div></div>`;
  if(m.obj==='sales')h+=productsCard(m);
  if(!m.sc.length)return h+needFx(m);
  {const dd=budgetDaily();if(dd!=null)h+=summaryCard(m,dd);else h+='<div class="callout info">اكتب الميزانية (شهرية أو يومية) واضغط "احسب واحفظ" وهتشوف المتوقع بالطلبات والأرباح.</div>'}
  h+=`<div class="card"><details><summary>تفاصيل الأرقام (تكلفة الظهور والنقرة والطلب)</summary><h3>المتوقع لكل ${cn} (${esc(c)})</h3><div class="tablewrap"><table><tr><th>السيناريو</th><th>تكلفة 1000 ظهور</th><th>نسبة النقر</th><th>تكلفة النقرة</th><th>نقرة ← ${cn}</th><th>${nm}</th><th>العائد على الإعلان (ROAS)</th></tr>${m.sc.map(s=>`<tr><td>${pill(s.cls,s.l)}</td><td class="num">${nf(r2(s.cpm))}</td><td class="num">${nf(r2(s.ctr))}%</td><td class="num"><b>${nf(r2(s.cpc))}</b></td><td class="num">${nf(r2(s.cvr))}%</td><td class="num"><b>${nf(r2(s.cost))}</b></td><td class="num">${s.roas?nf(r2(s.roas))+'x':'—'}</td></tr>`).join('')}</table></div>
   <p class="muted small">متحفظ: CPM أعلى 25% وCTR والتحويل أقل 20%. متفائل: CPM أقل 15% وCTR والتحويل أعلى 20%. ROAS 3x يعني كل 1 جنيه إعلان بيرجع 3 جنيه مبيعات.</p></details></div>`;
  if(m.beCost){
    const b=m.base,ok=b.cost<=m.beCost,mid=b.cost<=m.beCost*1.25;
    h+=`<div class="card"><h3>نقطة التعادل ${ok?pill('good','التوقع داخل الربحية'):mid?pill('warn','على الحافة'):pill('bad','التوقع فوق التعادل')}</h3><div class="grid kp">${kpi('أقصى '+nm+' تتحمله',money(m.beCost)+' '+esc(c))}${kpi('ROAS التعادل',nf(r2(m.beRoas))+'x')}${kpi('أقصى CPC مقبول',nf(r2(m.beCost*b.cvr/100)))}${kpi('CVR المطلوب عند CPC الحالي',nf(r2(b.cpc/m.beCost*100))+'%')}</div>
     ${ok?'':`<p class="small">التوقع الأساسي لـ${nm} ${money(b.cost)} فوق أقصى تكلفة ${money(m.beCost)}. محتاج تقلل التكلفة ${Math.round((1-m.beCost/b.cost)*100)}% أو ترفع قيمة الـ${cn} لـ${money(b.cost/(m.margin/100))}. حسّن العرض أو السعر أو الكريتيف قبل ما تصرف.</p>`}<p class="muted small">أقصى تكلفة = قيمة الـ${cn} × الهامش.</p></div>`;
    const fs=[.6,.8,1,1.25,1.5];
    h+=`<div class="card"><h3>حساسية ${nm} للـCTR والتحويل</h3><div class="tablewrap"><table><tr><th>CTR ↓ / التحويل →</th>${fs.map(x=>`<th>${nf(r2(b.cvr*x))}%</th>`).join('')}</tr>${fs.map(a=>`<tr><th>${nf(r2(b.ctr*a))}%</th>${fs.map(x=>{const cost=b.cpm/(10*b.ctr*a)/(b.cvr*x/100),cl=cost<=m.beCost?'good':cost<=m.beCost*1.25?'warn':'bad';return `<td class="num" style="background:var(--${cl}-soft)">${nf(Math.round(cost))}</td>`}).join('')}</tr>`).join('')}</table></div><p class="muted small">أخضر داخل التعادل، أصفر لحد +25%، أحمر أعلى.</p></div>`;
  }else{const need=m.base.cost/(m.margin/100);h+=`<div class="card"><h3>من غير قيمة للـ${cn}</h3><p>مش مشكلة. الأداة شغالة بالتكاليف: ${nm} المتوقعة <b>${money(m.base.cost)} ${esc(c)}</b>. عشان الحملة تتعادل لازم ${cn} الواحد يجيبلك قيمة (إيراد) لا تقل عن <b>${money(need)} ${esc(c)}</b> عند هامش ${nf(m.margin)}%.</p><p class="muted small">لما تعرف القيمة اكتبها فوق وهتظهر الربحية والـROAS.</p></div>`}
  h+=`<div class="row"><button class="btn primary" data-act="tab" data-id="test">كمّل: خطة التيست ←</button></div>`;
  return h;
}

/* ---------- test phase ---------- */
const tgtCost=m=>m.beCost||(m.base&&m.base.cost)||null;
function tp(m){
  const days=pvn('days')??7,sets=pvn('sets')??3,ads=pvn('ads')??2,kill=pvn('kill')??2;
  const sug=m.base?Math.round(sets*30*m.base.cost/days):null;
  const d=budgetDaily();
  return {days,sets,ads,kill,sug,daily:d!=null?d:sug,userDaily:d!=null};
}
function testRows(m,t){const total=t.daily*t.days;return m.sc.map(s=>{const imp=total/s.cpm*1000,clk=imp*s.ctr/100,cv=clk*s.cvr/100,rev=m.uv?cv*m.uv:null;return {s,imp,clk,cv,rev,roas:rev!=null?rev/total:null,profit:rev!=null?rev*m.margin/100-total:null}})}
function testBudgetCard(m,t){
  const c=cur(),cn=OBJ[m.obj].cn,fx=m.fx||(isUsd()?1:null);
  if(!m.base)return '';
  const lean=t.sets*15*m.base.cost,std=t.sets*30*m.base.cost;
  let h=`<div class="card"><h3>التيست بكام في مجال «${esc(m.ind)}»؟</h3><div class="grid kp">${kpi(`تكلفة الـ${cn} المتوقعة`,money(m.base.cost)+' '+esc(c),t.daily?`يعني حوالي ${nf(Math.round(t.daily/m.base.cost*10)/10)} ${OBJ[m.obj].cnp} في اليوم بميزانية ${money(t.daily)}`:'')}${kpi('تيست مصغّر',money(lean)+' '+esc(c),`15 ${OBJ[m.obj].cnp} لكل مجموعة · يوميًا ${money(lean/t.days)}`)}${kpi('تيست قياسي (موصى بيه)',money(std)+' '+esc(c),`30 ${OBJ[m.obj].cnp} لكل مجموعة · يوميًا ${money(std/t.days)}`)}${kpi('لكل إعلان في اليوم',money(std/t.days/(t.sets*t.ads))+' '+esc(c),`${nf(t.sets)} مجموعات × ${nf(t.ads)} إعلانات`)}</div><p class="muted small">محسوبة لـ${nf(t.sets)} مجموعات خلال ${nf(t.days)} يوم. المصغّر بيدّيك إشارة أولية، والقياسي بيدّيك قرار أوثق.</p>`;
  if(fx){
    const pm=FCPL.find(x=>x[0]===m.plat)||FCPL[0];
    h+=`<details><summary>مقارنة ميزانية التيست بين كل المجالات</summary><div class="tablewrap"><table><tr><th>المجال</th><th>تكلفة ${cn} متوقعة</th><th>تيست مصغّر</th><th>تيست قياسي</th><th>يوميًا (قياسي)</th></tr>${INDUSTRIES.map(ind=>{const P=FCP[ind]||FCP_DEF,cost=P[0]*pm[2]*fx/(10*P[1]*pm[3])/((m.obj!=='sales'?P[3]:P[2])*pm[4]/100);return `<tr ${ind===m.ind?'style="background:var(--accent-soft)"':''}><td>${esc(ind)}</td><td class="num">${money(cost)}</td><td class="num">${money(cost*15*t.sets)}</td><td class="num"><b>${money(cost*30*t.sets)}</b></td><td class="num">${money(cost*30*t.sets/t.days)}</td></tr>`}).join('')}</table></div><p class="muted small">حسب متوسطات المجال على ${esc(pm[1])} (افتراضات عامة). عدّل أرقامك في التوقعات لو عندك أرقام حسابك.</p></details>`;
  }
  return h+'</div>';
}
function viewTest(){
  const m=model(),c=cur(),t=tp(m),cn=cvName(m);
  let h=`<div class="card"><h2>مرحلة التيست</h2><p class="muted small">اكتب الميزانية (شهرية أو يومية) وعدد أيام التيست، والأداة بتحسب هتصرف كام وهتجيب كام. الميزانية الشهرية بتتقسم على 30 يوم، والتيست بيصرف منها أيام التيست بس.</p>
   <div class="grid kp">${fld('p_budget',`ميزانية التيست (${c})`,t.daily!=null?Math.round(pvs('bper','month')==='month'?t.daily*30:t.daily):null,{type:'number',hint:t.userDaily?'':'مقترحة'})}${sel('p_bper','الميزانية دي',[['month','شهرية'],['day','يومية']],pvs('bper','month'))}${fld('p_days','أيام التيست',t.days,{type:'number'})}${fld('p_sets','عدد المجموعات (Ad Sets)',t.sets,{type:'number'})}${fld('p_ads','إعلانات في كل مجموعة',t.ads,{type:'number'})}${fld('p_kill',`وقف الإعلان لو صرف كام ضعف ${costName(m)} من غير ولا نتيجة`,t.kill,{type:'number',hint:tgtCost(m)?`يعني توقفه بعد صرف ${money(tgtCost(m)*t.kill)} ${cur()} من غير نتيجة`:''})}</div>
   <div class="row"><button class="btn primary" data-act="saveplan">احسب واحفظ</button></div></div>`;
  if(!m.sc.length)return h+needFx(m);
  h+=testBudgetCard(m,t);
  const total=t.daily*t.days,R=testRows(m,t),b=R[1],per=b.cv/t.sets,perC=R[0].cv/t.sets,tg=tgtCost(m);
  h+=`<div class="card"><h3>المتوقع بعد ${nf(t.days)} يوم · صرف ${money(total)} ${esc(c)}</h3><div class="tablewrap"><table><tr><th>السيناريو</th><th>ظهور</th><th>نقرات</th><th>${OBJ[m.obj].cnp}</th>${b.rev!=null?'<th>الإيراد</th><th>ROAS</th><th>صافي الربح</th>':''}</tr>${R.map(r=>`<tr><td>${pill(r.s.cls,r.s.l)}</td><td class="num">${cmpn(Math.round(r.imp))}</td><td class="num">${cmpn(Math.round(r.clk))}</td><td class="num"><b>${nf(Math.round(r.cv*10)/10)}</b></td>${r.rev!=null?`<td class="num">${money(r.rev)}</td><td class="num"><b>${nf(r2(r.roas))}x</b></td><td class="num" style="color:var(--${r.profit>=0?'good':'bad'})">${r.profit>=0?'+':''}${money(r.profit)}</td>`:''}</tr>`).join('')}</table></div><p class="muted small">صافي الربح = الإيراد × هامش ${nf(m.margin)}% − الصرف. السالب هو تكلفة التعلم المتوقعة.</p></div>`;
  const okc=per>=30?'good':per>=10?'warn':'bad',need30=t.sets*30*m.base.cost,need15=t.sets*15*m.base.cost,maxSets=Math.max(1,Math.floor(b.cv/30));
  h+=`<div class="card"><h3>هل الميزانية كفاية للحكم؟ ${pill(okc,per>=30?'كفاية':per>=10?'محدودة':'قليلة')}</h3><div class="grid kp">${kpi('صرف كل مجموعة',money(total/t.sets)+' '+esc(c),'لكل إعلان '+money(total/t.sets/t.ads))}${kpi('نتايج لكل مجموعة (أساسي)',nf(Math.round(per*10)/10),'متحفظ: '+nf(Math.round(perC*10)/10))}${kpi('ميزانية لـ30 نتيجة/مجموعة',money(need30)+' '+esc(c),'يوميًا '+money(need30/t.days))}${kpi('تيست مصغّر (15 نتيجة)',money(need15)+' '+esc(c),'يوميًا '+money(need15/t.days))}</div>
   <p class="muted small">قاعدة عملية (افتراض): حوالي 30 نتيجة لكل مجموعة عشان القرار يبقى على رقم مش صدفة. ميزانيتك الحالية تكفي لحد ${maxSets} مجموعة بالمعيار ده.</p></div>`;
  if(tg){
    const kc=Math.round(tg*t.kill),stp=['سيب الإعلانات تخلّص مرحلة التعلم من غير تعديل.','أول قراءة: وقف أي مجموعة صرفت '+money(kc)+' من غير نتيجة.','قارن CTR وCPC بين الكريتيف واقفل الأضعف.','كمّل الفائز وجهّز للاسكيل.'];
    h+=`<div class="card"><h3>قواعد القرار</h3><ul class="tight"><li><b>وقف:</b> مجموعة صرفت ${money(kc)} ${esc(c)} (${nf(t.kill)}× ${money(tg)}) من غير نتيجة.</li>${m.beRoas?`<li><b>كمّل:</b> ROAS فوق ${nf(r2(m.beRoas))}x بعد 10 نتايج على الأقل.</li><li><b>جاهز للاسكيل:</b> ROAS فوق ${nf(r2(m.beRoas*1.3))}x بعد 15 نتيجة.</li>`:'<li>دخّل قيمة الطلب عشان تظهر قواعد الـROAS.</li>'}<li><b>لا تعدّل</b> أول 48 ساعة.</li></ul>
     <h4>جدول الأيام</h4><div class="tablewrap"><table><tr><th>اليوم</th><th>صرف تراكمي</th><th>نتايج متوقعة</th><th>إيه المطلوب</th></tr>${Array.from({length:Math.min(Math.round(t.days),14)},(_,i)=>i+1).map(d=>`<tr><td>${d}</td><td class="num">${money(t.daily*d)}</td><td class="num">${nf(Math.round(b.cv*d/t.days*10)/10)}</td><td>${d<=2?stp[0]:d===3?stp[1]:d===t.days?'قرار نهائي: اختار الفائز واقفل الباقي.':d===Math.ceil(t.days/2)?stp[2]:''}</td></tr>`).join('')}</table></div></div>`;
  }
  if(b.profit!=null){const pts=[];for(let d=1;d<=Math.min(Math.round(t.days),60);d++)pts.push({label:'يوم '+d,v:Math.round(b.profit*d/t.days)});h+=`<div class="card"><h3>صافي الربح التراكمي (أساسي)</h3>${lineChart(pts,'صافي الربح')}</div>`}
  h+=`<div class="row"><button class="btn primary" data-act="tab" data-id="scale">كمّل: خطة الاسكيل ←</button></div>`;
  return h;
}

/* ---------- scale ---------- */
function scaleBase(m){
  const win=new Set(campList(m).filter(x=>x.phase==='test'&&x.cls==='good').map(x=>x.name));
  const T=agg(S.entries.filter(e=>win.has(e.name||'بدون اسم'))),cv=convOf(T,m.obj),uv=m.uv;
  if(T.spend>0&&cv>=10&&uv){const r=cv*uv/T.spend;return {roas:r,src:`الحملات الفايزة في التيست (${nf(cv)} نتيجة)`}}
  return m.base&&m.base.roas?{roas:m.base.roas,src:'التوقع الأساسي'}:null;
}
function sp(m,t){
  const start=pvn('sstart')??t.daily??null;
  return {start,step:pvn('sstep')??20,int:pvn('sint')??3,weeks:pvn('sweeks')??8,decay:pvn('sdecay')??8,cap:pvn('scap')};
}
function scaleCalc(m,base,P){
  const rows=[],n=Math.max(1,Math.ceil(P.weeks*7/P.int));let hold=null,cp=0,cs=0,cr=0;
  for(let i=0;i<n;i++){
    let b=P.start*Math.pow(1+P.step/100,i),st='ok';
    if(P.cap&&b>=P.cap){b=P.cap;st='cap'}
    if(hold!=null){b=hold;st='hold'}
    let roas=base*Math.max(.25,1-P.decay/100*Math.log2(b/P.start));
    if(hold==null&&i>0&&roas<m.beRoas*1.1){hold=rows[i-1].bud;b=hold;roas=rows[i-1].roas;st='stop'}
    const spend=b*P.int,rev=spend*roas,profit=rev*m.margin/100-spend;cs+=spend;cr+=rev;cp+=profit;
    rows.push({i,from:i*P.int+1,to:(i+1)*P.int,bud:b,roas,spend,rev,profit,cp,st});
  }
  return {rows,cs,cr,cp};
}
function viewScale(){
  const m=model(),t=tp(m),c=cur(),P=sp(m,t),base=scaleBase(m);
  let h=`<div class="card"><h2>خطة الاسكيل</h2><p class="muted small">بعد ما التيست يطلع فايز: زوّد الميزانية على خطوات، مع افتراض إن الـROAS بينزل كل ما الميزانية تتضاعف.</p>
   <div class="grid kp">${fld('p_sstart',`ميزانية البداية اليومية (${c})`,P.start!=null?Math.round(P.start):null,{type:'number',hint:'افتراضي: ميزانية التيست'})}${fld('p_sstep','الزيادة كل خطوة %',P.step,{type:'number'})}${fld('p_sint','كل كام يوم',P.int,{type:'number'})}${fld('p_sweeks','مدة الخطة (أسابيع)',P.weeks,{type:'number'})}${fld('p_sdecay','نزول ROAS عند مضاعفة الميزانية %',P.decay,{type:'number',hint:'افتراض'})}${fld('p_scap',`سقف الميزانية اليومية (اختياري)`,P.cap,{type:'number'})}</div>
   <div class="row"><button class="btn primary" data-act="saveplan">احسب واحفظ</button></div></div>`;
  if(!base||!P.start||!m.beRoas)return h+`<div class="callout">${!m.sc.length?'كمّل التوقعات الأول.':!m.uv?'الاسكيل بيحتاج قيمة للـ'+OBJ[m.obj].cn+' (في تاب التوقعات) عشان أحسب الـROAS. اختياري بس من غيرها مفيش ربحية.':'دخّل ميزانية البداية.'}</div>`;
  const R=scaleCalc(m,base.roas,P),be=m.beRoas*1.1,bmax=P.decay>0&&base.roas>be?P.start*Math.pow(2,(1-be/base.roas)/(P.decay/100)):null,stopped=R.rows.find(r=>r.st==='stop');
  h+=`<div class="card"><h3>الملخص ${base.roas>=be?pill('good','فيه مساحة اسكيل'):pill('bad','مفيش مساحة اسكيل')}</h3><div class="grid kp">${kpi('ROAS البداية',nf(r2(base.roas))+'x',base.src)}${kpi('ROAS التعادل',nf(r2(m.beRoas))+'x')}${kpi('أقصى ميزانية يومية مربحة',bmax?money(bmax)+' '+esc(c):'—',bmax?'ROAS يفضل ≥ 1.1× التعادل':'')}${kpi('إجمالي الصرف',money(R.cs)+' '+esc(c))}${kpi('الإيراد المتوقع',money(R.cr)+' '+esc(c))}${kpi('صافي الربح المتوقع',(R.cp>=0?'+':'')+money(R.cp)+' '+esc(c))}</div>
   ${stopped?`<p class="small">الخطة بتثبّت الميزانية عند ${money(stopped.bud)} ${esc(c)} يوميًا من الخطوة ${stopped.i+1}، لأن الزيادة بعد كده بتنزّل الـROAS تحت هامش الأمان.</p>`:''}</div>`;
  h+=`<div class="card"><h3>جدول الخطوات</h3><div class="tablewrap"><table><tr><th>الأيام</th><th>ميزانية يوميًا</th><th>ROAS متوقع</th><th>الصرف</th><th>الإيراد</th><th>صافي الربح</th><th></th></tr>${R.rows.map(r=>`<tr><td>${r.from}–${r.to}</td><td class="num"><b>${money(r.bud)}</b></td><td class="num">${nf(r2(r.roas))}x</td><td class="num">${money(r.spend)}</td><td class="num">${money(r.rev)}</td><td class="num" style="color:var(--${r.profit>=0?'good':'bad'})">${r.profit>=0?'+':''}${money(r.profit)}</td><td>${r.st==='stop'?pill('bad','وقف الزيادة'):r.st==='hold'?pill('warn','تثبيت'):r.st==='cap'?pill('info','السقف'):''}</td></tr>`).join('')}</table></div></div>`;
  h+=`<div class="card"><h3>صافي الربح التراكمي</h3>${lineChart(R.rows.map(r=>({label:'خ'+(r.i+1),v:Math.round(r.cp)})),'صافي الربح')}</div>
   <div class="card"><h3>قواعد الاسكيل</h3><ul class="tight"><li>ما تزودش أكتر من 20–30% في المرة، ولا أكتر من مرة كل ${nf(P.int)} أيام، عشان ما تفتحش التعلم من الأول.</li><li>لو ROAS نزل تحت ${nf(r2(m.beRoas))}x يومين ورا بعض، ارجع لآخر ميزانية كانت مربحة.</li><li>لما الميزانية توقف تفيد: وسّع أفقيًا بكريتيف جديد وجمهور جديد بدل ما تضغط على نفس المجموعة.</li><li>الاسكيل بيتحسب من أول فايز بس، سجّل نتايجه في "النتايج الفعلية" عشان الخطة تتحدّث.</li></ul></div>`;
  return h;
}
