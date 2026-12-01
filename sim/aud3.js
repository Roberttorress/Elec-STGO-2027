const {chromium,mk,shot,asUser}=require('./lib');const pre=process.argv[2]||'A';(async()=>{const b=await chromium.launch();
const {p}=await mk(b,{iso:'2027-05-20T11:00:00-06:00'});await asUser(p,'c2','Héctor Del Real');
const S_=async(n,scroll)=>{if(scroll!=null)await p.evaluate(y=>{const m=getComputedStyle(document.getElementById('modal')).display!=='none'?document.getElementById('mbox'):document.getElementById('panel');m.scrollTop=y},scroll);await shot(p,pre+'_'+n)};
// datos de ejemplo
await p.evaluate(()=>{S.org.p.cg={n:'Laura Garza',t:'8111111111'};S.org.p.z0={n:'Pedro Ruiz',t:'8122222222'};S.org.p['s'+ZN[0].secs[0]]={n:'Ana Soto',t:'8133333333'};S.org.c['pr'+ZN[0].secs[0]]=12;
 S.fz.g.push({id:'g1',f:'2027-05-15',con:'5,000 volantes',cat:'prop',m:18500,prov:'Imprenta Regia',rfc:'IRE010101AB1',uuid:'',pago:'tr',fac:true,evi:true,sif:true},{id:'g2',f:'2027-05-18',con:'Renta de sonido mitin',cat:'ev',m:42000,pago:'ef',fac:false,evi:false,sif:false},{id:'g3',f:'2027-05-19',con:'Gasolina brigadas',cat:'tra',m:6500,pago:'tc',fac:true,evi:false,sif:false},{id:'g4',f:'2027-05-25',con:'Lonas cierre',cat:'prop',m:95000,pago:'tr',pl:true});
 S.fz.ev.e1={id:'e1',tp:'mit',n:'Mitin Topo Chico',f:'2027-05-29',hi:'18:00',hf:'20:00',lug:'Plaza Topo Chico',pub:1,on:1,est:'prog'};
 CASL.slice(0,120).forEach((c,i)=>{const x=cset(c.id);x.np='Rep '+i;x.tp='81000000'+String(i).padStart(2,'0');if(i%3)x.ns='Sup '+i;if(i<90){x.i='07:5'+(i%10);x.rp=true}if(i<60)x.co={'10':40+i%20,'12':110+i%30};if(i%17===0)x.inc=[{id:'i'+i,tp:'prop',g:i%34===0?'g':'m',tx:'Lona a 20 m',r:false,h:'09:10'}];if(i<25){x.a={PAN:60+i,PRI:50,PRD:5,CF:10,MOR:70,PVEM:8,PT:6,CO:4,MC:30,NR:0,NU:7};x.tv=250+i;x.cl='18:05'}});save(true)});
// Jorgito
await p.evaluate(()=>openBot({v:'est'}));await p.waitForTimeout(500);await S_('dv_est',0);await S_('dv_est2',700);await S_('dv_est3',1500);
await p.evaluate(()=>{ov={v:'zona',z:0};rBot()});await S_('dv_zona',0);await p.evaluate(()=>{ov={v:'sec',s:ZN[0].secs[0]};rBot()});await S_('dv_sec',0);
await p.evaluate(()=>{ov={v:'per',k:'a_com',r:'Comunicación'};rBot()});await S_('dv_per',0);
await p.evaluate(()=>{ov={v:'metas'};rBot()});await S_('dv_metas',0);await p.evaluate(()=>{ov={v:'prop'};rBot()});await S_('dv_prop',0);await p.evaluate(()=>{ov={v:'propd',i:0,back:{v:'prop'}};rBot()});await S_('dv_propd',0);
await p.evaluate(()=>{ov={v:'bus',q:'topo'};rBot()});await S_('dv_bus',0);await p.evaluate(()=>closeModal());await p.waitForTimeout(400);
// Fiscalización
await p.evaluate(()=>{openFis('ev');__sheet('max')});await p.waitForTimeout(600);await S_('fz_ev',0);await S_('fz_ev2',700);
await p.evaluate(()=>evOpen('e1'));await p.waitForTimeout(400);await S_('fz_evopen',0);await S_('fz_evopen2',700);await p.evaluate(()=>closeModal());await p.waitForTimeout(300);
await p.evaluate(()=>openFis('g'));await p.waitForTimeout(400);await S_('fz_g',0);await S_('fz_g2',700);
await p.evaluate(()=>gOpen('g2'));await p.waitForTimeout(400);await S_('fz_gopen',0);await S_('fz_gopen2',700);await p.evaluate(()=>closeModal());await p.waitForTimeout(300);
await p.evaluate(()=>openFis('cfg'));await p.waitForTimeout(400);await S_('fz_cfg',0);
// Día D
for(const v of ['tab','cas','res','prep','rep','imp','cfg']){await p.evaluate(v=>{tab='dd';ddv=v;render()},v);await p.waitForTimeout(400);await S_('dd_'+v,0);if(v==='tab'||v==='res'){await S_('dd_'+v+'2',700);await S_('dd_'+v+'3',1400)}}
await p.evaluate(()=>ddOpen(CASL[0].id));await p.waitForTimeout(400);await S_('dd_ed',0);await S_('dd_ed2',700);await S_('dd_ed3',1400);await S_('dd_ed4',2100);
console.log('errs',p._errs);await b.close()})();
