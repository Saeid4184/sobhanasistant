/* چک‌لیست کمپرسی، قالب خالی اکسل و ورود یک‌مرحله‌ای — نسخه ۱.۹.۲ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nچک‌لیست هفتگی کمپرسی و تریلی");
const c1=await p.evaluate(()=>({v:APP_BUILD,ex:!!SK.idump,n:DUMP_ITEMS.length,
  week:!!SK.idump.week, m:SK.idump.meta.map(x=>x.k),
  der:typeof DERIVE.idump==="function", ord:SK_ORDER.includes("idump"),
  noMix:!DUMP_ITEMS.some(x=>/پره‌ها|رولیک‌ها|پمپ مادر|دیگ/.test(x)),
  hasDump:DUMP_ITEMS.some(x=>/کمپرس/.test(x))&&DUMP_ITEMS.some(x=>/کینگ‌پین/.test(x))}));
/* نسخه‌ی ثابت با هر انتشار می‌شکست؛ یکی بودن نسخه‌ها کار t-version است. */
ok(/^\d+\.\d+\.\d+$/.test(c1.v),"نسخه قالب درست دارد");
ok(c1.ex&&c1.week&&c1.ord,"فرم هست، هفتگی است و در فهرست روزانه آمده");
ok(c1.n>=18,"اقلام چک‌لیست: "+c1.n+" مورد");
ok(c1.noMix,"اقلام مخصوص میکسر (پره، رولیک، پمپ مادر) داخلش نیست");
ok(c1.hasDump,"اقلام مخصوص کمپرسی و تریلی (جک کمپرس، کینگ‌پین) هست");
ok(c1.m.join()==="m,saye","متا: دستگاه و اعتبار سایه");
const c2=await p.evaluate(async()=>{
  await save("machines",{id:"KP1",name:"کمپرسی ۲۰۲",code:"۲۰۲",plate:"202",type:"کمپرسی",status:"فعال",active:1});
  const sh=Object.assign(shNew("idump",todayISO()),{meta:{m:"KP1",saye:"۱۴۰۶/۰۵/۱۰"}});
  sh.rows[0].v="نیاز به بررسی"; sh.rows[0].n="صدای غیرعادی";
  S.sheets.push(sh); await shApply(sh);
  const m=S.machines.find(x=>x.id==="KP1");
  return {flt:S.faults.filter(f=>f.machineId==="KP1").length, saye:m.sayeDue, rows:sh.rows.length};});
ok(c2.rows===c1.n,"ردیف‌های ثابت از فهرست ساخته شد");
ok(c2.flt===1,"«نیاز به بررسی» خودکار یک خرابی ساخت");
ok(!!c2.saye,"اعتبار سایه از همین چک‌لیست روی دستگاه نشست");

console.log("\nقالب خالی اکسل");
const t1=await p.evaluate(()=>{const bk=tmplBook();
  return {n:bk.length, guide:bk[0].name, names:bk.slice(1).map(x=>x.name),
    dumpHead:(bk.find(x=>x.name===SK.dump.t)||{rows:[[]]}).rows[0],
    fixRows:(bk.find(x=>x.name===SK.idump.t)||{rows:[]}).rows.length,
    noMon:!bk.slice(1).some(x=>/ماهانه|خلاصه/.test(x.name))};});
ok(t1.guide==="راهنما","شیت راهنما اول فایل");
ok(t1.n>=12,"یک شیت برای هر فرم روزانه و هفتگی ("+(t1.n-1)+" فرم)");
ok(t1.noMon,"فرم‌های ماهانه در این قالب نیامدند");
ok(t1.dumpHead[0]==="تاریخ"&&t1.dumpHead.includes("تناژ معدن")&&t1.dumpHead.includes("شماره بارنامه"),
   "سرستون‌ها دقیقاً ستون‌های همان فرم: "+t1.dumpHead.slice(0,5).join(" | "));
ok(t1.fixRows===c1.n+1,"چک‌لیست ردیف‌ثابت با نام ردیف‌ها از پیش پر شد");

console.log("\nرفت و برگشت کامل فایل");
const rt=await p.evaluate(async()=>{
  const T=todayISO(), J=jal(T);
  const H=tmplHead("dump");
  const col=l=>H.indexOf(l);
  const mk=(mach,n,tm,tp)=>{const r=new Array(H.length).fill("");
    r[0]=J; r[col("کمپرسی / تریلی")]=mach; r[col("سرویس معدن")]=n;
    r[col("معدن")]="کوهسار"; r[col("نوع بار")]="شن";
    r[col("تناژ معدن")]=tm; r[col("تناژ کارخانه")]=tp; return r;};
  const iH=tmplHead("idump");
  const ir=new Array(iH.length).fill(""); ir[0]=J; ir[1]="KP1";
  ir[iH.indexOf("ردیف")]=DUMP_ITEMS[2]; ir[iH.indexOf("وضعیت")]="نیاز به بررسی"; ir[iH.indexOf("توضیح")]="نشتی";
  const book=[{name:"راهنما",rows:[["راهنما"]]},
    {name:SK.dump.t,rows:[H,mk("۲۰۲","3","30","29"),mk("۲۰۲","2","20","20")]},
    {name:SK.idump.t,rows:[iH,ir]},
    {name:"شیت بی‌ربط",rows:[["الف","ب"],["۱","۲"]]}];
  // همان مسیر واقعی: ساخت فایل اکسل و خواندن دوباره‌اش
  const bytes=makeXlsx(book);
  const f=new File([bytes],"قالب.xlsx",{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  await tmplRead(f);
  const R=JSON.parse(JSON.stringify({forms:tmplRes.forms.map(x=>({k:x.kind,n:x.n,g:x.groups.length})),
    unk:tmplRes.unknown.map(u=>u.name), noDate:tmplRes.noDate}));
  const [nb,nr]=await tmplApply();
  const dsh=S.sheets.filter(x=>x.kind==="dump"&&x.date===T);
  const ish=S.sheets.filter(x=>x.kind==="idump"&&x.date===T);
  const row=ish.length?ish[ish.length-1].rows.find(r=>r.it===DUMP_ITEMS[2]):null;
  return {R,nb,nr,dRows:dsh.length?dsh[dsh.length-1].rows.length:0,
    iRows:ish.length?ish[ish.length-1].rows.length:0, hit:row?row.v:null,
    trips:S.trips.filter(t=>t.date===T&&t.machineId==="KP1").length};});
ok(rt.R.forms.length===2,"دو فرم شناخته شد از روی نام شیت");
ok(rt.R.unk.join()==="شیت بی‌ربط","شیت ناشناس وارد نشد و نامش گزارش شد");
ok(rt.nr>=3&&rt.nb>=2,"ثبت شد: "+rt.nb+" برگه و "+rt.nr+" ردیف");
ok(rt.dRows===2,"دو ردیف بارگیری در یک برگه‌ی همان روز نشست");
ok(rt.iRows===c1.n&&rt.hit==="نیاز به بررسی","در چک‌لیست، سطر فایل روی ردیف هم‌نام نشست و تعداد ردیف‌ها عوض نشد");
ok(rt.trips===5,"سرویس‌ها از همان مسیر همیشگی ساخته شد ("+rt.trips+")");

console.log("\nسطر بدون تاریخ");
const nd=await p.evaluate(async()=>{
  const H=tmplHead("fuelcard"); const r=new Array(H.length).fill(""); r[2]="۵۰";
  const bytes=makeXlsx([{name:SK.fuelcard.t,rows:[H,r]}]);
  await tmplRead(new File([bytes],"x.xlsx"));
  const o={nd:tmplRes.noDate,f:tmplRes.forms.length}; tmplRes=null; modalClose(); return o;});
ok(nd.nd===1&&nd.f===0,"سطر بی‌تاریخ وارد نشد و صریح شمرده شد");

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,150):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
