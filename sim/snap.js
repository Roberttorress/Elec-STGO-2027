/* Capturas deterministas de toda la app para comparar dos compilaciones pixel a pixel.
   Uso: SIMURL=http://127.0.0.1:8767/index.html node snap.js <carpeta> */
const {chromium,devices}=require('playwright');const fs=require('fs');const OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});const URL=process.env.SIMURL;
const INIT=([iso,ok])=>{if(ok)localStorage.setItem('stgo27_ok','1');const N=Date,T=new N(iso).getTime();window.Date=class extends N{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};Object.defineProperty(navigator,'onLine',{get:()=>false})};
const SEED=()=>{const names=['Ana Garza','Luis Treviño','Rosa Elizondo','Juan Cantú','Paty Salinas','Mario Leal','Sofía Ríos','Diego Peña','Carla Mtz','Hugo Sada'];
 S.org.p.cg={n:'Roberto Torres',t:'8112345678'};S.org.p.sup={n:'María Fernanda López',t:''};S.org.p.z0={n:'Héctor Del Real',t:'8111111111'};S.org.p.a_com={n:'Laura Vela',t:'8122223333',x:'Redes y prensa'};
 ZN[0].secs.slice(0,10).forEach((s,i)=>{S.org.p['s'+s]={n:names[i],t:'811000000'+i};S.org.c['pr'+s]=4+i*5});S.org.p.rg0_0={n:'Pedro Lozano',t:'8133334444'};
 DAYS.forEach((d,i)=>{if(i<18)S.days['d'+d.dia]={done:true,at:Date.now()-864e5*(20-i),km:d.len/1000};else if(i<20)S.days['d'+d.dia]={prog:Math.floor(d.coords.length*.4)}});
 for(let i=0;i<260;i++)S.tally.push({r:['fav','fav','ind','con','na'][i%5],ts:Date.now()-i*36e5,sec:DAYS[i%18].secs[0],d:DAYS[i%18].dia});
 S.fz.ev.e1={id:'e1',tp:'mit',n:'Mitin Topo Chico',f:'2027-04-20',hi:'18:00',hf:'19:30',lug:'Plaza Topo Chico',pub:300};S.fz.ev.e2={id:'e2',tp:'med',n:'Entrevista radio',f:'2027-04-22',hi:'08:00',hf:'08:30',lug:'Cabina XEW'};S.fz.ev.e3={id:'e3',tp:'reu',n:'Reunión vecinal Valle Verde',f:'2027-04-18',hi:'19:00',hf:'20:00',lug:'Casa de la Sra. Lupita',sif:true};
 S.fz.g.push({id:'g1',f:'2027-04-10',con:'Lonas y microperforados',cat:'prop',m:38500,pago:'tr',fac:true,uuid:'3F2504E0-4F89-11D3-9A0C-0305E82C3301',evi:true,sif:true},{id:'g2',f:'2027-04-15',con:'Sonido para mitin',cat:'eve',m:12000,pago:'ef'},{id:'g3',f:'2027-04-18',con:'Gasolina brigadas',cat:'ope',m:4200,pago:'tr',fac:true});
 S.fz.cfg.wa='8115556666';S.dd.cfg.wa='8117778888';
 CASL.slice(0,70).forEach((c,i)=>{const x=cset(c.id);x.np=names[i%10]+' '+i;x.tp='81100'+String(10000+i);if(i%3===0)x.ns='Suplente '+i});
 S.caps.filter(c=>c.k==='Petición').slice(0,4).forEach((c,i)=>{if(i<2){setEt(c,'pro','La atiende el equipo')}});
 S.props=S.props||[];S.prefs.layer='res';S.org.seen=1;S.org.day=todayIso();S.org.bub=todayIso();save(true)};
const SEED_DD=()=>{CASL.forEach((c,i)=>{const x=cset(c.id);if(i<300){x.i='07:'+String(30+(i%29)).padStart(2,'0');x.rp=true}if(i<220)x.co={10:20+i%30,12:60+i%50};if(i<90){x.a={};S.dd.cfg.p.forEach((pp,j)=>x.a[pp.k]=8+((i*7+j*13)%55));x.tv=actaSum(x);x.cl='18:'+String(10+(i%40)).padStart(2,'0')}if(i%47===3)x.inc=[{h:'09:10',t:'prop',g:i%2?'g':'l',tx:'Propaganda cerca de la casilla'}];x.t=Date.now()});save(true)};
(async()=>{const b=await chromium.launch();const errs=[];let n=0;
 async function ctx(dev,iso,o={}){const d=typeof dev==='string'?devices[dev]:dev;const c=await b.newContext({...d,timezoneId:'America/Monterrey',reducedMotion:'reduce',colorScheme:o.dark?'dark':'light'});await c.addInitScript(INIT,[iso,!o.raw]);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept(''));
  await p.goto(URL+(o.q||''));await p.waitForTimeout(1300);if(!o.raw&&!o.noseed){await p.evaluate(rol=>{let u=S.users.find(x=>x.rol===rol);if(!u){u={id:'u_'+rol,n:'Usuario '+rol,rol,on:true,pin:'',tel:''};S.users.push(u)}S.me=u.id;save(true)},o.rol||'c1');await p.evaluate(SEED);if(o.dd)await p.evaluate(SEED_DD);await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(1500)}return {c,p}}
 const shot=async(p,name)=>{await p.waitForTimeout(380);await p.screenshot({path:OUT+'/'+String(++n).padStart(3,'0')+'_'+name+'.png'})};
 const st=async(p,name,f,arg)=>{try{if(f)await p.evaluate(f,arg);await shot(p,name)}catch(e){errs.push(name+': '+e.message.split('\n')[0]);n++}};
 const scr=y=>{panel.scrollTop=y};const ms=y=>{$('mbox').scrollTop=y};
 /* ---- candidato, teléfono grande ---- */
 let {c,p}=await ctx('iPhone 15 Pro Max','2027-04-20T10:00:00-06:00');
 await st(p,'hoy');await st(p,'hoy_scroll',scr,500);await st(p,'hoy_max',()=>{panel.scrollTop=0;__sheet('max')});await p.waitForTimeout(600);await st(p,'hoy_max_scroll',scr,700);
 await st(p,'mapa_min',()=>{__sheet('min')});await p.waitForTimeout(700);await st(p,'mapa_distrito',()=>{fitAll=true;fitBounds(OUTER,.05)});
 for(const k of ['av','pri','ges','est'])await st(p,'capa_'+k,k=>{S.prefs.layer=k;lyApply()},k);
 await st(p,'capa_pri_zoom',()=>{S.prefs.layer='pri';lyApply();fitBounds(ZN[0].secs.slice(0,6).flatMap(s=>SB[s].rings[0]),.1)});
 await st(p,'casillas',()=>{S.prefs.layer='res';S.prefs.casL=true;lyApply();fitBounds(ZN[1].secs.slice(0,8).flatMap(s=>SB[s].rings[0]),.1)});
 await st(p,'capas_menu',()=>{S.prefs.casL=false;lyMenu()});await st(p,'ficha_seccion',()=>{closeModal();const x=SB[1595];fitBounds(x.rings[0],.5);sel=x;showPop(x);reqDraw()});
 await st(p,'ficha_detalle',()=>{$('pop').querySelector('[data-a=res]').click()});
 await st(p,'recorrido',()=>{showPop(null);sel=null;__sheet('mid');openDay(DAYS.find(d=>d.fecha==='2027-04-20'))});await p.waitForTimeout(700);await st(p,'recorrido_scroll',scr,600);await st(p,'recorrido_scroll2',scr,1500);
 await st(p,'recorrido_calles',()=>{__sheet('min');view.z=16.4;const q=cur.coords[Math.floor(cur.coords.length*.45)];view.lon=q[0];view.lat=q[1];reqDraw()});
 await st(p,'recorrido_hecho',()=>{__sheet('mid');openDay(DAYS[3])});await p.evaluate(()=>goHome());await p.waitForTimeout(500);
 await st(p,'agenda',()=>{tab='cal';agSeg='rec';render()});await st(p,'agenda_scroll',scr,600);await st(p,'agenda_evento',()=>{agView(fzEvents().find(e=>e.id==='e1'))});await st(p,'agenda_nuevo',()=>{closeModal();agEdit(null)});
 await st(p,'fis_resumen',()=>{closeModal();openFis('fz')});await st(p,'fis_resumen_scroll',scr,600);await st(p,'fis_eventos',()=>{openFis('ev')});await st(p,'fis_gastos',()=>{openFis('g')});await st(p,'fis_ajustes',()=>{openFis('cfg')});
 await st(p,'fis_gasto_nuevo',()=>{gOpen(null)});await st(p,'fis_gasto_editar',()=>{closeModal();gOpen(S.fz.g[1])});await st(p,'fis_evento',()=>{closeModal();evOpen(fzEvents().find(e=>e.id==='e1'))});await st(p,'fis_evento_scroll',ms,500);
 await p.evaluate(()=>closeModal());
 for(const k of ['tab','cas','res','imp','prep','cfg']){await st(p,'dd_'+k,k=>{ddv=k;tab='dd';render()},k);await st(p,'dd_'+k+'_scroll',scr,650)}
 await st(p,'dd_editor',()=>{ddEditor($('mbox'),CASL[0].id);$('modal').style.display='flex'});await st(p,'dd_editor_scroll',ms,600);await p.evaluate(()=>closeModal());
 await st(p,'avance',()=>{tab='av';render()});await st(p,'avance_scroll',scr,650);await st(p,'avance_scroll2',scr,1500);
 await st(p,'gestorias',()=>{tab='cap';render()});await st(p,'gestorias_scroll',scr,600);await st(p,'gestoria_abierta',()=>{openPet(S.caps.filter(c=>c.k==='Petición')[5])});await st(p,'gestoria_abierta_scroll',ms,600);
 await st(p,'gestoria_en_proceso',()=>{closeModal();openPet(S.caps.filter(c=>c.k==='Petición')[0])});await st(p,'gestoria_nueva',()=>{closeModal();$('fab').click()});await st(p,'gestoria_nueva_scroll',ms,500);await p.evaluate(()=>closeModal());
 await st(p,'mas',()=>{tab='mas';render()});await st(p,'mas_abierto',()=>{panel.querySelectorAll('details').forEach(d=>d.open=true)});await st(p,'mas_scroll',scr,700);await st(p,'mas_scroll2',scr,1600);
 await st(p,'usuarios',()=>{switchUser()});await p.evaluate(()=>closeModal());
 await st(p,'est',()=>{openEst();__sheet('max')});await p.waitForTimeout(600);await st(p,'est_scroll',scr,700);await st(p,'est_zona',()=>{estGo({v:'zona',z:0})});await st(p,'est_zona_scroll',scr,800);await st(p,'est_sec',()=>{estGo({v:'sec',s:ZN[0].secs[1]})});await st(p,'est_puesto',()=>{estGo({v:'per',k:'a_com',r:'Comunicación'})});await st(p,'est_metas',()=>{estGo({v:'metas'})});await st(p,'est_buscar',()=>{estGo({v:'bus',q:'15'})});
 await st(p,'davidsito',()=>{__sheet('mid');goHome();openBot()});await st(p,'davidsito_scroll',ms,600);await st(p,'propuestas',()=>{ov={v:'prop'};rBot()});await st(p,'propuesta',()=>{ov={v:'propd',i:0,back:{v:'prop'}};rBot()});await st(p,'propuesta_editar',()=>{ov={v:'prope',i:0,back:{v:'prop'}};rBot()});
 await st(p,'toast_ok',()=>{closeModal();toast('✅ Guardado',60000)});await st(p,'toast_aviso',()=>{toast('Falta el teléfono',60000)});await c.close();
 /* ---- Día D ---- */
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-06-06T19:30:00-06:00',{dd:true}));await st(p,'diaD_hoy');for(const k of ['tab','cas','res']){await st(p,'diaD_'+k,k=>{ddv=k;tab='dd';render()},k);await st(p,'diaD_'+k+'_scroll',scr,700)}
 const rl=await p.evaluate(()=>repLink(CASL[5].id));await c.close();
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-06-06T08:10:00-06:00',{q:rl.slice(rl.indexOf('?')),noseed:true}));await shot(p,'representante');await st(p,'representante_scroll',()=>{(document.scrollingElement||document.body).scrollTop=700;const m=$('mbox');if(m)m.scrollTop=700;panel.scrollTop=700});await c.close();
 /* ---- otros roles ---- */
 for(const rol of ['c2','c31','c32']){({c,p}=await ctx('iPhone 15 Pro Max','2027-04-20T10:00:00-06:00',{rol}));await st(p,rol+'_hoy');await st(p,rol+'_mas',()=>{tab='mas';render()});await st(p,rol+'_davidsito',()=>{goHome();openBot()});await st(p,rol+'_capas',()=>{closeModal();lyMenu()});await c.close()}
 /* ---- fuera de campaña ---- */
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-02-10T10:00:00-06:00'));await st(p,'antes_hoy');await st(p,'antes_avance',()=>{tab='av';render()});await st(p,'antes_davidsito',()=>{goHome();openBot()});await c.close();
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-06-04T10:00:00-06:00'));await st(p,'veda_hoy');await st(p,'veda_avance',()=>{tab='av';render()});await c.close();
 /* ---- oscuro, teléfono chico, escritorio, maestra, acceso ---- */
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-04-20T10:00:00-06:00',{dark:true}));await st(p,'osc_hoy');for(const t of ['cal','dd','av','cap','mas'])await st(p,'osc_'+t,t=>{tab=t;render()},t);await st(p,'osc_est',()=>{openEst()});await st(p,'osc_davidsito',()=>{goHome();openBot()});await st(p,'osc_gestoria',()=>{closeModal();openPet(S.caps.filter(c=>c.k==='Petición')[5])});await st(p,'osc_fis',()=>{closeModal();openFis('fz')});await st(p,'osc_capa',()=>{S.prefs.layer='pri';lyApply();__sheet('min')});await c.close();
 ({c,p}=await ctx('iPhone SE','2027-04-20T10:00:00-06:00'));await st(p,'se_hoy');for(const t of ['cal','dd','av','cap','mas'])await st(p,'se_'+t,t=>{tab=t;render()},t);await st(p,'se_est',()=>{openEst()});await st(p,'se_davidsito',()=>{goHome();openBot()});await st(p,'se_ficha',()=>{closeModal();const x=SB[1595];fitBounds(x.rings[0],.5);sel=x;showPop(x)});await c.close();
 ({c,p}=await ctx({viewport:{width:1280,height:720}},'2027-04-20T10:00:00-06:00'));await st(p,'pc_hoy');for(const t of ['cal','dd','av','cap','mas'])await st(p,'pc_'+t,t=>{tab=t;render()},t);await st(p,'pc_est',()=>{openEst()});await st(p,'pc_davidsito',()=>{goHome();openBot()});await c.close();
 ({c,p}=await ctx({viewport:{width:1280,height:720}},'2027-04-20T10:00:00-06:00',{q:'?maestra'}));await shot(p,'maestra');await c.close();
 ({c,p}=await ctx('iPhone 15 Pro Max','2027-04-20T10:00:00-06:00',{raw:true}));await shot(p,'acceso');await p.fill('#pin','2027');await p.click('#pinb');await p.waitForTimeout(1500);await shot(p,'primer_ingreso');await c.close();
 console.log('capturas',n,'errores',errs.length);errs.slice(0,12).forEach(e=>console.log('  ·',e));await b.close()})();
