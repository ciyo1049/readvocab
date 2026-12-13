const {chromium}=require('playwright');
const SP='/tmp/claude-0/s/769780220084/scratchpad/';
(async()=>{const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}:undefined});
for(const vp of [{width:390,height:844},{width:1100,height:800}]){
const ctx=await b.newContext({viewport:vp,ignoreHTTPSErrors:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{window.__spoken=[];const S=window.SpeechSynthesisUtterance;window.speechSynthesis.speak=u=>window.__spoken.push(u.text)});
await p.goto('http://localhost:8765/');await p.waitForTimeout(500);
await p.click('[data-tab=set]');await p.check('input[name=lv][value="2"]');await p.click('[data-tab=read]');
await p.click('#demo');await p.click('#go');
await p.waitForFunction(()=>!/正在翻译/.test(document.getElementById('trbar').textContent),null,{timeout:30000}).catch(()=>{});
await p.waitForTimeout(300);
console.log(vp.width,'trbar:',await p.textContent('#trbar'));
console.log('zh:',(await p.$$eval('.pr .zh',e=>e.map(x=>x.textContent.slice(0,40)))));
await p.click('.t.nw >> nth=1');await p.waitForTimeout(200);
console.log('spoken:',await p.evaluate(()=>window.__spoken));
await p.screenshot({path:SP+'bi'+vp.width+'.png'});
console.log('errs',errs);await ctx.close()}
await b.close()})();
