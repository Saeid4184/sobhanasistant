/* همه‌ی زیرچیپ‌های گزارش‌ها را هم باز کن — جارو تا امروز فقط تب‌ها را می‌گشت */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:412,height:915},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);
const subs=await p.evaluate(()=>RSUBS.map(x=>x[0]));
const bad=[];
for(const k of subs){
  const e=await p.evaluate(k=>{ try{ tab="rep"; rsub=k; render(); return ""; }
    catch(err){ return err.message; } },k);
  if(e) bad.push(k+": "+e.slice(0,90));
}
console.log("زیرگزارش‌ها:",subs.length," | خطادار:",JSON.stringify(bad));
console.log("خطای کنسول:",errs.length, errs.slice(0,3));
await b.close(); process.exit(bad.length||errs.length?1:0);})();
