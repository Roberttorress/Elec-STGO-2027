const {chromium,mk,asUser}=require('./lib');(async()=>{const b=await chromium.launch();const {p}=await mk(b);await asUser(p,'c32');await p.click('#tabs button[data-t=mas]');await p.waitForTimeout(400);
console.log(await p.evaluate(()=>{const m=document.getElementById('musers');return m?{cls:m.className,disp:getComputedStyle(m).display,txt:m.textContent}:null}));
console.log(await p.evaluate(()=>PRULES.map(r=>r[0]).join(' ; ')));
await p.evaluate(()=>{const u=S.users.find(x=>x.n==='Roberto Torres');u.pin='4321';save(true);switchUser()});await p.waitForTimeout(300);console.log(await p.evaluate(()=>document.getElementById('mbox').innerHTML.slice(0,600)));
await p.click('.swu >> text=Roberto Torres');await p.waitForTimeout(400);console.log('dlg',p._dlg,await p.evaluate(()=>document.getElementById('mbox').textContent.slice(0,200)),await p.evaluate(()=>curUser().n));await b.close()})();
