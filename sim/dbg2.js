const {chromium,mk,asUser}=require('./lib');(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-12T09:05:00-06:00'});await asUser(p,'c2');
await p.click('.drow >> nth=0');await p.waitForTimeout(800);console.log(await p.evaluate(()=>[...panel.querySelectorAll('button')].map(b=>b.id+':'+b.textContent.trim().slice(0,20)).join(' | ')));
console.log(await p.evaluate(()=>{const s=document.querySelectorAll('[id=st]');return s.length+' '+[...s].map(e=>e.tagName+e.className).join(',')}));await b.close()})();
