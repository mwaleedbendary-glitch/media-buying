
/* ---------- forecasts: expected CPC / CPA + test-phase ---------- */
const FCP_DEF=[3.5,1.2,2,10];
/* [CPM بالدولار, CTR %, تحويل نقرة>بيع %, تحويل نقرة>ليد %] — افتراضات عامة للسوق، مش بيانات حية */
const FCP={'مطاعم وكافيهات':[2.5,1.6,3,12],'موضة وملابس':[4,1.3,1.8,8],'تجميل وعناية':[4,1.2,1.8,9],'عقارات':[5,.9,.3,4],'تعليم وكورسات':[3.5,1.1,1,8],'صحة وعيادات':[4,1,1,10],'تجارة إلكترونية':[4,1.1,1.5,8],'خدمات B2B':[8,.6,.5,5],'سياحة وسفر':[4.5,1,.8,6],'تكنولوجيا وSaaS':[7,.7,.8,6],'سيارات':[5,.8,.2,3],'أغذية ومشروبات':[3,1.3,2.2,10],'لياقة وجيم':[3.5,1.2,1.5,9]};
/* [مفتاح, اسم, معامل CPM, معامل CTR, معامل التحويل] */
const FCPL=[['meta','ميتا (فيسبوك / إنستجرام)',1,1,1],['tiktok','تيك توك',.6,.8,.6],['youtube','يوتيوب',.8,.5,.7],['linkedin','لينكدإن',6,.5,.8]];
const FCSC=[['متحفظ',1.25,.8,.8,'warn'],['أساسي',1,1,1,'info'],['متفائل',.85,1.2,1.2,'good']];
const r2=x=>x==null||isNaN(x)?null:Math.round(x*100)/100;
function fcModel(){
  const b=curBrand()||{},I=S.inp;
  const ind=I.fc_ind!==undefined?I.fc_ind:(INDUSTRIES.includes(b.industry)?b.industry:'تجارة إلكترونية');
  const plat=I.fc_plat||'meta',obj=I.fc_obj||'sales';
  const P=FCP[ind]||FCP_DEF,pm=FCPL.find(x=>x[0]===plat)||FCPL[0];
  const fx=num(I.fc_fx)??(/دولار|usd/i.test(cur())?1:null);
  const H=sortedSnaps().slice(-3);
  const sm=k=>{const v=H.map(s=>num(s[k])).filter(x=>x!=null);return v.length?v.reduce((a,c)=>a+c,0):null};
  const sp=sm('spend'),im=sm('impressions'),cl=sm('clicks'),ld=sm('leads'),sl=sm('sales'),rv=sm('revenue');
  const src=I.fc_src||'auto',isNew=src==='new'||(src==='auto'&&!(sp&&im&&cl));
  const hist0={cpm:sp&&im?sp/im*1000:null,ctr:cl&&im?cl/im*100:null,cvr:cl?((obj==='leads'?ld:sl)||0)/cl*100||null:null,aov:sl&&rv?rv/sl:null,close:ld&&sl?sl/ld*100:null};
  const hist=isNew?{cpm:null,ctr:null,cvr:null,aov:null,close:null}:hist0;
  const pre={cpm:fx?P[0]*pm[2]*fx:null,ctr:P[1]*pm[3],cvr:(obj==='leads'?P[3]:P[2])*pm[4],aov:null,close:20};
  const pick=k=>{const t=num(I['fc_'+k]);if(t!=null)return [t,'أدخلته'];if(hist[k]!=null)return [r2(hist[k]),'من بيانات البراند'];if(pre[k]!=null)return [r2(pre[k]),'افتراض عام'];return [null,'']};
  const f={};['cpm','ctr','cvr','aov','close'].forEach(k=>f[k]=pick(k));
  const margin=num(I.fc_margin)??40;
  const m={ind,plat,obj,fx,f,margin,hist,isNew,src,sc:[]};
  const cpm=f.cpm[0],ctr=f.ctr[0],cvr=f.cvr[0],aov=f.aov[0],close=f.close[0];
  if(cpm&&ctr){
    m.sc=FCSC.map(([l,a,b2,c,cls])=>{
      const s={l,cls,cpm:cpm*a,ctr:ctr*b2,cvr:cvr?cvr*c:null};
      s.cpc=s.cpm/(10*s.ctr);
      s.prim=obj!=='traffic'&&s.cvr?s.cpc/(s.cvr/100):null;
      s.cost=obj==='sales'?s.prim:(obj==='leads'&&s.prim&&close?s.prim/(close/100):null);
      s.roas=s.cost&&aov?aov/s.cost:null;
      return s;
    });
  }
  m.beCpa=aov?aov*margin/100:null;m.beRoas=margin?100/margin:null;
  return m;
}
function fcInputs(m){
  const F=m.f,src=k=>F[k][1]?`<span class="hint">${F[k][1]}</span>`:'';
  const o=(k,l,h)=>fld('fc_'+k,l,F[k][0],{type:'number',hint:F[k][1]||h});
  return `<div class="grid kp">${sel('fc_src','مرحلة البراند',[['auto','تلقائي (من بياناتي لو موجودة)'],['new','أول كامبين: توقع حسب المجال'],['hist','من بياناتي السابقة']],m.src)}${sel('fc_ind','نوع المجال',[...INDUSTRIES,['عام','مجال تاني (متوسط عام)']],m.ind)}${sel('fc_plat','المنصة',FCPL.map(x=>[x[0],x[1]]),m.plat)}${sel('fc_obj','الهدف',[['sales','مبيعات / طلبات'],['leads','ليدز / رسائل'],['traffic','زيارات / تفاعل']],m.obj)}${/دولار|usd/i.test(cur())?'':fld('fc_fx',`سعر الدولار (${cur()})`,m.fx,{type:'number',hint:'لتحويل الافتراضات العامة'})}</div>
   <div class="grid kp">${o('cpm','CPM (تكلفة 1000 ظهور)')}${o('ctr','CTR %')}${m.obj==='traffic'?'':o('cvr',m.obj==='leads'?'نقرة ← ليد %':'نقرة ← طلب %')}${m.obj==='leads'?o('close','ليد ← بيع %'):''}${m.obj==='traffic'?'':o('aov','متوسط قيمة الطلب')}${fld('fc_margin','هامش الربح %',m.margin,{type:'number'})}</div>`;
}
function fcPill(cls,t){return `<span class="chip" style="background:var(--${cls}-soft);color:var(--${cls})">${t}</span>`}
function viewFc(){
  const m=fcModel(),c=cur(),obj=m.obj,lab=obj==='leads'?'CPL':'CPA';
  const needFx=!m.sc.length&&!m.f.cpm[0];
  let h=`<div class="card"><h2>توقع CPC و${lab} المتوقع</h2>${m.isNew?`<div class="callout info">أول كامبين: التوقع مبني على متوسطات مجال «${esc(m.ind)}» على ${esc((FCPL.find(x=>x[0]===m.plat)||FCPL[0])[1])}، مش على بيانات سابقة. اختار نوع المجال وحط سعر الدولار، وبعد أول حملة سجّل أرقامها وهيتحول التوقع لبياناتك.</div>`:''}<p class="muted small">القيم بتتعبّى أوتوماتيك من آخر 3 فترات عندك فيها بيانات، وإلا من افتراضات عامة للصناعة والمنصة (مش بيانات حية، فعدّلها بأرقام حسابك). غيّر أي رقم واضغط احسب.</p>${fcInputs(m)}
   <div class="row"><button class="btn primary" data-act="fccalc">احسب</button><button class="btn" data-act="fcreset">رجّع القيم الافتراضية</button></div></div>`;
  if(needFx)return h+`<div class="callout">دخّل سعر الدولار أو اكتب CPM بتاعك بالـ${esc(c)} عشان يبدأ الحساب.</div>`;
  if(!m.sc.length)return h;
  const th=`<tr><th>السيناريو</th><th>CPM</th><th>CTR</th><th>CPC</th>${obj==='traffic'?'':`<th>نقرة ← ${obj==='leads'?'ليد':'طلب'}</th><th>${lab}</th>`}${obj==='leads'?'<th>تكلفة البيع</th>':''}${obj!=='traffic'?'<th>ROAS</th>':''}</tr>`;
  const row=s=>`<tr><td>${fcPill(s.cls,s.l)}</td><td class="num">${nf(r2(s.cpm))}</td><td class="num">${nf(r2(s.ctr))}%</td><td class="num"><b>${nf(r2(s.cpc))}</b></td>${obj==='traffic'?'':`<td class="num">${nf(r2(s.cvr))}%</td><td class="num"><b>${s.prim?nf(r2(s.prim)):'—'}</b></td>`}${obj==='leads'?`<td class="num">${s.cost?nf(r2(s.cost)):'—'}</td>`:''}${obj!=='traffic'?`<td class="num">${s.roas?nf(r2(s.roas))+'x':'—'}</td>`:''}</tr>`;
  h+=`<div class="card"><h3>التوقع (${esc(c)})</h3><div class="tablewrap"><table>${th}${m.sc.map(row).join('')}</table></div>
   <p class="muted small">متحفظ: CPM أعلى 25% وCTR والتحويل أقل 20%. متفائل: CPM أقل 15% وCTR والتحويل أعلى 20%.</p></div>`;
  const base=m.sc[1];
  if(obj!=='traffic'&&base.cost&&m.f.aov[0]){
    const be=m.beCpa,ok=base.cost<=be,mid=base.cost<=be*1.25;
    const vt=ok?fcPill('good','داخل الربحية'):mid?fcPill('warn','على الحافة'):fcPill('bad','فوق نقطة التعادل');
    const maxCpc=be*(base.cvr/100)*(obj==='leads'&&m.f.close[0]?m.f.close[0]/100:1);
    const needCvr=base.cpc/be*100/(obj==='leads'&&m.f.close[0]?m.f.close[0]/100:1);
    h+=`<div class="card"><h3>نقطة التعادل ${vt}</h3><div class="grid kp">
     <div class="kpi"><span class="muted small">أقصى تكلفة طلب تتحمّلها</span><b>${nf(Math.round(be))} ${esc(c)}</b></div>
     <div class="kpi"><span class="muted small">ROAS التعادل</span><b>${nf(r2(m.beRoas))}x</b></div>
     <div class="kpi"><span class="muted small">أقصى CPC مقبول</span><b>${nf(r2(maxCpc))}</b></div>
     <div class="kpi"><span class="muted small">التحويل المطلوب عند CPC الحالي</span><b>${nf(r2(needCvr))}%</b></div></div>
     <p class="muted small">أقصى تكلفة طلب = قيمة الطلب × الهامش. لو التوقع الأساسي فوقها، الحملة هتخسر قبل ما تحسّن التحويل أو الـCPC.</p></div>`;
  }
  if(obj!=='traffic'&&m.f.cvr[0]){
    const be=m.beCpa,fs=[.6,.8,1,1.25,1.5],cb=m.sc[1],mul=obj==='leads'&&m.f.close[0]?100/m.f.close[0]:1;
    const cell=(a,b2)=>{const cpc=cb.cpm/(10*cb.ctr*a),cost=cpc/(cb.cvr*b2/100)*mul,cl=!be?'':cost<=be?'good':cost<=be*1.25?'warn':'bad';return `<td class="num" ${cl?`style="background:var(--${cl}-soft)"`:''}>${nf(Math.round(cost))}</td>`};
    h+=`<div class="card"><h3>حساسية ${obj==='leads'?'تكلفة البيع':'CPA'} للـCTR والتحويل</h3><div class="tablewrap"><table><tr><th>CTR ↓ / التحويل →</th>${fs.map(b2=>`<th>${nf(r2(cb.cvr*b2))}%</th>`).join('')}</tr>${fs.map(a=>`<tr><th>${nf(r2(cb.ctr*a))}%</th>${fs.map(b2=>cell(a,b2)).join('')}</tr>`).join('')}</table></div>
     <p class="muted small">الأخضر داخل التعادل، الأصفر لحد +25%، الأحمر أعلى من كده.</p></div>`;
  }
  return h;
}
function viewTest(){
  const m=fcModel(),c=cur(),I=S.inp,obj=m.obj;
  const daily=num(I.t_daily),days=num(I.t_days)??7,sets=num(I.t_sets)??3,kill=num(I.t_kill)??2;
  let h=`<div class="card"><h2>توقع مرحلة التيست</h2><p class="muted small">قبل ما تصرف: هتصرف كام، هتجيب كام نتيجة، وROAS المتوقع. الأرقام بتتاخد من تاب توقع CPC/CPA، وتقدر تعدلها هنا.</p>${fcInputs(m)}
   <div class="grid kp">${fld('t_daily',`الميزانية اليومية (${c})`,daily,{type:'number'})}${fld('t_days','أيام التيست',days,{type:'number'})}${fld('t_sets','عدد المجموعات / الكريتيف',sets,{type:'number'})}${fld('t_kill','إيقاف بعد صرف (× التكلفة المستهدفة) من غير نتيجة',kill,{type:'number'})}</div>
   <div class="row"><button class="btn primary" data-act="fccalc">احسب</button><button class="btn" data-act="fcreset">رجّع القيم الافتراضية</button></div></div>`;
  if(!m.sc.length)return h+`<div class="callout">${m.f.cpm[0]?'':'دخّل سعر الدولار أو CPM بتاعك عشان يبدأ الحساب.'}</div>`;
  if(!daily)return h+'<div class="callout info">دخّل الميزانية اليومية واضغط احسب.</div>';
  const total=daily*days,hasConv=obj!=='traffic'&&m.f.cvr[0];
  const R=m.sc.map(s=>{const imp=total/s.cpm*1000,clk=imp*s.ctr/100,cv=hasConv?clk*s.cvr/100:null,sales=obj==='sales'?cv:(obj==='leads'&&m.f.close[0]?cv*m.f.close[0]/100:null),rev=sales!=null&&m.f.aov[0]?sales*m.f.aov[0]:null;return {s,imp,clk,cv,sales,rev,roas:rev!=null?rev/total:null,profit:rev!=null?rev*m.margin/100-total:null}});
  const cv=obj==='leads'?'ليدز':'طلبات',f0=x=>x==null?'—':nf(Math.round(x*10)/10);
  h+=`<div class="card"><h3>النتيجة المتوقعة بعد ${nf(days)} يوم · صرف ${nf(Math.round(total))} ${esc(c)}</h3><div class="tablewrap"><table><tr><th>السيناريو</th><th>ظهور</th><th>نقرات</th>${hasConv?`<th>${cv}</th>`:''}${obj==='leads'&&R[0].sales!=null?'<th>مبيعات</th>':''}${R[0].rev!=null?'<th>الإيراد</th><th>ROAS</th><th>صافي الربح / الخسارة</th>':''}</tr>${R.map(r=>`<tr><td>${fcPill(r.s.cls,r.s.l)}</td><td class="num">${cmpn(Math.round(r.imp))}</td><td class="num">${cmpn(Math.round(r.clk))}</td>${hasConv?`<td class="num"><b>${f0(r.cv)}</b></td>`:''}${obj==='leads'&&r.sales!=null?`<td class="num">${f0(r.sales)}</td>`:''}${r.rev!=null?`<td class="num">${cmpn(Math.round(r.rev))}</td><td class="num"><b>${nf(r2(r.roas))}x</b></td><td class="num" style="color:var(--${r.profit>=0?'good':'bad'})">${r.profit>=0?'+':''}${cmpn(Math.round(r.profit))}</td>`:''}</tr>`).join('')}</table></div>
   <p class="muted small">صافي الربح = الإيراد × هامش ${nf(m.margin)}% − الصرف. الرقم السالب هو تكلفة التعلم المتوقعة.</p></div>`;
  const b=R[1];
  if(hasConv){
    const per=b.cv/sets,costBase=b.s.prim,need=sets*30*costBase,okc=per>=30?'good':per>=10?'warn':'bad';
    h+=`<div class="card"><h3>هل الميزانية كفاية للحكم؟ ${fcPill(okc,per>=30?'كفاية':per>=10?'محدودة':'قليلة')}</h3>
     <div class="grid kp"><div class="kpi"><span class="muted small">صرف كل مجموعة</span><b>${nf(Math.round(total/sets))} ${esc(c)}</b></div>
     <div class="kpi"><span class="muted small">${cv} لكل مجموعة (أساسي)</span><b>${f0(per)}</b></div>
     <div class="kpi"><span class="muted small">ميزانية تقريبية لـ30 نتيجة في كل مجموعة</span><b>${nf(Math.round(need))} ${esc(c)}</b></div>
     <div class="kpi"><span class="muted small">يعني يوميًا</span><b>${nf(Math.round(need/days))} ${esc(c)}</b></div></div>
     <p class="muted small">قاعدة عملية (افتراض): محتاج حوالي 30 نتيجة لكل مجموعة عشان القرار يبقى مبني على رقم مش صدفة. لو مش متاح، قلّل عدد المجموعات أو طوّل المدة.</p></div>`;
  }
  const tgt=m.beCpa&&obj==='sales'?m.beCpa:(b.s.cost||b.s.prim||null);
  if(tgt){
    const sp=Math.round(tgt*kill);
    h+=`<div class="card"><h3>قواعد القرار أثناء التيست</h3><ul class="tight">
     <li><b>وقف:</b> أي مجموعة صرفت ${nf(sp)} ${esc(c)} (${nf(kill)}× التكلفة المستهدفة ${nf(Math.round(tgt))}) من غير نتيجة.</li>
     ${m.beRoas?`<li><b>كمّل:</b> ROAS فوق ${nf(r2(m.beRoas))}x (نقطة التعادل) بعد 10 نتايج على الأقل.</li><li><b>وسّع:</b> ROAS فوق ${nf(r2(m.beRoas*1.3))}x، زوّد الميزانية 20% كل 2–3 أيام.</li>`:'<li>دخّل متوسط قيمة الطلب عشان تظهر قواعد الـROAS.</li>'}
     <li><b>لا تعدّل:</b> أول 48 ساعة، سيب الإعلان يخلّص مرحلة التعلم.</li></ul></div>`;
  }
  if(b.profit!=null){
    let cum=0;const pts=[];for(let d=1;d<=Math.min(days,60);d++){cum=b.profit*d/days;pts.push({label:'يوم '+d,v:Math.round(cum)})}
    h+=`<div class="card"><h3>صافي الربح التراكمي (السيناريو الأساسي)</h3>${lineChart(pts,'صافي الربح')}</div>`;
  }
  return h;
}
