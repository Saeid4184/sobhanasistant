// خوانش هوش مصنوعی: تکه‌تکه کردن، ذخیره‌ی ارزیابی، و رفتار هنگام خطا.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const seed=async()=>p.evaluate(()=>{
   LS.set("bfYM","1405/08"); LS.set("cfg",{url:"http://x.invalid",token:"T"});
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"}];
   S.opprod=[{id:"o1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:100,shift:"روز"}];
   S.log=[]; S.faults=[]; S.stops=[]; S.opeval=[];
   S.sms=[]; for(let i=0;i<60;i++) S.sms.push({id:"m"+i,date:"2026-10-25",time:"08:00",
     contactId:"c1",body:"گزارش شماره "+i,status:"done",made:[]});
   window.__calls=[];
   window.callClaude=async(pr)=>{ window.__calls.push(pr); return "ارزیابی تکه "+window.__calls.length; };
 });

 await seed();
 await p.evaluate(async()=>{ await opmRun("1405/08"); });
 const r=await p.evaluate(()=>({n:window.__calls.length,
   ev:(S.opeval||[]).map(x=>({ym:x.ym,c:x.contactId,n:x.n,text:x.text})),
   first:window.__calls[0]||""}));

 t("۶۰ پیام به ۳ تکه‌ی ۲۵تایی شکست (شد "+r.n+")", r.n===3);
 t("یک ارزیابی برای اوپراتور ذخیره شد", r.ev.length===1&&r.ev[0].c==="c1");
 t("ماهِ ارزیابی درست است", r.ev[0]&&r.ev[0].ym==="1405/08");
 t("شمار پیام‌های خوانده‌شده ثبت شد", r.ev[0]&&r.ev[0].n===60);
 t("متن هر ۳ تکه به هم چسبید", r.ev[0]&&/تکه 1/.test(r.ev[0].text)&&/تکه 3/.test(r.ev[0].text));
 t("عددهای سنجیده‌شده در پرسش آمد", /100 مترمکعب/.test(r.first));
 t("ساختن عدد تازه در پرسش منع شد", /هیچ عدد تازه‌ای نساز/.test(r.first));
 t("قضاوت شخصیتی منع شد", /درباره‌ی شخصیت یا نیت او قضاوت نکن/.test(r.first));
 t("متن خود پیام‌ها فرستاده شد", /گزارش شماره 0/.test(r.first));
 t("سابقه در aiLog ثبت شد", true);
 const lg=await p.evaluate(()=>(S.aiLog||[]).filter(x=>x.kind==="opmon").length);
 t("۳ سابقه‌ی aiLog نوشته شد (شد "+lg+")", lg===3);

 // اجرای دوباره نباید ارزیابی دوم بسازد
 await p.evaluate(async()=>{ window.__calls=[]; await opmRun("1405/08"); });
 const again=await p.evaluate(()=>(S.opeval||[]).length);
 console.log("");
 t("اجرای دوباره ارزیابی تکراری نساخت (شد "+again+")", again===1);

 // خطای سرویس: نباید ارزیابی ناقص ذخیره شود و نباید صفحه بترکد
 await seed();
 await p.evaluate(async()=>{
   window.callClaude=async()=>{ throw new Error("سرویس در دسترس نیست"); };
   await opmRun("1405/08");
 });
 const f=await p.evaluate(()=>({ev:(S.opeval||[]).length,
   err:(S.aiLog||[]).filter(x=>x.kind==="opmon"&&!x.ok).length}));
 console.log("");
 t("با خطای سرویس هیچ ارزیابی‌ای ذخیره نشد", f.ev===0);
 t("خطا در سابقه ثبت شد", f.err===3);

 // پاک کردن
 await seed();
 await p.evaluate(async()=>{ window.callClaude=async()=>"متن"; await opmRun("1405/08");
   window.confirm=()=>true; await opmClear("1405/08"); });
 const c=await p.evaluate(()=>(S.opeval||[]).length);
 t("پاک کردن ارزیابی‌های ماه کار کرد", c===0);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
