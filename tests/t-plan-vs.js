/* تجمیع برنامه بار، پیام واتس‌اپ و گزارش ترانسپورت — نسخه ۱.۹.۲
   رشته‌های پمپ عیناً همان‌هایی‌اند که در گزارش ترانسپورت واقعی آبان ۱۴۰۵
   دیده شدند، چون همان ناهمگونی نگارش است که باید سنجیده شود.
   نام مشتری‌ها اما ساختگی‌اند: ساختارشان همان است (نام کامل در برنامه،
   نام کوتاه در ترانسپورت) ولی مشتری واقعی کارخانه در مخزن عمومی نمی‌آید. */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:412,height:915},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nشناسه‌ی پمپ — روی نوشته‌های واقعی گزارش ترانسپورت");
const K=await p.evaluate(()=>{const f=x=>pumpKey(x).key; return {
  plate:[f("82226"),f("74432"),f("74259"),f("68767")],
  drv:[f("صفری 226"),f("اسدی 226"),f("محمودی259"),f("نوروزی 432")],
  nick:[f("سفید1"),f("سفید 1"),f("قوی بدن سفید 1"),f("سفید2")],
  noNum:[f("صفری فوتون"),f("گنجی فوتون"),f("دکل"),f("دکل خود پروژه")],
  sms:[f("سلیمانی۴۳۲"),f("صفری۲۲۶"),f("قوی بدن سفید۱")],
  driverOf:pumpKey("صفری 226").driver, empty:pumpKey("*").key };});
ok(K.plate.join()==="226,432,259,767","پلاک کامل → سه رقم آخر");
ok(K.drv.join()==="226,226,259,432","نام راننده + شماره → همان شماره");
ok(new Set(K.nick.slice(0,3)).size===1&&K.nick[0]==="سفید1","سه نگارش «سفید ۱» یکی شد");
ok(K.nick[3]==="سفید2","«سفید ۲» جدا ماند");
ok(K.noNum[0]==="فوتون"&&K.noNum[1]==="فوتون","فوتون با دو راننده‌ی مختلف، یک پمپ");
ok(K.noNum[2]==="دکل"&&K.noNum[3]==="دکل","«دکل خود پروژه» هم همان دکل");
ok(K.sms.join()==="432,226,سفید1","پمپ‌های پیام واتس‌اپ همان کلید را می‌دهند");
ok(K.driverOf==="صفری","راننده جدا نگه داشته شد، چون روزبه‌روز عوض می‌شود");
ok(K.empty==="","ستون خالی (*) کلید نمی‌سازد");
const J=await p.evaluate(()=>({
  a:pumpSame("صفری۲۲۶","82226"), b:pumpSame("سلیمانی۴۳۲","74432"),
  c:pumpSame("قوی بدن سفید۱","سفید 1"), d:pumpSame("صفری۲۲۶","74259"),
  e:pumpSame("","82226")}));
ok(J.a&&J.b&&J.c,"سه جفت واقعی درست جفت شدند");
ok(!J.d,"دو پمپ متفاوت جفت نشدند");
ok(!J.e,"رشته‌ی خالی با هیچ‌چیز جفت نمی‌شود");

console.log("\nتجمیع سه ورودی");
const R=await p.evaluate(async()=>{
  const T=todayISO();
  /* ۱. برنامه بار (از PDF) + ۲. پیام واتس‌اپ، همان‌طور که اپ می‌سازدش */
  const sh=shNew("plan",T);
  sh.rows=[
    {cust:"آقای کامران نمونه‌پور",hour:"۰۸:۰۰",m3:"۱۵۰",mix:"C35-450",place:"بتن سقف",
     pump:"قوی بدن سفید۱",zone:"منطقه ۳",dest:"شریعتی بالاتر از بیمارستان ایرانمهر",pf:"۱۵۷۵"},
    {cust:"آقای سعید آزمونی",hour:"۰۸:۰۰",m3:"۱۷۰",mix:"C35-00",place:"بتن سقف",
     pump:"صفری۲۲۶",zone:"منطقه ۱",dest:"ولنجک کوچه ۱۱",pf:"۱۵۸۸"},
    {cust:"آقای وحید مثالی",hour:"۰۹:۳۰",m3:"۳۰",mix:"C35-00",place:"بتن دیوار",
     pump:"گنجی فوتون",zone:"منطقه ۱",dest:"زعفرانیه",pf:"۱۵۹۰"}];
  S.sheets.push(sh); await persist("sheets");
  /* ۳. گزارش ترانسپورت — شکل واقعی رکورد pumpjobs */
  S.pumpjobs.push(
    {id:"j1",date:T,customer:"نمونه‌پور",site:"شریعتی",section:"سقف",m3:149.4,grade:"450",
     pump:"82226",tCall:"۰۸:۱۰",tFirst:"۰۸:۲۵",tStart:"۰۸:۳۰",tEnd:"۱۲:۰۰"},
    {id:"j2",date:T,customer:"آزمونی",site:"ولنجک",section:"سقف",m3:120,grade:"",
     pump:"اسدی 226",tCall:"۰۹:۳۵",tFirst:"۱۰:۰۰",tStart:"۱۰:۰۵",tEnd:"۱۴:۰۰"},
    {id:"j3",date:T,customer:"فلانی",site:"زعفرانیه",section:"دیوار",m3:98.3,grade:"",
     pump:"24476",tCall:"۰۷:۰۰",tFirst:"۰۷:۲۰",tStart:"۰۷:۳۰",tEnd:"۱۱:۰۰"});
  await persist("pumpjobs");
  const V=planVsReal(T,T), St=pvStats(V);
  const by=n=>V.rows.find(x=>x.cust.indexOf(n)>=0);
  return {St, kafi:by("نمونه"), dolati:by("آزمونی"), khaje:by("مثالی"),
    noPlan:V.noPlan.map(x=>x.customer)};});
ok(R.St.n===3&&R.St.done===2,"سه سفارش برنامه، دو تا در ترانسپورت پیدا شد ("+R.St.done+")");
ok(R.St.miss===1,"یک سفارش برنامه‌ریزی‌شده انجام نشد");
ok(R.noPlan.join()==="فلانی","پمپاژ «فلانی» که در برنامه نبود، جدا فهرست شد");
ok(R.kafi&&R.kafi.late===25,"تأخیر نمونه‌پور: برنامه ۰۸:۰۰، ورود اولین میکسر ۰۸:۲۵ → "+(R.kafi&&R.kafi.late)+" دقیقه");
ok(R.kafi&&Math.abs(R.kafi.dM3+0.6)<0.01,"اختلاف متراژ: ۱۴۹.۴ در برابر ۱۵۰ → "+(R.kafi&&R.kafi.dM3));
ok(R.kafi&&R.kafi.pumpOk===false,"پمپ برنامه «سفید۱» بود ولی «۸۲۲۲۶» (پمپ ۲۲۶) رفت — عوض شدنش گرفته شد");
ok(R.dolati&&R.dolati.pumpOk===true,"پمپ برنامه «صفری۲۲۶» همان «اسدی 226» بود — پمپ درست، راننده عوض");
ok(R.dolati&&R.dolati.realDriver==="اسدی","راننده‌ی واقعی جدا ثبت شد ("+(R.dolati&&R.dolati.realDriver)+")");
ok(R.dolati&&R.dolati.dM3===-50,"آزمونی ۵۰ م۳ کمتر از برنامه ریخت");
ok(R.khaje&&!R.khaje.job,"مثالی جفت نشد و «در ترانسپورت نبود» می‌ماند");
ok(R.St.onTimePc!==null,"درصد سر وقت حساب شد ("+R.St.onTimePc+"٪)");

console.log("\nهیچ عددی حدس زده نمی‌شود");
const N=await p.evaluate(async()=>{ const T=addDays(todayISO(),-3);
  const sh=shNew("plan",T); sh.rows=[{cust:"بی‌ساعت",hour:"",m3:"",pump:""}];
  S.sheets.push(sh); await persist("sheets");
  const V=planVsReal(T,T); return V.rows[0];});
ok(N.late===null&&N.dM3===null&&N.pumpOk===null,"سفارش بدون ساعت و متراژ، صفر نشد — خالی ماند");

const V=await p.evaluate(()=>APP_BUILD);
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(/^\d+\.\d+\.\d+$/.test(V),"نسخه قالب درست دارد");
ok(errs.length===0,"بدون خطا"+(errs.length?": "+errs[0].slice(0,140):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
