/* t-dom6 — دو گزارش کامل و جدا برای مدیریت (مرحله ۶) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof mgSecs==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);
await p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","بچینگ A"),mk("k1","کمپرسی","کمپرسی ۱"),mk("x1","میکسر","میکسر ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتور",role:"اپراتور بچینگ",phone:"09120000001",active:true},
              {id:"cFix",name:"تعمیرکار",role:"تعمیرکار",post:"برقکار",active:true}];
  const d=addDays(todayISO(),-5);
  S.prod=[{id:"p1",date:d,volume:400,reject:2,downtime:30}];
  S.opprod=[{id:"o1",date:d,machineId:"mA",contactId:"cOp",volume:400,tons:960}];
  S.trips=[{id:"t1",date:d,machineId:"k1"},{id:"t2",date:d,machineId:"x1",volume:7}];
  S.faults=[{id:"f1",date:d,machineId:"mA",title:"نوار توزین بچینگ",status:"open",rep:"cFix"},
            {id:"f2",date:d,machineId:"k1",title:"لنت ترمز کمپرسی",status:"open",rep:"cFix"}];
  await domMigrate(true);
});
const g=e=>p.evaluate(e);

console.log("\n۱) بخش‌های هر گزارش");
const sp=await g('mgSecs("prod").map(x=>x[0])');
const sf=await g('mgSecs("fleet").map(x=>x[0])');
ok(sp.includes("batch")&&!sp.includes("mach")&&!sp.includes("yard"),"گزارش تولید بخش بچینگ دارد، ماشین‌آلات و محوطه ندارد");
ok(sf.includes("mach")&&sf.includes("yard")&&!sf.includes("batch"),"گزارش حمل ماشین‌آلات و محوطه دارد، بچینگ ندارد");
ok(sp.includes("shop")&&sf.includes("shop"),"تعمیرگاه در هر دو گزارش هست");
ok(await g('MG_TITLE("prod")!==MG_TITLE("fleet")'),"هر گزارش عنوان خودش را دارد");

console.log("\n۲) تعمیرگاه در هر گزارش فقط خرابی همان واحد را می‌شمارد");
const shp=await g('mgShop(addDays(todayISO(),-29),todayISO(),"prod")');
const shf=await g('mgShop(addDays(todayISO(),-29),todayISO(),"fleet")');
ok(shp.New.length===1&&shp.New[0].machineId==="mA","در گزارش تولید فقط خرابی بچینگ");
ok(shf.New.length===1&&shf.New[0].machineId==="k1","در گزارش حمل فقط خرابی کمپرسی");
ok(shp.crew[0].n===1&&shf.crew[0].n===1,"سهم تعمیرکار مشترک در هر واحد جدا شمرده شد");

console.log("\n۳) گزارش روی صفحه");
await p.evaluate(()=>{ setDom("prod"); rsub="mgmt"; goTab("rep",false); }); await p.waitForTimeout(600);
let t=await g('document.getElementById("main").innerText');
ok(/گزارش واحد تولید/.test(t),"عنوان گزارش واحد تولید نوشته شد");
ok(/هیچ عدد ترکیبی با واحد دیگر ندارد/.test(t),"صریح نوشته که عدد ترکیبی ندارد");
ok(/نوار توزین بچینگ/.test(t)&&!/لنت ترمز کمپرسی/.test(t),"فقط خرابی واحد تولید در گزارش است");
await p.evaluate(()=>setDom("fleet")); await p.waitForTimeout(600);
t=await g('document.getElementById("main").innerText');
ok(/گزارش واحد حمل/.test(t),"عنوان گزارش واحد حمل نوشته شد");
ok(/لنت ترمز کمپرسی/.test(t)&&!/نوار توزین بچینگ/.test(t),"فقط خرابی واحد حمل در گزارش است");

console.log("\n۴) خروجی HTML برای مدیر");
const hp=await g('mgHtmlDoc(addDays(todayISO(),-29),todayISO(),"تست","prod")');
const hf=await g('mgHtmlDoc(addDays(todayISO(),-29),todayISO(),"تست","fleet")');
ok(/گزارش واحد تولید/.test(hp)&&/گزارش واحد حمل/.test(hf),"عنوان هر خروجی با واحد خودش است");
ok(/بچینگ و تولید/.test(hp)&&!/ماشین‌آلات و حمل/.test(hp),"خروجی تولید بخش ماشین‌آلات ندارد");
ok(/ماشین‌آلات و حمل/.test(hf)&&!/بچینگ و تولید/.test(hf),"خروجی حمل بخش بچینگ ندارد");
ok(hp!==hf,"دو خروجی کاملاً متفاوت‌اند");

console.log("\n۵) فرم ماهانه خلاصه کل کارخانه");
ok(await g('SHEET_DOM.mplant==="dual"'),"برگه خلاصه ماهانه دیگر «نامشخص» نیست و به هر دو واحد داده می‌دهد");
const unk=await p.evaluate(async()=>{
  S.sheets=[{id:"shM",kind:"mplant",date:todayISO(),meta:{ym:"1405-08"},rows:[]}];
  const r=await domMigrate(true);
  return {dom:S.sheets[0].dom,unk:(r.unknown||[]).filter(u=>u.col==="sheets").length};
});
ok(unk.dom==="dual","برگه مهر dual گرفت");
ok(unk.unk===0,"و دیگر در فهرست موارد مشکوک نمی‌آید");

console.log("\n۶) بدون خطا");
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
