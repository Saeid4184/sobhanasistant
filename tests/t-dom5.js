/* t-dom5 — فرم بارگیری: دو رکورد مستقل در دو واحد (مرحله ۵) */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof shApply==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1000);

const setup=async()=>p.evaluate(async()=>{
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال"});
  S.machines=[mk("mA","بچینگ","A"),mk("x1","میکسر","میکسر ۱"),mk("x2","میکسر","میکسر ۲")];
  S.contacts=[{id:"cOp",name:"اوپراتور",role:"اپراتور بچینگ",phone:"09120000001",active:true}];
  S.trips=[];S.opprod=[];S.prod=[];S.sheets=[];
  const sh={id:"shB1",kind:"batch",date:addDays(todayISO(),-1),
    meta:{plant:"A",op:"اوپراتور",shift:"روز"},
    rows:[{m:"میکسر ۱",m3:"7",tons:"16.8",cust:"پروژه الف",grade:"C25",tm:"09:30"},
          {m:"میکسر ۲",m3:"6",tons:"14.4",cust:"پروژه ب",grade:"C25",tm:"10:10"}]};
  S.sheets.push(sh); await shApply(sh,false); await domMigrate(true);
  return {trips:S.trips.length,opprod:S.opprod.length};
});
const r0=await setup();
const g=e=>p.evaluate(e);

console.log("\n۱) یک ثبت، دو رکورد در دو واحد");
ok(r0.trips===2&&r0.opprod===1,"دو سرویس میکسر و یک رکورد تولید ساخته شد");
ok(await g('S.trips.every(x=>x.dom==="fleet")'),"سرویس‌های میکسر مهر واحد حمل خوردند");
ok(await g('S.opprod[0].dom==="prod"'),"تولید اوپراتور مهر واحد تولید خورد");
ok(await g('S.trips.every(x=>x.sheetSrc==="shB1")&&S.opprod[0].sheetSrc==="shB1"'),"هر دو به همان ثبت ردیابی می‌شوند");

console.log("\n۲) در آمار هیچ‌کدام در واحد دیگر شمرده نمی‌شود");
const mp=await g('metrics(addDays(todayISO(),-29),todayISO(),"prod")');
const mf=await g('metrics(addDays(todayISO(),-29),todayISO(),"fleet")');
ok(mp.trips===0,"سرویس میکسر در آمار تولید نیست");
ok(mf.trips===2,"سرویس میکسر فقط در آمار حمل است");
ok(mf.vol===0,"متراژ تولید در آمار حمل نیست");

console.log("\n۳) اصلاح دستی سرویس میکسر با اصلاح برگه پاک نمی‌شود");
await p.evaluate(async()=>{
  const t=S.trips.find(x=>x.machineId==="x1");
  await save("trips",Object.assign({},t,{machineId:"x2",mfix:["machineId"]}));
});
ok(await g('!S.trips.some(x=>x.machineId==="x1")'),"کاربر پلاک میکسر را دستی عوض کرد");
await p.evaluate(async()=>{
  const sh=S.sheets.find(x=>x.id==="shB1");
  sh.rows[0].m3="9"; sh.rows[0].tons="21.6";
  await shApply(sh,false);
});
const after=await g('S.trips.map(x=>({id:x.id,m:x.machineId,v:x.volume}))');
const fixed=after.find(x=>x.id==="sh_shB1_0");
ok(fixed&&fixed.m==="x2","اصلاح دستی پلاک میکسر بعد از اصلاح برگه حفظ شد");
ok(fixed&&fixed.v===9,"ولی متراژ از برگه‌ی اصلاح‌شده به‌روز شد");
ok(await g('S.opprod[0].volume===15'),"تولید اوپراتور با مجموع تازه بازسازی شد");

console.log("\n۴) حذف برگه هر دو رکورد را پاک می‌کند (رکورد یتیم نمی‌ماند)");
await p.evaluate(async()=>{ const sh=S.sheets.find(x=>x.id==="shB1"); await shApply(sh,true); });
ok(await g('S.trips.filter(x=>x.sheet==="shB1").length===0'),"سرویس‌های میکسر پاک شدند");
ok(await g('S.opprod.filter(x=>x.sheet==="shB1").length===0'),"رکورد تولید هم پاک شد");

console.log("\n۵) علامت‌گذاری خودکار اصلاح دستی از ویرایشگر");
await setup();
const mf2=await p.evaluate(async()=>{
  const t=S.trips.find(x=>x.machineId==="x1");
  edModal("trips",t.id);
  const el=document.getElementById("edf_volume"); if(!el) return {no:true};
  el.value="12";
  await edSave("trips",t.id);
  const n=S.trips.find(x=>x.id===t.id);
  return {mfix:n.mfix||[],v:n.volume};
});
ok(!mf2.no&&(mf2.mfix||[]).includes("volume"),"ویرایش دستی خودش فیلد عوض‌شده را علامت زد");
await p.evaluate(async()=>{ const sh=S.sheets.find(x=>x.id==="shB1"); sh.rows[0].m3="5"; await shApply(sh,false); });
ok(await g('(S.trips.find(x=>x.id==="sh_shB1_0")||{}).volume===12'),"و همان فیلد با اصلاح برگه بازنویسی نشد");

console.log("\n۶) بدون خطا");
let bad=[];
for(const d of ["prod","fleet"]){
  await p.evaluate(dd=>setDom(dd),d); await p.waitForTimeout(120);
  const tabs=await g('TABS.map(x=>x[0]).filter(canTab)');
  for(const tb of tabs){ const before=errs.length;
    const r=await p.evaluate(tt=>{try{goTab(tt,false);return "ok"}catch(e){return "ERR:"+e.message}},tb);
    await p.waitForTimeout(100);
    if(r!=="ok"||errs.length>before) bad.push(d+"/"+tb); }
}
ok(bad.length===0,"همه تب‌ها در هر دو واحد سالم"+(bad.length?": "+bad.join(" | "):""));
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,2).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
