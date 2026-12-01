const {chromium,mk,shot,asUser}=require('./lib');(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-20T19:00:00-06:00'});await asUser(p,'c1');
await p.evaluate(()=>openBot());await p.waitForTimeout(800);await shot(p,'DV1');
const chips=await p.evaluate(()=>[...document.querySelectorAll('#mbox [data-v]')].map(b=>b.dataset.v+':'+b.textContent.trim()).join(' | '));console.log(chips);
for(const v of ['est','metas','dd','ag','pet','prop']){const ok=await p.evaluate(v=>{const b=document.querySelector('#mbox [data-v="'+v+'"]');if(!b)return false;b.click();return true},v);if(ok){await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('mbox').scrollTop=0);await shot(p,'DV_'+v)}}
console.log('errs',p._errs);await b.close()})();
