/* t-dom — تست تفکیک واحد تولید از واحد حمل (نسخه ۱.۱.۰) */
const {chromium}=require('playwright');
const path='/home/claude/sobhanasistant/www/index.html';
let pass=0,fail=0;
const ok=(c,m)=>{ c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m)); };

(async()=>{
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'});
const p=await ctx.newPage();
const errs=[];
p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file://'+path);
await p.waitForFunction('typeof domCalc==="function" && typeof S==="object"',{timeout:30000});
await p.waitForTimeout(1500);

// ---------- دانه‌ی داده ----------
const seeded=await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("mB","بچینگ","بچینگ B"),
              mk("k1","کمپرسی","کمپرسی ۶۲۵۹۶"),mk("x1","میکسر","میکسر ۱"),
              mk("p1","پمپ بتن","پمپ ۱"),mk("l1","لودر","لودر ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتور تست",role:"اپراتور بچینگ",phone:"09120000001",active:true},
              {id:"cDr",name:"راننده تست",role:"راننده",machineId:"k1",phone:"09120000002",active:true},
              {id:"cFix",name:"تعمیرکار تست",role:"تعمیرکار",phone:"09120000003",active:true}];
  S.opprod=[{id:"o1",date:"2026-11-01",machineId:"mA",contactId:"cOp",volume:120}];
  S.trips=[{id:"t1",date:"2026-11-01",machineId:"k1",driver:"راننده تست"},
           {id:"t2",date:"2026-11-01",machineId:"x1"}];
  S.faults=[{id:"f1",date:"2026-11-01",machineId:"mA",title:"نوار توزین"},
            {id:"f2",date:"2026-11-01",machineId:"k1",title:"ترمز"},
            {id:"f3",date:"2026-11-01",machineId:"GHOST",title:"دستگاه ناشناس"}];
  S.stops=[{id:"s1",date:"2026-11-01",machineId:"mB",min:90}];
  S.silos=[{id:"si1",date:"2026-11-01",silo:"A1",qty:200}];
  S.receipts=[{id:"r1",date:"2026-11-01",material:"سیمان",qty:30}];
  S.counts=[{id:"n1",date:"2026-11-01",material:"شن",qty:10}];
  S.prod=[{id:"pr1",date:"2026-11-01",volume:300}];
  S.pumpjobs=[{id:"pj1",date:"2026-11-01",pumpId:"p1"}];
  S.sms=[{id:"m1",date:"2026-11-01",phone:"09120000001",body:"تولید شیفت"},
         {id:"m2",date:"2026-11-01",phone:"09120000002",body:"چهار سرویس"},
         {id:"m3",date:"2026-11-01",phone:"09129999999",body:"ناشناس"}];
  S.att=[{id:"a1",date:"2026-11-01",contactId:"cOp",status:"حاضر"},
         {id:"a2",date:"2026-11-01",contactId:"cDr",status:"حاضر"},
         {id:"a3",date:"2026-11-01",contactId:"cFix",status:"حاضر"}];
  S.sheets=[{id:"sh1",kind:"orep",date:"2026-11-01",rows:[]},
            {id:"sh2",kind:"haul",date:"2026-11-01",rows:[]},
            {id:"sh3",kind:"batch",date:"2026-11-01",rows:[]},
            {id:"sh4",kind:"rfault",date:"2026-11-01",machineId:"mA",rows:[]},
            {id:"sh5",kind:"mplant",date:"2026-11-01",rows:[]}];
  S.norms=[{id:"nr1",type:"کمپرسی",machineId:"",n:4,unit:"سرویس در روز"}];
  S.parts=[{id:"pt1",req:"a",date:"2026-11-01",unit:"عدد",machineId:"mA"}];
  S.tasks=[{id:"tk1",title:"کار مشترک",kind:"pm",status:"open"}];
  const rep=await domMigrate(true);
  return {total:rep.total,unk:rep.unk};
});

console.log("\n۱) مهاجرت و مهر واحد");
const g=async(expr)=>p.evaluate(expr);
ok(seeded.total>0,"مهاجرت اجرا شد و "+seeded.total+" رکورد مهر خورد");
ok(await g('S.opprod[0].dom==="prod"'),"تولید اوپراتور → واحد تولید");
ok(await g('S.faults.find(x=>x.id==="f1").dom==="prod"'),"خرابی دستگاه بچینگ → واحد تولید");
ok(await g('S.faults.find(x=>x.id==="f2").dom==="fleet"'),"خرابی کمپرسی → واحد حمل");
ok(await g('S.stops[0].dom==="prod"'),"توقف بچینگ B → واحد تولید");
ok(await g('S.trips.find(x=>x.id==="t1").dom==="fleet"'),"سرویس کمپرسی → واحد حمل");
ok(await g('S.trips.find(x=>x.id==="t2").dom==="fleet"'),"سرویس میکسر → واحد حمل");
ok(await g('S.pumpjobs[0].dom==="fleet"'),"پمپاژ → واحد حمل");

console.log("\n۲) مواد اولیه کامل در واحد تولید (تصمیم کاربر)");
ok(await g('S.silos[0].dom==="prod"'),"سیلو → واحد تولید");
ok(await g('S.receipts[0].dom==="prod"'),"رسید مصالح → واحد تولید");
ok(await g('S.counts[0].dom==="prod"'),"انبارگردانی → واحد تولید");
ok(await g('S.prod[0].dom==="prod"'),"تولید روز → واحد تولید");

console.log("\n۳) پیامک از روی فرستنده مسیر می‌گیرد");
ok(await g('S.sms.find(x=>x.id==="m1").dom==="prod"'),"پیامک اوپراتور → واحد تولید");
ok(await g('S.sms.find(x=>x.id==="m2").dom==="fleet"'),"پیامک راننده → واحد حمل");
ok(await g('S.sms.find(x=>x.id==="m3").dom==="?"'),"پیامک شماره ناشناس → نامشخص، نه حدس");

console.log("\n۴) پرسنل");
ok(await g('S.att.find(x=>x.id==="a1").dom==="prod"'),"حضور اوپراتور → واحد تولید");
ok(await g('S.att.find(x=>x.id==="a2").dom==="fleet"'),"حضور راننده → واحد حمل");
ok(await g('S.att.find(x=>x.id==="a3").dom==="?"'),"حضور تعمیرکار → مشترک، واحد نمی‌گیرد");

console.log("\n۵) برگه‌ها");
ok(await g('S.sheets.find(x=>x.id==="sh1").dom==="prod"'),"برگه گزارش اوپراتور → واحد تولید");
ok(await g('S.sheets.find(x=>x.id==="sh2").dom==="fleet"'),"بارنامه کمپرسی → واحد حمل");
ok(await g('S.sheets.find(x=>x.id==="sh3").dom==="dual"'),"فرم بارگیری بچینگ → هر دو واحد (dual)");
ok(await g('S.sheets.find(x=>x.id==="sh4").dom==="prod"'),"اعلام خرابی روی بچینگ → واحد تولید");
ok(await g('S.sheets.find(x=>x.id==="sh5").dom==="dual"'),"خلاصه ماهانه کل کارخانه → هر دو واحد (از مرحله ۶)");

console.log("\n۶) نشت نکردن آمار بین دو واحد");
ok(await g('domOnly(S.trips,"prod").length===0'),"هیچ سرویس حملی در آمار تولید نیست");
ok(await g('domOnly(S.silos,"fleet").length===0'),"هیچ رکورد مصالحی در آمار حمل نیست");
ok(await g('domOnly(S.opprod,"fleet").length===0'),"هیچ تولید اوپراتوری در آمار حمل نیست");
ok(await g('domOnly(S.faults,"prod").length===1 && domOnly(S.faults,"fleet").length===1'),
   "خرابی‌ها درست بین دو واحد تقسیم شدند و رکورد ناشناس در هیچ‌کدام نیست");

console.log("\n۷) دستگاه ناشناس حدس زده نمی‌شود");
ok(await g('S.faults.find(x=>x.id==="f3").dom==="?"'),"خرابی با دستگاه ناشناس → نامشخص");
ok(await g('(DOM_REP.unknown||[]).some(u=>u.col==="faults")'),"در فهرست موارد مشکوک آمد");

console.log("\n۸) فیلد unit قبلی دست‌نخورده");
ok(await g('S.norms[0].unit==="سرویس در روز"'),"واحد اندازه‌گیری نُرم عوض نشد");
ok(await g('S.parts[0].unit==="عدد"'),"واحد اندازه‌گیری قطعات عوض نشد");
ok(await g('S.parts[0].dom==="prod"'),"قطعه دستگاه بچینگ → واحد تولید");

console.log("\n۹) مجموعه‌های مشترک واحد نمی‌گیرند");
ok(await g('S.tasks[0].dom===undefined'),"کارها مشترک ماندند");
ok(await g('S.machines.find(x=>x.id==="mA").dom==="prod" && S.machines.find(x=>x.id==="l1").dom==="fleet"'),
   "ماشین‌آلات از نوع خود واحد گرفتند (لودر → حمل)");

console.log("\n۱۰) مهر خودکار هنگام ذخیره");
await p.evaluate(async()=>{ await save("faults",{id:"f9",date:"2026-11-02",machineId:"mB",title:"تست ذخیره"}); });
ok(await g('(S.faults.find(x=>x.id==="f9")||{}).dom==="prod"'),"رکورد تازه بدون دخالت، مهر واحد خورد");

console.log("\n۱۱) برگشت‌پذیری مهاجرت");
const back=await p.evaluate(async()=>{ const r=await domRollback(); return {r,dom:(S.faults.find(x=>x.id==="f1")||{}).dom}; });
ok(back.r===true,"بازگشت مهاجرت اجرا شد");
ok(back.dom===undefined,"مهر واحد از رکوردها برداشته شد و داده به حالت قبل برگشت");

console.log("\n۱۲) خطای کنسول");
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,3).join(" | "):""));

await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
