// سنجه‌ی پوشش: پیامی که به قطعه شکسته شده، رکوردهایش به قطعه می‌چسبد.
// بدون شمردن قطعه‌ها، هر پیام قطعه‌شده «تبدیل‌نشده» شمرده می‌شد.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const r=await p.evaluate(()=>{
   LS.set("bfYM","1405/08");
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال",active:true}];
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ"}];
   S.opprod=[{id:"s_m1_0",date:"2026-10-25",shift:"روز",contactId:"c1",machineId:"b1",volume:100,src:"sms"}];
   S.log=[]; S.faults=[]; S.stops=[]; S.att=[];
   S.sms=[
     // پیام قطعه‌شده و کامل: رکورد روی قطعه است، نه روی خودش
     {id:"m1",date:"2026-10-25",contactId:"c1",body:"تولید",status:"done",segs:2,made:[]},
     // پیام قطعه‌شده ولی یک قطعه‌اش هنوز معطل
     {id:"m2",date:"2026-10-26",contactId:"c1",body:"تولید",status:"done",segs:2,made:[]},
     // پیام ساده‌ی کامل
     {id:"m3",date:"2026-10-27",contactId:"c1",body:"تولید",status:"done",made:[["opprod","x"]]},
     // پیام خوانده‌شده ولی بی‌رکورد: سلام
     {id:"m4",date:"2026-10-28",contactId:"c1",body:"سلام خسته نباشید",status:"done",made:[]},
     // پیام خوانده‌نشده
     {id:"m5",date:"2026-10-29",contactId:"c1",body:"؟؟؟",status:"new"}];
   S.smsSeg=[
     {id:"g1",smsId:"m1",state:"done",made:[["opprod","s_m1_0"]]},
     {id:"g2",smsId:"m1",state:"done",made:[]},
     {id:"g3",smsId:"m2",state:"done",made:[["opprod","y"]]},
     {id:"g4",smsId:"m2",state:"queued",made:[]}];
   const D=opmData("1405/08"), x=D.rows.find(z=>z.id==="c1");
   return {msg:x.msg,made:x.made,queued:x.queued,empty:x.empty,cover:x.cover,
     facts:opmFacts(D)};
 });

 t("پنج پیام شمرده شد", r.msg===5);
 t("پیام قطعه‌شده‌ی کامل «تبدیل‌شده» شمرده شد", r.made>=2);
 t("سه پیام رکورد دارند (دو قطعه‌شده + یک ساده)", r.made===3);
 t("یک پیام معطل است (قطعه‌ی خوانده‌نشده + پیام new)", r.queued===2);
 t("سلام نه معطل است نه تبدیل‌نشده", r.empty===1);
 t("پوشش ۶۰٪ شد (شد "+r.cover+")", r.cover===60);

 console.log("");
 const pend=r.facts.filter(x=>/در «صف تأیید» مانده/.test(x));
 t("نکته فقط پیام‌های معطل را می‌گوید", pend.length===1&&/۲ پیام/.test(pend[0]));
 t("ادعای غلط «تبدیل نشده» دیگر ساخته نمی‌شود",
   !r.facts.some(x=>/به رکورد تبدیل نشده/.test(x)));

 // بدون قطعه‌ها، رفتار قدیمی غلط می‌شد — این را می‌سنجیم
 const no=await p.evaluate(()=>{ S.smsSeg=[];
   const x=opmData("1405/08").rows.find(z=>z.id==="c1"); return {made:x.made,q:x.queued}; });
 console.log("");
 t("بدون قطعه، فقط پیام ساده رکورد دارد", no.made===1);
 t("و پیام new همچنان معطل است", no.q===1);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
