// سه چک‌لیست هفتگی باید از بیرون یک کاشی باشند، با فرم‌های دست‌نخورده.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(800);

 const r=await p.evaluate(()=>{
   S.machines=[{id:"m1",name:"میکسر ۱",type:"میکسر",status:"فعال"},
               {id:"p1",name:"پمپ ۱",type:"پمپ بتن",status:"فعال"},
               {id:"d1",name:"کمپرسی ۱",type:"کمپرسی",status:"فعال"},
               {id:"d2",name:"تریلی ۱",type:"کمپرسی تریلی",status:"فعال"}];
   S.sheets=[];
   goTab("today",false);
   LS.set("smp",false); goTab("today",false);
   const full=document.getElementById("main").innerHTML;
   LS.set("smp",true); goTab("today",false);
   const h=full+document.getElementById("main").innerHTML;
   return {tile:(h.match(/data-wchk=/g)||[]).length,
     three:/چک‌لیست هفتگی میکسر|چک‌لیست هفتگی پمپ|چک‌لیست هفتگی کمپرسی/.test(h),
     forms:WCHK.every(k=>SK[k]&&SK[k].t)};
 });
 t("در هر دو حالت ساده و کامل، یک کاشی چک‌لیست هفتگی هست", r.tile===2);
 t("سه کاشی جداگانه دیگر نیست", r.three===false);
 t("هر سه فرم سر جایشان‌اند", r.forms===true);

 const pick=await p.evaluate(async()=>{
   wchkPick(todayISO());
   await new Promise(z=>setTimeout(z,200));
   const h=document.getElementById("modal").innerHTML;
   return {n:(h.match(/data-td="open"/g)||[]).length,
     keys:["imix","ipump","idump"].every(k=>h.includes('data-k="'+k+'"'))};
 });
 t("انتخاب ناوگان سه گزینه می‌دهد", pick.n===3);
 t("هر گزینه همان فرم خودش را باز می‌کند", pick.keys);

 // پوشش هفتگی کمپرسی قبلاً با تعداد پمپ‌ها سنجیده می‌شد
 const cov=await p.evaluate(()=>({d:tdTile("idump",todayISO()).info,
                                  m:tdTile("imix",todayISO()).info}));
 t("پوشش کمپرسی با تعداد کمپرسی‌ها سنجیده می‌شود ("+cov.d+")", /از ۲ دستگاه/.test(cov.d));
 t("پوشش میکسر با تعداد میکسرها سنجیده می‌شود", /از ۱ دستگاه/.test(cov.m));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
