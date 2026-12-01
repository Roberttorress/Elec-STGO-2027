/* N. Pantallas: iPhone SE, iPhone grande, horizontal, modo oscuro, tablet · O. Sin internet real (service worker) */
const {chromium,devices,rec,shot,ROOT}=require('./lib');const {spawn}=require('child_process');
(async()=>{const b=await chromium.launch();const N='N pantallas';
 const confs=[['iPhone SE',{}],['iPhone 15 Pro Max',{}],['iPhone 15 Pro Max',{colorScheme:'dark'}],['iPhone 13 landscape',{}],['Galaxy S9+',{}],['iPad Mini',{}]];
 for(const [dev,o] of confs){const ctx=await b.newContext({...devices[dev],...o,timezoneId:'America/Monterrey'});await ctx.addInitScript(()=>{localStorage.setItem('stgo27_ok','1');const N=Date,T=new N('2027-04-12T10:00:00-06:00').getTime(),R=N.now();window.Date=class extends N{constructor(...a){a.length?super(...a):super(T+(N.now()-R))}static now(){return T+(N.now()-R)}}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+ROOT+'/out/site/index.html');await p.waitForTimeout(1500);
  const tag=dev+(o.colorScheme?' oscuro':'');let bad=[];
  for(const t of ['hoy','cal','dd','av','cap','mas']){await p.evaluate(t=>{tab=t;render();try{__sheet('max')}catch(e){}},t);await p.waitForTimeout(350);
   const r=await p.evaluate(()=>{const pn=document.getElementById('panel');const over=document.documentElement.scrollWidth>innerWidth+1||pn.scrollWidth>pn.clientWidth+1;
    /* textos cortados: elementos más anchos que el panel */
    const wide=[...pn.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>pn.getBoundingClientRect().right+2&&getComputedStyle(e).position!=='absolute'&&e.offsetParent&&!(function(n){for(n=n.parentElement;n&&n!==pn;n=n.parentElement){const o=getComputedStyle(n).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true}return false})(e)).slice(0,3).map(e=>e.tagName+'.'+e.className);
    const tabs=document.getElementById('tabs').getBoundingClientRect();return {over,wide,tabsVis:tabs.bottom<=innerHeight+1&&tabs.height>30}});
   if(r.over||r.wide.length)bad.push(t+': '+r.wide.join(','));if(!r.tabsVis)bad.push(t+': barra inferior fuera de pantalla')}
  rec(N,tag+' sin desbordes en las 6 pestañas',!bad.length,bad.join(' | '));
  await p.evaluate(()=>{tab='cap';render()});await p.evaluate(()=>openPet(S.caps.find(k=>k.demo)));await p.waitForTimeout(300);
  const mod=await p.evaluate(()=>{const x=document.getElementById('mclose').getBoundingClientRect();return x.top>=0&&x.bottom<=innerHeight&&x.right<=innerWidth});rec(N,tag+' botón cerrar de la ficha visible',mod);
  await shot(p,'N_'+tag.replace(/\s+/g,'_')+'_ficha');await p.evaluate(()=>{closeModal();openCap()});await p.waitForTimeout(500);await shot(p,'N_'+tag.replace(/\s+/g,'_')+'_captura');
  const save=await p.evaluate(()=>{const s=document.getElementById('c_s');s.scrollIntoView();const r=s.getBoundingClientRect();return r.bottom<=innerHeight+1});rec(N,tag+' botón Guardar alcanzable',save);
  rec(N,tag+' sin errores',!errs.length,errs.join(' | '));await ctx.close()}
 /* O. offline real con service worker sobre http */
 const O='O sin internet';const srv=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:ROOT+'/out/site',stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
 try{const ctx=await b.newContext({...devices['iPhone 15 Pro Max'],serviceWorkers:'allow'});await ctx.addInitScript(()=>{localStorage.setItem('stgo27_ok','1')});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/');await p.waitForTimeout(3500);const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!(r&&(r.active||r.installing||r.waiting))});rec(O,'service worker instalado',sw);
  await p.reload();await p.waitForTimeout(1500);await ctx.setOffline(true);await p.reload();await p.waitForTimeout(2500);
  rec(O,'la app abre sin internet',await p.evaluate(()=>typeof S==='object'&&!!document.getElementById('cv')),await p.title());
  await p.evaluate(()=>{S.caps.push({id:'off1',k:'Petición',cat:'Agua',t:'offline',st:'pend',ts:Date.now()});save(true)});await p.reload();await p.waitForTimeout(2000);rec(O,'lo capturado sin internet sigue tras recargar',await p.evaluate(()=>S.caps.some(k=>k.id==='off1')));
  rec(O,'sin errores',!errs.length,errs.join(' | '));await ctx.close()}finally{srv.kill()}
 await b.close()})();
