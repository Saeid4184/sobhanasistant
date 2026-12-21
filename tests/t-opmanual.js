// ورود دستی برای روزهای بی‌گزارش، و اصلاح دستی ثبت‌های موجود.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const seed=()=>p.evaluate(()=>{
   LS.set("bfYM","1405/08");
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال",active:true}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"},
               {id:"c2",name:"علیخانی",role:"اپراتور بچینگ"}];
   S.opprod=[
     {id:"s_x_0",date:"2026-10-24",shift:"روز",contactId:"c1",machineId:"b1",volume:100,src:"sms"},
     {id:"s_x_1",date:"2026-10-24",shift:"شب",contactId:"c2",machineId:"b1",volume:80,src:"sms"},
     {id:"s_x_2",date:"2026-10-25",shift:"روز",contactId:"c1",machineId:"b1",volume:120,src:"sms"}];
   S.sms=[]; S.log=[]; S.faults=[]; S.stops=[]; S.att=[];
 });

 await seed();
 const G=await p.evaluate(()=>{ const g=opmDays("1405/08");
   return {n:g.days.length, sh:g.shifts, sms:g.sms, man:g.manual,
     d24:g.days.find(x=>x.date==="2026-10-24"),
     d25:g.days.find(x=>x.date==="2026-10-25")}; });
 t("شیفت‌ها از تنظیمات آمد: "+G.sh.join("، "), G.sh.length>=2);
 t("روز ۲۴ هر دو شیفتش پر است", G.d24&&G.d24.miss===0);
 t("روز ۲۵ یک شیفتش خالی است", G.d25&&G.d25.miss===1);
 t("سه ثبت پیامکی شمرده شد", G.sms===3);
 t("هنوز ثبت دستی نیست", G.man===0);

 // روز آینده نباید «جا افتاده» شمرده شود
 const fut=await p.evaluate(()=>{
   const g=opmDays(bfMonths(1)[0]);
   return g.days.every(d=>d.date<=todayISO());
 });
 t("روزهای آینده در تقویم نیامدند", fut===true);

 // ثبت دستی برای شیفت خالی
 const add=await p.evaluate(async()=>{
   opmCellBox("2026-10-25","شب","");
   document.getElementById("ocOp").value="c2";
   document.getElementById("ocM").value="b1";
   document.getElementById("ocV").value="75";
   document.getElementById("ocN").value="از دفتر شیفت";
   const okk=await opmCellSave("2026-10-25","شب","");
   const r=S.opprod.find(x=>x.date==="2026-10-25"&&x.shift==="شب");
   return {okk, r:r&&{id:r.id,v:r.volume,t:r.tons,src:r.src,c:r.contactId,n:r.note}};
 });
 console.log("");
 t("ثبت دستی ذخیره شد", add.okk===true&&!!add.r);
 t("حجم درست ثبت شد", add.r&&add.r.v===75);
 t("تن از حجم حساب شد", add.r&&add.r.t>180&&add.r.t<190);
 t("نشان «دستی» خورد", add.r&&add.r.src==="manual");
 t("اوپراتور و توضیح ثبت شد", add.r&&add.r.c==="c2"&&/دفتر شیفت/.test(add.r.n));

 const g2=await p.evaluate(()=>{ const g=opmDays("1405/08");
   return {man:g.manual, miss:g.days.reduce((a,d)=>a+d.miss,0)}; });
 t("حالا یک ثبت دستی هست", g2.man===1);

 // اصلاح یک ثبت پیامکی
 const fix=await p.evaluate(async()=>{
   opmCellBox("2026-10-24","روز","s_x_0");
   document.getElementById("ocV").value="110";
   await opmCellSave("2026-10-24","روز","s_x_0");
   const r=S.opprod.find(x=>x.id==="s_x_0");
   return {v:r.volume, src:r.src, hist:(r.hist||[]).length, old:(r.hist||[])[0]};
 });
 console.log("");
 t("حجم اصلاح شد", fix.v===110);
 t("نشان «اصلاح‌شده» خورد، نه «دستی»", fix.src==="sms-fix");
 t("مقدار قبلی در سابقه ماند", fix.hist===1&&fix.old&&fix.old.v===100);

 // حجم صفر نباید قبول شود
 const bad0=await p.evaluate(async()=>{
   opmCellBox("2026-10-26","روز","");
   document.getElementById("ocV").value="0";
   window.alert=()=>{};
   return await opmCellSave("2026-10-26","روز","");
 });
 t("حجم صفر رد شد", bad0===false);

 // نما
 const html=await p.evaluate(()=>{ ME={id:"u1",name:"ادمین",role:"admin"}; return opmCal("1405/08"); });
 console.log("");
 t("تقویم رندر شد", /روزهای ماه/.test(html));
 t("دکمه‌ی ثبت برای خانه‌ی خالی هست", /data-ocadd/.test(html));
 t("ثبت موجود قابل اصلاح است", /data-ocedit/.test(html));
 t("شمارش منبع‌ها نشان داده شد", /از پیامک/.test(html)&&/دستی/.test(html));

 // مدیر فقط می‌بیند، ثبت نمی‌کند
 const mgr=await p.evaluate(()=>{ ME={id:"u2",name:"مدیر",role:"manager"}; return opmCal("1405/08"); });
 t("مدیر دکمه‌ی ثبت نمی‌بیند", !/data-ocadd/.test(mgr));

 // صافی «فقط بدون ثبت»
 const f1=await p.evaluate(()=>{ ME={id:"u1",name:"ادمین",role:"admin"};
   LS.set("opmOnlyMiss",false); return (opmCal("1405/08").match(/<tr/g)||[]).length; });
 const f2=await p.evaluate(()=>{ LS.set("opmOnlyMiss",true);
   const h=opmCal("1405/08"); LS.set("opmOnlyMiss",false);
   return (h.match(/<tr/g)||[]).length; });
 t("صافی ردیف‌ها را کم می‌کند ("+f1+" → "+f2+")", f2<f1&&f2>1);
 t("ستون تاریخ با شیفت روز اشتباه نمی‌شود",
   /<th>تاریخ<\/th>/.test(await p.evaluate(()=>opmCal("1405/08"))));

 // در گزارش رسمی
 const out=await p.evaluate(()=>{ ME=null; return opmBody(opmData("1405/08"),"1405/08"); });
 console.log("");
 t("کارت «کامل بودن داده» در گزارش هست", /کامل بودن داده/.test(out));
 t("و تفکیک پیامک و دستی را می‌گوید", /از پیامک/.test(out)&&/ثبت دستی/.test(out));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
