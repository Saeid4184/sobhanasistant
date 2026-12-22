const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);
const tabs=await p.evaluate(()=>TABS.map(t=>t[0]));
console.log("\nباز کردن همه تب‌ها ("+tabs.length+")");
let bad=[];
for(const t of tabs){
  const before=errs.length;
  const r=await p.evaluate(tt=>{ try{ goTab(tt,false); return "ok"; }catch(e){ return "ERR:"+e.message; } },t);
  await p.waitForTimeout(140);
  if(r!=="ok"||errs.length>before) bad.push(t+" ("+(r!=="ok"?r:errs[errs.length-1].slice(0,70))+")");
}
ok(bad.length===0,"همه تب‌ها بدون خطا باز شدند"+(bad.length?": "+bad.join(" | "):""));
console.log("\nتنظیمات بعد از خلوت‌سازی");
await p.evaluate(()=>goTab("set",false)); await p.waitForTimeout(300);
const txt=await p.evaluate(()=>document.body.innerText);
/* کارت «تفکیک واحدها» و سیاهه‌ی موارد مشکوکش به خواست کاربر حذف شد؛
   خودِ مهاجرت واحدها سر جایش است و خودکار اجرا می‌شود. */
ok(!/تفکیک واحدها|موارد مشکوک واحد/.test(txt),"سیاهه‌ی سلامت داده از تنظیمات برداشته شد");
ok(!/داده نمونه|گزارش راه‌اندازی|وضعیت فنی دستگاه|بخش‌های برنامه/.test(txt),"کارت‌های عیب‌یابی و داده نمونه برداشته شد");
const mig=await p.evaluate(()=>typeof domMigrate==="function"&&typeof domOfMach==="function");
ok(mig,"مهاجرت واحدها همچنان در کد هست");
console.log("\nزیربخش‌های گزارش");
const subs=await p.evaluate(()=>{ try{ return (typeof REPS!=="undefined")?REPS.length:(typeof RSUB!=="undefined"?RSUB.length:-1); }catch(e){ return -1; } });
console.log("  • تعداد زیربخش گزارش:",subs);
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,3).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
