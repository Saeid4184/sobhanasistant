// تقویم گزارش اوپراتورها: ثبت موجود باید دیده‌شدنی و قابل اصلاح باشد و شیفتش عوض شود.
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
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"}];
   S.opprod=[
     {id:"o1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:100,shift:"روز",src:"sms"},
     {id:"o2",date:"2026-10-26",contactId:"c1",machineId:"b1",volume:60,shift:"",src:"sms"}
   ];
   return opmCal("1405/08");
 });

 t("ثبت موجود نشانه‌ی اصلاح دارد", /class="opmed"/.test(html)&&/opmpen/.test(html));
 t("ثبت موجود کلیدِ اصلاح دارد", /data-ocedit="o1"/.test(html));
 t("شیفت پر هم «+ ثبت دیگر» دارد", /\+ ثبت دیگر/.test(html));
 t("شیفت خالی همچنان دکمه‌ی ثبت دارد", /data-ocadd=/.test(html));
 t("ستون «بدون شیفت» برای ثبت بی‌شیفت آمد", /بدون شیفت/.test(html)&&/data-ocedit="o2"/.test(html));
 t("راهنما از اصلاح شیفت می‌گوید", /شیفتش را اصلاح/.test(html));

 const box=await p.evaluate(()=>{ opmCellBox("2026-10-25","روز","o1");
   return document.body.innerHTML; });
 t("جعبه‌ی اصلاح انتخابگر شیفت دارد", /id="ocSh"/.test(box));
 t("شیفت فعلی در انتخابگر انتخاب شده", /value="روز" selected/.test(box));

 const moved=await p.evaluate(async()=>{
   document.getElementById("ocSh").value="شب";
   document.getElementById("ocV").value="120";
   await opmCellSave("2026-10-25","روز","o1");
   const r=S.opprod.find(x=>x.id==="o1");
   return {shift:r.shift,vol:r.volume,src:r.src};
 });
 t("شیفت ثبت عوض شد (شد "+moved.shift+")", moved.shift==="شب");
 t("متراژ اصلاح شد (شد "+moved.vol+")", moved.vol===120);
 t("ثبت پیامکیِ دست‌خورده «اصلاح‌شده» شد", moved.src==="sms-fix");

 const fixed=await p.evaluate(async()=>{
   opmCellBox("2026-10-26","","o2");
   const has=/بدون شیفت/.test(document.body.innerHTML);
   document.getElementById("ocSh").value="روز";
   document.getElementById("ocV").value="60";
   await opmCellSave("2026-10-26","","o2");
   return {has,shift:S.opprod.find(x=>x.id==="o2").shift};
 });
 t("ثبت بی‌شیفت گزینه‌ی «بدون شیفت» دارد", fixed.has);
 t("ثبت بی‌شیفت صاحب شیفت شد", fixed.shift==="روز");

 const after=await p.evaluate(()=>opmCal("1405/08"));
 t("بعد از اصلاح، ستون بدون شیفت برداشته شد", !/بدون شیفت/.test(after));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
