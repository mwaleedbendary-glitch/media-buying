
/* ---------- local mode ---------- */
const LKEY='brand-desk-v3-local',LSEED='brand-desk-v3-seeded';
function makeLocalDb(){
  let store=new Map();const ls=[];
  try{const raw=localStorage.getItem(LKEY);if(raw)store=new Map(JSON.parse(raw))}catch(e){}
  const cl=x=>JSON.parse(JSON.stringify(x)),par=p=>p.split('/').slice(0,-1).join('/');
  const persist=()=>{try{localStorage.setItem(LKEY,JSON.stringify([...store]))}catch(e){}};
  const dsnap=p=>({id:p.split('/').pop(),exists:store.has(p),data:()=>store.has(p)?cl(store.get(p)):undefined,metadata:{fromCache:false}});
  const qsnap=p=>{const docs=[...store.keys()].filter(k=>par(k)===p).map(dsnap);return {docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}}};
  const fire=()=>{persist();ls.slice().forEach(l=>l.cb(l.t==='d'?dsnap(l.p):qsnap(l.p)))};
  const merge=(a,b)=>{for(const k in b){const v=b[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],v);else a[k]=cl(v)}return a};
  const listen=(t,p,cb)=>{const l={t,p,cb};ls.push(l);setTimeout(()=>cb(t==='d'?dsnap(p):qsnap(p)),0);return()=>{const i=ls.indexOf(l);if(i>=0)ls.splice(i,1)}};
  const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>dsnap(p),set:async d=>{store.set(p,cl(d));fire()},update:async d=>{store.set(p,merge(store.get(p)||{},d));fire()},delete:async()=>{store.delete(p);fire()},onSnapshot:cb=>listen('d',p,cb),collection:c=>col(p+'/'+c)});
  const col=p=>({path:p,doc:id=>doc(p+'/'+(id||Math.random().toString(36).slice(2,12))),onSnapshot:cb=>listen('c',p,cb)});
  return {db:{doc,collection:col},store,fire};
}
function dlFallback(name,data){
  const type=/\.html$/.test(name)?'text/html':/\.csv$/.test(name)?'text/csv':'application/json';
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},800);
}
