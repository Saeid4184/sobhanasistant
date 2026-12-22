/* گفت‌وگو، مرخصی و دو اصلاح دسترسی — نسخه ۱.۹.۲ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:412,height:915},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

await p.evaluate(async()=>{
  await save("machines",{id:"K1",name:"کمپرسی ۲۰۲",code:"۲۰۲",plate:"202",type:"کمپرسی",status:"فعال",active:1});
  await save("machines",{id:"X1",name:"میکسر ۱۱۲",code:"۱۱۲",plate:"112",type:"میکسر",status:"فعال",active:1});
  await save("contacts",{id:"c1",name:"سیروس انصاری",role:"سرشوفر",machineId:"K1",active:1});
  await save("contacts",{id:"c2",name:"رضا مرادی",role:"راننده کمپرسی",machineId:"K1",active:1});
  await save("contacts",{id:"c9",name:"حمید میکسری",role:"راننده میکسر",machineId:"X1",active:1});
  for(const u of [{id:"uA",name:"من",role:"admin"},{id:"uC",name:"سیروس انصاری",role:"chief",cid:"c1"},
                  {id:"uD",name:"رضا مرادی",role:"driver",cid:"c2"},{id:"uM",name:"مدیر",role:"manager"},
                  {id:"uX",name:"حمید میکسری",role:"mixdriver",cid:"c9"}])
    await save("users",Object.assign({active:true},u));
});
const asUser=async(id)=>p.evaluate(i=>{ ME=S.users.find(u=>u.id===i); chRoom=null;
  tab=canTab("chat")?"chat":RLU().home; location.hash="#"+tab; try{lockHide();}catch(e){} render(); },id);

console.log("\nدسترسی همه‌ی نسخه‌ها");
const acc=await p.evaluate(()=>{const out={};
  for(const k of Object.keys(UROLES)){ ME={id:"t",name:"t",role:k,active:true};
    out[k]=[canTab("chat"),canTab("leave")]; } ME=null; return out;});
const bad=Object.entries(acc).filter(([k,v])=>!v[0]||!v[1]).map(([k])=>k);
ok(bad.length===0,"هر ۱۲ نقش گفت‌وگو و مرخصی دارند"+(bad.length?" — ندارند: "+bad.join("، "):""));

console.log("\nگفت‌وگو — ستاره‌ای، فقط با ادمین");
await asUser("uD");
const c1=await p.evaluate(async()=>{ const r=chRooms();
  await chSend(r[0].id,"سلام، کمپرسی ۲۰۲ لاستیک جلو کم‌باد است.");
  return {n:r.length, to:r[0].t, role:r[0].s, msgs:chMsgs(r[0].id).length};});
ok(c1.n===1,"راننده فقط یک اتاق دارد ("+c1.n+")");
ok(c1.to==="من","و آن اتاق با حساب ادمین است — "+c1.to);
ok(c1.msgs===1,"پیامش ثبت شد");
const c2=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uC"); chRoom=null;
  const r=chRooms(); return {n:r.length, to:r[0].t, seesDriver:chMsgs("uD").length};});
ok(c2.n===1&&c2.to==="من","سرشوفر هم فقط اتاق ادمین را دارد");
ok(c2.seesDriver===0,"سرشوفر پیام راننده به ادمین را نمی‌بیند");
const c3=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uA"); chRoom=null;
  const r=chRooms(); return {n:r.length, names:r.map(x=>x.t), fromD:chMsgs("uD").length};});
ok(c3.n===4,"ادمین برای هر نفر یک اتاق دارد ("+c3.n+")");
ok(c3.fromD===1,"پیام راننده در اتاق همان راننده نزد ادمین نشست");
const c4=await p.evaluate(async()=>{ ME=S.users.find(u=>u.id==="uA");
  await chSend("uD","دیدم، امروز برسانش کارواش.");
  ME=S.users.find(u=>u.id==="uD"); chRoom=null;
  const r=chRooms(); const M=chMsgs(r[0].id);
  return {n:M.length, last:M[M.length-1].text, unread:chUnreadAll()};});
ok(c4.n===2&&/کارواش/.test(c4.last),"جواب ادمین به همان راننده رسید");
ok(c4.unread===1,"نخوانده‌ی راننده شمرده شد ("+c4.unread+")");
const c5=await p.evaluate(()=>{ chSeen(chRooms()[0].id); return chUnreadAll(); });
ok(c5===0,"پس از باز کردن اتاق، نخوانده صفر شد");
const c6=await p.evaluate(async()=>{ ME=S.users.find(u=>u.id==="uX");
  const r=chRooms(); await chSend(r[0].id,"میکسر ۱۱۲ روغن می‌خواهد.");
  ME=S.users.find(u=>u.id==="uD"); chRoom=null; tab="chat"; render();
  const h=document.getElementById("main").innerHTML;
  return {other:h.indexOf("روغن می‌خواهد")>=0, own:h.indexOf("لاستیک جلو")>=0,
    bar:h.indexOf("chrs")>=0};});
ok(!c6.other,"راننده پیام رانندهٔ دیگر به ادمین را نمی‌بیند");
ok(c6.own,"ولی گفت‌وگوی خودش با ادمین را می‌بیند");
ok(!c6.bar,"با یک اتاق، نوار انتخاب اتاق نشان داده نمی‌شود");
const c7=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uA"); chRoom="uX"; tab="chat"; render();
  const h=document.getElementById("main").innerHTML;
  return {sees:h.indexOf("روغن می‌خواهد")>=0, bar:h.indexOf("chrs")>=0};});
ok(c7.sees&&c7.bar,"ادمین نوار اتاق‌ها را دارد و پیام هر نفر را می‌بیند");
const c8=await p.evaluate(()=>{ const m=S.chat[0];
  return {by:!!m.byName,role:!!m.role,at:!!m.at,col:COLS.indexOf("chat")>=0,
    noAll:typeof CH_ALL==="undefined"}; });
ok(c8.by&&c8.role&&c8.at,"هر پیام نام، نقش و زمان فرستنده را دارد");
ok(c8.col,"مجموعه‌ی chat در COLS است، پس با سرور همگام می‌شود");
ok(c8.noAll,"اتاق همگانی دیگر در کد نیست");

console.log("\nمرخصی");
await asUser("uD");
const l1=await p.evaluate(async()=>{ const T=todayISO();
  const e1=await lvAdd(addDays(T,2),addDays(T,0),"استحقاقی","");      // پایان پیش از شروع
  const e2=await lvAdd(T,addDays(T,40),"استحقاقی","");                 // بازه‌ی بلند
  const e3=await lvAdd(addDays(T,1),addDays(T,2),"استحقاقی","کار اداری");
  return {e1,e2,e3,n:S.leaves.length,st:(S.leaves[0]||{}).st,days:(S.leaves[0]||{}).days};});
ok(!!l1.e1&&!!l1.e2,"تاریخ وارونه و بازه‌ی بیش از ۳۰ روز رد شد");
ok(l1.e3===""&&l1.n===1&&l1.st==="wait"&&l1.days===2,"درخواست دو روزه در انتظار تأیید ثبت شد");
const l2=await p.evaluate(()=>{ const r=S.leaves[0];
  ME=S.users.find(u=>u.id==="uD"); const self=lvCanOk(r);
  ME=S.users.find(u=>u.id==="uX"); const peer=lvCanOk(r);
  ME=S.users.find(u=>u.id==="uM"); const mgr=lvCanOk(r);
  ME=S.users.find(u=>u.id==="uC"); const chief=lvCanOk(r);
  ME=S.users.find(u=>u.id==="uA"); const adm=lvCanOk(r);
  return {self,peer,mgr,chief,adm,q:lvQueue().length};});
ok(!l2.self,"کسی درخواست خودش را تأیید نمی‌کند");
ok(!l2.peer&&!l2.mgr,"راننده‌ی دیگر و مدیرِ بدون حق نوشتن تأییدکننده نیستند");
ok(l2.chief,"سرشوفرِ همان بخش تأییدکننده است");
ok(l2.adm&&l2.q===1,"ادمین تأییدکننده است و درخواست در صف او نشست");
const l3=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uC");
  const other={id:"zz",by:"uX",cid:"c9",st:"wait"}; return lvCanOk(other); });
ok(!l3,"سرشوفر کمپرسی، مرخصی رانندهٔ میکسر را تأیید نمی‌کند");
const l4=await p.evaluate(async()=>{ ME=S.users.find(u=>u.id==="uA");
  const r=S.leaves[0]; await lvDecide(r.id,true,"موافقم");
  const A=S.att.filter(x=>x.src==="leave:"+r.id);
  return {st:S.leaves[0].st, n:A.length, status:(A[0]||{}).status, cid:(A[0]||{}).contactId,
    dates:A.map(x=>x.date).sort()};});
ok(l4.st==="ok"&&l4.n===2,"تأیید شد و برای هر دو روز رکورد حضور ساخته شد");
ok(l4.status==="مرخصی"&&l4.cid==="c2","رکوردها با وضعیت «مرخصی» به نام همان پرسنل است");
const l5=await p.evaluate(()=>{ const t=todayISO(), f=addDays(t,-29);
  const c=S.att.filter(x=>x.contactId==="c2"&&x.status==="مرخصی"&&x.date>=f).length;
  return c; });
ok(l5===2,"در شمارش مرخصی عملکرد پرسنل دیده می‌شود ("+l5+" روز)");
const l6=await p.evaluate(async()=>{ const r=S.leaves[0];
  await lvDecide(r.id,false,"پس گرفته شد");
  return {st:S.leaves[0].st, att:S.att.filter(x=>x.src==="leave:"+r.id).length,
    manual:S.att.filter(x=>x.contactId==="c2"&&x.src!=="leave:"+r.id).length};});
ok(l6.st==="no"&&l6.att===0,"با رد شدن، رکوردهای حضورِ همان درخواست برداشته شد");

console.log("\nساخت رکورد حضور روی دستگاه ادمین");
const r1=await p.evaluate(async()=>{ const T=todayISO();
  /* تأیید به‌دست سرشوفر: خودش رکورد حضور نمی‌سازد، چون سرور آن را رد می‌کند */
  S.leaves.length=0; S.att=S.att.filter(x=>!/^leave:/.test(x.src||""));
  await save("leaves",{id:"LC",by:"uX",byName:"حمید",cid:"c9",contactName:"حمید",
    from:addDays(T,1),to:addDays(T,2),days:2,kind:"استحقاقی",st:"wait",at:Date.now()});
  ME=S.users.find(u=>u.id==="uC");
  const r=S.leaves.find(x=>x.id==="LC"); r.cid="c2";            /* اکیپ خودش */
  await lvDecide("LC",true,"");
  const byChief=S.att.filter(x=>x.src==="leave:LC").length;
  ME=S.users.find(u=>u.id==="uA");
  const made=await lvReconcile();
  return {byChief, made, now:S.att.filter(x=>x.src==="leave:LC").length,
    st:S.leaves.find(x=>x.id==="LC").st};});
ok(r1.byChief===0,"سرشوفر تأیید کرد ولی رکورد حضور نساخت");
ok(r1.st==="ok","تصمیمش روی خود درخواست نشست و همگام می‌شود");
ok(r1.made===2&&r1.now===2,"دستگاه ادمین همان دو روز را از روی تصمیم ساخت");
const r2=await p.evaluate(async()=>{ const r=S.leaves.find(x=>x.id==="LC");
  r.st="no"; await save("leaves",r); const n=await lvReconcile();
  return {n, left:S.att.filter(x=>x.src==="leave:LC").length};});
ok(r2.left===0,"با برگشتن تصمیم، همان رکوردها برداشته شدند");
const r3=await p.evaluate(async()=>{ const r=S.leaves.find(x=>x.id==="LC");
  r.st="ok"; await save("leaves",r); await lvReconcile();
  const a=await lvReconcile();                     /* بار دوم نباید چیزی بسازد */
  return {a, n:S.att.filter(x=>x.src==="leave:LC").length};});
ok(r3.a===0&&r3.n===2,"اجرای دوباره چیزی دوتا نمی‌کند");
const r4=await p.evaluate(async()=>{ ME=S.users.find(u=>u.id==="uD");
  return await lvReconcile(); });
ok(r4===0,"کاربر بدون دسترسی کامل اصلاً این کار را نمی‌کند");

console.log("\nدو اصلاح دسترسی");
const f1=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uC"); tab="fleet"; render();
  const h=document.getElementById("main").innerHTML;
  return {cfg:h.indexOf("تنظیم اتصال GPS")>=0, empty:h.indexOf("سرویس GPS هنوز وصل نشده")>=0,
    crew:h.indexOf("عملکرد روزانه‌ی رانندگان")>=0};});
ok(!f1.cfg&&!f1.empty,"سرشوفر نه فرم تنظیم GPS می‌بیند نه کارت خالی آن");
ok(f1.crew,"صفحه‌ی او با عملکرد رانندگانش باز می‌شود");
const f2=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uA"); tab="fleet"; render();
  return document.getElementById("main").innerHTML.indexOf("تنظیم اتصال GPS")>=0;});
ok(f2,"ادمین همچنان فرم تنظیم GPS را دارد");
const f3=await p.evaluate(async()=>{ const T=todayISO();
  const f=shNew("rfault",T); f.rows=[{m:"۲۰۲",desc:"نشتی شلنگ هیدرولیک",sleep:"بله"}];
  S.sheets.push(f); await shApply(f);
  setDom("fleet"); ME=S.users.find(u=>u.id==="uM"); tab="dash"; render();
  const h=document.getElementById("main").innerHTML;
  return {act:h.indexOf("تعیین تکلیف خرابی‌ها")>=0, av:h.indexOf("رفتن به فهرست آمادگی")>=0,
    chk:h.indexOf("باز کردن چک‌لیست")>=0, cnt:/\d+ خرابی باز|خرابی باز/.test(h), nf:S.faults.length};});
ok(!f3.act&&!f3.av&&!f3.chk,"مدیر هیچ دکمه‌ی اقدامی در داشبورد نمی‌بیند");
ok(f3.cnt&&f3.nf===1,"ولی شمارش خرابی باز را همچنان می‌بیند");
const f4=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uA"); tab="dash"; render();
  const h=document.getElementById("main").innerHTML;
  return {chk:h.indexOf("باز کردن چک‌لیست")>=0, av:h.indexOf("رفتن به فهرست آمادگی")>=0};});
ok(f4.chk&&f4.av,"ادمین دکمه‌های اقدام را دارد");
/* ایراد از پیش موجود (در ۱.۷.۷ هم هست، اصلاح نشده چون تغییر رفتار هشدار است):
   openFaultsDom روی واحد تطبیق دقیق می‌کند و واحد ادمین و مدیر همیشه «کل
   کارخانه» است، پس کارت «خرابی باز» هرگز به آنها نمی‌رسد. */
const f6=await p.evaluate(()=>({dom:curDom(), open:openFaultsDom(curDom()).length, all:S.faults.length}));
ok(f6.dom==="all"&&f6.all===1&&f6.open===0,"ایراد از پیش موجود ثبت شد: کارت خرابی باز به واحد «کل کارخانه» نمی‌رسد");
const f5=await p.evaluate(()=>{ ME=S.users.find(u=>u.id==="uM"); tab="chat"; render();
  const a=!!document.getElementById("chTx");
  tab="leave"; render(); const b=document.getElementById("main").innerHTML.indexOf("ثبت درخواست")>=0;
  return {a,b};});
ok(f5.a&&f5.b,"مدیر با اینکه فرم‌های کارخانه را ندارد، کادر پیام و فرم مرخصی را دارد");

/* نسخه‌ی ثابت اینجا با هر انتشار می‌شکست و بی‌خود قرمز می‌شد؛ یکی بودن
   نسخه‌ی اپ و سرویس‌ورکر را t-version می‌پاید، اینجا فقط قالبش. */
const v=await p.evaluate(()=>APP_BUILD);
ok(/^\d+\.\d+\.\d+$/.test(v),"نسخه قالب درست دارد ("+v+")");
ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,160):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
