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


 // بازبینی با دستیار: پیشنهاد می‌دهد، خودش چیزی ثبت نمی‌کند
 const ai=await p.evaluate(async()=>{
   LS.set("cfg",{url:"https://ai.test",token:"tk"});
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ",shift:"شب"}];
   S.sms=[{id:"a1",contactId:"c1",date:"2026-12-15",rdate:"2026-12-15",body:"۸۲ متر بار زدم با دستگاه c",status:"done"},
          {id:"a2",contactId:"c1",date:"2026-12-15",rdate:"2026-12-15",body:"سلام حقوق این ماه کی واریز میشه",status:"done"}];
   S.opprod=[{id:"s_a1_0",date:"2026-12-15",shift:"شب",contactId:"c1",volume:9,tons:0,loads:0,src:"sms"},
             {id:"s_a2_0",date:"2026-12-15",shift:"شب",contactId:"c1",volume:0,tons:0,loads:0,src:"sms"}];
   let seen=null;
   window.fetch=async(u,o)=>{ seen=JSON.parse(o.body).prompt||"";
     return {ok:true,status:200,json:async()=>({text:JSON.stringify([
       {id:"a1",m3:82,tons:null,loads:null,none:false,zero:false,why:"۸۲ متر یعنی متراژ"},
       {id:"a2",m3:null,tons:null,loads:null,none:true,zero:false,why:"پرسش حقوق است"}])})}; };
   const L=window.__aiL=await opRescanAI("1405/09");
   return {L:L.map(z=>({id:z.id,kind:z.kind,now:z.now,ai:z.ai,why:z.why})),
     askedCount:/تعداد بارگیری/.test(seen), askedIds:/id: a1/.test(seen),
     vol:S.opprod.find(x=>x.id==="s_a1_0").volume};
 });
 t("متن پیام‌ها با قاعده‌های کارخانه به دستیار می‌رود", ai.askedCount&&ai.askedIds);
 t("دستیار متراژ درست را پیشنهاد می‌دهد (۹ ← ۸۲)",
   ai.L.some(z=>z.id==="s_a1_0"&&z.kind==="fix"&&z.now===82));
 t("پیام غیرتولیدی را برای حذف می‌دهد", ai.L.some(z=>z.id==="s_a2_0"&&z.kind==="drop"));
 t("پیشنهادها نشان‌دار دستیارند", ai.L.every(z=>z.ai===1&&/^دستیار:/.test(z.why)));
 t("تا تأیید نکنی چیزی عوض نمی‌شود", ai.vol===9);

 const applied=await p.evaluate(async()=>{
   opRescanBox("1405/09",window.__aiL);
   await opRescanApply();
   return S.opprod.map(x=>({id:x.id,v:x.volume}));
 });
 t("بعد از تأیید، پیشنهاد دستیار اعمال شد",
   applied.some(x=>x.id==="s_a1_0"&&x.v===82)&&!applied.some(x=>x.id==="s_a2_0"));


 // تاریخ غلط هم باید در بازبینی پیدا و اصلاح شود
 const dt=await p.evaluate(()=>{
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ",shift:"روز"}];
   S.sms=[{id:"d1",contactId:"c1",date:"2026-11-28",rdate:"2026-11-28",
           body:"ششم اذر ماه178متر بار بتناژ 433400 با دستگاه b",status:"done"}];
   S.opprod=[{id:"s_d1_0",date:"2026-11-28",shift:"روز",contactId:"c1",volume:178,tons:433.4,loads:0,src:"sms"}];
   LS.set("bfYM","1405/09");
   return opRescan("1405/09").map(z=>({id:z.id,kind:z.kind,d:z.g&&z.g.date,why:z.why}));
 });
 t("تاریخِ حرفیِ غلط در بازبینی پیدا شد", dt.some(z=>z.id==="s_d1_0"&&z.kind==="fix"));
 t("تاریخ درست پیشنهاد شد (۶ آذر)", dt[0]&&dt[0].d==="2026-11-27");
 t("دلیلش تاریخ را نشان می‌دهد", dt[0]&&/تاریخ/.test(dt[0].why||""));

 const dtA=await p.evaluate(async()=>{
   opRescanBox("1405/09");
   await opRescanApply();
   const r=S.opprod.find(x=>x.id==="s_d1_0");
   return r?{d:r.date,v:r.volume}:null;
 });
 t("بعد از اعمال، رکورد به روز درست رفت", dtA&&dtA.d==="2026-11-27");
 t("متراژ همان ماند", dtA&&dtA.v===178);

 // حس فشردن روی دکمه‌ها
 const css=await p.evaluate(()=>{
   const b=document.createElement("button"); b.textContent="x"; document.body.appendChild(b);
   const sheets=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch(e){return []}});
   const has=sel=>sheets.some(r=>r.selectorText&&r.selectorText.includes(sel));
   return {press:has("button:not(:disabled):active"), tile:has(".tdt:active"),
     reduce:sheets.some(r=>r.conditionText&&/reduced-motion/.test(r.conditionText))};
 });
 t("دکمه‌ها حالت فشرده دارند", css.press);
 t("کاشی‌ها هم همین‌طور", css.tile);
 t("برای کسی که انیمیشن نمی‌خواهد، حرکت خاموش است", css.reduce);


 // بارگیریِ جاافتاده: گزارش چندروزه که فقط یک پاره‌اش رکورد شده بود
 const miss=await p.evaluate(()=>{
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ",shift:"روز"}];
   S.machines=[];
   S.sms=[{id:"n1",contactId:"c1",date:"2026-12-22",rdate:"2026-12-22",status:"done",
     body:"بیستو سوم اذر ماه بارگیری 48متر بتناژ114000 با دستگاه سی\nبیستو چهارم اذر ماه 48.1باتناژ 114800"}];
   S.sms[0].rdate="2026-12-20"; S.sms[0].date="2026-12-20";
   S.opprod=[{id:"s_n1_0",date:"2026-12-20",shift:"روز",contactId:"c1",volume:48,tons:114,loads:0,src:"sms"}];
   LS.set("bfYM","1405/09");
   return opRescan("1405/09").map(z=>({id:z.id,kind:z.kind,now:z.now,d:z.g&&z.g.date,why:z.why}));
 });
 t("پاره‌ی جاافتاده پیدا شد", miss.some(z=>z.kind==="add"&&Math.abs(z.now-48.1)<0.01));
 t("پاره‌ی جاافتاده روز خودش را دارد", miss.some(z=>z.kind==="add"&&z.d==="2026-12-15"));
 t("رکورد موجود هم تاریخش اصلاح می‌شود", miss.some(z=>z.id==="s_n1_0"&&z.kind==="fix"&&z.d==="2026-12-14"));

 const missA=await p.evaluate(async()=>{
   opRescanBox("1405/09"); await opRescanApply();
   return S.opprod.map(x=>({id:x.id,d:x.date,v:x.volume})).sort((a,b)=>a.id<b.id?-1:1);
 });
 t("بعد از اعمال، هر دو بارگیری سر جای خودشان‌اند",
   missA.length===2&&missA[0].d==="2026-12-14"&&missA[1].d==="2026-12-15");

 const dup=await p.evaluate(()=>{
   S.opprod=[{id:"s_n1_0",date:"2026-12-14",shift:"روز",contactId:"c1",volume:48,tons:114,loads:0,src:"sms"},
             {id:"m9",date:"2026-12-15",shift:"روز",contactId:"c1",volume:48.1,src:"manual"}];
   return opRescan("1405/09").filter(z=>z.kind==="add").length;
 });
 t("اگر همان بارگیری دستی ثبت شده باشد، تکراری ساخته نمی‌شود", dup===0);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
