/* حذف پنج فرم، دو باراسکول، فرم غیبت میکسر و پاک‌سازی برگشت‌پذیر — نسخه ۱.۷.۳ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nپنج فرم رفته‌اند");
const g=await p.evaluate(()=>({gone:["haul","waste","saye","mstaff","leave"].filter(k=>!SK[k]),
  order:SK_ORDER.filter(k=>!SK[k]), n:SK_TODAY.length, attend:SK_ORDER.includes("attend"), v:APP_BUILD}));
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(/^\d+\.\d+\.\d+$/.test(g.v),"نسخه قالب درست دارد");
ok(g.gone.length===5,"هر پنج فرم از کد پاک شد");
ok(g.order.length===0,"هیچ فرمی در فهرست بدون تعریف نمانده");
ok(g.attend,"فرم «آمار میکسر و غیبت» وارد فهرست روزانه شد");
/* با حذف «عملکرد ماهانه‌ی ماشین‌آلات» یکی کم شد؛ خودِ عدد مهم نیست،
   مهم این است که هر فرمِ فهرست تعریف داشته باشد (ادعای بالا). */
ok(g.n===17,"فرم‌های ادمین ("+g.n+") — عملکرد ماهانه‌ی ماشین‌آلات حذف شد");

console.log("\nفرم آمار مصالح");
const s1=await p.evaluate(()=>{const M=SK.silo.meta.map(x=>x.k);
  return {per:["ym3a","ym3b","ym3c"].every(k=>M.includes(k)), scc:SK.silo.meta.some(x=>/SCC/.test(x.l)),
    appr:SK.silo.meta.filter(x=>/تقریبی/.test(x.l)).length, t:SK.silo.t};});
ok(s1.per,"بتن دیروز به تفکیک سه دستگاه A و B و C");
ok(s1.scc&&s1.appr===4,"شن و ماسه SCC جدا و هر چهار موجودی «تقریبی» برچسب خورد");

console.log("\nدو باراسکول و کسری بار");
const d1=await p.evaluate(()=>{const C=SK.dump.cols.map(c=>c.k);
  return {both:C.includes("tmine")&&C.includes("tons"),
    lbl:SK.dump.cols.filter(c=>c.k==="tmine"||c.k==="tons").map(c=>c.l)};});
ok(d1.both,"دو ستون جدا: "+d1.lbl.join(" / "));
const d2=await p.evaluate(async()=>{
  await save("machines",{id:"K9",name:"کمپرسی ۹۰۹",plate:"909",type:"کمپرسی",status:"فعال",active:1});
  const mk=(tm,tp)=>{const sh=Object.assign(shNew("dump",todayISO()),{rows:[{m:"K9",n:"1",mine:"کوهسار",mat:"شن",tmine:tm,tons:tp}]});
    return {trips:DERIVE.dump(sh).trips, warn:shValidate(sh)};};
  const a=mk("30","30"), b=mk("30","26"), c=mk("30","");
  return {okGap:a.trips[0].gap, okWarn:a.warn.filter(x=>/تناژ/.test(x)).length,
    badGap:b.trips[0].gap, badWarn:b.warn.filter(x=>/کمتر/.test(x)).length,
    oneGap:c.trips[0].gap, oneTons:c.trips[0].tons};});
ok(d2.okGap===0&&d2.okWarn===0,"دو عدد برابر: کسری صفر، بدون هشدار");
ok(d2.badGap===4&&d2.badWarn===1,"۳۰ معدن و ۲۶ کارخانه: کسری ۴ تن و هشدار داده شد");
ok(d2.oneGap===0&&d2.oneTons===30,"یکی خالی: کسری حساب نشد و صفر فرض نشد");

console.log("\nفرم غیبت میکسر");
const a1=await p.evaluate(()=>{const K=SK.attend;
  return {lag:!!K.lag, cols:K.cols.map(c=>c.k), t:K.t, st:K.cols.find(c=>c.k==="st").o.includes("مرخصی استحقاقی")};});
ok(a1.lag,"مال روز گذشته است، نه امروز");
ok(a1.cols.join()==="c,st,site,note","ستون‌ها: راننده، وضعیت، پروژه، توضیح");
ok(a1.st,"مرخصی هم یکی از وضعیت‌هاست (فرم جدا حذف شد)");
const a2=await p.evaluate(async()=>{
  await save("machines",{id:"MXA",name:"میکسر ۵۰۱",plate:"501",type:"میکسر",status:"فعال",active:1});
  await save("machines",{id:"PUA",name:"پمپ ۲",type:"پمپ بتن",status:"فعال",active:1});
  await save("contacts",{id:"CM1",name:"راننده میکسر",role:"راننده",phone:"09120000001",machineId:"MXA",active:1});
  await save("contacts",{id:"CP1",name:"راننده پمپ",role:"راننده",phone:"09120000002",machineId:"PUA",active:1});
  const pre=SK.attend.prefill().map(r=>r.c);
  const sh=Object.assign(shNew("attend",addDays(todayISO(),-1)),
    {meta:{shift:"شب"},rows:[{c:"CM1",st:"غیبت",site:"پروژه الف",note:""},{c:"CM1",st:"",site:"",note:""}]});
  const out=DERIVE.attend(sh);
  return {pre, att:out.att.length, status:(out.att[0]||{}).status, site:(out.att[0]||{}).site};});
ok(a2.pre.includes("CM1")&&!a2.pre.includes("CP1"),"فقط راننده‌ی میکسرها از پیش پر می‌شود، نه پمپ");
ok(a2.att===1,"ردیف با وضعیت خالی غیبت شمرده نشد — سکوت یعنی هیچ");
ok(a2.status==="غیبت"&&a2.site==="پروژه الف","غیبت با نام پروژه ثبت شد");

console.log("\nفایل اکسل بارنامه به فرم جدید می‌رود");
ok(await p.evaluate(()=>{const f=String(xlParseHaul); return /kind:"dump"/.test(f)&&!/kind:"haul"/.test(f);}),
   "پارسر بارنامه حالا برگه‌ی «عملکرد کمپرسی و تریلی» می‌سازد");

console.log("\nپاک‌سازی برگشت‌پذیر");
const pg=await p.evaluate(async()=>{
  S.sheets.push({id:"OLD1",kind:"waste",date:todayISO(),meta:{},rows:[{m:"K9",n:"1",tons:"5"}],src:"manual"});
  S.sheets.push({id:"OLD2",kind:"saye",date:todayISO(),meta:{},rows:[{m:"MXA",exp:"۱۴۰۶/۰۱/۰۱"}],src:"manual"});
  await persist("sheets");
  const before=goneSheets().length, card=/برگه‌های فرم‌های برداشته‌شده/.test(vGoneCard());
  const n=await gonePurge(), after=goneSheets().length;
  const back=await goneRollback(), restored=goneSheets().length;
  return {before,card,n,after,back,restored};});
ok(pg.card&&pg.before===2,"کارت هشدار با شمارش درست در تنظیمات ظاهر شد");
ok(pg.n===2&&pg.after===0,"هر دو برگه پاک شد");
ok(pg.back&&pg.restored===2,"و با «بازگشت پاک‌سازی» کامل برگشت");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,150):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
