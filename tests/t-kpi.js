// شاخص‌های کلیدی — بند ۱۳ سند.
// مهم‌تر از درستی عدد: جایی که داده کم است عدد ندهد.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 // ---- بدون هیچ داده‌ای ----
 const empty=await p.evaluate(()=>{
   S.machines=[]; S.stops=[]; S.cases=[]; S.faults=[]; S.tasks=[];
   const K=kpiData("2026-12-01","2026-12-10");
   return {a:K.avail,m:K.mttr,b:K.mtbf,d:K.dstop,p:K.pmPct};
 });
 t("بدون ماشین، آماده‌به‌کاری عدد نمی‌دهد", empty.a===null);
 t("بدون پرونده، MTTR عدد نمی‌دهد", empty.m===null);
 t("بدون خرابی، MTBF عدد نمی‌دهد", empty.b===null);
 t("بدون سرویس، شاخص سرویس عدد نمی‌دهد", empty.p===null);

 const html0=await p.evaluate(()=>kpiExtra());
 t("به جای عدد، «داده ناکافی» نشان داده شد", (html0.match(/داده ناکافی/g)||[]).length>=4);

 // ---- با داده‌ی واقعی و قابل حساب ----
 const K=await p.evaluate(()=>{
   // ۲ ماشین × ۱۰ روز × ۲۴ ساعت = ۴۸۰ ساعت = ۲۸۸۰۰ دقیقه
   S.machines=[{id:"m1",name:"م۱",type:"میکسر",active:true},
               {id:"m2",name:"م۲",type:"میکسر",active:true},
               {id:"m3",name:"م۳",type:"میکسر",active:false}];  // غیرفعال نباید شمرده شود
   S.stops=[
     {id:"s1",date:"2026-12-02",machineId:"m1",min:600,cat:"خرابی فنی"},
     {id:"s2",date:"2026-12-03",machineId:"m2",min:240,cat:"انتظار قطعه"},
     {id:"s3",date:"2026-12-04",machineId:"m1",min:120,cat:"شست‌وشو"},
     {id:"s4",date:"2026-12-05",machineId:"m2",min:900,cat:"نبود مأموریت"},
     {id:"s5",date:"2026-11-01",machineId:"m1",min:999,cat:"خرابی فنی"}  // خارج از بازه
   ];
   const h=3600000;
   S.cases=[
     {id:"c1",kind:"توقف / خرابی",openedAt:new Date("2026-12-02T08:00:00").getTime(),
      closedAt:new Date("2026-12-02T18:00:00").getTime(),dur:600},
     {id:"c2",kind:"توقف / خرابی",openedAt:new Date("2026-12-03T08:00:00").getTime(),
      closedAt:new Date("2026-12-03T12:00:00").getTime(),dur:240},
     {id:"c3",kind:"توقف / خرابی",openedAt:new Date("2026-12-04T08:00:00").getTime(),
      closedAt:0,dur:0},                                   // باز، نباید شمرده شود
     {id:"c4",kind:"چیز دیگر",openedAt:new Date("2026-12-05T08:00:00").getTime(),
      closedAt:new Date("2026-12-05T09:00:00").getTime(),dur:60}
   ];
   S.faults=[{id:"f1",date:"2026-12-02",machineId:"m1"},
             {id:"f2",date:"2026-12-03",machineId:"m2"},
             {id:"f3",date:"2026-11-01",machineId:"m1"}];  // خارج از بازه
   S.tasks=[
     {id:"t1",kind:"pm",machineId:"m1",due:"2026-12-16",interval:14,lastDone:"2026-12-02"}, // موعد ۱۲-۰۲ → به‌موقع
     {id:"t2",kind:"pm",machineId:"m2",due:"2026-12-18",interval:14,lastDone:"2026-12-06"}, // موعد ۱۲-۰۴ → دیر
     {id:"t3",kind:"pm",machineId:"m1",due:"",interval:0,lastDone:"2026-12-05"},            // بی‌موعد
     {id:"t4",kind:"wash",machineId:"m1",due:"2026-12-01",interval:7,lastDone:"2026-12-01"} // نوع دیگر
   ];
   return kpiData("2026-12-01","2026-12-10");
 });
 console.log("");
 t("ماشین غیرفعال در پایه شمرده نشد", K.nM===2);
 t("۱۰ روز بازه", K.D===10);
 t("زمان برنامه‌ریزی‌شده ۲۸۸۰۰ دقیقه", K.planMin===28800);
 t("توقف خارج از بازه شمرده نشد", K.unpMin===840);
 t("توقف ناخواسته ۲ مورد", K.unp===2);
 t("شست‌وشو جزو برنامه‌ریزی‌شده", K.pln===1);
 t("«نبود مأموریت» نه ناخواسته نه برنامه‌ریزی‌شده", K.other===1);

 console.log("");
 const expA=+(100*(28800-840)/28800).toFixed(1);
 t("آماده‌به‌کاری "+K.avail+"٪ (انتظار "+expA+")", K.avail===expA);
 t("نرخ توقف مکمل آن است", Math.abs(K.avail+K.dstop-100)<0.2);
 t("MTTR از دو پرونده‌ی بسته: ۴۲۰ دقیقه", K.mttr===420);
 t("پرونده‌ی باز در MTTR نیامد", K.nCase===2);
 t("پرونده‌ی نوع دیگر در MTTR نیامد", K.nCase===2);
 t("MTBF بر پایه‌ی ۲ خرابی درون بازه", K.nFault===2&&K.mtbf===Math.round((28800-840)/2));

 console.log("");
 t("سه سرویس pm شمرده شد، نه کارواش", K.pmDone===3);
 t("یکی به‌موقع بود", K.pmOn===1);
 t("سرویس بی‌موعد کنار گذاشته شد", K.pmNoDue===1);
 t("درصد از ۲ تای موعددار حساب شد", K.pmPct===50);

 // ---- نما ----
 const html=await p.evaluate(()=>kpiExtra());
 console.log("");
 t("هر پنج شاخص رندر شد", /آماده‌به‌کاری/.test(html)&&/MTTR/.test(html)
   &&/MTBF/.test(html)&&/نرخ توقف/.test(html)&&/سرویس به‌موقع/.test(html));
 t("هر شاخص تعریف دارد", (html.match(/<b>تعریف:<\/b>/g)||[]).length===5);
 t("هر شاخص فرمول دارد", (html.match(/<b>فرمول:<\/b>/g)||[]).length===5);
 t("هر شاخص محدودیت دارد", (html.match(/<b>محدودیت:<\/b>/g)||[]).length===5);
 t("پایه‌ی محاسبه نشان داده شد", /زمان برنامه‌ریزی‌شده = ماشین فعال/.test(html));
 t("تفکیک توقف‌ها توضیح داده شد", /نه این و نه آن/.test(html));
 t("شاخص راننده عمداً عدد نمی‌دهد", /عددِ یکجا برای راننده نمی‌سازیم/.test(html));

 // ---- سقف ۴۸ ساعت باید اعلام شود ----
 const cap=await p.evaluate(()=>{
   S.cases=[{id:"c9",kind:"توقف / خرابی",openedAt:new Date("2026-12-02T08:00:00").getTime(),
     closedAt:new Date("2026-12-05T08:00:00").getTime(),dur:48*60}];
   return {n:kpiData("2026-12-01","2026-12-10").capped, h:kpiExtra()};
 });
 console.log("");
 t("پرونده‌ی خورده به سقف شمرده شد", cap.n===1);
 t("و در محدودیت اعلام شد", /به این سقف خورده/.test(cap.h));

 // ---- ساعت کاری از تنظیمات ----
 const cfg=await p.evaluate(()=>{ LS.set("cfg",{kpiHours:12});
   const K=kpiData("2026-12-01","2026-12-10"); LS.set("cfg",{}); return K.planMin; });
 t("ساعت کاری از تنظیمات خوانده شد (۱۲ ساعت → ۱۴۴۰۰)", cfg===14400);


 // ---- تعمیرهای فایل ماهانه که شاخص‌ها نمی‌بینند ----
 const ws=await p.evaluate(()=>{
   S.mrsrc=[{id:"w1",ym:"1405/09",kind:"ws",at:Date.now(),data:[
     {date:"2026-12-03",raw:"۱۲ع۳۴۵",desc:"تعویض لنت"},
     {date:"2026-12-05",raw:"۲۲ع۱۱۱",desc:"نشتی"},
     {date:"2026-11-01",raw:"۳۳ع۲۲۲",desc:"خارج از بازه"}]},
     {id:"w2",ym:"1405/09",kind:"att",at:Date.now(),data:[{date:"2026-12-04"}]}];
   const K=kpiData("2026-12-01","2026-12-10");
   return {n:K.wsOnly, h:kpiExtra()};
 });
 console.log("");
 t("دو اعزامِ درون بازه شمرده شد (شد "+ws.n+")", ws.n===2);
 t("اعزام خارج از بازه شمرده نشد", ws.n===2);
 t("فایل نوع دیگر شمرده نشد", ws.n===2);
 t("هشدار «تصویر کامل نیستند» بالای شاخص‌ها آمد", /تصویر کامل نیستند/.test(ws.h));
 t("در محدودیت MTTR هم گفته شد", /فقط در فایل ماهانه‌ی تعمیرگاه/.test(ws.h));
 t("در محدودیت MTBF هم گفته شد", /MTBF واقعی کمتر است/.test(ws.h));
 t("در نرخ توقف هم گفته شد", /خوابی که فقط در فایل ماهانه است/.test(ws.h));

 // بدون فایل ماهانه، هشدار نباید بیاید
 const nows=await p.evaluate(()=>{ S.mrsrc=[]; return kpiExtra(); });
 t("بدون فایل ماهانه هشدار نمی‌آید", !/تصویر کامل نیستند/.test(nows));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
