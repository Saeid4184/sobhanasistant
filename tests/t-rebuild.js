// بازسازی ماه: ثبت‌های پیامکی دور ریخته و از روی متن ذخیره‌شده از نو ساخته می‌شوند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const setup=()=>{
   LS.set("bfYM","1405/09");
   S.machines=[{id:"mA",name:"A",code:"A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"امید طاهری",role:"اپراتور بچینگ"}];
   S.sms=[
     // متراژ ۷۶٫۵ است؛ «تعداد بارگیری ۱۰» متراژ نیست
     {id:"m1",contactId:"c1",rdate:"2026-12-20",date:"2026-12-20",
      body:"سلام\nتاریخ: ۱۴۰۵/۰۹/۲۷\nشیفت: روز\nدستگاه: A\nمتراژ بار: 76.5\nتناژ بار: 184/800\nتعداد بارگیری: ۱۰\nتوقف: -"},
     {id:"m2",contactId:"c1",rdate:"2026-12-16",date:"2026-12-16",
      body:"تاریخ1405/9/25\nشیفت:شب\nدستگاه:A\nمتراژبار:۲۶\nتناژبار:63/000\nتعداد ماشین:4"}
   ];
   S.opprod=[
     // خوانش غلط قدیمی: دو رکورد از یک پیام، یکی از «تعداد بارگیری»
     {id:"s_m1_0",date:"2026-12-20",shift:"روز",contactId:"c1",machineId:"mA",volume:76.5,src:"sms"},
     {id:"s_m1_1",date:"2026-12-20",shift:"روز",contactId:"c1",machineId:"mA",volume:10,src:"sms"},
     {id:"s_m2_0",date:"2026-12-16",shift:"شب",contactId:"c1",machineId:"mA",volume:4,src:"sms"},
     // اینها نباید دست بخورند
     {id:"mn_1",date:"2026-12-20",shift:"شب",contactId:"c1",machineId:"mA",volume:50,src:"manual"},
     {id:"s_m9_0",date:"2026-12-17",shift:"روز",contactId:"c1",machineId:"mA",volume:99,src:"sms-fix"}
   ];
 };

 const R=await p.evaluate(S0=>{ eval("("+S0+")")(); const r=opRebuild("1405/09");
   return {del:r.del.map(x=>x.id).sort(), add:r.add.map(x=>({id:x.id,v:x.volume,d:x.date,sh:x.shift})),
           volOld:r.volOld, volNew:r.volNew, sids:r.sids, skip:r.skip}; }, setup.toString());

 t("هر سه ثبت پیامکی دور ریخته می‌شوند", JSON.stringify(R.del)===JSON.stringify(["s_m1_0","s_m1_1","s_m2_0"]));
 t("ثبت دستی دور ریخته نمی‌شود", !R.del.includes("mn_1"));
 t("ثبت اصلاح‌شده دور ریخته نمی‌شود", !R.del.includes("s_m9_0"));
 t("از هر پیام یک ثبت ساخته می‌شود", R.add.length===2);
 t("متراژ از «متراژ بار» می‌آید نه «تعداد بارگیری»", R.add.some(x=>x.v===76.5)&&!R.add.some(x=>x.v===10));
 t("«تعداد ماشین» هم متراژ نمی‌شود", R.add.some(x=>x.v===26)&&!R.add.some(x=>x.v===4));
 // پیام ۲۰ دسامبر رسیده ولی خودش می‌گوید ۱۴۰۵/۰۹/۲۷
 t("تاریخِ داخل متن جای تاریخ رسیدن پیام می‌نشیند",   // ۱۴۰۵/۰۹/۲۷ = ۲۰۲۶-۱۲-۱۸
   R.add.some(x=>x.id==="s_m1_0"&&x.d==="2026-12-18")&&!R.add.some(x=>x.d==="2026-12-20"));
 t("جمع قبل درست شمرده شد", R.volOld===90.5);
 t("جمع بعد درست شمرده شد", R.volNew===102.5);
 t("شمار پیام‌های ماه درست است", R.sids===2);

 // اعمال واقعی
 const after=await p.evaluate(async S0=>{ eval("("+S0+")")();
   opRebuildBox("1405/09"); await opRebuildApply();
   return (S.opprod||[]).map(x=>({id:x.id,v:x.volume,src:x.src})).sort((a,b)=>a.id<b.id?-1:1);
 }, setup.toString());
 t("بعد از اعمال، ثبت غلط «۱۰» رفته", !after.some(x=>x.v===10));
 t("بعد از اعمال، ثبت غلط «۴» رفته", !after.some(x=>x.v===4));
 t("ثبت دستی سر جایش است", after.some(x=>x.id==="mn_1"&&x.v===50));
 t("ثبت اصلاح‌شده سر جایش است", after.some(x=>x.id==="s_m9_0"&&x.v===99));
 t("ثبت‌های تازه src=sms دارند", after.filter(x=>x.id.startsWith("s_m1")||x.id.startsWith("s_m2")).every(x=>x.src==="sms"));

 // پیامی که متنش پاک شده نباید رکوردش را از دست بدهد
 const gone=await p.evaluate(S0=>{ eval("("+S0+")")();
   S.sms=S.sms.filter(m=>m.id!=="m2");
   const r=opRebuild("1405/09");
   return {del:r.del.map(x=>x.id), gone:r.skip.gone}; }, setup.toString());
 t("ثبتِ پیامِ پاک‌شده دور ریخته نمی‌شود", !gone.del.includes("s_m2_0"));
 t("و در گزارش شمرده می‌شود", gone.gone===1);

 // ماه دیگر نباید دست بخورد
 const other=await p.evaluate(S0=>{ eval("("+S0+")")();
   const r=opRebuild("1405/08"); return r.del.length+r.add.length; }, setup.toString());
 t("ماه دیگر دست نمی‌خورد", other===0);

 // دکمه در صفحه هست و جعبه را باز می‌کند
 const btn=await p.evaluate(async S0=>{ eval("("+S0+")")();
   document.getElementById("main").innerHTML=vOpMon();
   const el=document.getElementById("opmRebuild"); if(!el) return "دکمه نیست";
   el.click(); await new Promise(r=>setTimeout(r,250));
   return document.getElementById("modal").hidden?"باز نشد":document.body.innerHTML; }, setup.toString());
 t("دکمه‌ی بازسازی در صفحه هست و جعبه را باز می‌کند", /بازسازی آذر/.test(String(btn)));
 t("جعبه، جمع قبل و بعد را می‌گوید", /۹۰٫۵/.test(String(btn))&&/۱۰۲٫۵/.test(String(btn)));
 t("جعبه هشدار برگشت‌ناپذیری دارد", /برگشت ندارد/.test(String(btn)));

 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 await b.close(); process.exit(bad?1:0);
})();
