// گزارش ماهانه‌ی عملکرد اوپراتورهای بچینگ: عددها باید از رکوردها دربیایند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const D=await p.evaluate(()=>{
   LS.set("bfYM","1405/08");
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"},
               {id:"c2",name:"علیخانی",role:"اپراتور بچینگ"},
               {id:"c3",name:"انصاری",role:"سرشوفر"}];
   // ۱۴۰۵/۰۸ ≈ ۲۰۲۶-۱۰-۲۳ تا ۲۰۲۶-۱۱-۲۱
   const d1="2026-10-25", d2="2026-10-26", d3="2026-11-02";
   S.opprod=[
     {id:"o1",date:d1,contactId:"c1",machineId:"b1",volume:100,tons:240,loads:10,shift:"روز"},
     {id:"o2",date:d2,contactId:"c1",machineId:"b1",volume:50,loads:5,shift:"شب"},
     {id:"o3",date:d1,contactId:"c2",machineId:"b1",volume:80,shift:"شب"},
     {id:"o4",date:d3,contactId:"",machineId:"b1",volume:30,shift:"روز"},   // بی‌اوپراتور
     {id:"o5",date:"2026-12-01",contactId:"c1",machineId:"b1",volume:999}   // خارج از ماه
   ];
   S.log=[{id:"l1",kind:"oprepair",date:d1,by:"c1",title:"تعویض نوار نقاله",machineId:"b1"},
          {id:"l2",kind:"oprepair",date:d2,by:"c1",title:"گریس‌کاری",machineId:"b1"},
          {id:"l3",kind:"opissue", date:d1,by:"c2",title:"لرزش میکسر",machineId:"b1"},
          {id:"l4",kind:"oprepair",date:"2026-12-05",by:"c1",title:"خارج از ماه"}];
   S.faults=[{id:"f1",date:d1,by:"c1",machineId:"b1",title:"برق",status:"fixed",downH:2},
             {id:"f2",date:d2,by:"",machineId:"b1",title:"بی‌اعلام‌کننده",status:"open"}];
   S.stops=[{id:"s1",date:d1,by:"c1",machineId:"b1",min:45,cat:"خرابی فنی"},
            {id:"s2",date:d2,by:"c2",machineId:"b1",min:30,cat:"سایر"}];
   S.sms=[
     {id:"m1",date:d1,time:"08:00",contactId:"c1",body:"تولید ۱۰۰",status:"done",made:[["opprod","o1"]]},
     {id:"m2",date:d2,time:"20:00",contactId:"c1",body:"تولید ۵۰",status:"done",made:[["opprod","o2"]]},
     {id:"m3",date:d2,time:"21:00",contactId:"c1",body:"سلام خسته نباشید",status:"done",made:[]},
     {id:"m4",date:d3,time:"09:00",contactId:"c1",body:"متن نامفهوم",status:"new"},
     {id:"m5",date:d1,time:"22:00",contactId:"c2",body:"تولید ۸۰",status:"done",made:[["opprod","o3"]]},
     {id:"m6",date:d2,time:"23:00",contactId:"c2",body:"چیز دیگر",status:"archived"}
   ];
   S.opeval=[];
   const D=opmData("1405/08");
   return {f:D.f,t:D.t,rows:D.rows.map(r=>({id:r.id,name:r.name,shifts:r.shifts,days:r.days,
     vol:r.vol,tons:r.tons,loads:r.loads,rep:r.rep,iss:r.iss,fault:r.fault,stopMin:r.stopMin,
     msg:r.msg,made:r.made,queued:r.queued,empty:r.empty,off:r.off,cover:r.cover,
     txt:r.texts.length})),tot:D.tot,noOp:D.noOp};
 });

 const y=D.rows.find(r=>r.id==="c1"), a=D.rows.find(r=>r.id==="c2");
 console.log("  بازه: "+D.f+" تا "+D.t);
 t("فقط اوپراتورهای بچینگ در جدول‌اند (سرشوفر نیامده)", !D.rows.some(r=>r.id==="c3"&&r.shifts));
 t("یاراحمدی ۲ شیفت، ۲ روز", y&&y.shifts===2&&y.days===2);
 t("تولیدش ۱۵۰ م³ (شد "+(y||{}).vol+")", y&&y.vol===150);
 t("تن: ۲۴۰ ثبت‌شده + ۵۰×ضریب", y&&y.tons>240&&y.tons<400);
 t("ثبت خارج از ماه شمرده نشد", y&&y.vol===150);
 t("۲ تعمیر برایش شمرده شد", y&&y.rep===2);
 t("تعمیر خارج از ماه شمرده نشد", y&&y.rep===2);
 t("عیب اعلامی علیخانی ۱ است", a&&a.iss===1);
 t("عیب علیخانی به یاراحمدی نچسبید", y&&y.iss===0);
 t("خرابیِ بدون اعلام‌کننده به کسی نچسبید", y&&y.fault===1&&a&&a.fault===0);
 t("توقف یاراحمدی ۴۵ دقیقه", y&&y.stopMin===45);
 t("تولیدِ بی‌اوپراتور جدا نشان داده شد", D.noOp.n===1&&D.noOp.vol===30);

 console.log("");
 t("یاراحمدی ۴ پیام در ماه داشت", y&&y.msg===4);
 t("۲ پیامش رکورد شد", y&&y.made===2);
 t("۱ پیام هنوز خوانده نشده", y&&y.queued===1);
 t("۱ پیام بی‌رکورد (تعارف)", y&&y.empty===1);
 t("پوشش ۵۰٪ شد (شد "+(y||{}).cover+")", y&&y.cover===50);
 t("پیام کنار گذاشته‌ی علیخانی شمرده شد", a&&a.off===1);
 t("متن پیام‌ها برای مدل آماده است", y&&y.txt===4);

 // نما
 const html=await p.evaluate(()=>vOpMon());
 console.log("");
 t("جدول عملکرد رندر شد", /عملکرد به تفکیک اوپراتور/.test(html)&&/یاراحمدی/.test(html));
 t("تعریف ستون‌ها نوشته شده", /روز کاری/.test(html)&&/شمار روزهای یکتا/.test(html));
 t("هشدار پیش از ارائه آمد", /پیش از ارائه/.test(html)&&/کمتر از واقع است/.test(html));
 t("تولید بی‌اوپراتور هشدار گرفت", /اوپراتور مشخصی ندارد/.test(html));
 t("هیچ تحلیل متنی در گزارش نیست", !/هوش مصنوعی/.test(html)&&!/مدل نوشته/.test(html));
 t("منبع هر عدد نوشته شده", /منبع داده‌ها/.test(html));

 // ارزیابی قدیمی هوش مصنوعی دیگر نشان داده نمی‌شود
 const h2=await p.evaluate(()=>{ S.opeval=[{id:"e1",ym:"1405/08",contactId:"c1",
   at:Date.now(),n:4,text:"گزارش‌هایش کوتاه است."}]; return vOpMon(); });
 t("ارزیابی قدیمی مدل در گزارش نمی‌آید", !/گزارش‌هایش کوتاه است/.test(h2));

 // ماه بی‌داده
 const h3=await p.evaluate(()=>{ LS.set("bfYM","1404/01"); return vOpMon(); });
 t("ماه بی‌داده «داده ناکافی» می‌گوید", /داده ناکافی/.test(h3));
 t("دکمه‌ی خروجی برای مدیریت هست", /opmOut/.test(h3));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
