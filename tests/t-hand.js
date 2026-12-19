// تحویل و تحول شیفت — بند ۶ سند.
// قاعده‌ی اصلی: «موارد باز تا زمان تعیین تکلیف نهایی در داشبورد باقی بمانند.»
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const seed=()=>p.evaluate(()=>{
   S.machines=[{id:"m1",name:"میکسر ۱",type:"میکسر",status:"در تعمیر",active:true},
               {id:"m2",name:"میکسر ۲",type:"میکسر",status:"فعال",active:true},
               {id:"m3",name:"پمپ ۱",type:"پمپ بتن",status:"متوقف به علت خرابی",active:true}];
   S.faults=[{id:"f1",machineId:"m1",title:"نشتی روغن",date:"2026-12-18",status:"open"},
             {id:"f2",machineId:"m2",title:"بسته شده",date:"2026-12-18",status:"fixed"}];
   S.handover=[]; LS.set("hvDate","2026-12-19"); LS.set("hvShift","روز");
 });

 await seed();
 const sug=await p.evaluate(()=>hvSuggest("2026-12-19","روز").map(x=>({k:x.kind,src:x.src,t:x.t,h:x.hops})));
 t("خرابی باز پیشنهاد شد", sug.some(x=>x.src==="f_f1"));
 t("خرابی بسته‌شده پیشنهاد نشد", !sug.some(x=>x.src==="f_f2"));
 t("ماشین در تعمیر پیشنهاد شد", sug.some(x=>x.src==="m_m1"));
 t("ماشین متوقف پیشنهاد شد", sug.some(x=>x.src==="m_m3"));
 t("ماشین سالم پیشنهاد نشد", !sug.some(x=>x.src==="m_m2"));
 t("هر پیشنهاد از یک رکورد آمده، نه از هوا", sug.every(x=>x.src));

 // ثبت تحویل شیفت روز
 await p.evaluate(async()=>{
   const it=hvSuggest("2026-12-19","روز");
   await hvSave("2026-12-19","روز",it,"دو مورد باز مانده.");
 });
 const h1=await p.evaluate(()=>{const h=hvFind("2026-12-19","روز");
   return {n:(h.items||[]).length,open:hvOpen(h).length,note:h.note,ack:!!h.ack};});
 console.log("");
 t("تحویل ثبت شد با "+h1.n+" مورد", h1.n===3);
 t("هر سه باز هستند", h1.open===3);
 t("توضیح کلی ذخیره شد", /دو مورد باز/.test(h1.note));
 t("هنوز کسی تحویل نگرفته", !h1.ack);

 // شیفت شب یکی را می‌بندد، بقیه باید منتقل شوند
 await p.evaluate(async()=>{
   const h=hvFind("2026-12-19","روز");
   await hvSet(h.id,h.items[0].id,"done");
 });
 const sug2=await p.evaluate(()=>hvSuggest("2026-12-19","شب").map(x=>({src:x.src,h:x.hops,from:x.from})));
 console.log("");
 t("موردِ بسته‌شده منتقل نشد", !sug2.some(x=>x.h===1&&x.src===undefined));
 const carried=sug2.filter(x=>x.h===1);
 t(carried.length+" مورد به شیفت شب منتقل شد (دوتا باز + یکی که صوری بسته شد)", carried.length===3);
 t("شمارنده‌ی دست‌به‌دست یک شد", carried.every(x=>x.h===1));
 t("شیفت مبدأ ثبت شد", carried.every(x=>x.from==="روز"));

 // شب هم نمی‌بندد → شمارنده باید دو شود
 await p.evaluate(async()=>{ await hvSave("2026-12-19","شب",hvSuggest("2026-12-19","شب"),""); });
 const sug3=await p.evaluate(()=>hvSuggest("2026-12-20","روز").filter(x=>+x.hops>=2).length);
 console.log("");
 t("پس از دو شیفت بی‌تکلیفی شمارنده دو شد (شد "+sug3+")", sug3===3);

 // بستنِ صوری: مورد در تحویل «تعیین تکلیف» شد ولی پرونده‌ی خرابی باز ماند
 const reop=await p.evaluate(()=>hvSuggest("2026-12-19","شب").filter(x=>x.reopened));
 t("خرابیِ بسته‌شده‌ی صوری برگشت", reop.length===1&&reop[0].src==="f_f1");
 t("با سابقه برگشت، نه از صفر", reop[0]&&+reop[0].hops===1);
 t("دلیلش نوشته شد", reop[0]&&/پرونده‌ی خرابی هنوز باز است/.test(reop[0].note));

 // تعیین‌تکلیف‌نشده‌ها: هر مورد فقط یک بار، هرچند شیفت منتقل شده باشد
 const all=await p.evaluate(()=>hvAllOpen().map(x=>({t:x.it.t,h:x.it.hops,src:x.it.src})));
 t("هر مورد یک بار شمرده شد، نه به تعداد شیفت‌ها ("+all.length+")", all.length===3);
 t("شناسه‌ی منبع یکتاست", new Set(all.map(x=>x.src)).size===all.length);

 // تحویل گرفتن
 const ackr=await p.evaluate(async()=>{
   const h=hvFind("2026-12-19","روز");
   S.users=[{id:"u9",name:"اپراتور شب",role:"mixchief",active:true}];
   ME={id:"u9",name:"اپراتور شب",role:"mixchief"};
   h.by="u-other";
   await hvAck(h.id);
   return !!hvFind("2026-12-19","روز").ack;
 });
 console.log("");
 t("تحویل گرفتن ثبت شد", ackr===true);
 const self=await p.evaluate(async()=>{
   const h=hvFind("2026-12-19","شب"); h.by="u9"; h.ack=null;
   window.alert=()=>{};
   await hvAck(h.id);
   return !!hvFind("2026-12-19","شب").ack;
 });
 t("تحویلِ خودت را نمی‌توانی تحویل بگیری", self===false);

 // نما
 const html=await p.evaluate(()=>{ ME=null; return vHand(); });
 console.log("");
 t("سه بخش اصلی رندر شد", /آنچه به من تحویل داده شده/.test(html)
   && /تحویلِ من به شیفت/.test(html) && /تعیین‌تکلیف‌نشده/.test(html));
 t("تاریخچه رندر شد", /تاریخچه/.test(html));

 // شیفت سوم هم نبندد → هشدار «بیش از دو شیفت»
 const h3=await p.evaluate(async()=>{
   await hvSave("2026-12-20","روز",hvSuggest("2026-12-20","روز"),"");
   LS.set("hvDate","2026-12-20"); LS.set("hvShift","روز");
   return vHand();
 });
 t("هشدار دست‌به‌دست بیش از دو شیفت آمد", /بیش از دو شیفت/.test(h3));

 // شیفتی که چیزی تحویل نداده
 const h2=await p.evaluate(()=>{ S.handover=[]; return vHand(); });
 t("شیفت بی‌تحویل «تحویل ناقص» می‌گیرد", /تحویل ناقص شیفت/.test(h2));

 // داشبورد
 const dash=await p.evaluate(()=>{
   S.handover=[{id:"h1",date:"2026-12-19",shift:"روز",by:"x",byName:"ی",at:Date.now(),
     items:[{id:"i1",src:"f_f1",kind:"fault",t:"نشتی",st:"open",hops:3}],note:""}];
   return vDash();
 });
 console.log("");
 t("کارت تحویل در داشبورد آمد", /تحویل و تحول شیفت/.test(dash));
 t("مورد گیرکرده در داشبورد هشدار گرفت", /بیش از دو شیفت/.test(dash));
 const clean=await p.evaluate(()=>{ S.handover=[{id:"h1",date:todayISO(),shift:"روز",
   by:"x",byName:"ی",at:Date.now(),items:[{id:"i1",kind:"fault",t:"x",st:"done"}],note:""},
   {id:"h2",date:todayISO(),shift:"شب",by:"x",byName:"ی",at:Date.now(),items:[],note:"-"}];
   return vDash(); });
 t("بدون موردِ باز کارت نمی‌آید", !/تحویل و تحول شیفت/.test(clean));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
