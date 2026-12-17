const {chromium,ROOT,rec,mk,asUser}=require('./lib.js');const fs=require('fs');
const S_='Resúmenes en PDF';
(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-20T19:00:00-06:00',dev:'iPhone 15 Pro Max'});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await asUser(p,'c1');
 /* datos de la semana */
 await p.evaluate(()=>{const now=Date.now();for(let i=0;i<40;i++)S.tally.push({r:['fav','fav','ind','con','na'][i%5],ts:now-(i%7)*864e5,lon:null,lat:null});
  DAYS.filter(d=>d.fecha<=todayIso()).slice(-4).forEach(d=>S.days[dk(d)]={done:true,at:new Date(d.fecha+'T12:00:00').getTime()});save(true)});
 await p.evaluate(()=>{tab='mas';render()});await p.waitForTimeout(400);
 rec(S_,'El candidato ve la tarjeta de resúmenes en Más',await p.evaluate(()=>!!panel.querySelector('.rescard [data-resu=dia]')));
 await p.evaluate(()=>{tab='av';render()});await p.waitForTimeout(400);
 rec(S_,'También en Avance',await p.evaluate(()=>!!panel.querySelector('.rescard')));
 for(const m of ['dia','sem']){
  const r=await p.evaluate(m=>{window._sf=null;const o=shareFile;shareFile=(n,d,t)=>{window._sf={n,len:d.length,t,head:String.fromCharCode(...d.slice(0,8))}};const D=resDatos(m);const pg=resPaginas(D);
   window._pgs=pg.map(c=>c.toDataURL('image/jpeg',0.8));resumenPDF(m);shareFile=o;return {sf:window._sf,pages:pg.length,D:{rec:D.rec,pu:D.pu,ges:{n:D.ges.nuevas,a:D.ges.abiertas}}}},m);
  rec(S_,'PDF '+m+' se genera ('+r.pages+' páginas)',r.sf&&r.sf.head.startsWith('%PDF')&&r.sf.t==='application/pdf'&&r.pages>=1,JSON.stringify(r).slice(0,300));
  const imgs=await p.evaluate(()=>window._pgs);imgs.forEach((d,i)=>fs.writeFileSync(ROOT+'/sim/shots/RES_'+m+'_'+i+'.jpg',Buffer.from(d.split(',')[1],'base64')));
  const pdf=await p.evaluate(m=>{const o=shareFile;let out;shareFile=(n,d)=>{out=Array.from(d)};resumenPDF(m);shareFile=o;return out},m);fs.writeFileSync(ROOT+'/sim/shots/RES_'+m+'.pdf',Buffer.from(pdf));
 }
 await asUser(p,'c31');await p.evaluate(()=>{tab='mas';render()});await p.waitForTimeout(300);
 rec(S_,'Gestoría no ve los resúmenes',await p.evaluate(()=>!panel.querySelector('.rescard')&&resumenPDF('dia')===undefined));
 await b.close()})();
