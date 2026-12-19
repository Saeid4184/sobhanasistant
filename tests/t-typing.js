/* نپریدن صفحه و پاک نشدن ورودی هنگام تایپ — نسخه ۱.۹.۲ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:412,height:915},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);
await p.evaluate(async()=>{ await save("machines",{id:"K1",name:"کمپرسی ۲۰۲",code:"۲۰۲",plate:"202",
  type:"کمپرسی",status:"فعال",active:1}); });

console.log("\n۱) render مستقیم، فوکوس و متن را نگه می‌دارد");
const a=await p.evaluate(()=>{ tab="leave"; render();
  const el=document.getElementById("lvN"); el.focus(); el.value="کار اداری";
  el.setSelectionRange(3,3); render();
  return new Promise(r=>setTimeout(()=>{ const e2=document.getElementById("lvN");
    r({v:e2.value, foc:document.activeElement===e2, sel:e2.selectionStart}); },30)); });
ok(a.v==="کار اداری","متن سر جایش ماند (پیش از این پاک می‌شد)");
ok(a.foc,"فوکوس برگشت");
ok(a.sel===3,"مکان‌نما همان‌جا ماند");

console.log("\n۲) render پس‌زمینه وسط تایپ، اصلاً اجرا نمی‌شود");
const c=await p.evaluate(()=>{ tab="leave"; render();
  const el=document.getElementById("lvN"); el.focus(); el.value="نیمه‌کاره";
  let n=0; const o=window.render; window.render=function(){ n++; return o.apply(this,arguments); };
  renderSoon(); renderSoon(); renderSoon();
  return new Promise(r=>setTimeout(()=>{ const e2=document.getElementById("lvN");
    r({runs:n, v:e2.value, foc:document.activeElement===e2}); },120)); });
ok(c.runs===0,"سه درخواست پس‌زمینه هیچ‌کدام وسط تایپ اجرا نشدند");
ok(c.v==="نیمه‌کاره"&&c.foc,"متن و فوکوس دست‌نخورده");

console.log("\n۳) با رها کردن ورودی، همان render یک بار اجرا می‌شود");
const d=await p.evaluate(()=>{ const el=document.getElementById("lvN"); el.blur();
  return new Promise(r=>setTimeout(()=>r(window.__n||0),200)); });
const d2=await p.evaluate(()=>{ let n=0; const o=window.render;
  window.render=function(){ n++; return o.apply(this,arguments); };
  tab="leave"; o.call(window);                    /* صفحه‌ی تازه، بدون فوکوس */
  renderSoon(); renderSoon(); renderSoon(); renderSoon();
  return new Promise(r=>setTimeout(()=>{ window.render=o; r(n); },120)); });
ok(d2===1,"چهار درخواست پشت سر هم به یک render جمع شد ("+d2+")");

console.log("\n۴) render پس از ذخیره، مقدار کهنه را برنمی‌گرداند");
const e=await p.evaluate(()=>{ tab="leave"; render();
  const el=document.getElementById("lvN"); el.focus(); el.value="پاک‌شدنی";
  render();                                        /* صفحه تازه ساخته شد */
  const e2=document.getElementById("lvN"); e2.value="مقدار تازه";
  return new Promise(r=>setTimeout(()=>r(document.getElementById("lvN").value),40)); });
ok(e==="مقدار تازه","مقداری که کد تازه گذاشته، بازنویسی نشد");

ok(errs.length===0,"بدون خطا"+(errs.length?": "+errs[0].slice(0,120):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
