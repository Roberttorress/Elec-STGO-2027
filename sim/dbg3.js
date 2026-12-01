const {chromium,mk,asUser}=require('./lib');(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00',ctx:{geolocation:{latitude:25.7105,longitude:-100.3395,accuracy:9},permissions:['geolocation']}});
await asUser(p,'c31','Gestora Laura');console.log('cur',await p.evaluate(()=>curUser()&&curUser().n));await p.click('#fab');await p.waitForTimeout(900);await p.click('[data-cat=Parques]');await p.fill('#c_txt','Juegos rotos');await p.click('#c_s');await p.waitForTimeout(400);
console.log(await p.evaluate(()=>{const c=S.caps[S.caps.length-1];return JSON.stringify({by:c.by,gsrc:c.gsrc,lon:c.lon,sec:c.sec,t:c.t})}));await b.close()})();
;(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-20T11:00:00-06:00',ctx:{geolocation:{latitude:25.7105,longitude:-100.3395,accuracy:9},permissions:['geolocation']}});
await asUser(p,'c31','Gestora Laura');await p.click('#fab');await p.waitForTimeout(900);await p.click('[data-cat=Parques]');await p.fill('#c_txt','Juegos rotos');await p.click('#c_s');await p.waitForTimeout(400);
await asUser(p,'c2','Héctor Del Real');const id=await p.evaluate(()=>S.caps[S.caps.length-1].id);console.log('cur2',await p.evaluate(()=>curUser().n));await p.evaluate(id=>openPet(S.caps.find(k=>k.id===id)),id);await p.waitForTimeout(300);
console.log(await p.evaluate(()=>document.getElementById('sgnext')?.textContent));await p.click('#sgnext');await p.waitForTimeout(300);
console.log(await p.evaluate(id=>JSON.stringify(S.caps.find(k=>k.id===id)),id));await b.close()})();
