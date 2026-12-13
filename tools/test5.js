const {chromium}=require('playwright');const fs=require('fs');
const cloud={},accts={};
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost'}});
const dev=async name=>{const ctx=await b.newContext({viewport:{width:390,height:844}});
 await ctx.exposeFunction('__cloudSet',(p,d)=>{cloud[p]=d});await ctx.exposeFunction('__cloudList',p=>{const o={};for(const k in cloud)if(k.startsWith(p))o[k]=cloud[k];return o});
 await ctx.exposeFunction('__acct',(m,e,pw)=>{if(m==="up"){if(accts[e])return{err:"auth/email-already-in-use"};accts[e]={pw,uid:"u_"+e.split("@")[0]};return accts[e]}
   const a=accts[e];if(!a||a.pw!==pw)return{err:"auth/invalid-credential"};return a});
 await ctx.route('**/firebase-config.js',r=>r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};',contentType:'text/javascript'}));
 await ctx.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({body:r.request().url().includes('app-compat')?fs.readFileSync('fakefb.js','utf8'):'',contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
 await ctx.route('https://translate.googleapis.com/**',r=>r.abort());await ctx.route('https://api.mymemory.translated.net/**',r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(name+': '+e.message));p.errs=errs;
 await p.goto('http://localhost:8765/');await p.waitForTimeout(500);return p};
const A=await dev('A');
// guest data on A first
await A.click('[data-tab=set]');await A.check('input[name=lv][value="2"]');await A.click('[data-tab=read]');await A.click('#demo');await A.click('#go');await A.waitForTimeout(300);
await A.locator('.t.nw').first().click();await A.click('[data-add2]');await A.click('#shx');
// sign up on A
await A.click('[data-tab=set]');await A.fill('#aEmail','mom@x.com');await A.fill('#aPw','secret1');await A.click('#aUp');await A.waitForTimeout(800);
console.log('A after signup:',await A.textContent('#acct'));
console.log('A book (account scope, should be empty before merge):',await A.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/readvocab-v1:u_/.test(k)&&!k.endsWith(':m')))||'{}').book||{})));
await A.click('#aMerge');await A.waitForTimeout(1200);
console.log('cloud after merge:',Object.keys(cloud).sort().join(' | ').slice(0,400));
// device B logs in
const B=await dev('B');await B.click('[data-tab=set]');await B.fill('#aEmail','mom@x.com');await B.fill('#aPw','wrong');await B.click('#authForm button[type=submit]');await B.waitForTimeout(400);
console.log('B wrong pw:',await B.textContent('#aErr'));
await B.fill('#aPw','secret1');await B.click('#authForm button[type=submit]');await B.waitForTimeout(1500);
console.log('B status:',await B.textContent('#syncSt'),'| level btn:',await B.textContent('#lvbtn'),'| book:',await B.textContent('#nBook'));
// B marks mastered + deletes, A should see
await B.click('[data-tab=book]');await B.click('[data-ms]');await B.waitForTimeout(1200);
console.log('A sees mastered:',await A.evaluate(()=>JSON.stringify(Object.values(JSON.parse(localStorage.getItem(localStorage.getItem('readvocab-who')&&'readvocab-v1:'+JSON.parse(localStorage.getItem('readvocab-who')).uid)).book).map(x=>x.ms))));
await A.click('[data-tab=book]');await A.click('[data-f=all]');await A.click('[data-del]');await A.waitForTimeout(1200);
console.log('B book after A delete:',await B.textContent('#nBook'),'| cloud tombstone:',JSON.stringify(Object.entries(cloud).filter(([k])=>k.includes('/book/'))));
// second user on B
await B.click('[data-tab=set]');await B.click('#aOut');await B.waitForTimeout(300);
await B.fill('#aEmail','kid@x.com');await B.fill('#aPw','secret2');await B.click('#aUp');await B.waitForTimeout(1000);
console.log('B as kid book count:',await B.textContent('#nBook'),'| level:',await B.textContent('#lvbtn'),'| acct btn:',await B.textContent('#acctBtn'));
console.log('errors:',A.errs,B.errs);await b.close()})();
