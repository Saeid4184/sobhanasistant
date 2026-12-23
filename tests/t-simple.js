/* تست حالت ساده و ورود از فایل روی هر فرم — نسخه ۱.۷.۰ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nحالت ساده روشن است (پیش‌فرض)");
ok(await p.evaluate(()=>smpOn()===true),"پیش‌فرض روشن");
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(await p.evaluate(()=>/^\d+\.\d+\.\d+$/.test(APP_BUILD)),"نسخه قالب درست دارد");

console.log("\nصفحه اصلی — چهار میانبر");
await p.evaluate(()=>goTab("home",false)); await p.waitForTimeout(250);
let chips=await p.evaluate(()=>[...document.querySelectorAll(".pq-row .pq span")].map(x=>x.textContent));
ok(chips.length===4,"چهار میانبر، نه ده ("+chips.length+")");
ok(chips.join("|")==="صف تأیید|ورود از فایل|امروز|گزارش‌ها","میانبرها درست‌اند: "+chips.join("، "));
let bar=await p.evaluate(()=>[...document.querySelectorAll(".nvbar .hb span")].map(x=>x.textContent));
ok(bar.includes("صف تأیید")&&bar.includes("گزارش‌ها")&&!bar.includes("بچینگ"),"نوار پایین هم ساده شد: "+bar.join("، "));

console.log("\nصفحه امروز — صف تأیید و فرم‌های اضطراری");
await p.evaluate(()=>goTab("today",false)); await p.waitForTimeout(350);
const h3=await p.evaluate(()=>[...document.querySelectorAll("#main h3")].map(x=>x.textContent));
ok(h3.some(t=>t.indexOf("صف تأیید")>=0),"کارت صف تأیید در صدر");
ok(h3.some(t=>t.indexOf("فرم‌های اضطراری")>=0),"کارت فرم‌های اضطراری");
const nKeep=await p.evaluate(()=>{const c=[...document.querySelectorAll("#main .card")].find(x=>/فرم‌های اضطراری/.test(x.querySelector("h3")?.textContent||""));
  return c?c.querySelectorAll(".tdt").length:-1;});
ok(nKeep>=1,"فرم‌های اضطراری جلوی چشم ("+nKeep+")");
const nRest=await p.evaluate(()=>{const d=[...document.querySelectorAll("#main details")].find(x=>/همه فرم‌ها/.test(x.querySelector("summary")?.textContent||""));
  return d?d.querySelectorAll(".tdt").length:-1;});
ok(nRest>=10,"بقیه فرم‌ها پنهان‌اند ولی حذف نشده‌اند ("+nRest+" فرم زیر «همه فرم‌ها»)");
/* سه چک‌لیست هفتگی از بیرون یک کاشی‌اند (انتخاب ناوگان پشت همان کاشی),
   پس شمار کاشی‌ها دو تا کمتر از شمار فرم‌هاست و هیچ فرمی گم نشده. */
const nAll=await p.evaluate(()=>SK_TODAY.length), nW=await p.evaluate(()=>WCHK.length);
ok(nKeep+nRest===nAll-nW+1,"جمع اضطراری و بقیه = همه فرم‌ها، با چک‌لیست هفتگیِ یکی‌شده");

console.log("\nخاموش کردن کلید، همه‌چیز برمی‌گردد");
await p.evaluate(()=>{LS.set("smp",false);render();}); await p.waitForTimeout(300);
await p.evaluate(()=>goTab("today",false)); await p.waitForTimeout(350);
const back=await p.evaluate(()=>[...document.querySelectorAll("#main h3,#main h2")].map(x=>x.textContent).join("|"));
ok(back.indexOf("صف تأیید")<0&&back.indexOf("نخستین فرم صبح")>=0,"چیدمان ۱.۶.۱ عیناً برگشت");
await p.evaluate(()=>{LS.set("smp",true);render();}); await p.waitForTimeout(250);

console.log("\nدکمه «از فایل» روی هر فرم");
const everyForm=await p.evaluate(async()=>{
  const miss=[];
  for(const k of SK_ORDER){
    shOpen(shNew(k,SK[k].mon?lastMonEnd():todayISO()));
    if(!document.querySelector('[data-td="ffile"]')) miss.push(k);
    shDraft=null; modalClose();
  }
  return miss;
});
ok(everyForm.length===0,"هر "+(await p.evaluate(()=>SK_ORDER.length))+" فرم دکمه ورود از فایل دارد"+(everyForm.length?": جا افتاد "+everyForm.join(","):""));

console.log("\nخواندن CSV و نگاشت ستون‌ها");
const r=await p.evaluate(async()=>{
  shOpen(shNew("dump",todayISO()));
  const csv="کمپرسی / تریلی,معدن,سرویس معدن,تناژ کارخانه\n۶۹۷۴۴,کوهسار,۴,۸۰\n۱۲۳۴۵,دره,۳,۶۰\n";
  await shFRead(new File([csv],"t.csv",{type:"text/csv"}));
  const m=JSON.parse(JSON.stringify(shF.map)), nr=shF.rows.length;
  shFApply(false);
  return {map:m,nr:nr,rows:JSON.parse(JSON.stringify(shDraft.rows))};
});
ok(r.nr===2,"دو سطر خوانده شد");
ok(r.map.m===0&&r.map.mine===1&&r.map.n===2&&r.map.tons===3,"چهار ستون خودکار تطبیق شد");
ok(r.map.cause===-1&&r.map.dest===-1,"ستون‌های نبوده در فایل خالی ماندند، نه حدس‌زده");
ok(r.rows.length===2&&r.rows[0].mine==="کوهسار"&&r.rows[1].n==="۳","ردیف‌های فرم از فایل پر شد");

console.log("\nفرم ردیف‌ثابت: تعداد ردیف عوض نمی‌شود");
const fx=await p.evaluate(async()=>{
  shOpen(shNew("imix",todayISO()));
  const n0=shDraft.rows.length;
  const csv="وضعیت,توضیح\nسالم,اول\nنیاز به بررسی,دوم\n";
  await shFRead(new File([csv],"t.csv",{type:"text/csv"}));
  shFApply(false);
  return {n0:n0,n1:shDraft.rows.length,r0:shDraft.rows[0].v,r1:shDraft.rows[1].n};
});
ok(fx.n0===fx.n1,"تعداد ردیف چک‌لیست دست‌نخورده ماند ("+fx.n1+")");
ok(fx.r0==="سالم"&&fx.r1==="دوم","سطر iام فایل در ردیف iام فرم نشست");

console.log("\nکارت حالت ساده در تنظیمات");
await p.evaluate(()=>{shDraft=null;modalClose();goTab("set",false);}); await p.waitForTimeout(350);
ok(await p.evaluate(()=>!!document.getElementById("smpOn")),"کلید حالت ساده در تنظیمات هست");
ok(await p.evaluate(()=>document.querySelectorAll("[data-smpf]").length===SK_TODAY.length),"برای هر فرم یک تیک انتخاب");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,120):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
