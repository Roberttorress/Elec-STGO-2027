/* F. Gestorías en condiciones difíciles · G. Varios usuarios · H. Vista maestra · seguridad XSS · rendimiento */
const {chromium,rec,mk,shot,asUser,noOverflow}=require('./lib');
(async()=>{const b=await chromium.launch();const F='F gestorías';
 /* sin permiso de GPS */
 {const {ctx,p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00',ctx:{permissions:[]}});await asUser(p,'c31','Gestora Laura');
  await p.click('#fab');await p.waitForTimeout(1800);const t=await p.evaluate(()=>document.getElementById('cqloc').textContent);
  rec(F,'sin permiso de GPS avisa y ofrece marcar en mapa',/Sin ubicación|Buscando/.test(t)&&/Marcar en mapa/.test(t),t);await shot(p,'F1_singps');
  await p.click('#cl_map');await p.waitForTimeout(500);rec(F,'modo elegir punto en mapa',await p.isVisible('#pick'));await p.evaluate(()=>{const x=SECS.find(s=>s.s===1595);const R=x.rings[0];view.lon=R.reduce((a,q)=>a+q[0],0)/R.length;view.lat=R.reduce((a,q)=>a+q[1],0)/R.length;view.z=17;reqDraw()});await p.waitForTimeout(300);await shot(p,'F2_pick');
  await p.click('#pk_ok');await p.waitForTimeout(400);rec(F,'punto marcado da sección y colonia',await p.evaluate(()=>/Secc\./.test(document.getElementById('cqloc').textContent)&&!!document.getElementById('c_col')));
  await p.click('#mbox [data-cat=Basura]');await p.fill('#c_txt','No pasa el camión');await p.click('#c_s');await p.waitForTimeout(500);
  {const o=await p.evaluate(()=>{const c=S.caps[S.caps.length-1];return {g:c.gsrc,lon:c.lon,sec:c.sec,by:c.by,t:c.t}});rec(F,'se guarda con ubicación del mapa',o.g==='mapa'&&o.lon&&o.sec&&o.by==='Gestora Laura',JSON.stringify(o))}
  /* sin categoría / sin detalle */
  await p.click('#fab');await p.waitForTimeout(600);await p.click('#c_s');await p.waitForTimeout(300);rec(F,'no deja guardar sin tipo',await p.evaluate(()=>getComputedStyle(document.getElementById('modal')).display!=='none'));
  await p.click('#mbox [data-cat=Agua]');await p.click('#c_s');await p.waitForTimeout(300);rec(F,'no deja guardar sin detalle ni nombre',await p.evaluate(()=>getComputedStyle(document.getElementById('modal')).display!=='none'));
  /* teléfono sin permiso */
  await p.fill('#c_txt','Fuga');await p.fill('#c_tel','8112223333');p._dlg=[];await p.click('#c_s');await p.waitForTimeout(500);
  rec(F,'teléfono sin permiso: pregunta y no lo guarda',await p.evaluate(()=>{const c=S.caps[S.caps.length-1];return c.t==='Fuga'&&!c.tel})&&(p._dlg||[]).length>0,(p._dlg||[]).join('|'));
  /* sin internet */
  await ctx.setOffline(true);await p.click('#fab');await p.waitForTimeout(600);await p.click('#mbox [data-cat=Salud]');await p.fill('#c_txt','Silla de ruedas');await p.click('#c_s');await p.waitForTimeout(500);
  rec(F,'sin internet se guarda igual',await p.evaluate(()=>S.caps[S.caps.length-1].cat==='Salud'));await ctx.setOffline(false);
  rec(F,'sin errores',!p._errs.length,p._errs.join(' | '));await ctx.close()}
 /* hoja de Drive: cola sin señal y envío al volver */
 const D='F hoja Drive';{const {ctx,p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00'});let posts=[],fail=false;
  await ctx.route('https://script.google.com/**',async r=>{if(fail)return r.abort();posts.push(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{"ok":true}'})});
  await asUser(p,'c2');await p.evaluate(()=>{S.prefs.gs={url:'https://script.google.com/macros/s/X/exec',tok:'k'};save(true)});await p.waitForTimeout(2500);
  rec(D,'demo y pruebas no se mandan',posts.every(x=>x.rows.every(r=>!/^G-demo/.test(r[0]))));
  fail=true;await p.evaluate(()=>{S.caps.push({id:'c'+Date.now(),k:'Petición',cat:'Agua',t:'Sin señal 1',st:'pend',ts:Date.now(),sec:1595,lon:-100.34,lat:25.71,by:'X'});save(true)});await p.waitForTimeout(2500);
  rec(D,'sin señal queda pendiente por enviar',await p.evaluate(()=>gsPending().rows.length>=1));
  fail=false;await p.evaluate(()=>gsFlush());await p.waitForTimeout(1500);rec(D,'al volver la señal se manda',posts.some(x=>x.rows.some(r=>r[14]==='Sin señal 1'))&&await p.evaluate(()=>gsPending().rows.length===0));
  await ctx.unroute('https://script.google.com/**');await ctx.route('https://script.google.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{"ok":false,"err":"token"}'}));
  await p.evaluate(()=>{S.caps.push({id:'c'+Date.now(),k:'Petición',cat:'Agua',t:'clave mala',st:'pend',ts:Date.now(),by:'X'});save(true)});await p.waitForTimeout(2500);
  await p.evaluate(()=>{tab='mas';render();document.querySelectorAll('details.mgroup').forEach(d=>d.open=true)});rec(D,'clave incorrecta se avisa en Más',await p.evaluate(()=>/clave no coincide/i.test(document.getElementById('gsst').textContent)),await p.evaluate(()=>document.getElementById('gsst').textContent));
  rec(D,'sin errores',!p._errs.length,p._errs.join(' | '));await ctx.close()}
 /* G. varios usuarios en un teléfono */
 const G='G multiusuario';{const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00',ctx:{geolocation:{latitude:25.7105,longitude:-100.3395,accuracy:9},permissions:['geolocation']}});
  await asUser(p,'c31','Gestora Laura');await p.click('#fab');await p.waitForTimeout(900);await p.click('#mbox [data-cat=Parques]');await p.fill('#c_txt','Juegos rotos');await p.click('#c_s');await p.waitForTimeout(400);
  await asUser(p,'c2','Héctor Del Real');const id=await p.evaluate(()=>S.caps[S.caps.length-1].id);await p.evaluate(id=>openPet(S.caps.find(k=>k.id===id)),id);await p.waitForTimeout(300);await p.click('#sgnext');await p.waitForTimeout(300);
  {const o=await p.evaluate(id=>{const c=S.caps.find(k=>k.id===id);return {by:c.by,resp:c.resp,t:c.t}},id);rec(G,'recibió Laura, la atiende Héctor',o.by==='Gestora Laura'&&o.resp==='Héctor Del Real',JSON.stringify(o))}
  rec(G,'historial con nombres',await p.evaluate(id=>{const c=S.caps.find(k=>k.id===id);return c.seg.some(s=>s.by==='Héctor Del Real')},id));rec(G,'sin errores',!p._errs.length,p._errs.join(' | '))}
 /* seguridad: textos maliciosos */
 const X='Seguridad';{const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00'});await asUser(p,'c2');
  const evil='<img src=x onerror="window.__pwn=1">';await p.evaluate(e=>{window.__pwn=0;S.caps.push({id:'cx',k:'Petición',cat:'Agua',t:e,nom:e,dir:e,col:e,st:'pend',ts:Date.now(),sec:1595,lon:-100.34,lat:25.71,by:e,resp:e,seg:[{ts:Date.now(),tipo:'nota',txt:e,by:e}],tel:'8110000000',ok:true});S.fz.ev.ex={id:'ex',tp:'reu',n:e,f:'2027-04-20',hi:'10:00',lug:e,nt:e,resp:e,pub:1,est:'prog'};S.users.push({id:'ux',n:e,rol:'c31',on:true,pin:''});save(true)},evil);
  for(const t of ['cap','cal','av','mas','hoy']){await p.evaluate(t=>{tab=t;render()},t);await p.waitForTimeout(250)}
  await p.evaluate(()=>{openPet(S.caps.find(k=>k.id==='cx'))});await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelectorAll('details').forEach(d=>d.open=true)});await p.evaluate(()=>{closeModal();agView(evGet('ex'))});await p.waitForTimeout(200);await p.evaluate(()=>{closeModal();switchUser()});await p.waitForTimeout(200);await p.evaluate(()=>{closeModal();openMaestra()});await p.waitForTimeout(800);await p.evaluate(()=>{closeMaestra();openUsers()});await p.waitForTimeout(300);
  rec(X,'texto con código (XSS) no se ejecuta en gestorías, agenda, usuarios ni vista maestra',await p.evaluate(()=>window.__pwn===0));
  rec(X,'sin errores',!p._errs.length,p._errs.join(' | '))}
 /* rendimiento con muchas gestorías */
 const P='Rendimiento';{const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00'});await asUser(p,'c2');
  await p.evaluate(()=>{const C=['Agua','Alumbrado','Pavimento','Basura','Seguridad','Salud'];for(let i=0;i<1500;i++){const x=SECS[i%SECS.length],R=x.rings[0];const c=R.reduce((a,q)=>[a[0]+q[0]/R.length,a[1]+q[1]/R.length],[0,0]);S.caps.push({id:'p'+i,k:'Petición',cat:C[i%6],t:'Gestoría de carga '+i,st:['pend','gest','res'][i%3],et:['rec','pro','res'][i%3],ts:Date.now()-i*36e5,sec:x.s,lon:c[0]+(i%7)*1e-4,lat:c[1],nom:'Vecino '+i,tel:'81'+String(10000000+i),ok:true,by:'Carga',seg:[{ts:Date.now(),tipo:'nota',txt:'nota '+i,by:'Carga'}]})}save(true)});
  await p.evaluate(()=>save(true));await p.waitForTimeout(800);const size=await p.evaluate(()=>{let m=0,k='';for(let i=0;i<localStorage.length;i++){const kk=localStorage.key(i),l=localStorage.getItem(kk).length;if(l>m){m=l;k=kk}}return m});rec(P,'1,500 gestorías ocupan '+(size/1e6).toFixed(2)+' MB de ~5 MB de almacenamiento',size>0&&size<4.5e6);
  const t1=await p.evaluate(()=>{const t=performance.now();tab='cap';render();return performance.now()-t});rec(P,'lista de Gestorías con 1,500: '+t1.toFixed(0)+' ms',t1<1500);
  const t2=await p.evaluate(()=>{const t=performance.now();view.z=15;draw();return performance.now()-t});rec(P,'dibujar mapa con 1,500 globos: '+t2.toFixed(0)+' ms',t2<120);
  const t3=await p.evaluate(()=>{const t=performance.now();openMaestra();return performance.now()-t});rec(P,'abrir vista maestra: '+t3.toFixed(0)+' ms',t3<1500);
  const t4=await p.evaluate(()=>{const t=performance.now();save();return performance.now()-t});rec(P,'guardar con 1,500: '+t4.toFixed(0)+' ms',t4<300);
  rec(P,'sin errores',!p._errs.length,p._errs.join(' | '))}
 /* H. vista maestra iPad */
 const H='H vista maestra';{const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00',dev:'iPad Pro 11 landscape',q:'?maestra',wait:2500});
  rec(H,'abre directo con ?maestra',await p.evaluate(()=>!!window.MAE));const n0=await p.evaluate(()=>document.getElementById('mv').textContent.match(/(\d+)\s*gestorías pendientes/)?.[1]);
  await p.evaluate(()=>{S.caps.push({id:'mv1',k:'Petición',cat:'Agua',t:'Nueva',st:'pend',ts:Date.now(),sec:1595,lon:-100.34,lat:25.71});save(true)});await p.waitForTimeout(500);
  const n1=await p.evaluate(()=>document.getElementById('mv').textContent.match(/(\d+)\s*gestorías pendientes/)?.[1]);rec(H,'se actualiza al llegar una gestoría ('+n0+'→'+n1+')',+n1===+n0+1);
  await shot(p,'H1_maestra');rec(H,'sin errores',!p._errs.length,p._errs.join(' | '))}
 await b.close()})();
