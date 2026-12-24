// هیچ جدولی نباید در عرض گوشی از صفحه بیرون بزند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:412,height:880}});   // گوشی معمولی
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1500);

 const R=await p.evaluate(async()=>{
   S.machines=[{id:"mA",name:"بچینگ A",code:"A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"امید طاهری"},{id:"c3",name:"محمدرضا شریفی‌نژاد"}];
   S.opprod=[{id:"s_q1_0",date:"2026-11-27",shift:"روز",contactId:"c1",machineId:"mA",volume:76.5,src:"sms"},
             {id:"s_q3_0",date:"2026-11-27",shift:"شب",contactId:"c3",machineId:"mA",volume:213.8,src:"sms"}];
   LS.set("bfYM","1405/09"); LS.set("opmOnlyMiss",false);
   rsub="opm"; goTab("rep");                 // از مسیر خود برنامه، نه تزریق HTML
   await new Promise(r=>setTimeout(r,600));
   const tb=[...document.querySelectorAll("#main table")].find(x=>/شیفت شب|شیفت روز/.test(x.textContent));
   if(!tb) return {err:"جدول تقویم پیدا نشد"};
   const tr=[...tb.querySelectorAll("tr")].find(x=>x.textContent.includes("شریفی"));
   const td=tr?[...tr.children].pop():null, r=td?td.getBoundingClientRect():null;
   const sx=tb.closest(".scrollx");
   return {plantFixed:document.body.classList.contains("plant-fixed"),
     tableW:Math.round(tb.getBoundingClientRect().width), viewW:innerWidth,
     night:r?{x:Math.round(r.x),right:Math.round(r.right)}:null,
     overflow:sx?sx.scrollWidth-sx.clientWidth:null,
     name:td?/شریفی/.test(td.textContent):false};
 });

 t("تقویم از مسیر واقعی باز شد", !R.err);
 t("کلاس صفحه‌ی خانه روی این صفحه نمانده", R.plantFixed===false);
 t("جدول پهن‌تر از صفحه نیست ("+R.tableW+" ≤ "+R.viewW+")", R.tableW<=R.viewW);
 t("ستون شیفت شب از لبه بیرون نیست", R.night&&R.night.x>=0);
 t("ستون شیفت شب کامل داخل صفحه است", R.night&&R.night.right<=R.viewW);
 t("نام اوپراتور شیفت شب خوانده می‌شود", R.name);
 t("اسکرول افقی لازم نیست", R.overflow===0);

 // بقیه‌ی صفحه‌ها هم نباید جدولِ بیرون‌زده داشته باشند
 const TABS=["today","rep","mach","crewp","sms","usr","set"];
 const wide=await p.evaluate(async TABS=>{
   const out=[];
   for(const tb of TABS){
     try{ goTab(tb); }catch(e){ continue; }
     await new Promise(r=>setTimeout(r,350));
     for(const t of document.querySelectorAll("#main table")){
       const r=t.getBoundingClientRect();
       if(r.width<=innerWidth+1) continue;
       const sx=t.closest(".scrollx");
       const sr=sx?sx.getBoundingClientRect():null;
       const okScroll=!!sx&&sx.scrollWidth>sx.clientWidth&&sr.width<=innerWidth+1
         &&sr.x>=-1&&sr.right<=innerWidth+1;
       if(!okScroll) out.push({tab:tb,w:Math.round(r.width),
         why:!sx?"بدون ظرف اسکرول":sr.width>innerWidth+1?"ظرف هم پهن‌تر از صفحه":"اسکرول نمی‌دهد"});
     }
   }
   return out;
 },TABS);
 t("هیچ جدولی بیرون صفحه و بی‌اسکرول نمانده"+(wide.length?" — "+JSON.stringify(wide):""), wide.length===0);

 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 await b.close(); process.exit(bad?1:0);
})();
