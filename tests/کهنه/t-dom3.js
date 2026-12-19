/* t-dom3 — مرز واحد روی پیامک و هشدارها (مرحله ۳) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof smsDomClash==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);
await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("k1","کمپرسی","کمپرسی ۶۲۵۹۶"),mk("x1","میکسر","میکسر ۱"),mk("p1","پمپ بتن","پمپ ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتور",role:"اپراتور بچینگ",phone:"09120000001",active:true},
              {id:"cDr",name:"راننده",role:"راننده",machineId:"k1",phone:"09120000002",active:true}];
  await domMigrate(true);
});
const g=e=>p.evaluate(e);

console.log("\n۱) مرز واحد روی نوع گزارش");
ok(await g('!!smsDomClash("batch",{contactId:"cDr"})'),"پیامک راننده که گزارش تولید خوانده شود، رد می‌شود");
ok(await g('!!smsDomClash("trip",{contactId:"cOp"})'),"پیامک اوپراتور که سرویس حمل خوانده شود، رد می‌شود");
ok(await g('!!smsDomClash("fuel",{contactId:"cOp"})'),"سوخت‌گیری از پیامک اوپراتور رد می‌شود");
ok(await g('smsDomClash("batch",{contactId:"cOp"})===""'),"گزارش تولید از اوپراتور پذیرفته می‌شود");
ok(await g('smsDomClash("trip",{contactId:"cDr"})===""'),"سرویس حمل از راننده پذیرفته می‌شود");

console.log("\n۲) مرز واحد روی دستگاه گزارش");
ok(await g('!!smsDomClash("fault",{contactId:"cDr",machineId:"mA"})'),"خرابی بچینگ از زبان راننده رد می‌شود");
ok(await g('smsDomClash("fault",{contactId:"cDr",machineId:"k1"})===""'),"خرابی کمپرسی از راننده پذیرفته می‌شود");
ok(await g('smsDomClash("fault",{contactId:"cOp",machineId:"mA"})===""'),"خرابی بچینگ از اوپراتور پذیرفته می‌شود");
ok(await g('smsDomClash("fault",{contactId:"",phone:"09129999999"})===""'),"فرستنده ناشناس مسدود نمی‌شود (در جای خودش به صف تأیید می‌رود)");

console.log("\n۳) پیامک متضاد هیچ رکوردی نمی‌سازد");
const r=await p.evaluate(async()=>{
  const before={trips:S.trips.length,opprod:S.opprod.length};
  const x={id:"sx1",date:todayISO(),contactId:"cOp",phone:"09120000001",type:"trip",machineId:"k1",body:"دو سرویس رفتم"};
  await save("sms",x);
  let okc=null; try{ okc=await smsConvert("trip",S.sms.find(y=>y.id==="sx1"),true); }catch(e){ okc="ERR:"+e.message; }
  const rec=S.sms.find(y=>y.id==="sx1")||{};
  return {okc,before,after:{trips:S.trips.length,opprod:S.opprod.length},clash:rec.domClash||"",status:rec.status};
});
ok(r.okc===false,"تبدیل انجام نشد");
ok(r.after.trips===r.before.trips,"هیچ سرویسی در واحد حمل ساخته نشد");
ok(!!r.clash,"علت تضاد روی خود پیامک ثبت شد");
ok(r.status==="new","پیامک در صف ماند تا دستی اصلاح شود");

console.log("\n۴) هشدارها به واحد جاری محدودند");
await p.evaluate(async()=>{
  S.silos=[]; S.fuel=[]; S.washes=[]; S.prod=[]; S.pumpjobs=[];
  await domMigrate(true);
});
await p.evaluate(()=>setDom("prod")); await p.waitForTimeout(200);
let ms=await g('missList(addDays(todayISO(),-1)).map(x=>x[0])');
ok(ms.includes("بچینگ")&&ms.includes("سیلو"),"در واحد تولید، جاافتادگی بچینگ و سیلو هست");
ok(!ms.includes("سوخت")&&!ms.includes("کارواش")&&!ms.includes("پمپ"),"سوخت، کارواش و پمپ در واحد تولید نیست");
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(200);
ms=await g('missList(addDays(todayISO(),-1)).map(x=>x[0])');
ok(ms.includes("سوخت")&&ms.includes("کارواش")&&ms.includes("پمپ"),"در واحد حمل، جاافتادگی سوخت و کارواش و پمپ هست");
ok(!ms.includes("بچینگ")&&!ms.includes("سیلو"),"بچینگ و سیلو در واحد حمل نیست");

console.log("\n۵) مقایسه تولید و حمل از هشدارهای واحدها بیرون رفت");
await p.evaluate(async()=>{
  const d=addDays(todayISO(),-1);
  S.prod=[{id:"pr1",date:d,volume:100,dom:"prod"}];
  S.pumpjobs=[{id:"pj1",date:d,m3:300,machineId:"p1",dom:"fleet"}];
  S.trips=[{id:"t1",date:d,machineId:"x1",volume:10,dom:"fleet"}];
});
const exProd=await g('excList("prod").map(x=>x.txt).join(" | ")');
const exFleet=await g('excList("fleet").map(x=>x.txt).join(" | ")');
ok(!/مغایرت/.test(exProd)&&!/پمپاژ .* بیشتر/.test(exProd),"هشدار مقایسه‌ای در واحد تولید نیست");
ok(!/مغایرت/.test(exFleet)&&!/پمپاژ .* بیشتر/.test(exFleet),"هشدار مقایسه‌ای در واحد حمل هم نیست");
const cl=await g('crossList().map(x=>x.txt).join(" | ")');
ok(/پمپاژ/.test(cl),"همان مقایسه در فهرست «مقایسه بین واحدها» هست و گم نشده");

console.log("\n۶) کارت مقایسه در صفحه استثناها");
await p.evaluate(()=>{ rsub="exc"; goTab("rep",false); }); await p.waitForTimeout(500);
const txt=await g('document.getElementById("main").innerText');
ok(/مقایسه بین واحدها/.test(txt),"کارت «مقایسه بین واحدها» نشان داده شد");
ok(/در هیچ هشدار، شاخص یا نمره‌ای شمرده نمی‌شود/.test(txt),"صریح نوشته که در شاخص‌ها وارد نمی‌شود");

console.log("\n۷) خلاصه صبحگاهی به تفکیک واحد");
ok(/فقط واحد/.test(txt)||/فقط واحد حمل|فقط واحد تولید/.test(txt),"خلاصه صبحگاهی می‌گوید عددها فقط همین واحد است");

const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,3).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
