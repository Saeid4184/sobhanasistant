// گزارش رسمی عملکرد اوپراتورها، برای ارائه به مدیریت.
// قاعده: هیچ قضاوتی دربارهٔ آدم‌ها نباشد — فقط عدد، با منبعش.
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
   LS.set("bfYM","1405/08");
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال",active:true}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"},
               {id:"c2",name:"علیخانی",role:"اپراتور بچینگ"}];
   const d1="2026-10-25",d2="2026-10-26",d3="2026-11-02";
   S.opprod=[{id:"o1",date:d1,contactId:"c1",machineId:"b1",volume:100,tons:250,shift:"روز"},
             {id:"o2",date:d2,contactId:"c1",machineId:"b1",volume:60,shift:"روز"},
             {id:"o3",date:d1,contactId:"c2",machineId:"b1",volume:40,shift:"شب"},
             {id:"o4",date:d3,contactId:"",machineId:"b1",volume:25,shift:"روز"}];
   S.log=[{id:"l1",kind:"oprepair",date:d1,by:"c1",title:"تعویض نوار"},
          {id:"l2",kind:"opissue",date:d2,by:"c2",title:"لرزش"}];
   S.faults=[]; S.stops=[]; S.opeval=[];
   S.sms=[{id:"m1",date:d1,contactId:"c1",body:"x",status:"done",made:[["opprod","o1"]]},
          {id:"m2",date:d2,contactId:"c1",body:"x",status:"new"},
          {id:"m3",date:d1,contactId:"c2",body:"x",status:"done",made:[["opprod","o3"]]}];
   S.att=[];
 });

 await seed();
 const D=await p.evaluate(()=>opmData("1405/08"));
 const y=D.rows.find(r=>r.id==="c1");
 t("میانگین هر شیفت حساب شد (۸۰)", y&&y.avgShift===80);
 t("بدون فایل حضور، attAny خاموش است", D.attAny===false);

 const html=await p.evaluate(()=>opmBody(opmData("1405/08"),"1405/08"));
 console.log("");
 t("خلاصه‌ی بالای گزارش هست", /خلاصه/.test(html)&&/تولید \(م³\)/.test(html));
 t("جدول تفکیکی هست", /عملکرد به تفکیک اوپراتور/.test(html)&&/یاراحمدی/.test(html));
 t("ستون غیرحاضر در جدول نیامده چون فایل حضور نیست", !/<th>غیرحاضر<\/th>/.test(html));
 t("و دلیلش نوشته شده", /فایل حضور و غیاب این ماه وارد نشده/.test(html));
 t("منبع هر عدد نوشته شده", /منبع داده‌ها/.test(html));
 t("تولید بی‌اوپراتور در نکته‌ها آمد", /اوپراتور مشخصی ندارد/.test(html));
 t("بیشترین تولید به‌صورت عدد گفته شد", /بیشترین تولید/.test(html));

 // مهم‌ترین ادعا: هیچ قضاوتی نباشد
 console.log("");
 // جمله‌ی سلبِ خودِ گزارش («نه از تحلیل متن پیام‌ها») کنار گذاشته می‌شود
 const body=html.replace(/این موارد از همین عددهای بالا[^<]*/g,"");
 const judge=["نشان می‌دهد","به نظر می‌رسد","ضعیف","خوب عمل","بی‌انضباط","کم‌کار","نامنظم","تحلیل","قضاوت"];
 const found=judge.filter(w=>body.includes(w));
 t("هیچ واژه‌ی قضاوتی در گزارش نیست"+(found.length?" ("+found.join("، ")+")":""), found.length===0);
 t("نکته‌ها خودشان می‌گویند تحلیل نیستند", /نه از تحلیل متن پیام‌ها/.test(html));

 // با فایل حضور و غیاب
 const withAtt=await p.evaluate(()=>{
   S.att=[{id:"a1",contactId:"c1",date:"2026-10-27",status:"غیبت"},
          {id:"a2",contactId:"c1",date:"2026-10-28",status:"حاضر"}];
   const D=opmData("1405/08");
   return {any:D.attAny,abs:D.rows.find(r=>r.id==="c1").absent,h:opmBody(D,"1405/08")};
 });
 console.log("");
 t("با فایل حضور، ستون غیرحاضر می‌آید", withAtt.any===true&&/غیرحاضر/.test(withAtt.h));
 t("روز حاضر غیبت شمرده نشد", withAtt.abs===1);
 t("غیبت در نکته‌ها هم آمد", /روز غیرحاضر در فایل حضور/.test(withAtt.h));

 // یک پیامک چند رکورد تولید می‌سازد (A/B/C)، پس شمار رکورد شمار شیفت نیست.
 // مقایسه‌شان ادعای غلط «شیفت بدون گزارش» می‌ساخت؛ باید برداشته شده باشد.
 const sh=await p.evaluate(()=>{
   S.opprod.push({id:"s_z_0",date:"2026-10-29",shift:"شب",contactId:"c2",machineId:"b1",volume:30,src:"sms"},
                 {id:"s_z_1",date:"2026-10-29",shift:"شب",contactId:"c2",machineId:"b1",volume:40,src:"sms"},
                 {id:"s_z_2",date:"2026-10-29",shift:"شب",contactId:"c2",machineId:"b1",volume:20,src:"sms"});
   const D=opmData("1405/08"), r=D.rows.find(x=>x.id==="c2");
   return {shifts:r.shifts, recs:r.recs,
     facts:opmFacts(D).filter(x=>/بدون گزارش/.test(x))};
 });
 t("سه رکورد یک شیفت، یک شیفت شمرده شد (شیفت "+sh.shifts+" / رکورد "+sh.recs+")", sh.recs-sh.shifts>=2);
 t("ادعای غلط «شیفت بدون گزارش» دیگر ساخته نمی‌شود", sh.facts.length===0);

 // ماه بی‌داده
 const empty=await p.evaluate(()=>{ LS.set("bfYM","1404/01");
   return opmBody(opmData("1404/01"),"1404/01"); });
 console.log("");
 t("ماه بی‌داده «داده ناکافی» می‌گوید", /داده ناکافی/.test(empty));
 t("و جدول پر از صفر نمی‌سازد", !/یاراحمدی/.test(empty));

 // خروجی فایل
 const out=await p.evaluate(async()=>{
   LS.set("bfYM","1405/08");
   let got=null;
   const real=window.saveShare;
   window.saveShare=async(n,b,m)=>{ got={n,len:b.length,m}; };
   await opmShare();
   window.saveShare=real;
   return got;
 });
 console.log("");
 t("خروجی ساخته شد: "+(out&&out.n), !!out&&/گزارش-عملکرد-اوپراتور/.test(out.n));
 t("قالبش HTML است", out&&out.m==="text/html");
 t("محتوا خالی نیست", out&&out.len>2000);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
