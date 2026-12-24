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
           warn:/همه‌ی داده‌ی کارخانه را می‌گیرد/.test(srvCard())};
 });
 t("صفحه‌ی ورود دکمه‌ی اسکن و چسباندن دارد", ui.pre);
 t("تنظیمات کارت راه‌اندازی و لینک نصب دارد", ui.set);
 t("درباره‌ی محرمانه بودن QR هشدار می‌دهد", ui.warn);


 // QR هر راننده باید توکن خودش را داشته باشد، نه رمز اپ
 const per=await p.evaluate(async()=>{
   LS.set("syncCfg",{url:"http://x.test:8788",token:"APP-SECRET"});
   S.users=[{id:"u1",user:"12ب345",name:"شکوری",role:"driver",stok:"a1b2c3d4e5f6a7b8c9d0e1f2",active:true},
            {id:"u2",user:"saeid",name:"سعید",role:"admin",stok:"ffffeeeeddddccccbbbbaaaa",active:true}];
   tokModal();
   const h=document.getElementById("modal").innerHTML;
   const btn=document.querySelector('[data-uqr="u1"]');
   if(btn) btn.click();
   await new Promise(z=>setTimeout(z,150));
   const h2=document.getElementById("modal").innerHTML;
   return {row:/data-uqr="u1"/.test(h), shown:/راه‌اندازی گوشی/.test(h2),
     warnApp:/رمز اپ/.test(h2), svg:/<svg/.test(h2)};
 });
 t("هر نفر در فهرست توکن‌ها دکمه‌ی QR دارد", per.row);
 t("QR شخصی همان نفر باز می‌شود", per.shown&&per.svg);
 t("می‌گوید توکن شخصی است نه رمز اپ", per.warnApp);

 const warn=await p.evaluate(()=>{
   LS.set("syncCfg",{url:"http://x.test:8788",token:"APP-SECRET"});
   const c=srvCard();
   return {full:/دسترسی کامل — فقط گوشی خودت/.test(c),
     drivers:/برای هر راننده/.test(c), chk:/id="syChk"/.test(c)};
 });
 t("کارت تنظیمات می‌گوید QRش دسترسی کامل می‌دهد", warn.full);
 t("راننده را به QR شخصی ارجاع می‌دهد", warn.drivers);
 t("دکمه‌ی بررسی محدودسازی سرور هست", warn.chk);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
