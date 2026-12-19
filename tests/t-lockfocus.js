// لرزش صفحه‌ی ورود: رندرِ پس‌زمینه نباید کادرِ در حال تایپ را نابود کند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 // قفل را روشن کن: کاربر تعریف شده ولی وارد نشده
 await p.evaluate(()=>{
   S.users=[{id:"u1",user:"12ع345",name:"راننده",role:"driver",active:true,pin:"x"}];
   ME=null; showLock(true);
 });
 await p.waitForTimeout(200);
 t("جعبه‌ی ورود نشان داده شد", await p.evaluate(()=>!document.getElementById("lock").hidden));
 t("کادر نام کاربری هست", await p.evaluate(()=>!!document.getElementById("usIn")));

 // کادر را بگیر و در آن تایپ کن، بعد رندرهای پیاپی بزن
 await p.focus("#usIn");
 await p.keyboard.type("12ع3");
 const before=await p.evaluate(()=>({
   v:document.getElementById("usIn").value,
   same:document.activeElement===document.getElementById("usIn") }));
 t("پیش از رندر: متن در کادر است و فوکوس دارد", before.v==="12ع3"&&before.same);

 // همان چیزی که در اپ واقعی می‌افتد: render پشت سر هم
 const el=await p.evaluateHandle(()=>document.getElementById("usIn"));
 for(let i=0;i<8;i++){ await p.evaluate(()=>render()); await p.waitForTimeout(25); }

 const after=await p.evaluate(()=>({
   v:(document.getElementById("usIn")||{}).value,
   same:document.activeElement===document.getElementById("usIn"),
   id:(document.activeElement||{}).id }));
 console.log("");
 t("پس از ۸ رندر، متن تایپ‌شده نپریده (مانده: «"+after.v+"»)", after.v==="12ع3");
 t("فوکوس هنوز روی همان کادر است (الان: "+(after.id||"هیچ")+")", after.same);

 // همان گره، نه گره‌ی تازه — یعنی innerHTML دوباره ساخته نشده
 const sameNode=await p.evaluate(e=>e===document.getElementById("usIn"),el);
 t("کادر همان گره‌ی قبلی است، از نو ساخته نشده", sameNode===true);

 // تایپ بعد از رندرها هم باید کار کند
 await p.keyboard.type("45");
 t("تایپ پس از رندرها ادامه پیدا کرد", await p.evaluate(()=>document.getElementById("usIn").value)==="12ع345");

 // با force باید از نو بسازد (کاربر خودش حساب عوض کرده)
 await p.evaluate(()=>showLock(true));
 await p.waitForTimeout(150);
 const forced=await p.evaluate(e=>e!==document.getElementById("usIn"),el);
 console.log("");
 t("با force جعبه از نو ساخته می‌شود", forced===true);

 // رندر در حالت عادی (بدون قفل) نباید چیزی را بشکند
 const norm=await p.evaluate(()=>{
   ME=S.users[0]; lockHide(); tab="today"; render();
   return document.getElementById("lock").hidden; });
 t("پس از ورود، جعبه پنهان می‌شود", norm===true);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
