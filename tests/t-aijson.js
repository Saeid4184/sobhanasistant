// پاسخ مدل همیشه JSON تمیز نیست. قبلاً یک JSON.parse روی کل متن بود و
// با کوچک‌ترین ایراد هر ۱۵ پیام از بین می‌رفت.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const run=q=>p.evaluate(x=>aiArr(x),q);

 // سالم
 let r=await run('[{"id":"a","segments":[{"text":"تولید ۱۰۰","kind":"batch"}]}]');
 t("پاسخ سالم خوانده شد", r.length===1&&r[0].id==="a");

 // در حصار مارک‌داون
 r=await run('```json\n[{"id":"b","segments":[]}]\n```');
 t("حصار ```json برداشته شد", r.length===1&&r[0].id==="b");

 // توضیح اضافه پیش و پس از آرایه
 r=await run('بله حتما:\n[{"id":"c","segments":[]}]\nامیدوارم کمک کند.');
 t("توضیح اضافه نادیده گرفته شد", r.length===1&&r[0].id==="c");

 // ناقص: وسط شیء سوم قطع شده — همان خطایی که کاربر دید
 r=await run('[{"id":"d1","segments":[{"text":"یک","kind":"batch"}]},'
   +'{"id":"d2","segments":[{"text":"دو","kind":"batch"}]},'
   +'{"id":"d3","segments":[{"text":"سه","kind":');
 console.log("");
 t("از پاسخ قطع‌شده دو شیء سالم نجات یافت ("+r.length+")", r.length===2);
 t("و محتوایشان درست است", r[0].id==="d1"&&r[1].id==="d2");

 // کاما‌ی اضافه ته آرایه
 r=await run('[{"id":"e1","segments":[]},{"id":"e2","segments":[]},]');
 t("کامای اضافه مانع نشد", r.length===2);

 // آکولاد داخل متن فارسی نباید شمرده شود
 r=await run('[{"id":"f1","segments":[{"text":"پمپ {تاور} خراب شد","kind":"fix"}]}]');
 t("آکولاد داخل رشته شیء جدید نساخت", r.length===1&&/تاور/.test(r[0].segments[0].text));

 // گیومه‌ی فرار داده‌شده داخل متن
 r=await run('[{"id":"g1","segments":[{"text":"گفت \\"تمام شد\\"","kind":"rep"}]}]');
 t("گیومه‌ی فرارشده درست خوانده شد", r.length===1);

 // پاسخ بی‌ربط
 r=await run('متاسفم نمی‌توانم کمک کنم.');
 t("پاسخ بی‌ربط آرایه‌ی خالی می‌دهد", Array.isArray(r)&&r.length===0);
 r=await run('');
 t("پاسخ خالی نمی‌ترکد", Array.isArray(r)&&r.length===0);

 // سقف توکن به سرور فرستاده می‌شود
 const sent=await p.evaluate(async()=>{
   LS.set("cfg",{url:"http://x.invalid",token:"T"});
   let body=null;
   const real=window.fetch;
   window.fetch=async(u,o)=>{ body=JSON.parse(o.body);
     return {ok:true,json:async()=>({text:"[]"})}; };
   await callClaude("سلام",12000);
   window.fetch=real;
   return body;
 });
 console.log("");
 t("سقف توکن همراه درخواست رفت ("+(sent&&sent.max)+")", sent&&sent.max===12000);
 const noMx=await p.evaluate(async()=>{
   let body=null; const real=window.fetch;
   window.fetch=async(u,o)=>{ body=JSON.parse(o.body); return {ok:true,json:async()=>({text:"[]"})}; };
   await callClaude("سلام"); window.fetch=real; return body;
 });
 t("بدون سقف، چیزی اضافه فرستاده نمی‌شود", noMx&&noMx.max===undefined);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
