// هر اوپراتور در هر شیفت یک ردیف با جمع متراژ؛ تفکیک دستگاه‌ها با یک کلیک.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const html=await p.evaluate(()=>{
   LS.set("bfYM","1405/08"); LS.set("opmOnlyMiss",false);
   S.machines=[{id:"a",name:"بچینگ A",type:"بچینگ",status:"فعال"},
               {id:"b",name:"بچینگ B",type:"بچینگ",status:"فعال"},
               {id:"c",name:"بچینگ C",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"امید طاهری",role:"اپراتور بچینگ"},
               {id:"c2",name:"حسین علیخانی",role:"اپراتور بچینگ"}];
   S.opprod=[
     {id:"o1",date:"2026-10-25",contactId:"c1",machineId:"a",volume:15,shift:"روز",src:"sms"},
     {id:"o2",date:"2026-10-25",contactId:"c1",machineId:"b",volume:25,shift:"روز",src:"sms"},
     {id:"o3",date:"2026-10-25",contactId:"c1",machineId:"c",volume:30,shift:"روز",src:"sms"},
     {id:"o4",date:"2026-10-25",contactId:"c2",machineId:"a",volume:40,shift:"شب",src:"sms"},
     {id:"o5",date:"2026-10-26",contactId:"c1",machineId:"a",volume:12.5,shift:"روز",src:"manual"}
   ];
   return opmCal("1405/08");
 });

 // ۱۵+۲۵+۳۰ = ۷۰، یک ردیف نه سه تا
 t("سه ثبتِ یک اوپراتور یک ردیف شد", (html.match(/data-opmrow=/g)||[]).length===3);
 t("جمع متراژ نمایش داده شد (۷۰)", /<b>۷۰<\/b>/.test(html));
 t("اعداد جزء دیگر در جدول نیستند", !/<b>۱۵<\/b>/.test(html)&&!/<b>۲۵<\/b>/.test(html)&&!/<b>۳۰<\/b>/.test(html));
 t("نام اوپراتور یک بار آمد", (html.match(/امید طاهری/g)||[]).length===2); // روز ۲۵ و روز ۲۶
 t("شمار ثبت‌ها کنار جمع آمد", /۳ ثبت/.test(html));
 t("ردیف گروهی کلید تفکیک دارد", /data-ocgrp="2026-10-25\|روز\|c1"/.test(html));
 t("ثبت تنها همچنان مستقیم اصلاح می‌شود", /data-ocedit="o4"/.test(html));
 t("ردیف گروهی هر سه شناسه را برای کشیدن دارد", /data-opmrow="o1,o2,o3"/.test(html));
 t("گرد کردن اعشار درست است", /<b>۱۲٫۵<\/b>/.test(html));

 const box=await p.evaluate(()=>{ opmGrpBox("2026-10-25","روز","c1"); return document.body.innerHTML; });
 t("تفکیک، نام هر سه دستگاه را دارد", /بچینگ A/.test(box)&&/بچینگ B/.test(box)&&/بچینگ C/.test(box));
 t("تفکیک، متراژ هر دستگاه را دارد", /<b>۱۵<\/b>/.test(box)&&/<b>۲۵<\/b>/.test(box)&&/<b>۳۰<\/b>/.test(box));
 t("تفکیک، جمع شیفت را بالا می‌گوید", /جمع متراژ ۷۰/.test(box));
 t("هر سطر تفکیک دکمه‌ی اصلاح خودش را دارد",
   /data-ocedit="o1"/.test(box)&&/data-ocedit="o2"/.test(box)&&/data-ocedit="o3"/.test(box));

 // جدول سه‌ستونی یک بار از عرض گوشی بیرون زد و ستون اصلاح دیده نمی‌شد
 const fit=await p.evaluate(()=>{
   opmGrpBox("2026-10-25","روز","c1");
   return [...document.querySelectorAll('#modal [data-ocedit]')].map(el=>{
     const r=el.getBoundingClientRect();
     return {x:Math.round(r.x),right:Math.round(r.right),w:Math.round(r.width)};
   });
 });
 t("هر سه سطر تفکیک رسم شده‌اند", fit.length===3);
 t("هیچ سطری بیرون صفحه نیست", fit.every(r=>r.x>=0&&r.right<=p.viewportSize().width+1));
 t("سطرها پهنای واقعی دارند", fit.every(r=>r.w>120));

 // کلیک واقعی: شنونده‌ی سراسری باید ردیف گروهی را بگیرد
 const opened=await p.evaluate(async()=>{
   document.getElementById("modal").hidden=true;
   document.getElementById("main").innerHTML=opmCal("1405/08");
   const el=document.querySelector('[data-ocgrp="2026-10-25|روز|c1"]');
   if(!el) return "ردیف پیدا نشد";
   el.click(); await new Promise(r=>setTimeout(r,250));
   return document.getElementById("modal").hidden?"باز نشد":document.body.innerHTML;
 });
 t("کلیک روی ردیف، تفکیک را باز می‌کند", /بچینگ B/.test(String(opened)));

 // اصلاح از داخل تفکیک
 const ed=await p.evaluate(async()=>{
   opmGrpBox("2026-10-25","روز","c1");
   document.querySelector('[data-ocedit="o2"]').click();
   await new Promise(r=>setTimeout(r,250));
   const has=!!document.getElementById("ocV");
   if(has){ document.getElementById("ocV").value="35"; await opmCellSave("2026-10-25","روز","o2"); }
   return {has,vol:(S.opprod.find(x=>x.id==="o2")||{}).volume};
 });
 t("از تفکیک می‌شود رفت به جعبه‌ی اصلاح", ed.has);
 t("اصلاح یک دستگاه ذخیره شد (شد "+ed.vol+")", ed.vol===35);

 const after=await p.evaluate(()=>opmCal("1405/08"));
 t("جمع بعد از اصلاح به‌روز شد (۸۰)", /<b>۸۰<\/b>/.test(after));

 // ثبت تنها در یک شیفت نباید برچسب شمارش بگیرد
 t("ثبت تنها برچسب «۱ ثبت» نمی‌گیرد", !/۱ ثبت/.test(after));

 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 await b.close(); process.exit(bad?1:0);
})();
