const {chromium,devices,ROOT,URL,rec,mk,asUser}=require('./lib.js');
const S='Día D reforzado';
(async()=>{const b=await chromium.launch();
 const {p}=await mk(b,{iso:'2027-06-06T07:30:00-06:00'});await asUser(p,'c1');
 const ID=await p.evaluate(()=>(CASL.find(c=>c.g)||CASL[0]).id);await p.evaluate(id=>window.ID=id,ID);
 await p.evaluate((ID)=>{const x=cset(ID);x.np='Juana Pérez';x.tp='8112345678';x.ns='Mario Ruiz';S.dd.cfg.wa='8199998888';save(true)},ID);
 const info=await p.evaluate((ID)=>{const c=CASM[ID];let cp=c.g?casPos(c.g):null;if(!cp||!inRings(cp.lon,cp.lat,SB[c.s].rings)){const r=SB[c.s].rings[0];let a=1e9,bb=-1e9,cc=1e9,dd=-1e9;r.forEach(q=>{a=Math.min(a,q[0]);bb=Math.max(bb,q[0]);cc=Math.min(cc,q[1]);dd=Math.max(dd,q[1])});outer:for(let i=1;i<20;i++)for(let j=1;j<20;j++){const lo=a+(bb-a)*i/20,la=cc+(dd-cc)*j/20;if(inRings(lo,la,SB[c.s].rings)){cp={lon:lo,lat:la};break outer}}}return {link:repLink(ID),lat:cp.lat,lon:cp.lon,k:S.dd.cfg.k,sec:pad(c.s)}},ID);
 rec(S,'link del representante lleva la llave de la campaña',!!info.k&&/&c=/.test(info.link));
 // credencial
 await p.evaluate((ID)=>{tab='dd';ddv='casillas';render();ddOpen(ID)},ID);await p.waitForTimeout(700);
 await p.evaluate(()=>{const s=document.querySelector('section[data-x="reps"] .ddxh');s&&s.click()});await p.waitForTimeout(300);
 rec(S,'botones de credencial para propietario y suplente',await p.evaluate(()=>document.querySelectorAll('[data-cred]').length===2));
 await p.evaluate(()=>document.querySelector('[data-cred="p"]').click());await p.waitForTimeout(400);
 rec(S,'credencial con nombre, sección y QR',await p.evaluate((sec)=>/Juana Pérez/.test($('mbox').textContent)&&$('mbox').textContent.includes('Sección '+sec)&&!!$('mbox').querySelector('.qrsvg'),info.sec));
 await p.screenshot({path:ROOT+'/sim/shots/DD2_cred.png'});
 const qrPng=await p.locator('#mbox .qrsvg').screenshot({path:'/tmp/qrcap.png'});
 // representante con GPS dentro de la sección
 const ctx=await b.newContext({...devices['iPhone 13'],timezoneId:'America/Monterrey',geolocation:{latitude:info.lat,longitude:info.lon,accuracy:12},permissions:['geolocation']});
 await ctx.addInitScript(()=>{localStorage.setItem('dl02_ok','1');Object.defineProperty(navigator,'webdriver',{get:()=>false});const N=Date,T=new N('2027-06-06T07:40:00-06:00').getTime(),R=N.now();window.Date=class extends N{constructor(...a){a.length?super(...a):super(T+(N.now()-R))}static now(){return T+(N.now()-R)}};window.__links=[];const oc=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__links.push(this.href)};window.open=(u)=>{window.__links.push(u);return null}});
 const r=await ctx.newPage();const errs=[];r.on('pageerror',e=>errs.push(e.message));
 await r.goto(info.link.replace(/^https?:\/\/[^?]*\?/,URL+'?'));await r.waitForTimeout(2200);await r.evaluate(id=>window.ID=id,ID);
 rec(S,'rep: recibió la llave',await r.evaluate(k=>S.dd.cfg.k===k,info.k));
 await r.evaluate(()=>{const s=document.querySelector('section[data-x="inst"] .ddxh');if(s&&!s.parentElement.classList.contains('open'))s.click()});await r.waitForTimeout(200);
 await r.evaluate(()=>document.querySelector('#e_gps').click());await r.waitForTimeout(1200);
 rec(S,'rep: check-in con GPS dentro de la sección',await r.evaluate(()=>{const g=cg(ID).gk;return g&&g.ok&&/^07:4/.test(g.h)}),await r.evaluate(()=>JSON.stringify(cg(ID).gk)));
 await r.screenshot({path:ROOT+'/sim/shots/DD2_gps.png'});
 // acta y envío
 await r.evaluate(()=>{const y=cset(ID);const ks=S.dd.cfg.p.map(p=>p.k);y.a={};ks.forEach((k,i)=>y.a[k]=[120,80,30,10,5,3,2,1][i]||0);y.tv=Object.values(y.a).reduce((a,b)=>a+b,0);y.cl='18:00';save(true);ddEditor($('reped')||document.querySelector('#reped'),ID,'rep')});
 await r.waitForTimeout(300);
 await r.evaluate(()=>document.querySelector('#e_send').click());await r.waitForTimeout(500);
 const l=await r.evaluate(()=>window.__links.slice(-1)[0]||'');const msg=decodeURIComponent(l.split('text=')[1]||'');
 rec(S,'rep: al enviar el acta queda bloqueada',await r.evaluate(()=>!!cg(ID).lk));
 rec(S,'rep: mensaje lleva GPS y bloqueo',/\|g=07\d\d,/.test(msg)&&/\|lk=\d+/.test(msg)&&/📍 Llegó/.test(msg),msg.slice(0,400));
 await r.evaluate(()=>{const s=document.querySelector('section[data-x="acta"] .ddxh');if(s&&!s.parentElement.classList.contains('open'))s.click()});await r.waitForTimeout(200);
 rec(S,'rep: casillas del acta deshabilitadas',await r.evaluate(()=>[...document.querySelectorAll('[data-av]')].every(i=>i.disabled)&&!!document.getElementById('e_uc')));
 await r.fill('#e_uc','000000');await r.evaluate(()=>document.querySelector('#e_unl').click());await r.waitForTimeout(200);
 rec(S,'rep: código incorrecto no desbloquea',await r.evaluate(()=>!!cg(ID).lk));
 await r.screenshot({path:ROOT+'/sim/shots/DD2_lock.png'});
 // sala de guerra importa y ve el código
 await p.evaluate(()=>{closeModal();ddv='imp';rDD()});await p.fill('#itx',msg);await p.click('#igo');await p.waitForTimeout(300);
 rec(S,'coordinación recibe GPS y bloqueo',await p.evaluate(()=>{const x=cg(ID);return x.gk&&x.gk.ok&&x.lk>0}));
 const code=await p.evaluate(()=>ddUnlock(ID,cg(ID).lk));
 await p.evaluate(()=>{ddOpen(ID)},ID);await p.waitForTimeout(500);await p.evaluate(()=>{const s=document.querySelector('#mbox section[data-x="acta"] .ddxh');if(s&&!s.parentElement.classList.contains('open'))s.click()});await p.waitForTimeout(200);
 rec(S,'coordinación ve el código de corrección',await p.evaluate(c=>(document.querySelector('.ddcode')||{}).textContent===c,code));
 await p.screenshot({path:ROOT+'/sim/shots/DD2_code.png'});
 await r.fill('#e_uc',code);await r.evaluate(()=>document.querySelector('#e_unl').click());await r.waitForTimeout(300);
 rec(S,'rep: el código del RG desbloquea y queda bitácora',await r.evaluate(()=>{const x=cg(ID);return !x.lk&&x.u===1&&x.lg.length===1}));
 rec(S,'rep sin errores',!errs.length,errs.join('|'));
 // fuera de la sección
 const ctx2=await b.newContext({...devices['iPhone 13'],geolocation:{latitude:info.lat+0.05,longitude:info.lon+0.05,accuracy:10},permissions:['geolocation']});
 await ctx2.addInitScript(()=>{localStorage.setItem('dl02_ok','1');Object.defineProperty(navigator,'webdriver',{get:()=>false})});
 const r2=await ctx2.newPage();await r2.goto(info.link.replace(/^https?:\/\/[^?]*\?/,URL+'?'));await r2.waitForTimeout(2000);await r2.evaluate(id=>window.ID=id,ID);
 await r2.evaluate(()=>{const s=document.querySelector('section[data-x="inst"] .ddxh');if(s&&!s.parentElement.classList.contains('open'))s.click()});await r2.evaluate(()=>document.querySelector('#e_gps').click());await r2.waitForTimeout(1200);
 rec(S,'rep: lejos de la casilla queda marcado fuera',await r2.evaluate(()=>{const g=cg(ID).gk;return g&&!g.ok}));
 // conteo rápido
 await p.evaluate(()=>{closeModal();CASL.forEach((c,i)=>{if(i%6)return;const y=cset(c.id);y.a={};S.dd.cfg.p.forEach((pp,j)=>y.a[pp.k]=Math.round((pp.b==='d'?110:pp.b==='m'?90:pp.b==='c'?35:8)*(0.8+((i*7+j*3)%10)/25)));});save(true);ddv='res';rDD()});await p.waitForTimeout(500);
 rec(S,'conteo rápido con proyección y rango',await p.evaluate(()=>{const q=ddQuick();return q.ok&&q.ci.d[0]<=q.p.d&&q.ci.d[1]>q.p.d&&!!document.querySelector('.ddq .ddqr')}),await p.evaluate(()=>JSON.stringify(ddQuick()).slice(0,300)));
 await p.evaluate(()=>{const e=document.querySelector('.ddq');e&&e.scrollIntoView()});await p.waitForTimeout(200);await p.screenshot({path:ROOT+'/sim/shots/DD2_quick.png'});
 rec(S,'sin errores',!p._errs.length,p._errs.join('|'));
 await b.close()})();
