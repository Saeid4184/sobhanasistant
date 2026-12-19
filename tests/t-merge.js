/* ماهانه‌های خودکار، ادغام سه فرم و مجوز سایه — نسخه ۱.۷.۲ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nتولید ماهانه بچینگ از روزانه‌ها");
const r1=await p.evaluate(async()=>{
  let pl=plantByLetter("B");
  if(!pl){ await save("machines",{id:"P_B",name:"بچینگ B",code:"B",type:"بچینگ",status:"فعال",active:1}); pl=plantByLetter("B"); }
  let c=S.contacts.find(z=>z.role==="اپراتور بچینگ");
  if(!c){ await save("contacts",{id:"C_OP",name:"اوپراتور آزمایشی",role:"اپراتور بچینگ",phone:"09120000000",active:1}); c=S.contacts.find(z=>z.id==="C_OP"); }
  const sh0=shNew("mprod",lastMonEnd()), ym0=sh0.meta.ym;   // پیش‌فرض فرم: ماه گذشته
  const t=ym0.split("/"), jy=+t[0], jm=+t[1], f=jToIso(jy,jm,1);
  for(const [i,v] of [[0,100],[1,150],[2,80]])
    await save("opprod",{id:"OP"+i,date:addDays(f,i),shift:"روز",machineId:pl.id,contactId:c.id,volume:v,tons:v*2.4,loads:0});
  await save("log",{id:"LR1",machineId:pl.id,date:f,title:"ویبره تعمیر شد",kind:"oprepair",by:c.id,open:0,cost:0});
  shOpen(shNew("mprod",lastMonEnd()));
  const n=shFillMonth();
  const rows=JSON.parse(JSON.stringify(shDraft.rows));
  shDraft=null; modalClose();
  return {n,rows,ym:ym0};
});
ok(r1.n>0,"کادرها از داده‌ی روزانه پر شد ("+r1.n+" کادر)");
ok(r1.rows.length===1,"یک ردیف برای یک اوپراتور/دستگاه/شیفت ("+r1.rows.length+")");
ok(r1.rows[0]&&r1.rows[0].m3==="330","متراژ ۳۳۰ = جمع سه روز ("+(r1.rows[0]||{}).m3+")");
ok(r1.rows[0]&&r1.rows[0].days==="3","سه شیفت کاری شمرده شد");
ok(r1.rows[0]&&r1.rows[0].rep==="1","یک تعمیر اوپراتور شمرده شد");

console.log("\nبدون ماه، چیزی ساخته نمی‌شود");
const r2=await p.evaluate(()=>{ shOpen(shNew("mprod",lastMonEnd()));
  const el=document.getElementById("m_ym"); if(el) el.value="";
  const n=shFillMonth(); shDraft=null; modalClose(); return n; });
ok(r2===-1,"اگر کادر ماه را خالی کنی، هیچ عددی ساخته نمی‌شود");

console.log("\nپمپاژ ماهانه از پمپاژهای فایل ترانسپورت");
const r3=await p.evaluate(async()=>{
  const ym0=shNew("mpump",lastMonEnd()).meta.ym, t=ym0.split("/"), f=jToIso(+t[0],+t[1],1);
  await save("machines",{id:"PU1",name:"پمپ سفید ۱",type:"پمپ بتن",status:"فعال",active:1});
  await save("pumpjobs",{id:"PJ1",date:f,customer:"پروژه الف",section:"فونداسیون",m3:60,pumpId:"PU1",pump:"پمپ سفید ۱"});
  await save("pumpjobs",{id:"PJ2",date:addDays(f,1),customer:"پروژه الف",section:"ستون",m3:40,pumpId:"PU1",pump:"پمپ سفید ۱"});
  await save("pumpjobs",{id:"PJ3",date:addDays(f,1),customer:"پروژه ب",section:"سقف",m3:25,pumpId:"PU1",pump:"پمپ سفید ۱"});
  shOpen(shNew("mpump",lastMonEnd()));
  shFillMonth();
  const rows=JSON.parse(JSON.stringify(shDraft.rows)); shDraft=null; modalClose();
  return rows.map(r=>({prj:r.prj,m3:r.m3,secs:r.secs}));
});
ok(r3.length===2,"دو پروژه جدا شد ("+r3.length+")");
ok((r3.find(x=>x.prj==="پروژه الف")||{}).m3==="100","پروژه الف ۱۰۰ م³ = ۶۰+۴۰");
ok((r3.find(x=>x.prj==="پروژه الف")||{}).secs==="2","دو مقطع شمرده شد");

console.log("\nنوشته‌شده‌های خودت دست‌نخورده می‌ماند");
const r4=await p.evaluate(()=>{
  shOpen(shNew("mpump",lastMonEnd()));
  shDraft.rows=[{p:"PU1",prj:"پروژه الف",m3:"999"}]; shRender();
  shFillMonth();
  const r=shDraft.rows.find(x=>x.prj==="پروژه الف"); shDraft=null; modalClose();
  return {m3:r.m3,secs:r.secs};
});
ok(r4.m3==="999","عدد دستی عوض نشد");
ok(r4.secs==="2","ولی کادر خالیِ کنارش پر شد");

console.log("\nادغام سه فرم کمپرسی");
const r5=await p.evaluate(()=>{
  const C=SK.dump.cols.map(c=>c.k);
  return {has:["mat","bill","dest"].every(k=>C.includes(k)),n:C.length,
    gone:["haul","waste","saye"].every(k=>!SK[k])};
});
ok(r5.has,"نوع بار، شماره بارنامه و مقصد به فرم عملکرد اضافه شد");
ok(r5.gone,"بارنامه، نخاله و سایه در ۱.۷.۳ کامل حذف شدند");

console.log("\nسرویس نخاله در نُرم معدن شمرده نمی‌شود");
const r6=await p.evaluate(async()=>{
  await save("machines",{id:"K1",name:"کمپرسی ۱۰۱",plate:"101",type:"کمپرسی",status:"فعال",active:1});
  const mk=mat=>{ const sh=Object.assign(shNew("dump",todayISO()),
    {rows:[{m:"K1",n:"2",mine:"کوهسار",mat:mat,tons:"40",dest:"محل تخلیه"}]});
    return DERIVE.dump(sh).trips; };
  const a=mk("شن"), w=mk("نخاله");
  return {aKind:a[0].kind,aNorm:!!a[0].noNorm,wKind:w[0].kind,wNorm:!!w[0].noNorm,wSite:w[0].site,n:w.length};
});
ok(r6.aKind==="مصالح"&&!r6.aNorm,"بار شن = سرویس معدن و در نُرم می‌آید");
ok(r6.wKind==="نخاله"&&r6.wNorm,"بار نخاله = سرویس نخاله و از نُرم بیرون است");
ok(r6.wSite==="محل تخلیه","مقصد نخاله ثبت شد، نه نام معدن");

console.log("\nمجوز سایه از چک‌لیست هفتگی");
const r7=await p.evaluate(async()=>{
  await save("machines",{id:"MX1",name:"میکسر ۹۰۱",plate:"901",type:"میکسر",status:"فعال",active:1});
  const metaHas=SK.imix.meta.some(x=>x.k==="saye")&&SK.ipump.meta.some(x=>x.k==="saye");
  const sh=Object.assign(shNew("imix",todayISO()),{meta:{m:"MX1",saye:"۱۴۰۶/۰۳/۱۵"}});
  S.sheets.push(sh); await shApply(sh);
  const m=S.machines.find(x=>x.id==="MX1");
  return {metaHas,due:m.sayeDue};
});
ok(r7.metaHas,"کادر اعتبار سایه در چک‌لیست میکسر و پمپ هست");
ok(!!r7.due,"تاریخ روی خود دستگاه نوشته شد ("+r7.due+")");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,140):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
