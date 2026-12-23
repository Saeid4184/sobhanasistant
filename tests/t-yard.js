/* نسخه‌ی سرکارگر محوطه و دسته‌آیکن تعویض‌پذیر — نسخه ۱.۷.۵ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nدسته‌آیکن در یک نقطه");
const ic=await p.evaluate(()=>({v:APP_BUILD,n:Object.keys(JOBI).length,
  img:/^<img class="ji" src="data:image\/webp;base64,/.test(jobIc("acid")),
  fb:/nf/.test(jobIc("هیچ‌کدام")),
  noEmoji:WASH_JOBS.every(j=>!/[\u{1F300}-\u{1FAFF}]/u.test(j[2])),
  kb:Math.round(Object.values(JOBI).join("").length/1024)}));
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(/^\d+\.\d+\.\d+$/.test(ic.v),"نسخه قالب درست دارد");
ok(ic.n===11&&ic.img,"یازده آیکن تصویری کاربر، جاسازی‌شده در خود فایل ("+ic.kb+" کیلوبایت)");
ok(ic.noEmoji,"ایموجی‌ها از دکمه‌های کار برداشته شد");
ok(ic.fb,"آیکن ناشناس جای خالی می‌گذارد، نه خطا");

console.log("\nکارهای محوطه از تنظیمات می‌آیند");
const yj=await p.evaluate(()=>({map:yardJobs().map(j=>j[1]+"|"+j[2]), def:YARD_DEF.length}));
ok(yj.def===7,"هفت کار پیش‌فرض، از برگه‌ی آیکن کاربر");
ok(yj.map.includes("کمک به تعمیرات بچینگ|batfix"),"«تعمیرات بچینگ» آیکن تعمیرات گرفت، نه نظافت بچینگ");
ok(yj.map.includes("نظافت بچینگ|batnet"),"«نظافت بچینگ» آیکن خودش را گرفت");
ok(yj.map.includes("کندن بتن دیگ‌های بچینگ|batdrum")&&yj.map.includes("لایروبی جوی خروجی|gutout"),"کندن دیگ و لایروبی هرکدام آیکن خودشان");
const cust=await p.evaluate(()=>{const old=YARD_DEF.slice();
  try{ YARD_DEF.push("رنگ‌آمیزی جدول"); return yardJobs().slice(-1)[0]; } finally{ YARD_DEF.length=0; old.forEach(x=>YARD_DEF.push(x)); }});
ok(cust[1]==="رنگ‌آمیزی جدول","کار تازه‌ای که کاربر اضافه کند هم وارد صفحه می‌شود");

console.log("\nصفحه‌ی سرکارگر");
await p.evaluate(async()=>{
  const N=["رضا محمدی","اکبر نوری","حسن کریمی","علی رستمی"];
  for(const [i,n] of N.entries()) await save("contacts",{id:"Y"+i,name:n,role:"کارگر محوطه",phone:"0912000100"+i,active:1});
  await save("contacts",{id:"Z9",name:"راننده",role:"راننده",phone:"09120009999",active:1});
  ME={id:"u_y",name:"سرکارگر محوطه",role:"yardchief",active:true}; render();
});
await p.waitForTimeout(400);
const ui=await p.evaluate(()=>({cards:document.querySelectorAll(".ycc").length,
  ini:document.querySelectorAll(".ycc .ini").length,
  inputs:document.querySelectorAll(".wsop input[type=text],.wsop textarea,.wsop select").length,
  dis:document.querySelector(".wsgo").disabled}));
ok(ui.cards===4,"فقط کارگران محوطه کارت گرفتند، نه راننده ("+ui.cards+")");
ok(ui.ini===4,"بی‌عکس، حرف اول نام درشت نشان داده شد");
ok(ui.inputs===0,"هیچ کادر تایپ در صفحه نیست");
ok(ui.dis===true,"دکمه‌ی ثبت تا کاری علامت نخورده غیرفعال است");

console.log("\nعلامت زدن و ثبت");
const t=await p.evaluate(async()=>{
  ycSel="Y1"; render(); await new Promise(r=>setTimeout(r,120));
  const nj=document.querySelectorAll(".wsj").length;
  await ycToggle(YARD_DEF[0]); await ycToggle(YARD_DEF[3]);
  const two=ycDone(ycSheet(todayISO()),"Y1").length;   // پیش از برداشتن علامت
  await ycToggle(YARD_DEF[0]);                       // برداشتن علامت
  ycSel="Y2"; await ycToggle(YARD_DEF[2]);
  const n=await ycSave();
  const sh=ycSheet(todayISO());
  const jobs=S.jobs.filter(j=>j.date===todayISO()&&/^sh_/.test(j.id));
  return {nj,first:two,n,rows:sh.rows.length,
    y1:ycDone(sh,"Y1"),jobs:jobs.length,types:[...new Set(jobs.map(j=>j.type))]};});
ok(t.nj===7,"هفت دکمه‌ی کار برای نفر انتخاب‌شده");
ok(t.first===2,"دو کار علامت خورد");
ok(t.y1.length===1&&t.y1[0]===(await p.evaluate(()=>YARD_DEF[3])),"زدن دوباره علامت را برداشت، نه اینکه تکراری بسازد");
ok(t.n===2&&t.rows===2,"کار دو نفر ثبت شد");
ok(t.jobs===2,"دو رکورد کار در داده‌ی اپ ساخته شد (از همان مسیر قبلی)");

console.log("\nنفر بی‌علامت ثبت نمی‌شود");
const z=await p.evaluate(async()=>{ ycSel="Y3";
  await ycToggle(YARD_DEF[1]); await ycToggle(YARD_DEF[1]);
  await ycSave(); const sh=ycSheet(todayISO());
  return sh.rows.some(r=>r.c==="Y3");});
ok(!z,"نفری که همه‌ی علامت‌هایش برداشته شد در برگه نماند");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,150):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
