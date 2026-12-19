
/* ---------- analytics charts ---------- */
const COL=['var(--accent)','var(--warn)','var(--info)','var(--good)','var(--bad)'];
function spark(v,col){
  v=v.map(x=>x==null?null:+x);const f=v.filter(x=>x!=null);if(f.length<2)return '<span></span>';
  const w=96,h=28,mn=Math.min(...f),mx=Math.max(...f),rg=mx-mn||1;
  const pts=v.map((y,i)=>y==null?null:[1+i*(w-2)/(v.length-1),h-3-(y-mn)/rg*(h-6)]).filter(Boolean);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline fill="none" stroke="${col||'var(--accent)'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/></svg>`;
}
function multiLine(labels,series,fmt){
  fmt=fmt||(x=>cmpn(Math.round(x*100)/100));
  const all=series.flatMap(s=>s.vals).filter(x=>x!=null);
  if(labels.length<2||all.length<2)return '<p class="muted small">محتاج بيانات يومين على الأقل عشان الرسم يظهر.</p>';
  const W=640,H=230,L=56,R=12,T=10,B=26,mn=Math.min(0,...all),mx=Math.max(...all),rg=(mx-mn)||1,n=labels.length;
  const X=i=>L+i*(W-L-R)/(n-1),Y=v=>T+(H-T-B)*(1-(v-mn)/rg);
  let g='';for(let i=0;i<=4;i++){const v=mn+rg*i/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmt(v)}</text>`}
  const step=Math.max(1,Math.ceil(n/7));let xl='';for(let i=0;i<n;i+=step)xl+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(labels[i])}</text>`;
  const lines=series.map((s,k)=>{const c=s.color||COL[k%5],pts=[];s.vals.forEach((v,i)=>{if(v!=null)pts.push([X(i),Y(v)])});
    return (pts.length>1?`<polyline fill="none" stroke="${c}" stroke-width="${s.dash?1.6:2.4}" ${s.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/>`:'')+(s.dash?'':pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${c}"/>`).join(''))}).join('');
  const leg=`<div class="legend">${series.map((s,k)=>`<span><i style="background:${s.color||COL[k%5]}"></i>${esc(s.name)}</span>`).join('')}</div>`;
  return `${leg}<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="رسم بياني">${g}${xl}${lines}</svg>`;
}
function hbars(items,fmt){
  const mx=Math.max(...items.map(i=>Math.abs(i.v||0)),1e-9);
  return items.map(i=>`<div class="hb"><span title="${esc(i.label)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(i.label)}</span><div class="meter"><i style="width:${Math.max(2,Math.abs(i.v||0)/mx*100)}%;${i.color?`background:${i.color}`:''}"></i></div><b class="num">${fmt?fmt(i.v):nf(i.v)}</b></div>`).join('');
}
function funnelChart(steps){
  const mx=steps[0].v||1;
  return steps.map((s,i)=>`<div class="hb" style="grid-template-columns:minmax(70px,24%) 1fr auto"><span>${esc(s.l)}</span><div class="meter" style="height:16px"><i style="width:${Math.max(2,s.v/mx*100)}%"></i></div><b class="num">${cmpn(Math.round(s.v))}${i?` <span class="muted small">(${nf(r2(steps[i-1].v?s.v/steps[i-1].v*100:0))}%)</span>`:''}</b></div>`).join('');
}
