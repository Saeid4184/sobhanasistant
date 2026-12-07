/* t-dom4 — شاخص‌ها، داشبورد و رتبه‌بندی به تفکیک واحد (مرحله ۴) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof metrics==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);
await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("mB","بچینگ","بچینگ B"),
              mk("k1","کمپرسی","کمپرسی ۱"),mk("k2","کمپرسی","کمپرسی ۲"),mk("x1","میکسر","میکسر ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتور",role:"اپراتور بچینگ",phone:"09120000001",active:true},
              {id:"cDr",name:"راننده",role:"راننده",machineId:"k1",phone:"09120000002",active:true}];
  const d=addDays(todayISO(),-3);
  S.prod=[{id:"p1",date:d,volume:500,reject:5,downtime:60}];
  S.trips=[{id:"t1",date:d,machineId:"k1",volume:0},{id:"t2",date:d,machineId:"x1",volume:8}];
  S.fuel=[{id:"fu1",date:d,machineId:"k1",liters:100,cost:0}];
  S.faults=[{id:"f1",date:d,machineId:"mA",title:"نوار توزین",status:"open",downH:10,cost:0},
            {id:"f0",date:d,machineId:"mB",title:"شیر هوا",status:"fixed",downH:10,cost:0},
            {id:"f2",date:d,machineId:"k1",title:"ترمز",status:"fixed",downH:4,cost:0},
            {id:"f3",date:d,machineId:"k2",title:"لاستیک",status:"open",cost:0}];
  S.stops=[{id:"s1",date:d,machineId:"mA",cat:"خرابی فنی",min:120},
           {id:"s2",date:d,machineId:"k1",cat:"نبود مأموریت",min:60}];
  await domMigrate(true);
});
const g=e=>p.evaluate(e);

console.log("\n۱) metrics هر واحد فقط داده خودش را می‌خواند");
const mp=await g('metrics(addDays(todayISO(),-29),todayISO(),"prod")');
const mf=await g('metrics(addDays(todayISO(),-29),todayISO(),"fleet")');
ok(mp.vol===500&&mf.vol===0,"متراژ تولید فقط در واحد تولید شمرده شد");
ok(mf.trips===2&&mp.trips===0,"سرویس‌ها فقط در واحد حمل شمرده شدند");
ok(mf.fuelL===100&&mp.fuelL===0,"سوخت فقط در واحد حمل");
ok(mp.faults===2&&mf.faults===2,"خرابی‌ها درست بین دو واحد تقسیم شدند");
ok(Object.keys(mp.stops).join()==="خرابی فنی"&&Object.keys(mf.stops).join()==="نبود مأموریت",
   "توقف‌ها هم به واحد خودشان رفتند");
ok(mp.oee!=null&&mf.oee===null,"OEE فقط در واحد تولید حساب شد و در حمل عدد ساختگی نگرفت");

console.log("\n۲) آماده‌به‌کاری هر واحد با مبنای خودش");
ok(mp.availN===2&&mf.availN===3,"تعداد دستگاه مبنا در هر واحد درست است");
ok(mp.availDownH===10&&mf.availDownH===4,"ساعت خواب خرابی هر واحد جدا شمرده شد");
ok(mp.availPct!==mf.availPct,"دو عدد مستقل‌اند، نه یک عدد مشترک");
const noMach=await g('(function(){const b=S.machines;S.machines=[];const r=metrics(addDays(todayISO(),-29),todayISO(),"prod");S.machines=b;return r.availPct;})()');
ok(noMach===null,"بدون دستگاه، به‌جای صفرِ گمراه‌کننده «داده ناکافی» می‌ماند");

console.log("\n۳) فهرست شاخص‌ها در هر واحد");
const kp=await g('kpiEval(metrics(addDays(todayISO(),-29),todayISO(),"prod"),"prod").map(x=>x.k)');
const kf=await g('kpiEval(metrics(addDays(todayISO(),-29),todayISO(),"fleet"),"fleet").map(x=>x.k)');
ok(kp.includes("oee")&&kp.includes("rejPct")&&kp.includes("downPerDay"),"OEE، بتن برگشتی و توقف خط در واحد تولید هست");
ok(!kp.includes("cycle")&&!kp.includes("tripsPerDay")&&!kp.includes("fuelAbn"),"سیکل، سرویس در روز و سوخت غیرعادی در تولید نیست");
ok(kf.includes("cycle")&&kf.includes("tripsPerDay")&&kf.includes("fuelAbn"),"شاخص‌های حمل در واحد حمل هست");
ok(!kf.includes("oee")&&!kf.includes("rejPct"),"OEE و بتن برگشتی در واحد حمل نیست");
ok(kp.includes("availPct")&&kf.includes("availPct"),"آماده‌به‌کاری در هر دو واحد هست، ولی جدا حساب می‌شود");

console.log("\n۴) MTBF و MTTR");
const rp=await g('relRows(30,"prod").map(r=>r.m.id)');
const rf=await g('relRows(30,"fleet").map(r=>r.m.id)');
ok(rp.join()==="mA,mB","قابلیت اطمینان تولید فقط دستگاه‌های بچینگ را دارد");
ok(rf.join()==="k1,k2,x1","قابلیت اطمینان حمل فقط ماشین‌آلات حمل را دارد");

console.log("\n۵) چرخ‌دنده‌ها");
await p.evaluate(()=>setDom("prod")); await p.waitForTimeout(150);
const gp=await g('gearState().map(x=>x.k)');
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(150);
const gf=await g('gearState().map(x=>x.k)');
ok(gp.join()==="batch","در واحد تولید فقط چرخ‌دنده بچینگ هست");
ok(!gf.includes("batch")&&gf.length>0,"در واحد حمل بچینگ در زنجیره نیست");

console.log("\n۶) رتبه‌بندی ماشین‌آلات");
await p.evaluate(()=>{ setDom("prod"); psub="mach"; goTab("perf",false); }); await p.waitForTimeout(400);
let t=await g('document.getElementById("main").innerText');
ok(/بچینگ A/.test(t)&&!/کمپرسی ۱/.test(t),"رتبه‌بندی تولید فقط بچینگ‌هاست");
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(400);
t=await g('document.getElementById("main").innerText');
ok(/کمپرسی ۱/.test(t)&&!/بچینگ A/.test(t),"رتبه‌بندی حمل فقط ماشین‌آلات حمل است");

console.log("\n۷) صفحه شاخص‌ها");
await p.evaluate(()=>{ setDom("prod"); rsub="kpi"; goTab("rep",false); }); await p.waitForTimeout(500);
t=await g('document.getElementById("main").innerText');
ok(/با واحد دیگر میانگین گرفته نمی‌شود/.test(t),"صفحه شاخص‌ها صریح می‌گوید میانگین بین دو واحد گرفته نمی‌شود");
ok(/آماده‌به‌کاری این واحد =/.test(t),"فرمول آماده‌به‌کاری با مبنای همان واحد نوشته شده");
ok(/راندمان OEE/.test(t)&&!/میانگین سیکل سرویس/.test(t),"در تولید فقط شاخص‌های تولید فهرست شده");

console.log("\n۸) داشبورد");
await p.evaluate(()=>{ setDom("prod"); goTab("dash",false); }); await p.waitForTimeout(400);
t=await g('document.getElementById("main").innerText');
const hasProdF=/نوار توزین/.test(t), hasFleetF=/ترمز|لاستیک/.test(t);
ok(hasProdF&&!hasFleetF,"خرابی باز داشبورد در واحد تولید فقط بچینگ است");

console.log("\n۹) همه تب‌ها در هر دو واحد");
let bad=[];
for(const d of ["prod","fleet"]){
  await p.evaluate(dd=>setDom(dd),d); await p.waitForTimeout(120);
  const tabs=await g('TABS.map(x=>x[0]).filter(canTab)');
  for(const tb of tabs){ const before=errs.length;
    const r=await p.evaluate(tt=>{try{goTab(tt,false);return "ok"}catch(e){return "ERR:"+e.message}},tb);
    await p.waitForTimeout(110);
    if(r!=="ok"||errs.length>before) bad.push(d+"/"+tb+" "+(r!=="ok"?r:errs[errs.length-1].slice(0,60))); }
}
ok(bad.length===0,"بدون خطا"+(bad.length?": "+bad.join(" | "):""));
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,3).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
