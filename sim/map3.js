const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,o,q] of [['mae',{viewport:{width:1280,height:720}},'?maestra'],['desk',{viewport:{width:1280,height:720}},''],['se',devices['iPhone SE'],'']]){const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem('stgo27_ok','1')}catch(e){};const D=Date,t0=new D('2027-04-20T10:00:00-06:00').getTime(),r0=D.now();class F extends D{constructor(...a){if(a.length)super(...a);else super(t0+(D.now()-r0))}static now(){return t0+(D.now()-r0)}};window.Date=F});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.SIMURL+q);await p.waitForTimeout(1500);
 await p.evaluate(()=>{try{if(!S.me&&S.users&&S.users[0]){S.me=S.users[0].id;save(true)}}catch(e){}});await p.reload();await p.waitForTimeout(1800);
 await p.screenshot({path:'shots/M3_'+n+'.png'});console.log(n,errs.join('|')||'sin errores',await p.evaluate(()=>JSON.stringify({z:view.z,leg:getComputedStyle($('lyleg')).display,zi:getComputedStyle($('zi')).display,mae:!!window.MAE})));await c.close()}
await b.close()})();
