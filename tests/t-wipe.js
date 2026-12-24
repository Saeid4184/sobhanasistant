// پاک‌سازی کامل: تأیید تایپی، پشتیبان، و خواندن دوباره از گوشی.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 p.on("dialog",d=>d.accept());
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const seed=()=>{
   S.contacts=[{id:"c1",name:"اپراتور",role:"اپراتور بچینگ",phone:"09120000000"}];
   S.sms=[{id:"sms1",contactId:"c1",body:"متن",status:"new",date:Date.now()}];
   S.smsSeg=[{id:"g1",smsId:"sms1"}];
   S.opprod=[{id:"s_sms1_0",date:"2026-12-18",shift:"روز",contactId:"c1",volume:50,src:"sms"},
             {id:"mn1",date:"2026-12-18",shift:"شب",contactId:"c1",volume:20,src:"manual"}];
   window.__bk=0; window.__sync=null;
   window.bkFile=async()=>{ window.__bk++; };
   window.syncSms=async(manual,days)=>{ window.__sync={manual,days}; };
 };

 // بدون عبارت تأیید، هیچ‌چیز پاک نمی‌شود
 const noWord=await p.evaluate(async S0=>{ eval("("+S0+")")();
   opWipeBox(); document.getElementById("wpOk").value="بله";
   await opWipeRun();
   return {prod:S.opprod.length,sms:S.sms.length,bk:window.__bk,sync:window.__sync};
 }, seed.toString());
 t("بدون عبارت تأیید چیزی پاک نمی‌شود", noWord.prod===2&&noWord.sms===1);
 t("بدون تأیید پشتیبان هم گرفته نمی‌شود", noWord.bk===0);
 t("بدون تأیید خواندن دوباره شروع نمی‌شود", noWord.sync===null);

 const run=await p.evaluate(async S0=>{ eval("("+S0+")")();
   opWipeBox(); document.getElementById("wpOk").value="پاک کن";
   await opWipeRun();
   return {prod:S.opprod.length,sms:S.sms.length,seg:S.smsSeg.length,
           bk:window.__bk,sync:window.__sync,since:LS.get("smsSince",-1)};
 }, seed.toString());
 t("ثبت‌های تولید پاک شدند", run.prod===0);
 t("پیامک‌های ذخیره‌شده پاک شدند", run.sms===0);
 t("قطعه‌های پیامک پاک شدند", run.seg===0);
 t("اول پشتیبان گرفته شد", run.bk===1);
 t("نشانه‌ی آخرین خواندن صفر شد", run.since===0);
 t("خواندن دوباره شروع شد", !!run.sync&&run.sync.manual===true);
 t("بازه‌ی خواندن ۹۰ روز است", run.sync&&run.sync.days===90);

 // جعبه هشدار برگشت‌ناپذیری دارد
 const box=await p.evaluate(S0=>{ eval("("+S0+")")(); opWipeBox(); return document.body.innerHTML; }, seed.toString());
 t("جعبه می‌گوید برگشت ندارد", /برگشت ندارد/.test(box));
 t("جعبه شمار ثبت‌ها و پیامک‌ها را می‌گوید", /۲ ثبت تولید/.test(box)&&/۱ پیامک/.test(box));
 t("تیک پشتیبان از پیش زده است", /id="wpBk"[^>]*checked/.test(box));

 // دکمه در صفحه‌ی پیامک‌ها هست
 const btn=await p.evaluate(async S0=>{ eval("("+S0+")")();
   goTab("sms"); await new Promise(r=>setTimeout(r,400));
   return !!document.getElementById("smsWipe"); }, seed.toString());
 t("دکمه در صفحه‌ی پیامک‌ها هست", btn);

 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 await b.close(); process.exit(bad?1:0);
})();
