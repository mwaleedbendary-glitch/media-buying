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
const num=v=>(v===''||v==null||isNaN(+v))?null:+v;
const r2=x=>x==null||isNaN(x)?null:Math.round(x*100)/100;
const money=x=>x==null||isNaN(x)?'—':cmpn(Math.round(x));
const ERR={not_granted:'لازم توافق إن الأداة تستخدم Claude من حسابك.',rate_limited:'الطلبات كترت أو وصلت لحد الاستخدام. استنى شوية وجرّب تاني.',invalid_json:'الرد جه بشكل مش مفهوم. جرّب تاني.'};
const INDUSTRIES=['مطاعم وكافيهات','موضة وملابس','تجميل وعناية','عقارات','تعليم وكورسات','صحة وعيادات','تجارة إلكترونية','خدمات B2B','سياحة وسفر','تكنولوجيا وSaaS','سيارات','أغذية ومشروبات','لياقة وجيم'];
/* [CPM بالدولار, CTR %, نقرة>بيع %, نقرة>ليد %] افتراضات عامة للسوق، مش بيانات حية */
const FCP_DEF=[3.5,1.2,2,10];
const FCP={'مطاعم وكافيهات':[2.5,1.6,3,12],'موضة وملابس':[4,1.3,1.8,8],'تجميل وعناية':[4,1.2,1.8,9],'عقارات':[5,.9,.3,4],'تعليم وكورسات':[3.5,1.1,1,8],'صحة وعيادات':[4,1,1,10],'تجارة إلكترونية':[4,1.1,1.5,8],'خدمات B2B':[8,.6,.5,5],'سياحة وسفر':[4.5,1,.8,6],'تكنولوجيا وSaaS':[7,.7,.8,6],'سيارات':[5,.8,.2,3],'أغذية ومشروبات':[3,1.3,2.2,10],'لياقة وجيم':[3.5,1.2,1.5,9]};
const FCPL=[['meta','ميتا (فيسبوك / إنستجرام)',1,1,1],['tiktok','تيك توك',.6,.8,.6],['youtube','يوتيوب',.8,.5,.7],['linkedin','لينكدإن',6,.5,.8]];
const PLNAME={meta:'ميتا',tiktok:'تيك توك',youtube:'يوتيوب',linkedin:'لينكدإن',google:'جوجل',snapchat:'سناب',other:'تانية'};
/* آخر سعر دولار معروف (تقريبي) — الصفحة مش بتقدر تسحب سعر حي */
const FXDEF={'جنيه':[55.9,'البنك الأهلي، 26 أكتوبر 2026'],'ريال':[3.75,'سعر ثابت'],'درهم':[3.67,'سعر ثابت'],'دينار':[0.31,'تقريبي'],'يورو':[0.95,'تقريبي']};
const CURRENCIES=[['جنيه','جنيه مصري (EGP)'],['دولار','دولار أمريكي (USD)'],['ريال','ريال سعودي (SAR)'],['درهم','درهم إماراتي (AED)'],['دينار','دينار كويتي / أردني'],['يورو','يورو (EUR)']];
const OBJ={sales:{cn:'طلب',cnp:'طلبات',cost:'تكلفة الطلب',lab:'مبيعات / طلبات'},leads:{cn:'ليد',cnp:'ليدز',cost:'تكلفة الليد',lab:'ليدز (عملاء محتملين)'},messages:{cn:'رسالة',cnp:'رسائل',cost:'تكلفة الرسالة',lab:'رسائل / محادثات'}};
const convOf=(a,obj)=>obj==='leads'?a.leads:obj==='messages'?a.msgs:a.sales;
const BASEF=[['spend','الصرف'],['impressions','الظهور'],['clicks','النقرات'],['leads','الليدز'],['messages','الرسائل'],['sales','الطلبات'],['revenue','الإيراد']];
const FCSC=[['متحفظ',1.25,.8,.8,'warn'],['أساسي',1,1,1,'info'],['متفائل',.85,1.2,1.2,'good']];

const S={brands:[],entries:[],comps:[],brandId:null,tab:'dash',mode:'',busy:null,err:'',notice:'',loaded:false,nodb:false,slow:false,pending:false,forceRender:false,confirm:null,hasSample:true,inp:{},local:false,range:'7',cmp:true,grp:'name',msel:'spend'};
let LOCAL=null,db=null,sample=null,downloads=null,unsubs=[];
const curBrand=()=>S.brands.find(b=>b.id===S.brandId)||null;
const cur=()=>(curBrand()||{}).currency||'جنيه';
const sortedEntries=()=>[...S.entries].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.createdAt||0)-(b.createdAt||0));

/* ---------- form helpers ---------- */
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
const pill=(c,t)=>`<span class="pill ${c}">${esc(t)}</span>`;
const kpi=(l,v,s)=>`<div class="kpi"><span class="muted small">${esc(l)}</span><b>${v}</b>${s?`<span class="muted small">${s}</span>`:''}</div>`;

/* ---------- charts ---------- */
function lineChart(pts,label){
  const v=pts.filter(p=>p.v!=null);
  if(v.length<2)return `<p class="muted small">محتاج نقطتين على الأقل فيهم رقم "${esc(label)}" عشان يتعمل الرسم.</p>`;
  const W=640,H=220,P={l:52,r:16,t:16,b:36};
  const mn=Math.min(...v.map(p=>p.v)),mx=Math.max(...v.map(p=>p.v)),rg=(mx-mn)||1;
  const X=i=>P.l+(i*(W-P.l-P.r))/(pts.length-1),Y=y=>P.t+(1-(y-mn)/rg)*(H-P.t-P.b);
  const gl=[0,.5,1].map(t=>{const y=P.t+t*(H-P.t-P.b);return `<line class="gl" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text x="${P.l-6}" y="${y+4}" text-anchor="end">${cmpn(Math.round((mx-t*rg)*100)/100)}</text>`}).join('');
  const path=pts.map((p,i)=>p.v==null?null:`${X(i)},${Y(p.v)}`).filter(Boolean).join(' ');
  const dots=pts.map((p,i)=>p.v==null?'':`<circle class="dot" cx="${X(i)}" cy="${Y(p.v)}" r="4"/>`).join('');
  const xl=pts.map((p,i)=>`<text x="${X(i)}" y="${H-12}" text-anchor="middle">${esc((p.label||'').slice(0,12))}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="تطور ${esc(label)}">${gl}<polyline class="ln" points="${path}"/>${dots}${xl}</svg>`;
}
const go=()=>{S.forceRender=true;render()};
