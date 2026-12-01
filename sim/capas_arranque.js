const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const ly of ['res','av','pri','ges','est']){
const c=await b.newContext();const p=await c.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.env.SIMURL);await p.waitForTimeout(1500);
await p.evaluate(ly=>{const s=JSON.parse(localStorage.getItem('stgo27v1'));s.prefs=s.prefs||{};s.prefs.layer=ly;localStorage.setItem('stgo27v1',JSON.stringify(s));},ly);
await p.reload();await p.waitForTimeout(2000);
const fail=await p.evaluate(()=>!!document.body.innerText.match(/no pudo arrancar/));
console.log(ly,fail?'FALLA':'ok',errs.slice(0,3));await c.close();}
await b.close();})();
