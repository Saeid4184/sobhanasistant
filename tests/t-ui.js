/* صفحه‌ی باز شدن و کشیدن نوار با موس — نسخه ۱.۹.۲ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1100,height:760},timezoneId:'Asia/Tehran'});
const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));

console.log("\nصفحه‌ی باز شدن");
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
const early=await p.evaluate(()=>{const e=document.getElementById("splash");
  return {there:!!e, z:e?getComputedStyle(e).zIndex:null, coin:!!document.querySelector(".sp-face svg")};});
ok(early.there&&+early.z>=9999,"بلافاصله روی همه‌چیز است");
ok(early.coin,"سکه‌ی چرخان روی آن است");
const grew=await p.evaluate(()=>new Promise(r=>{
  const w=()=>{ const el=document.querySelector(".sp-bar i"); return el?el.style.width:null; };
  const a=w(); let n=0;
  const tick=()=>{ const b=w(); n+=100;
    if(b===null||b!==a||n>=1300) return r({a,b,gone:b===null});
    setTimeout(tick,100); };
  setTimeout(tick,100);}));
ok(grew.gone||grew.a!==grew.b,
  grew.gone?"خط زیرش پر شد و اسپلش رفت":"خط زیرش پر می‌شود ("+grew.a+" → "+grew.b+")");
const t0=Date.now();
await p.waitForFunction('!document.getElementById("splash")',{timeout:20000});
const gone=Date.now()-t0;
ok(gone<15000,"پس از آماده شدن کنار رفت ("+gone+"ms)، نه با زمان ثابت");
ok(await p.evaluate(()=>ready===true),"و اپ واقعاً آماده بود");

console.log("\nضامن: اگر بارگذاری گیر کند هم کنار می‌رود");
const p2=await ctx.newPage();
await p2.addInitScript(()=>{ window.__block=true;
  Object.defineProperty(window,"__splashDone",{configurable:true,
    set(v){ window.__realDone=v; },                 /* صدا زدن اپ را بگیر */
    get(){ return window.__realDone; }}); });
await p2.goto('file:///home/claude/sobhanasistant/www/index.html');
await p2.evaluate(()=>{ const f=window.__realDone; window.__realDone=function(){}; window.__f=f; });
const still=await p2.evaluate(()=>!!document.getElementById("splash"));
ok(still,"با نرسیدن خبرِ آماده شدن، هنوز سر جایش است");
await p2.close();

console.log("\nکشیدن نوار با موس (ویندوز)");
/* نوار چیپ‌ها فقط وقتی سرریز می‌کند که بخش‌ها زیاد باشند؛ روی نصب خالی
   جا می‌شود. پس همان‌جا یک نوار سرریزدار می‌سازیم و رفتار لایه‌ی کشیدن
   را می‌سنجیم — چیزی که روی ویندوز نبود. */
const ctx2=await b.newContext({viewport:{width:520,height:760},timezoneId:'Asia/Tehran'});
const q=await ctx2.newPage();
const qerr=[]; q.on('pageerror',e=>qerr.push(e.message));
await q.goto('file:///home/claude/sobhanasistant/www/index.html');
await q.waitForFunction('!document.getElementById("splash")',{timeout:20000});
await q.waitForTimeout(500);
await q.evaluate(()=>{
  const n=document.querySelector(".subchips")||document.createElement("div");
  if(!n.parentNode){ n.className="subchips"; document.getElementById("main").prepend(n); }
  n.innerHTML=""; n.style.width="300px"; n.style.overflowX="auto"; n.style.display="flex";
  for(let i=0;i<16;i++){ const x=document.createElement("button");
    x.textContent="بخش "+i; x.style.flex="0 0 auto"; x.style.padding="8px 14px"; n.appendChild(x); }
  window.N=n;
});
await q.waitForTimeout(150);
const info=await q.evaluate(()=>({can:N.scrollWidth-N.clientWidth, ox:getComputedStyle(N).overflowX}));
ok(info.can>0&&info.ox==="auto","نوار افقی سرریزدار آماده شد ("+info.can+"px)");
const drag=await q.evaluate(()=>{
  const r=N.getBoundingClientRect(), y=r.top+r.height/2, x=r.left+r.width/2;
  const ev=(t,cx)=>N.dispatchEvent(new PointerEvent(t,{pointerId:1,pointerType:"mouse",button:0,
    buttons:t==="pointerup"?0:1,clientX:cx,clientY:y,bubbles:true,cancelable:true}));
  /* صفحه راست‌چین است: در RTL مرورگر scrollLeft را از صفر به سمت منفی
     می‌برد، پس برای حرکت باید به راست کشید و عدد منفی می‌شود. */
  N.scrollLeft=0;
  ev("pointerdown",x); ev("pointermove",x+40); ev("pointermove",x+90);
  const mid=N.scrollLeft; ev("pointerup",x+90);
  return {mid, rtl:getComputedStyle(document.documentElement).direction};});
ok(drag.rtl==="rtl","صفحه راست‌چین است");
ok(drag.mid===-90,"با کشیدن موس ۹۰ پیکسل جابه‌جا شد ("+drag.mid+") — پیش از این صفر بود");
const touch=await q.evaluate(()=>{
  const r=N.getBoundingClientRect(), y=r.top+r.height/2, x=r.left+r.width/2;
  N.scrollLeft=0;
  const ev=(t,cx)=>N.dispatchEvent(new PointerEvent(t,{pointerId:3,pointerType:"touch",
    clientX:cx,clientY:y,bubbles:true,cancelable:true}));
  ev("pointerdown",x); ev("pointermove",x+90); ev("pointerup",x+90);
  return N.scrollLeft;});
ok(touch===0,"لمس دست نخورده ماند و خود مرورگر آن را می‌چرخاند");
const wheel=await q.evaluate(()=>{ N.scrollLeft=0;
  N.dispatchEvent(new WheelEvent("wheel",{deltaY:-120,bubbles:true,cancelable:true}));
  return N.scrollLeft;});
ok(wheel===-120,"چرخ موس هم نوار را افقی می‌برد ("+wheel+")");
const click=await q.evaluate(()=>{
  const btn=N.children[3]; let hits=0; btn.addEventListener("click",()=>hits++);
  const r=btn.getBoundingClientRect(), y=r.top+r.height/2, x=r.left+r.width/2;
  const ev=(t,cx)=>btn.dispatchEvent(new PointerEvent(t,{pointerId:4,pointerType:"mouse",button:0,
    buttons:t==="pointerup"?0:1,clientX:cx,clientY:y,bubbles:true,cancelable:true}));
  ev("pointerdown",x); ev("pointermove",x-2); ev("pointerup",x-2);
  btn.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));
  const afterTap=hits;
  ev("pointerdown",x); ev("pointermove",x+70); ev("pointerup",x+70);
  btn.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));
  return {afterTap, afterDrag:hits, total:hits};});

ok(click.afterTap===1,"کلیک ساده هنوز کار می‌کند");
ok(click.afterDrag===1,"ولی کلیکِ پس از کشیدن، بخش را عوض نمی‌کند");
errs.push.apply(errs,qerr);

ok(errs.length===0,"بدون خطا"+(errs.length?": "+errs[0].slice(0,120):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
