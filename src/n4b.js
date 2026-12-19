
/* ---------- analytics core ---------- */
const dayMs=864e5,dt=s=>new Date((s||today())+'T00:00:00Z').getTime(),ds=t=>new Date(t).toISOString().slice(0,10);
const inR=(rows,f,t)=>rows.filter(e=>{const x=dt(e.date);return x>=f&&x<=t});
const CM=()=>ARR((curBrand()||{}).metrics);
function rangeInfo(){
  const E=sortedEntries();if(!E.length)return null;
  const end=dt(E[E.length-1].date);
  if(S.range==='all'){const st=dt(E[0].date);return {f:st,t:end,pf:null,pt:null,n:Math.round((end-st)/dayMs)+1}}
  const N=+S.range||7;return {f:end-(N-1)*dayMs,t:end,pf:end-(2*N-1)*dayMs,pt:end-N*dayMs,n:N};
}
function kp(rows,m){
  const a=agg(rows),cv=convOf(a,m.obj),hasRev=a.rev>0||!!(cv&&m.uv),rev=a.rev>0?a.rev:(cv&&m.uv?cv*m.uv:0);
  return {spend:a.spend,imp:a.imp,clk:a.clk,conv:cv,rev:hasRev?rev:null,ctr:a.imp?a.clk/a.imp*100:null,cpc:a.clk?a.spend/a.clk:null,cpm:a.imp?a.spend/a.imp*1000:null,cvr:a.clk&&cv?cv/a.clk*100:null,cost:cv?a.spend/cv:null,roas:a.spend&&hasRev&&rev?rev/a.spend:null,profit:hasRev?rev*m.margin/100-a.spend:null};
}
const fieldSum=(rows,f)=>f.startsWith('cm:')?rows.reduce((a,e)=>a+(num((e.cm||{})[f.slice(3)])||0),0):rows.reduce((a,e)=>a+(num(e[f])||0),0);
function cmVal(c,rows){
  if(c.type==='ratio'){const d=fieldSum(rows,c.den);return d?fieldSum(rows,c.num)/d*(num(c.mult)||1):null}
  const v=rows.map(e=>num((e.cm||{})[c.id])).filter(x=>x!=null);if(!v.length)return null;
  return c.agg==='avg'?v.reduce((a,b)=>a+b,0)/v.length:c.agg==='last'?v[v.length-1]:v.reduce((a,b)=>a+b,0);
}
function metList(m){
  const nn=x=>nf(r2(x)),o=OBJ[m.obj];
  return [{k:'spend',l:'الصرف',f:money,dir:0},{k:'rev',l:'الإيراد',f:money,dir:1},{k:'profit',l:'صافي الربح',f:x=>(x>=0?'+':'−')+money(Math.abs(x)),dir:1},{k:'roas',l:'العائد على الإعلان ROAS',f:x=>nn(x)+'x',dir:1},{k:'conv',l:o.cnp,f:x=>nf(Math.round(x*10)/10),dir:1},{k:'cost',l:o.cost,f:money,dir:-1},{k:'ctr',l:'نسبة النقر CTR',f:x=>nn(x)+'%',dir:1},{k:'cvr',l:'نسبة التحويل',f:x=>nn(x)+'%',dir:1},{k:'cpc',l:'تكلفة النقرة',f:nn,dir:-1},{k:'cpm',l:'تكلفة 1000 ظهور',f:nn,dir:-1}]
   .concat(CM().map(c=>({k:'cm:'+c.id,l:c.name,f:x=>nn(x)+(c.unit?' '+c.unit:''),dir:c.dir==='down'?-1:c.dir==='none'?0:1,cm:c})));
}
function mval(k,rows,m){if(k.startsWith('cm:')){const c=CM().find(x=>x.id===k.slice(3));return c?cmVal(c,rows):null}return kp(rows,m)[k]}
function daySeries(k,from,to,rows,m){const labels=[],vals=[];for(let t=from;t<=to;t+=dayMs){const r=rows.filter(e=>dt(e.date)===t);labels.push(ds(t).slice(5));vals.push(r.length?mval(k,r,m):null)}return {labels,vals}}
const deltaPct=(c,p)=>c==null||p==null||!p?null:(c-p)/Math.abs(p)*100;
const deltaEl=(d,dir)=>d==null?'<span class="delta n">—</span>':`<span class="delta ${Math.abs(d)<1||!dir?'n':((d>0)===(dir>0)?'good':'bad')}">${d>0?'▲':'▼'} ${Math.abs(d)>999?'999+':nf(Math.round(Math.abs(d)))}%</span>`;

function insights(m,rows,prev,rg){
  const out=[],c=cur(),t=tp(m),K=kp(rows,m),o=OBJ[m.obj],add=(cls,x)=>out.push({cls,t:x});
  if(K.spend>0&&K.conv<10)add('info',`العينة لسه صغيرة (${nf(Math.round(K.conv))} ${o.cnp} بس). خد القرارات بحذر.`);
  if(prev&&prev.length){const P=kp(prev,m);
    if(K.cost&&P.cost){const d=(K.cost/P.cost-1)*100;if(d>15)add('bad',`${o.cost} زادت ${Math.round(d)}% عن الفترة اللي قبلها (${money(P.cost)} ← ${money(K.cost)}).`);else if(d<-15)add('good',`${o.cost} قلّت ${Math.round(-d)}% عن الفترة اللي قبلها (${money(P.cost)} ← ${money(K.cost)}).`)}
    if(K.roas&&P.roas){const d=(K.roas/P.roas-1)*100;if(d<-15)add('bad',`الـROAS نزل ${Math.round(-d)}% (${nf(r2(P.roas))}x ← ${nf(r2(K.roas))}x).`);else if(d>15)add('good',`الـROAS زاد ${Math.round(d)}% (${nf(r2(P.roas))}x ← ${nf(r2(K.roas))}x).`)}
    if(P.spend&&K.spend){const d=(K.spend/P.spend-1)*100;if(Math.abs(d)>40)add('info',`الصرف ${d>0?'زاد':'قل'} ${Math.round(Math.abs(d))}% عن الفترة اللي قبلها.`)}
  }
  if(t.daily&&rg){const avg=K.spend/rg.n;if(avg<t.daily*.7)add('warn',`بتصرف ${money(avg)} ${c} يوميًا، أقل من المخطط ${money(t.daily)}.`);else if(avg>t.daily*1.3)add('warn',`بتصرف ${money(avg)} ${c} يوميًا، أعلى من المخطط ${money(t.daily)}.`)}
  const G=groupList(m,'name',rows);
  const waste=G.filter(g=>g.a.spend>0&&!g.cv),ws=waste.reduce((a,g)=>a+g.a.spend,0);
  if(ws>0&&K.spend&&ws/K.spend>.1)add('bad',`${money(ws)} ${c} (${Math.round(ws/K.spend*100)}% من الصرف) راحت على ${nf(waste.length)} حملة من غير ${o.cnp}: ${waste.slice(0,2).map(g=>'«'+g.name+'»').join('، ')}.`);
  const ok=G.filter(g=>g.cv>=3).sort((a,b)=>a.a.spend/a.cv-b.a.spend/b.cv)[0];
  if(ok)add('good',`أحسن حملة «${ok.name}»: ${o.cost} ${money(ok.a.spend/ok.cv)} ${c}.`);
  G.filter(g=>g.v==='اسكيل').forEach(g=>add('good',`«${g.name}» جاهزة للاسكيل.`));
  G.filter(g=>g.v==='أوقف أو عدّل').slice(0,2).forEach(g=>add('bad',`«${g.name}» أغلى من المستهدف: ${g.why}`));
  if(G.length>1&&K.spend&&G[0].a.spend/K.spend>.6)add('warn',`${Math.round(G[0].a.spend/K.spend*100)}% من الصرف على حملة واحدة «${G[0].name}».`);
  const ds_=daySeries('ctr',rg.f,rg.t,rows,m).vals.filter(x=>x!=null);
  if(ds_.length>=6){const h=ds_.length>>1,a1=ds_.slice(0,h).reduce((a,b)=>a+b,0)/h,a2=ds_.slice(-h).reduce((a,b)=>a+b,0)/h;if(a2<a1*.8)add('warn',`الـCTR بينزل مع الوقت (${nf(r2(a1))}% ← ${nf(r2(a2))}%). ممكن إجهاد كريتيف: جهّز إعلانات جديدة.`)}
  if(K.profit!=null)add(K.profit<0?'warn':'good',K.profit<0?`صافي الربح لحد دلوقتي ${money(K.profit)} ${c} (تكلفة التعلم).`:`صافي الربح ${money(K.profit)} ${c} بعد خصم الإعلان.`);
  const ac=actual(m);diagnosis(m,ac).slice(0,2).forEach(x=>add('warn',x));
  CM().filter(x=>num(x.target)!=null).forEach(x=>{const v=cmVal(x,rows);if(v==null)return;const up=x.dir!=='down',hit=up?v>=x.target:v<=x.target;add(hit?'good':'warn',`«${x.name}»: ${nf(r2(v))}${x.unit?' '+x.unit:''} مقابل الهدف ${nf(num(x.target))}.`)});
  const ord={bad:0,warn:1,good:2,info:3};return out.sort((a,b)=>ord[a.cls]-ord[b.cls]).slice(0,9);
}

/* ---------- dashboard ---------- */
function filtersBar(){
  const opt=(a,v)=>a.map(([k,l])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${l}</option>`).join('');
  return `<div class="filters"><select data-sel="range" aria-label="المدة">${opt([['7','آخر 7 أيام'],['14','آخر 14 يوم'],['30','آخر 30 يوم'],['all','كل الفترة']],S.range)}</select><select data-sel="cmp" aria-label="مقارنة">${opt([['1','قارن بالفترة اللي قبلها'],['0','من غير مقارنة']],S.cmp?'1':'0')}</select></div>`;
}
function viewDash(){
  const b=curBrand(),m=model(),t=tp(m),c=cur(),rg=rangeInfo(),A=(b.analysis||{});
  const stage=S.entries.some(e=>e.phase==='scale')?2:S.entries.length?1:0,STG=['قبل الإطلاق','مرحلة التيست','مرحلة الاسكيل'];
  let h=`<div class="card"><div class="row between"><h2>${esc(b.name)} ${pill(stage===2?'good':stage===1?'info':'warn',STG[stage])}</h2>${rg?filtersBar():''}</div>
   <div class="steps">${[['forecast','١ التوقعات'],['test','٢ التيست'],['scale','٣ الاسكيل'],['entries','٤ النتايج الفعلية']].map(([k,l])=>`<button class="step" data-act="tab" data-id="${k}"><b>${l}</b></button>`).join('')}</div></div>`;
  const camps=campList(m),ac=actual(m);
  if(!rg){
    if(m.sc.length){
      const R=t.daily?testRows(m,t):null,bs=R?R[1]:null;
      h+=`<div class="grid kp">${kpi('صرف التيست المخطط',t.daily?money(t.daily*t.days)+' '+esc(c):'—',t.daily?`${nf(t.days)} يوم · ${nf(t.sets)} مجموعات`:'')}${kpi('نتايج التيست المتوقعة',bs?nf(Math.round(bs.cv)):'—',OBJ[m.obj].cnp)}${kpi(costName(m)+' متوقعة',money(m.base.cost)+' '+esc(c),m.beCost?'أقصى '+money(m.beCost):'')}${kpi('ROAS متوقع',m.base.roas?nf(r2(m.base.roas))+'x':'—',m.beRoas?'التعادل '+nf(r2(m.beRoas))+'x':'')}</div>`;
    }else h+=`<div class="card empty"><h3>ابدأ بالتوقعات</h3><p class="muted">اختار نوع المجال والميزانية وهتشوف المتوقع قبل ما تصرف.</p><button class="btn primary" data-act="tab" data-id="forecast">روح للتوقعات</button></div>`;
    const pr=priorities(m,ac,camps);
    h+=`<div class="card"><h3>أهم الأولويات دلوقتي</h3>${pr.map((x,i)=>`<div class="prio"><i>${i+1}</i><span>${esc(x)}</span></div>`).join('')||'<p class="muted">كله تمام.</p>'}</div><div class="card empty"><p class="muted">لما تسجّل أول نتايج هتظهر هنا لوحة التحليلات الكاملة: مؤشرات، مقارنة بالفترة اللي قبلها، رسوم، تفصيل بالحملة والمنتج، وإنسايت.</p><button class="btn" data-act="tab" data-id="entries">سجّل النتايج</button></div>`;
    return h;
  }
  const all=sortedEntries(),rows=inR(all,rg.f,rg.t),prev=(S.cmp&&rg.pf!=null)?inR(all,rg.pf,rg.pt):null,hasPrev=prev&&prev.length;
  const MT=metList(m);
  const keys=['spend','rev','profit','roas','conv','cost','ctr','cvr',...CM().map(x=>'cm:'+x.id)];
  h+=`<div class="scs">${keys.map(k=>{
    const mt=MT.find(x=>x.k===k),v=mval(k,rows,m);if(!mt||v==null)return '';
    const pv=hasPrev?mval(k,prev,m):null,sr=daySeries(k,rg.f,rg.t,rows,m).vals;
    return `<div class="sc"><span class="muted small">${esc(mt.l)}</span><b class="sc-v">${mt.f(v)}${['spend','rev','profit','cost','cpc'].includes(k)?` <span class="muted small">${esc(c)}</span>`:''}</b><div class="sc-f">${hasPrev?deltaEl(deltaPct(v,pv),mt.dir):'<span></span>'}${spark(sr)}</div></div>`}).join('')}</div>`;
  const ms=MT.find(x=>x.k===S.msel)||MT[0],cur_=daySeries(ms.k,rg.f,rg.t,rows,m),series=[{name:ms.l,vals:cur_.vals}];
  if(hasPrev)series.push({name:'الفترة السابقة',vals:daySeries(ms.k,rg.pf,rg.pt,prev,m).vals,color:'var(--muted)',dash:true});
  const K=kp(rows,m),sp2=daySeries('spend',rg.f,rg.t,rows,m),rv2=daySeries('rev',rg.f,rg.t,rows,m);
  h+=`<div class="cols2"><div class="card"><div class="row between"><h3>الاتجاه اليومي</h3><select data-sel="msel" aria-label="المؤشر" style="width:auto">${MT.map(x=>`<option value="${esc(x.k)}" ${x.k===ms.k?'selected':''}>${esc(x.l)}</option>`).join('')}</select></div>${multiLine(cur_.labels,series,ms.f)}</div>
   <div class="card"><h3>${K.rev!=null?'الصرف مقابل الإيراد':'الصرف يوميًا'}</h3>${K.rev!=null?multiLine(sp2.labels,[{name:'الصرف',vals:sp2.vals,color:'var(--warn)'},{name:'الإيراد',vals:rv2.vals,color:'var(--good)'}]):multiLine(sp2.labels,[{name:'الصرف',vals:sp2.vals,color:'var(--warn)'}])}</div></div>`;
  const ins=insights(m,rows,hasPrev?prev:null,rg);
  h+=`<div class="card"><h3>إنسايت من بياناتك</h3>${ins.length?ins.map(x=>`<div class="insight">${pill(x.cls==='info'?'info':x.cls,x.cls==='good'?'إيجابي':x.cls==='bad'?'مشكلة':x.cls==='warn'?'انتبه':'معلومة')}<span>${esc(x.t)}</span></div>`).join(''):'<p class="muted">سجّل نتايج أكتر عشان تظهر إنسايت.</p>'}
   ${S.hasSample?`<div class="row"><button class="btn" data-act="genperf" ${S.busy?'disabled':''}>${A.perf?'أعد ':'اعمل '}تحليل الأداء بالذكاء الاصطناعي</button></div>`:''}</div>`;
  if(A.perf)h+=`<div class="card"><h3>تحليل الأداء (Claude)</h3>${A.perf.headline?`<div class="callout info">${esc(txt(A.perf.headline))}</div>`:''}<div class="grid"><div><b>الإيجابيات</b>${bl(A.perf.wins)}</div><div><b>المشاكل</b>${bl(A.perf.problems)}</div></div><b>الإجراءات المقترحة</b><div class="tablewrap"><table><tr><th>إيه تعمل</th><th>ليه</th><th>أولوية</th></tr>${ARR(A.perf.actions).map(x=>`<tr><td>${esc(x.do)}</td><td class="small">${esc(x.why)}</td><td>${pill(x.priority==='عالية'?'bad':'info',x.priority||'—')}</td></tr>`).join('')}</table></div></div>`;
  h+=`<div class="cols2"><div class="card"><h3>قمع التحويل</h3>${K.imp?funnelChart([{l:'الظهور',v:K.imp},{l:'النقرات',v:K.clk},{l:OBJ[m.obj].cnp,v:K.conv}]):'<p class="muted small">سجّل الظهور والنقرات.</p>'}</div>`;
  if(ac&&m.base){
    const sp0=t.daily?t.daily*t.days:null,pct=sp0?Math.min(100,ac.spend/sp0*100):null;
    h+=`<div class="card"><h3>الفعلي مقابل المتوقع (كل الفترة)</h3>${pct!=null?`<div class="hb"><span>صرف التيست</span><div class="meter"><i style="width:${pct}%"></i></div><b class="num">${money(ac.spend)} / ${money(sp0)}</b></div>`:''}<div class="tablewrap"><table><tr><th>المؤشر</th><th>المتوقع</th><th>الفعلي</th><th></th></tr>${cmpRow('تكلفة 1000 ظهور',m.base.cpm,ac.cpm,-1,x=>nf(r2(x)))}${cmpRow('نسبة النقر',m.base.ctr,ac.ctr,1,x=>nf(r2(x))+'%')}${cmpRow('تكلفة النقرة',m.base.cpc,ac.cpc,-1,x=>nf(r2(x)))}${cmpRow('نقرة ← '+cvName(m),m.base.cvr,ac.cvr,1,x=>nf(r2(x))+'%')}${cmpRow(costName(m),m.base.cost,ac.cost,-1,x=>nf(r2(x)))}${cmpRow('ROAS',m.base.roas,ac.roas,1,x=>nf(r2(x))+'x')}</table></div></div>`;
  }
  h+='</div>';
  const GR=[['name','الحملة'],['adset','المجموعة'],['ad','الإعلان'],['product','المنتج'],['platform','المنصة'],['phase','المرحلة']],G=groupList(m,S.grp,rows),tot=K.spend||1;
  h+=`<div class="card"><div class="row between"><h3>التفصيل حسب</h3><select data-sel="grp" aria-label="التفصيل" style="width:auto">${GR.map(([k,l])=>`<option value="${k}" ${k===S.grp?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="tablewrap"><table><tr><th>${GR.find(x=>x[0]===S.grp)[1]}</th><th>الصرف</th><th>حصته</th><th>${OBJ[m.obj].cnp}</th><th>${OBJ[m.obj].cost}</th><th>ROAS</th><th>القرار</th></tr>${G.map(g=>{const k2=kp(g.rows,m),lab=S.grp==='platform'?(PLNAME[g.name]||g.name):S.grp==='phase'?(g.name==='scale'?'اسكيل':'تيست'):g.name;return `<tr><td>${esc(lab)}</td><td class="num">${money(g.a.spend)}</td><td style="min-width:90px"><div class="meter"><i style="width:${Math.max(2,g.a.spend/tot*100)}%"></i></div></td><td class="num">${nf(Math.round(g.cv*10)/10)}</td><td class="num">${k2.cost?money(k2.cost):'—'}</td><td class="num">${k2.roas?nf(r2(k2.roas))+'x':'—'}</td><td>${pill(g.cls,g.v)}</td></tr>`}).join('')}</table></div>${S.grp!=='name'&&G.length===1&&G[0].name==='(غير محدد)'?'<p class="muted small">مفيش بيانات للتفصيل ده. اكتبه وانت بتسجّل النتيجة.</p>':''}</div>`;
  return h;
}

/* ---------- actual results ---------- */
function viewEntries(){
  const m=model(),c=cur(),o=OBJ[m.obj],names=[...new Set(S.entries.map(e=>e.name).filter(Boolean))],P=ARR(curBrand().products),cms=CM().filter(x=>x.type!=='ratio'),convF=m.obj==='leads'?'leads':m.obj==='messages'?'messages':'sales';
  const dl=(id,k)=>`<datalist id="${id}">${[...new Set(S.entries.map(e=>e[k]).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;
  let h=`<div class="card"><h2>النتايج الفعلية</h2><p class="muted small">سجّل أرقام كل حملة (يوم أو فترة). لو عندك أكتر من مجموعة أو إعلان أو منتج، سجّل كل واحد في سطر لوحده.</p>
   <div class="grid kp">${fld('e_date','التاريخ',today(),{type:'date'})}${fld('e_name','اسم الحملة',null,{list:'enames',ph:'مثال: تيست - فيديو UGC'})}${dl('enames','name')}${fld('e_adset','المجموعة (اختياري)',null,{list:'esets'})}${dl('esets','adset')}${fld('e_ad','الإعلان (اختياري)',null,{list:'eads'})}${dl('eads','ad')}${P.length?sel('e_product','المنتج (اختياري)',[['','—'],...P.map(p=>[p.name,p.name])],''):fld('e_product','المنتج (اختياري)',null,{list:'eprods'})}${dl('eprods','product')}${sel('e_phase','المرحلة',[['test','تيست'],['scale','اسكيل']],'test')}${sel('e_plat','المنصة',Object.entries(PLNAME),'meta')}</div>
   <div class="grid kp">${fld('e_spend',`الصرف (${c})`,null,{type:'number'})}${fld('e_impressions','الظهور',null,{type:'number'})}${fld('e_clicks','النقرات',null,{type:'number'})}${fld('e_'+convF,o.cnp,null,{type:'number'})}${fld('e_revenue','الإيراد (اختياري)',null,{type:'number'})}${cms.map(x=>fld('e_cm_'+x.id,x.name+(x.unit?` (${x.unit})`:''),null,{type:'number'})).join('')}</div>
   <div class="row"><button class="btn primary" data-act="addentry">+ سجّل النتيجة</button></div></div>`;
  h+=metricsCard(m);
  if(!S.entries.length)return h+'<div class="card empty"><p class="muted">مفيش نتايج مسجلة لسه.</p></div>';
  h+=`<div class="card"><h3>السجل (${S.entries.length})</h3><div class="tablewrap"><table><tr><th>التاريخ</th><th>الحملة</th><th>المجموعة</th><th>الإعلان</th><th>المنتج</th><th>الصرف</th><th>${o.cnp}</th><th>التكلفة</th><th>ROAS</th><th></th></tr>${[...sortedEntries()].reverse().map(e=>{const a=agg([e]),cv=convOf(a,m.obj),k=kp([e],m);return `<tr><td>${esc(e.date)}</td><td>${esc(e.name)}</td><td>${esc(e.adset||'')}</td><td>${esc(e.ad||'')}</td><td>${esc(e.product||'')}</td><td class="num">${money(a.spend)}</td><td class="num">${nf(cv)}</td><td class="num">${k.cost?money(k.cost):'—'}</td><td class="num">${k.roas?nf(r2(k.roas))+'x':'—'}</td><td><button class="btn sm danger" data-act="delentry" data-id="${esc(e.id)}">${S.confirm==='ent:'+e.id?'تأكيد؟':'حذف'}</button></td></tr>`}).join('')}</table></div></div>`;
  return h;
}
function metricsCard(m){
  const cms=CM(),ty=S.inp.mt_type||'manual';
  const fo=[...BASEF,...cms.filter(x=>x.type!=='ratio').map(x=>['cm:'+x.id,x.name])];
  return `<div class="card"><h3>مؤشراتي المخصصة</h3><p class="muted small">ضيف أي مؤشر يهمك (مثلاً: رسائل واتساب، متابعين جداد، معدل الرد) وتظهر في حقول التسجيل وعلى لوحة القيادة. نوع "معادلة" بيحسب نسبة من رقمين تلقائيًا.</p>
   ${cms.length?`<div class="tablewrap"><table><tr><th>المؤشر</th><th>النوع</th><th>الهدف</th><th></th></tr>${cms.map(x=>`<tr><td>${esc(x.name)}${x.unit?` (${esc(x.unit)})`:''}</td><td>${x.type==='ratio'?`معادلة: ${esc((fo.find(f=>f[0]===x.num)||[0,x.num])[1])} ÷ ${esc((fo.find(f=>f[0]===x.den)||[0,x.den])[1])}${num(x.mult)&&num(x.mult)!==1?' × '+nf(num(x.mult)):''}`:'يدوي ('+(x.agg==='avg'?'متوسط':x.agg==='last'?'آخر قيمة':'مجموع')+')'}</td><td class="num">${x.target!=null&&x.target!==''?nf(num(x.target)):'—'}</td><td><button class="btn sm danger" data-act="delmetric" data-id="${esc(x.id)}">${S.confirm==='mt:'+x.id?'تأكيد؟':'حذف'}</button></td></tr>`).join('')}</table></div>`:''}
   <details ${cms.length&&!Object.keys(S.inp).some(k=>k.startsWith('mt_'))?'':'open'}><summary>+ مؤشر جديد</summary><div class="grid kp">${fld('mt_name','اسم المؤشر',null)}${sel('mt_type','النوع',[['manual','يدوي (أسجّله)'],['ratio','معادلة (نسبة بين رقمين)']],ty)}${fld('mt_unit','الوحدة (اختياري)',null,{ph:'% أو جنيه'})}${ty==='ratio'?sel('mt_num','البسط',fo,S.inp.mt_num||'spend')+sel('mt_den','المقام',fo,S.inp.mt_den||'clicks')+fld('mt_mult','× مضاعف',1,{type:'number',hint:'100 للنسبة المئوية'}):sel('mt_agg','التجميع',[['sum','مجموع'],['avg','متوسط'],['last','آخر قيمة']],'sum')}${sel('mt_dir','الأفضل',[['up','الأعلى أحسن'],['down','الأقل أحسن'],['none','محايد']],'up')}${fld('mt_target','هدف (اختياري)',null,{type:'number'})}</div><div class="row"><button class="btn" data-act="addmetric">+ ضيف المؤشر</button></div></details></div>`;
}
