// «تعداد بارگیری: ۲۲» نباید رکورد تولید بسازد، و بازبینی ماه باید
// رکوردهای ساخته‌شده‌ی اشتباهِ قبلی را پیدا و پاک کند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});

 const TPL="سلام\nتاریخ: ۱۴۰۵/۰۹/۲۲\nشیفت: شب\nدستگاه: B\nمتراژ بار: ۱۷۷٫۲\nتناژ بار: ۴۲۸٫۳\nتعداد بارگیری: ۲۲";
 const r=await p.evaluate(t=>batchSmsParse(t,"2026-12-13",{}).map(x=>({v:x.volume,tn:x.tons,l:x.loads})),TPL);
 t("قالب رسمی یک رکورد می‌دهد، نه دو تا", r.length===1);
 t("متراژ درست خوانده شد", r[0]&&Math.abs(r[0].v-177.2)<0.01);
 t("تعداد بارگیری به‌عنوان متراژ ثبت نشد", !r.some(x=>Math.abs(x.v-22)<0.01));
 t("تعداد بارگیری در جای خودش نشست", r[0]&&r[0].l===22);

 const other=await p.evaluate(()=>[
   ["تعداد ۷ ماشین بارگیری شد متراژ بار ۵۰",batchSmsParse("تعداد ۷ ماشین بارگیری شد متراژ بار ۵۰","2026-12-13",{})],
   ["متراژ بار ۳۱۸ تناژ بار ۷۶۳۲۰۰",batchSmsParse("دستگاه B شیفت روز متراژ بار ۳۱۸ تناژ بار ۷۶۳۲۰۰","2026-12-13",{})]
 ].map(([k,v])=>({k,v:v.map(x=>({v:x.volume,l:x.loads}))})));
 t("حالت «تعداد ۷ ماشین» هم هنوز درست است",
   other[0].v.length===1&&other[0].v[0].l===7&&Math.abs(other[0].v[0].v-50)<0.01);
 t("پیام بدون تعداد دست‌نخورده ماند",
   other[1].v.length===1&&Math.abs(other[1].v[0].v-318)<0.01);

 // بازبینی ماه: رکورد اضافیِ ساخته‌شده با قاعده‌ی قدیمی
 const sc=await p.evaluate(tpl=>{
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ",shift:"شب"}];
   S.sms=[{id:"x1",contactId:"c1",date:"2026-12-13",rdate:"2026-12-13",body:tpl,status:"done"}];
   S.opprod=[
     {id:"s_x1_0",date:"2026-12-13",shift:"شب",contactId:"c1",volume:177.2,tons:428.3,loads:0,src:"sms"},
     {id:"s_x1_1",date:"2026-12-13",shift:"شب",contactId:"c1",volume:22,tons:0,loads:0,src:"sms"},
     {id:"m1",date:"2026-12-13",shift:"شب",contactId:"c1",volume:99,src:"manual"}
   ];
   LS.set("bfYM","1405/09");
   const L=opRescan("1405/09");
   return L.map(z=>({id:z.id,kind:z.kind,was:z.was,now:z.now}));
 },TPL);
 t("رکورد ساخته‌شده از «تعداد بارگیری» پیدا شد", sc.some(z=>z.id==="s_x1_1"&&z.kind==="drop"));
 t("ثبت دستی بازبینی نشد", !sc.some(z=>z.id==="m1"));
 t("رکورد درست هم اصلاح می‌شود (تعداد بارگیری جا افتاده بود)",
   sc.some(z=>z.id==="s_x1_0"&&z.kind==="fix"));

 const after=await p.evaluate(async()=>{
   opRescanBox("1405/09");
   await opRescanApply();
   return S.opprod.map(x=>({id:x.id,v:x.volume,l:x.loads}));
 });
 t("بعد از اعمال، رکورد اضافی رفت", !after.some(x=>x.id==="s_x1_1"));
 t("تعداد بارگیری روی رکورد اصلی نشست", after.some(x=>x.id==="s_x1_0"&&x.l===22));
 t("ثبت دستی دست‌نخورده ماند", after.some(x=>x.id==="m1"&&x.v===99));


 // رکورد صفر: فقط وقتی معنا دارد که متن گفته باشد تولیدی نبوده
 const z=await p.evaluate(()=>{
   const mk=t=>batchSmsParse(t,"2026-12-13",{shift:"شب"}).map(x=>({v:x.volume,txt:x.text}));
   return {plain:mk("سلام خسته نباشید"),
           decl:mk("سلام ۲۲ آذر شیفت شب بارگیری نداشتیم"),
           zdecl:bZeroDecl("امروز تولید نداشتیم"), znot:bZeroDecl("سلام خسته نباشید")};
 });
 t("جمله‌ی «بارگیری نداشتیم» صفرِ معنادار است", z.zdecl===true);
 t("سلام خالی اعلام صفر نیست", z.znot===false);

 const zr=await p.evaluate(()=>{
   S.contacts=[{id:"c1",name:"علیخانی",role:"اپراتور بچینگ",shift:"شب"}];
   S.sms=[{id:"z1",contactId:"c1",date:"2026-12-14",rdate:"2026-12-14",body:"سلام خسته نباشید",status:"done"},
          {id:"z2",contactId:"c1",date:"2026-12-14",rdate:"2026-12-14",body:"سلام ۲۳ آذر شیفت شب بارگیری نداشتیم",status:"done"}];
   S.opprod=[{id:"s_z1_0",date:"2026-12-14",shift:"شب",contactId:"c1",volume:0,tons:0,loads:0,src:"sms"},
             {id:"s_z2_0",date:"2026-12-14",shift:"شب",contactId:"c1",volume:0,tons:0,loads:0,src:"sms"}];
   return opRescan("1405/09").map(x=>({id:x.id,kind:x.kind,why:x.why}));
 });
 t("رکورد صفرِ بی‌دلیل برای حذف علامت خورد", zr.some(x=>x.id==="s_z1_0"&&x.kind==="drop"));
 t("رکورد صفرِ «نداشتیم» دست‌نخورده ماند", !zr.some(x=>x.id==="s_z2_0"));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
