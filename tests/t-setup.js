// راه‌اندازی گوشی تازه: لینک نصب و QR آدرس سرور و رمز.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});

 const r=await p.evaluate(()=>{
   LS.set("syncCfg",{url:"http://185.220.100.12:8788",token:"S0bhan-2026-x7",auto:true});
   const c=setupCode();
   let qr=true; try{ qrSvgOf(c,260); }catch(e){ qr=false; }
   let apk=true; try{ qrSvgOf(APK_URL,220); }catch(e){ apk=false; }
   LS.set("syncCfg",{});
   const applied=setupApply(c), after=LS.get("syncCfg",{})||{};
   return {c,qr,apk,applied,after,junk:setupApply("https://example.com")};
 });
 t("کد راه‌اندازی ساخته می‌شود", /^sobhanbeton:\/\/s\?u=/.test(r.c));
 t("کوتاه‌تر از ظرفیت QR است ("+r.c.length+" نویسه)", r.c.length<=100&&r.qr);
 t("لینک نصب هم QR می‌شود", r.apk);
 t("اسکن، آدرس سرور را می‌نشاند", r.applied&&r.after.url==="http://185.220.100.12:8788");
 t("رمز هم می‌نشیند", r.after.token==="S0bhan-2026-x7");
 t("همگام‌سازی خودکار روشن می‌ماند", r.after.auto!==false);
 t("هر متنی کد راه‌اندازی نیست", r.junk===false);

 const noCfg=await p.evaluate(()=>{ LS.set("syncCfg",{}); LS.set("cfg",{}); return setupCode(); });
 t("بدون آدرس و رمز، کدی ساخته نمی‌شود", noCfg==="");

 // دکمه‌ها در صفحه‌ی ورود و در تنظیمات
 const ui=await p.evaluate(()=>{
   LS.set("syncCfg",{url:"http://x.test:8788",token:"tk"});
   return {pre:/id="syPreQr"/.test(lockForm())&&/id="syPrePaste"/.test(lockForm()),
           set:/id="setupQr"/.test(srvCard())&&/id="apkCopy"/.test(srvCard()),
           warn:/رمز سرور را در خود دارد/.test(srvCard())};
 });
 t("صفحه‌ی ورود دکمه‌ی اسکن و چسباندن دارد", ui.pre);
 t("تنظیمات کارت راه‌اندازی و لینک نصب دارد", ui.set);
 t("درباره‌ی محرمانه بودن QR هشدار می‌دهد", ui.warn);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
