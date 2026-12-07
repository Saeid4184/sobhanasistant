/* t-dom7 — تفکیک دسترسی اوپراتور و راننده به واحد خودشان (مرحله ۷) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof roleDoms==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);
await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("k1","کمپرسی","کمپرسی ۱"),mk("x1","میکسر","میکسر ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتور",role:"اپراتور بچینگ",machineId:"mA",active:true},
              {id:"cDr",name:"راننده",role:"راننده",machineId:"k1",active:true}];
  const d=addDays(todayISO(),-2);
  S.faults=[{id:"f1",date:d,machineId:"mA",title:"نوار توزین",status:"open"},
            {id:"f2",date:d,machineId:"k1",title:"لنت ترمز",status:"open"}];
  S.opprod=[{id:"o1",date:d,machineId:"mA",contactId:"cOp",volume:300}];
  S.trips=[{id:"t1",date:d,machineId:"k1"}];
  await domMigrate(true);
});
const g=e=>p.evaluate(e);
const asRole=(role,cid)=>p.evaluate(a=>{ ME={id:"u1",name:"تست",role:a.role,cid:a.cid,mach:"*",machw:"*"}; CUR_DOM=null; LS.set("curDom",""); },{role,cid});

console.log("\n۱) واحد مجاز هر نقش از روی بخش‌هایش");
await asRole("admin","");
ok((await g('roleDoms()')).length===2,"ادمین هر دو واحد را دارد");
await asRole("operator","cOp");
ok((await g('roleDoms()')).join()==="prod","اوپراتور بچینگ فقط واحد تولید");
await asRole("driver","cDr");
ok((await g('roleDoms()')).join()==="fleet","راننده کمپرسی فقط واحد حمل");
await asRole("chief","cDr");
ok((await g('roleDoms()')).join()==="fleet","سرشوفر فقط واحد حمل");
await asRole("mixdriver","cDr");
ok((await g('roleDoms()')).join()==="fleet","راننده میکسر فقط واحد حمل");
await asRole("manager","");
ok((await g('roleDoms()')).length===2,"مدیر کارخانه هر دو واحد را دارد");

console.log("\n۲) واحد جاری خودش را با دسترسی تطبیق می‌دهد");
await asRole("operator","cOp");
ok(await g('curDom()==="prod"'),"اوپراتور خودکار در واحد تولید می‌ایستد");
await p.evaluate(()=>{ LS.set("curDom","fleet"); CUR_DOM=null; });
ok(await g('curDom()==="prod"'),"حتی اگر انتخاب قبلی واحد حمل بوده باشد، به تولید برمی‌گردد");
await asRole("driver","cDr");
await p.evaluate(()=>{ LS.set("curDom","prod"); CUR_DOM=null; });
ok(await g('curDom()==="fleet"'),"راننده هم در واحد حمل می‌ماند");

console.log("\n۳) رفتن به واحد غیرمجاز ممکن نیست");
await asRole("operator","cOp");
await p.evaluate(()=>setDom("fleet"));
ok(await g('curDom()==="prod"'),"اوپراتور نمی‌تواند به واحد حمل برود");
await asRole("driver","cDr");
await p.evaluate(()=>setDom("prod"));
ok(await g('curDom()==="fleet"'),"راننده نمی‌تواند به واحد تولید برود");

console.log("\n۴) نوار واحد برای نقش تک‌واحدی");
await asRole("operator","cOp");
await p.evaluate(()=>{ try{goTab("my",false)}catch(e){render()} }); await p.waitForTimeout(350);
let btns=await g('[...document.querySelectorAll("#domBar button")].map(x=>({d:x.dataset.dom,dis:x.disabled}))');
ok(btns.length===1&&btns[0].d==="prod"&&btns[0].dis===true,"اوپراتور فقط نام واحد خودش را می‌بیند، نه کلید انتخاب");
await asRole("admin","");
await p.evaluate(()=>render()); await p.waitForTimeout(300);
btns=await g('[...document.querySelectorAll("#domBar button")].map(x=>x.dataset.dom)');
ok(btns.length===2,"ادمین هر دو دکمه را می‌بیند");

console.log("\n۵) مرز واقعی داده در لایه scoped");
const seenOp=await p.evaluate(()=>{ ME={id:"u1",name:"ت",role:"operator",cid:"cOp",mach:"*",machw:"*"}; CUR_DOM=null;
  let r=null; scoped(()=>{ r={mach:S.machines.map(m=>m.id),faults:S.faults.map(f=>f.id),trips:S.trips.length}; return ""; }); return r; });
ok(seenOp.mach.indexOf("k1")<0&&seenOp.mach.indexOf("x1")<0,"اوپراتور هیچ ماشین حملی نمی‌بیند");
ok(seenOp.faults.indexOf("f2")<0,"خرابی کمپرسی را هم نمی‌بیند");
ok(seenOp.trips===0,"هیچ سرویس حملی در داده‌اش نیست");
const seenDr=await p.evaluate(()=>{ ME={id:"u2",name:"ت",role:"chief",cid:"cDr",mach:"*",machw:"*"}; CUR_DOM=null;
  let r=null; scoped(()=>{ r={mach:S.machines.map(m=>m.id),faults:S.faults.map(f=>f.id),opprod:S.opprod.length}; return ""; }); return r; });
ok(seenDr.mach.indexOf("mA")<0,"سرشوفر هیچ دستگاه بچینگی نمی‌بیند");
ok(seenDr.faults.indexOf("f1")<0,"خرابی بچینگ را هم نمی‌بیند");
ok(seenDr.opprod===0,"هیچ رکورد تولیدی در داده‌اش نیست");

console.log("\n۶) نقش‌های دو واحدی دست‌نخورده");
const seenAdm=await p.evaluate(()=>{ ME=null; CUR_DOM=null;
  let r=null; scoped(()=>{ r={mach:S.machines.length,faults:S.faults.length}; return ""; }); return r; });
ok(seenAdm.mach===3&&seenAdm.faults===2,"ادمین همه را می‌بیند");

console.log("\n۷) بدون خطا");
await p.evaluate(()=>{ ME=null; CUR_DOM=null; });
let bad=[];
for(const d of ["prod","fleet"]){
  await p.evaluate(dd=>setDom(dd),d); await p.waitForTimeout(120);
  const tabs=await g('TABS.map(x=>x[0]).filter(canTab)');
  for(const tb of tabs){ const before=errs.length;
    const r=await p.evaluate(tt=>{try{goTab(tt,false);return "ok"}catch(e){return "ERR:"+e.message}},tb);
    await p.waitForTimeout(100);
    if(r!=="ok"||errs.length>before) bad.push(d+"/"+tb+" "+(r!=="ok"?r:errs[errs.length-1].slice(0,60))); }
}
ok(bad.length===0,"همه تب‌ها سالم"+(bad.length?": "+bad.join(" | "):""));
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,2).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
