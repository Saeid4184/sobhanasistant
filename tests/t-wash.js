/* نسخه‌ی متصدی کارواش — نسخه ۱.۷.۴ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nساختار");
const st=await p.evaluate(()=>({v:APP_BUILD,jobs:WASH_JOBS.map(j=>j[1]),
  role:UROLES.wash.n, forms:UROLES.wash.forms, sk:!!SK.wsh,
  cols:SK.wsh?SK.wsh.cols.map(c=>c.k):[]}));
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(/^\d+\.\d+\.\d+$/.test(st.v),"نسخه قالب درست دارد");
ok(st.jobs.join("، ")==="کندن بتن دیگ میکسر، نظافت و شست‌وشوی ماشین، شست‌وشو با جوهر نمک، نظافت داخل ماشین","چهار کار با عنوان برگه‌ی کاربر");
ok(st.sk&&st.cols.join()==="m,drum,wash,acid,cab","کلیدهای داده دست‌نخورده ماندند تا برگه‌های قبلی معتبر بمانند");
ok(st.role==="متصدی کارواش"&&st.forms.includes("wsh"),"نقش «متصدی کارواش» به فرم تازه وصل شد");

console.log("\nصفحه بدون هیچ کادر نوشتنی");
await p.evaluate(async()=>{
  for(const [i,x] of [["۶۹۷۴۴","کمپرسی تریلی"],["۷۶۳","میکسر"],["۸۴۱","میکسر"],["۹۰۲","پمپ بتن"]].entries())
    await save("machines",{id:"W"+i,name:"دستگاه "+x[0],code:x[0],plate:x[0],type:x[1],status:"فعال",active:1});
  ME={id:"u_w",name:"متصدی کارواش",role:"wash",active:true}; render();
});
await p.waitForTimeout(500);
const ui=await p.evaluate(()=>({
  cards:document.querySelectorAll(".wsc").length,
  inputs:document.querySelectorAll(".wsop input[type=text],.wsop textarea,.wsop input:not([type]),.wsop select").length,
  save:!!document.querySelector(".wsgo"),
  disabled:document.querySelector(".wsgo")?document.querySelector(".wsgo").disabled:null}));
ok(ui.cards>=4,"کارت پلاک برای هر ماشین ("+ui.cards+" کارت)");
ok(ui.inputs===0,"هیچ کادر تایپ در صفحه نیست");
ok(ui.save&&ui.disabled===true,"دکمه‌ی ثبت هست ولی تا کاری علامت نخورده غیرفعال است");

console.log("\nعلامت زدن");
const t1=await p.evaluate(async()=>{
  wsSel="W1"; render(); await new Promise(r=>setTimeout(r,120));
  const jobs=document.querySelectorAll(".wsj").length;
  await wsToggle("wash"); await wsToggle("drum");
  const sh=wsSheet(todayISO());
  return {jobs,rows:sh.rows.length,r:JSON.parse(JSON.stringify(sh.rows[0])),cnt:wsCount(sh,"W1")};});
ok(t1.jobs===4,"چهار دکمه‌ی کار برای پلاک انتخاب‌شده");
ok(t1.r.wash==="1"&&t1.r.drum==="1"&&!t1.r.acid,"فقط همان دو کاری که زده شد علامت خورد");
ok(t1.cnt===2,"شمارنده‌ی روی کارت: ۲");

console.log("\nزدن دوباره = برداشتن علامت، نه ردیف تکراری");
const t2=await p.evaluate(async()=>{ await wsToggle("wash");
  const sh=wsSheet(todayISO()); return {rows:sh.rows.length,wash:sh.rows[0].wash,drum:sh.rows[0].drum};});
ok(t2.rows===1&&!t2.wash&&t2.drum==="1","ردیف یکی ماند و فقط آن علامت برداشته شد");

console.log("\nثبت و رسیدن به گزارش نسخه ادمین");
const t3=await p.evaluate(async()=>{
  wsSel="W2"; await wsToggle("wash"); await wsToggle("acid"); await wsToggle("cab");
  const n=await wsSave();
  const sh=wsSheet(todayISO());
  const w=S.washes.filter(x=>x.date===todayISO()&&/sh_/.test(x.id));
  return {n,rows:sh.rows.length,washes:w.length,types:w.map(x=>x.type),lbl:shSum(sh),tm:sh.tm};});
ok(t3.n===2,"دو ماشین ثبت شد");
ok(t3.washes===2,"دو رکورد کارواش در داده‌ی اپ ساخته شد");
ok(/جوهر نمک/.test(t3.types.join("|"))&&/کندن بتن دیگ/.test(t3.types.join("|")),"نوع کار درست ثبت شد: "+t3.types.join(" | "));
ok(/ماشین/.test(t3.lbl)&&/شست/.test(t3.lbl),"خلاصه‌ی برگه برای نسخه‌ی من: "+t3.lbl);
ok(/^\d{2}:\d{2}$/.test(t3.tm||""),"ساعت ثبت خودکار خورد ("+t3.tm+")");

console.log("\nماشین بی‌علامت ثبت نمی‌شود");
const t4=await p.evaluate(async()=>{
  wsSel="W3"; render(); await new Promise(r=>setTimeout(r,80));
  await wsToggle("wash"); await wsToggle("wash");   // زد و برداشت
  const n=await wsSave(); const sh=wsSheet(todayISO());
  return {n,has:sh.rows.some(r=>r.m==="W3")};});
ok(!t4.has,"ماشینی که همه‌ی علامت‌هایش برداشته شد در برگه نماند");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,150):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
