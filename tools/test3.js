const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost'}});
for(const mode of ['googleDown','allDown']){
const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
await p.route('https://translate.googleapis.com/**',r=>r.fulfill({status:302,headers:{location:'https://www.google.com/sorry/index'},body:''}));
await p.route('https://api.mymemory.translated.net/**',r=>{const q=new URL(r.request().url()).searchParams.get('q');
  if(mode==='allDown')return r.abort();
  r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({responseData:{translatedText:'【译】'+q.slice(0,20)},responseStatus:200})})});
await p.goto('http://localhost:8765/');await p.waitForTimeout(400);
await p.click('[data-tab=set]');await p.check('input[name=lv][value="2"]');await p.click('[data-tab=read]');
await p.click('#demo');await p.click('#go');
await p.waitForFunction(()=>!/正在翻译/.test(document.getElementById('trbar').textContent),null,{timeout:60000});
console.log(mode,'|',await p.textContent('#trbar'),'|',(await p.$$eval('.pr .zh',e=>e.map(x=>x.textContent.slice(0,30)))).join(' / '));
await ctx.close()}
await b.close()})();
