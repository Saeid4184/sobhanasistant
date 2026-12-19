/* t-dom2 — تست کلید واحد و دو شاخه شدن منو (مرحله ۲) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof setDom==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);
await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("mB","بچینگ","بچینگ B"),mk("mC","بچینگ","بچینگ C"),
              mk("k1","کمپرسی","کمپرسی ۶۲۵۹۶"),mk("x1","میکسر","میکسر ۱"),mk("p1","پمپ بتن","پمپ ۱")];
  S.faults=[{id:"f1",date:"2026-11-01",machineId:"mA",title:"نوار توزین",status:"open"},
            {id:"f2",date:"2026-11-01",machineId:"k1",title:"ترمز",status:"open"},
            {id:"f3",date:"2026-11-01",machineId:"GHOST",title:"ناشناس",status:"open"}];
  await domMigrate(true);
});
const g=e=>p.evaluate(e);

console.log("\n۱) نوار واحد");
await p.evaluate(()=>{ setDom("fleet"); goTab("home",false); }); await p.waitForTimeout(250);
ok(await g('document.querySelectorAll("#domBar button").length===2'),"نوار واحد با دو دکمه در بالای صفحه است");
ok(await g('document.querySelector("#domBar button[data-dom=\\"fleet\\"]").getAttribute("aria-pressed")==="true"'),"واحد حمل فعال نشان داده می‌شود");
ok(await g('document.body.classList.contains("dom-fleet")'),"کلاس واحد روی body نشست");

console.log("\n۲) عوض شدن واحد و ماندگاری انتخاب");
await p.evaluate(()=>setDom("prod")); await p.waitForTimeout(250);
ok(await g('curDom()==="prod"'),"با کلیک، واحد تولید فعال شد");
ok(await g('LS.get("curDom","")==="prod"'),"انتخاب واحد ذخیره شد و بعد از بسته شدن اپ می‌ماند");
await p.reload(); await p.waitForFunction('ready===true',{timeout:30000}); await p.waitForTimeout(800);
ok(await g('curDom()==="prod"'),"بعد از باز شدن دوباره اپ، همان واحد برگشت");

console.log("\n۳) منو به واحد جاری فیلتر می‌شود");
await p.evaluate(()=>setDom("prod")); await p.waitForTimeout(200);
const prodTabs=await g('MENUS.flatMap(m=>mTabs(m)).map(t=>t[0])');
ok(prodTabs.includes("batch")&&prodTabs.includes("mat"),"بچینگ و مصالح در منوی واحد تولید هست");
ok(!prodTabs.includes("fleet")&&!prodTabs.includes("wash")&&!prodTabs.includes("look"),
   "ناوگان زنده، کارواش و بازدید ظاهری در منوی تولید نیست");
ok(prodTabs.includes("mach"),"ماشین‌آلات مشترک است و در تولید هم هست (فهرستش فیلتر می‌شود)");
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(200);
const fleetTabs=await g('MENUS.flatMap(m=>mTabs(m)).map(t=>t[0])');
ok(fleetTabs.includes("mach")&&fleetTabs.includes("fleet"),"ماشین‌آلات و ناوگان زنده در منوی واحد حمل هست");
ok(!fleetTabs.includes("batch")&&!fleetTabs.includes("mat"),"بچینگ و مصالح در منوی حمل نیست");
ok(fleetTabs.includes("rep")&&prodTabs.includes("rep"),"گزارشات در هر دو واحد دیده می‌شود");
ok(fleetTabs.includes("shop")&&prodTabs.includes("shop"),"تعمیرگاه عمداً مشترک ماند");

console.log("\n۴) فهرست ماشین‌آلات به واحد فیلتر می‌شود");
await p.evaluate(()=>{ setDom("fleet"); goTab("mach",false); }); await p.waitForTimeout(350);
let t=await g('document.getElementById("main").innerText');
ok(/کمپرسی ۶۲۵۹۶/.test(t)&&!/بچینگ A/.test(t),"در واحد حمل، کمپرسی دیده می‌شود و بچینگ A نه");
ok(/ترمز/.test(t)&&!/نوار توزین/.test(t),"خرابی کمپرسی دیده می‌شود و خرابی بچینگ نه");
ok(!/ناشناس/.test(t),"خرابی با دستگاه ناشناس در هیچ واحدی شمرده نمی‌شود");
await p.evaluate(()=>{ setDom("prod"); }); await p.waitForTimeout(350);
ok(await g('tab==="mach"'),"با عوض کردن واحد، کاربر روی همان صفحه ماشین‌آلات ماند");
t=await g('document.getElementById("main").innerText');
ok(/بچینگ A/.test(t)&&/بچینگ C/.test(t),"بعد از عوض کردن واحد، سه دستگاه بچینگ دیده می‌شوند");
ok(!/کمپرسی ۶۲۵۹۶/.test(t)&&!/میکسر ۱/.test(t),"هیچ ماشین حملی در واحد تولید دیده نمی‌شود");
ok(/نوار توزین/.test(t)&&!/ترمز/.test(t),"خرابی بچینگ دیده می‌شود و خرابی کمپرسی نه");

console.log("\n۴.۵) بنر هشدار خرابی به واحد جاری محدود است");
await p.evaluate(()=>{ setDom("prod"); goTab("home",false); }); await p.waitForTimeout(400);
let fb=await g('document.getElementById("faultBanner").innerText');
ok(/نوار توزین/.test(fb)&&!/ترمز/.test(fb),"در واحد تولید فقط خرابی بچینگ در بنر است");
ok(/واحد حمل و ماشین‌آلات/.test(fb),"خط راهنمای خرابی باز واحد دیگر نوشته شد، بدون جمع شدن با عدد این واحد");
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(400);
fb=await g('document.getElementById("faultBanner").innerText');
ok(/ترمز/.test(fb)&&!/نوار توزین/.test(fb),"در واحد حمل فقط خرابی کمپرسی در بنر است");
ok(/۱ مورد خرابی باز/.test(fb),"شمارش بنر فقط همین واحد را می‌شمارد");

console.log("\n۵) رفتن به تب واحد دیگر، واحد را هم عوض می‌کند");
await p.evaluate(()=>{ setDom("prod"); goTab("mach"); }); await p.waitForTimeout(300);
ok(await g('curDom()==="prod" && tab==="mach"'),"تب مشترک ماشین‌آلات واحد را عوض نمی‌کند");
await p.evaluate(()=>goTab("fleet")); await p.waitForTimeout(300);
ok(await g('curDom()==="fleet" && tab==="fleet"'),"تب ناوگان زنده واحد را خودکار به حمل برد");
ok(await g('document.querySelector("#domBar button[data-dom=\\"fleet\\"]").getAttribute("aria-pressed")==="true"'),"نوار بالا هم همان را نشان می‌دهد");
await p.evaluate(()=>goTab("batch")); await p.waitForTimeout(300);
ok(await g('curDom()==="prod" && tab==="batch"'),"و برعکس: تب بچینگ واحد را به تولید برد");

console.log("\n۶) صفحه اصلی");
await p.evaluate(()=>{ setDom("prod"); goTab("home",false); }); await p.waitForTimeout(350);
const prodShapes=await g('[...document.querySelectorAll("[data-plant]")].map(x=>x.dataset.plant)');
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(350);
const fleetShapes=await g('[...document.querySelectorAll("[data-plant]")].map(x=>x.dataset.plant)');
ok(prodShapes.includes("batchProd")&&!prodShapes.includes("machines"),"نقشه کارخانه در تولید فقط بخش‌های تولید را دارد");
ok(fleetShapes.includes("machines")&&!fleetShapes.includes("batchProd"),"و در حمل فقط بخش‌های حمل");

console.log("\n۷) همه تب‌ها در هر دو واحد");
let bad=[];
for(const d of ["prod","fleet"]){
  await p.evaluate(dd=>setDom(dd),d); await p.waitForTimeout(120);
  const tabs=await g('TABS.map(t=>t[0]).filter(canTab)');
  for(const tb of tabs){ const before=errs.length;
    const r=await p.evaluate(tt=>{try{goTab(tt,false);return "ok"}catch(e){return "ERR:"+e.message}},tb);
    await p.waitForTimeout(110);
    if(r!=="ok"||errs.length>before) bad.push(d+"/"+tb+" "+(r!=="ok"?r:errs[errs.length-1].slice(0,60))); }
}
ok(bad.length===0,"همه تب‌ها در هر دو واحد بدون خطا باز شدند"+(bad.length?": "+bad.join(" | "):""));
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,3).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
