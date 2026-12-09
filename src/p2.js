<div id="app" class="wrap" dir="rtl" lang="ar"></div>
<script>
(function(){
document.documentElement.dir='rtl';document.documentElement.lang='ar';
const app=document.getElementById('app');
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ARR=x=>Array.isArray(x)?x:(x==null||x===''?[]:[x]);
const STR=x=>x==null?'':(typeof x==='string'?x:(typeof x==='object'?Object.values(x).map(STR).join(' - '):String(x)));
const today=()=>new Date().toISOString().slice(0,10);
const nf=n=>n==null||isNaN(n)?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const nfc=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1});
const cmpn=n=>n==null||isNaN(n)?'—':(Math.abs(n)>=10000?nfc.format(n):nf(n));
const lines=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const num=v=>(v===''||v==null||isNaN(+v))?null:+v;
const div=(a,b,m)=>(a==null||b==null||b===0)?null:a/b*(m||1);

const PLAT=[['facebook','فيسبوك'],['instagram','إنستجرام'],['tiktok','تيك توك'],['youtube','يوتيوب'],['linkedin','لينكدإن'],['x','X (تويتر)'],['other','منصة / رابط تاني']];
const INDUSTRIES=['مطاعم وكافيهات','موضة وملابس','تجميل وعناية','عقارات','تعليم وكورسات','صحة وعيادات','تجارة إلكترونية','خدمات B2B','سياحة وسفر','تكنولوجيا وSaaS','سيارات','أغذية ومشروبات','لياقة وجيم'];
const ERR={not_granted:'لازم توافق إن الأداة تستخدم Claude من حسابك.',rate_limited:'الطلبات كترت أو وصلت لحد الاستخدام. استنى شوية وجرّب تاني.',invalid_json:'الرد رجع ناقص أو بصيغة مش مقروءة. اضغط تاني.',upstream_error:'حصلت مشكلة اتصال. جرّب تاني.',refused:'Claude رفض الطلب بالمدخلات دي. عدّلها وجرّب.',sampling_disabled:'Claude مش متاح على الحساب ده.',prompt_too_large:'البيانات كبيرة زيادة. قلّل النصوص الملصوقة.',session_expired:'الجلسة خلصت. سجّل دخول تاني.',images_unavailable:'رفع الصور مش متاح هنا.',image_rejected:'الصورة مش مقبولة. جرّب صورة تانية.',cancelled:''};

const S={brands:[],snaps:[],comps:[],tasks:[],camps:[],brandId:null,tab:'dash',sub:'core',tsub:'adcopy',snapId:null,
 editSnap:null,editComp:null,editCamp:null,mode:'',busy:null,stream:'',err:'',notice:'',loaded:false,nodb:false,slow:false,
 cmpBase:null,metric:'d.followers',pending:false,forceRender:false,confirm:null,hasSample:true,canImg:false,inp:{},shotBusy:false,local:false};
let LOCAL=null;
let db=null,sample=null,downloads=null,unsubs=[];

const curBrand=()=>S.brands.find(b=>b.id===S.brandId)||null;
const sortedSnaps=()=>[...S.snaps].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.createdAt||0)-(b.createdAt||0));
const snapById=id=>S.snaps.find(s=>s.id===id)||null;
const prevOf=s=>{const l=sortedSnaps();const i=l.findIndex(x=>x.id===(s&&s.id));return i>0?l[i-1]:null};
const cur=()=>(curBrand()||{}).currency||'جنيه';

/* ---------- metrics ---------- */
function calc(o){
  const sp=num(o.spend),im=num(o.impressions),cl=num(o.clicks),ld=num(o.leads),sl=num(o.sales),rv=num(o.revenue);
  return {ctr:div(cl,im,100),cpc:div(sp,cl),cpm:div(sp,im,1000),cpl:div(sp,ld),cpa:div(sp,sl),roas:div(rv,sp),conv:div(sl,ld,100),aov:div(rv,sl)};
}
const sumF=s=>{const v=PLAT.slice(0,6).map(([k])=>num((s.followers||{})[k])).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0):null};
const METRICS=[
 {k:'d.followers',l:'إجمالي المتابعين',fn:sumF},
 {k:'eng',l:'نسبة التفاعل',f:'pct'},{k:'reach',l:'الوصول'},{k:'impressions',l:'مرات الظهور'},{k:'clicks',l:'النقرات'},
 {k:'visits',l:'زيارات الموقع'},{k:'leads',l:'ليدز / رسائل'},{k:'sales',l:'طلبات / مبيعات'},{k:'revenue',l:'الإيراد',f:'money'},
 {k:'spend',l:'الصرف الإعلاني',f:'money',neutral:1},{k:'posts',l:'عدد البوستات',neutral:1},
 {k:'d.ctr',l:'CTR',f:'pct',fn:s=>calc(s).ctr},{k:'d.cpc',l:'CPC',f:'money',inv:1,fn:s=>calc(s).cpc},
 {k:'d.cpm',l:'CPM',f:'money',inv:1,fn:s=>calc(s).cpm},{k:'d.cpl',l:'تكلفة الليد CPL',f:'money',inv:1,fn:s=>calc(s).cpl},
 {k:'d.cpa',l:'تكلفة الطلب CPA',f:'money',inv:1,fn:s=>calc(s).cpa},{k:'d.roas',l:'ROAS',f:'x',fn:s=>calc(s).roas},
 {k:'d.conv',l:'تحويل ليد لبيع',f:'pct',fn:s=>calc(s).conv},{k:'d.aov',l:'متوسط قيمة الطلب',f:'money',fn:s=>calc(s).aov},
 ...PLAT.slice(0,6).map(([k,l])=>({k:'f.'+k,l:'متابعين '+l}))
];
const MM={};METRICS.forEach(m=>MM[m.k]=m);
function getM(s,k){
  if(!s)return null;const m=MM[k];
  if(m&&m.fn){const v=m.fn(s);return v==null||!isFinite(v)?null:v}
  return k.startsWith('f.')?num((s.followers||{})[k.slice(2)]):num(s[k]);
}
function fmtV(m,v){
  if(v==null)return '—';
  if(m.f==='pct')return nf(v)+'%';if(m.f==='x')return nf(v)+'x';
  if(m.f==='money')return cmpn(v)+' '+cur();return cmpn(v);
}
const pct=(c,p)=>(c==null||p==null||p===0)?null:((c-p)/Math.abs(p))*100;
function delta(c,p,m){
  const d=pct(c,p);if(d==null)return '<span class="flatc">—</span>';
  let cl=d>=0?'up':'down';if(m&&m.inv)cl=d>=0?'down':'up';if(m&&m.neutral)cl='flatc';
  return `<span class="${cl}">${d>=0?'▲':'▼'} ${nf(Math.abs(d))}%</span>`;
}

/* ---------- small renderers ---------- */
function md(t){
  const L=esc(t).split('\n');let out='',list=null,tbl=[];
  const inl=s=>s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');
  const fl=()=>{if(list){out+=`</${list}>`;list=null}};
  const ft=()=>{if(!tbl.length)return;const rows=tbl.filter(r=>!/^\|?\s*:?-{2,}/.test(r.trim()));
    const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>inl(c.trim()));
    let h='<div class="tablewrap"><table>';rows.forEach((r,i)=>{const c=cells(r);h+='<tr>'+c.map(x=>i?`<td>${x}</td>`:`<th>${x}</th>`).join('')+'</tr>'});
    out+=h+'</table></div>';tbl=[]};
  for(const raw of L){const l=raw.trimEnd();
    if(/^\s*\|/.test(l)){fl();tbl.push(l);continue}else ft();
    let m;
    if((m=l.match(/^(#{1,4})\s+(.*)/))){fl();const n=Math.min(m[1].length+1,4);out+=`<h${n}>${inl(m[2])}</h${n}>`}
    else if((m=l.match(/^\s*[-*•]\s+(.*)/))){if(list!=='ul'){fl();out+='<ul>';list='ul'}out+=`<li>${inl(m[1])}</li>`}
    else if((m=l.match(/^\s*\d+[.)]\s+(.*)/))){if(list!=='ol'){fl();out+='<ol>';list='ol'}out+=`<li>${inl(m[1])}</li>`}
    else if(!l.trim()){fl()}else{fl();out+=`<p>${inl(l)}</p>`}
  }
  fl();ft();return out;
}
function fld(id,label,val,o){o=o||{};
  const v=esc(S.inp[id]!==undefined?S.inp[id]:(val==null?'':val));
  const ctl=o.area?`<textarea id="${id}" placeholder="${esc(o.ph||'')}">${v}</textarea>`
   :`<input id="${id}" type="${o.type||'text'}" value="${v}" placeholder="${esc(o.ph||'')}" ${o.list?`list="${o.list}"`:''} ${o.type==='number'?'inputmode="decimal" step="any"':''} ${o.type==='url'?'dir="ltr"':''}>`;
  return `<label class="f" for="${id}">${esc(label)}${o.hint?`<span class="hint">${esc(o.hint)}</span>`:''}${ctl}</label>`;
}
function sel(id,label,opts,def){
  const v=S.inp[id]!==undefined?S.inp[id]:def;
  return `<label class="f" for="${id}">${esc(label)}<select id="${id}">${opts.map(o=>{const a=Array.isArray(o)?o:[o,o];return `<option value="${esc(a[0])}" ${String(a[0])===String(v)?'selected':''}>${esc(a[1])}</option>`}).join('')}</select></label>`;
}
const g=id=>(($('#'+id)||{}).value||'').trim();
const gn=id=>num(g(id));
const clr=p=>{Object.keys(S.inp).forEach(k=>{if(k.startsWith(p))delete S.inp[k]})};
const itemText=i=>typeof i==='string'?i:(i&&(i.t||i.text||i.point||i.action||STR(i)))||'';
function list(a){a=ARR(a);return a.length?`<ul class="tight">${a.map(x=>`<li>${esc(itemText(x))}${x&&x.basis==='assumption'?' <span class="chip">افتراض</span>':''}</li>`).join('')}</ul>`:'<span class="muted small">—</span>'}
function pillFor(p){return ({'عالية':'bad','متوسطة':'warn','منخفضة':'good'})[p]||'info'}
function copyText(t){
  const fb=()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()};
  try{navigator.clipboard.writeText(t).catch(fb)}catch(e){fb()}
  S.notice='اتنسخ.';go();
}

/* ---------- charts ---------- */
function spark(vals){
  const v=vals.filter(x=>x!=null);if(v.length<2)return '';
  const W=100,H=30,mn=Math.min(...v),mx=Math.max(...v),rg=(mx-mn)||1;
  const pts=vals.map((x,i)=>x==null?null:[2+i*(W-4)/(vals.length-1),H-3-((x-mn)/rg)*(H-8)]).filter(Boolean);
  const l=pts[pts.length-1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(p=>p.join(',')).join(' ')}"/><circle cx="${l[0]}" cy="${l[1]}" r="2.5"/></svg>`;
}
function ring(v,label){
  v=num(v);const r=62,c=2*Math.PI*r;
  if(v==null)return `<svg class="ring" viewBox="0 0 160 160" role="img" aria-label="${esc(label)}"><circle class="bgc" cx="80" cy="80" r="${r}" fill="none" stroke-width="14"/><text x="80" y="86" text-anchor="middle" font-size="16" style="fill:var(--muted)">غير متاح</text></svg><span class="muted small ringcap">${esc(label)}</span>`;
  v=Math.max(0,Math.min(10,v));const col=v>=7?'var(--good)':v>=4?'var(--warn)':'var(--bad)';
  return `<svg class="ring" viewBox="0 0 160 160" role="img" aria-label="${esc(label)} ${v} من 10"><circle class="bgc" cx="80" cy="80" r="${r}" fill="none" stroke-width="14"/><circle cx="80" cy="80" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(v/10)*c} ${c}" transform="rotate(-90 80 80)"/><text x="80" y="88" text-anchor="middle" font-size="36" font-weight="600">${nf(v)}</text><text x="80" y="108" text-anchor="middle" font-size="12" style="fill:var(--muted)">من 10</text></svg><span class="muted small ringcap">${esc(label)}</span>`;
}
function bar10(v){v=num(v);if(v==null)return '<div class="meter"></div>';const c=v>=7?'good':v>=4?'warn':'bad';return `<div class="meter ${c}"><i style="width:${Math.max(0,Math.min(10,v))*10}%"></i></div>`}
function lineChart(pts,label){
  const v=pts.filter(p=>p.v!=null);
  if(v.length<2)return `<p class="muted small">محتاج فترتين على الأقل فيهم رقم "${esc(label)}" عشان يتعمل الرسم.</p>`;
  const W=640,H=220,P={l:52,r:16,t:16,b:36};
  const mn=Math.min(...v.map(p=>p.v)),mx=Math.max(...v.map(p=>p.v)),rg=(mx-mn)||1;
  const X=i=>P.l+(i*(W-P.l-P.r))/(pts.length-1),Y=y=>P.t+(1-(y-mn)/rg)*(H-P.t-P.b);
  const gl=[0,.5,1].map(t=>{const y=P.t+t*(H-P.t-P.b);return `<line class="gl" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text x="${P.l-6}" y="${y+4}" text-anchor="end">${cmpn(Math.round((mx-t*rg)*100)/100)}</text>`}).join('');
  const path=pts.map((p,i)=>p.v==null?null:`${X(i)},${Y(p.v)}`).filter(Boolean).join(' ');
  const dots=pts.map((p,i)=>p.v==null?'':`<circle class="dot" cx="${X(i)}" cy="${Y(p.v)}" r="4"/>`).join('');
  const xl=pts.map((p,i)=>`<text x="${X(i)}" y="${H-12}" text-anchor="middle">${esc((p.label||'').slice(0,12))}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="تطور ${esc(label)}">${gl}<polyline class="ln" points="${path}"/>${dots}${xl}</svg>`;
}
function funnel(s){
  const st=[['الوصول','reach'],['الزيارات','visits'],['الليدز','leads'],['المبيعات','sales']].map(([l,k])=>({l,v:num(s[k])})).filter(x=>x.v!=null&&x.v>0);
  if(st.length<2)return '<p class="muted small">سجّل رقمين على الأقل من (الوصول، الزيارات، الليدز، المبيعات) عشان يظهر القمع.</p>';
  const mx=Math.max(...st.map(x=>x.v));
  return `<div class="funnel">${st.map((x,i)=>{const w=Math.max(6,100*Math.log10(x.v+1)/Math.log10(mx+1));const cv=i?div(x.v,st[i-1].v,100):null;
   return `<div class="fstep"><span>${x.l}</span><div class="fbar"><i style="width:${w}%"></i></div><span class="num">${cmpn(x.v)}</span></div>${cv!=null?`<div class="fcv">↓ ${nf(cv)}% من المرحلة اللي فوقها</div>`:''}`}).join('')}</div><p class="muted small">أطوال الأعمدة بمقياس لوغاريتمي عشان الفروق الكبيرة تتشاف.</p>`;
}
const go=()=>{S.forceRender=true;render()};
