// تقویم گزارش اوپراتورها: ثبت موجود باید دیده‌شدنی و قابل اصلاح باشد و شیفتش عوض شود.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const html=await p.evaluate(()=>{
   LS.set("bfYM","1405/08"); LS.set("opmOnlyMiss",false);
   S.machines=[{id:"b1",name:"بچینگ A",type:"بچینگ",status:"فعال"}];
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"}];
   S.opprod=[
     {id:"o1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:100,shift:"روز",src:"sms"},
     {id:"o2",date:"2026-10-26",contactId:"c1",machineId:"b1",volume:60,shift:"",src:"sms"}
   ];
   return opmCal("1405/08");
 });

 t("ثبت موجود نشانه‌ی اصلاح دارد", /class="opmed"/.test(html)&&/opmpen/.test(html));
 t("ثبت موجود کلیدِ اصلاح دارد", /data-ocedit="o1"/.test(html));
 // شنونده‌ی کلیک فقط closest("button") را می‌گیرد، پس باید button باشد نه div
 t("کلیدِ اصلاح یک button است، نه div", /<button type="button" class="opmhit" data-ocedit="o1"/.test(html));
 t("دستگیره‌ی کشیدن دارد", /class="opmgrip"/.test(html));
 t("خانه‌ها مقصد رها کردن‌اند", /<td data-cell="2026-10-25\|روز"/.test(html));
 t("شیفت پر هم «+ ثبت دیگر» دارد", /\+ ثبت دیگر/.test(html));
 t("شیفت خالی همچنان دکمه‌ی ثبت دارد", /data-ocadd=/.test(html));
 t("ستون «بدون شیفت» برای ثبت بی‌شیفت آمد", /بدون شیفت/.test(html)&&/data-ocedit="o2"/.test(html));
 t("راهنما از اصلاح شیفت می‌گوید", /شیفتش را اصلاح/.test(html));

 const box=await p.evaluate(()=>{ opmCellBox("2026-10-25","روز","o1");
   return document.body.innerHTML; });
 t("جعبه‌ی اصلاح انتخابگر شیفت دارد", /id="ocSh"/.test(box));
 t("شیفت فعلی در انتخابگر انتخاب شده", /value="روز" selected/.test(box));

 const moved=await p.evaluate(async()=>{
   document.getElementById("ocSh").value="شب";
   document.getElementById("ocV").value="120";
   await opmCellSave("2026-10-25","روز","o1");
   const r=S.opprod.find(x=>x.id==="o1");
   return {shift:r.shift,vol:r.volume,src:r.src};
 });
 t("شیفت ثبت عوض شد (شد "+moved.shift+")", moved.shift==="شب");
 t("متراژ اصلاح شد (شد "+moved.vol+")", moved.vol===120);
 t("ثبت پیامکیِ دست‌خورده «اصلاح‌شده» شد", moved.src==="sms-fix");

 const fixed=await p.evaluate(async()=>{
   opmCellBox("2026-10-26","","o2");
   const has=/بدون شیفت/.test(document.body.innerHTML);
   document.getElementById("ocSh").value="روز";
   document.getElementById("ocV").value="60";
   await opmCellSave("2026-10-26","","o2");
   return {has,shift:S.opprod.find(x=>x.id==="o2").shift};
 });
 t("ثبت بی‌شیفت گزینه‌ی «بدون شیفت» دارد", fixed.has);
 t("ثبت بی‌شیفت صاحب شیفت شد", fixed.shift==="روز");

 const after=await p.evaluate(()=>opmCal("1405/08"));
 t("بعد از اصلاح، ستون بدون شیفت برداشته شد", !/بدون شیفت/.test(after));

 // دو ثبت یکسان در یک شیفت باید نشان «تکراری؟» بخورند
 const dup=await p.evaluate(()=>{
   S.opprod=[
     {id:"d1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:252.4,shift:"روز",src:"sms"},
     {id:"d2",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:252.4,shift:"روز",src:"sms"},
     {id:"d3",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:22.1,shift:"روز",src:"sms"}
   ];
   return opmCal("1405/08");
 });
 t("ثبت دوم تکراری نشان خورد", /data-opmrow="d1,d2,d3"/.test(dup)&&/تکراری؟/.test(dup));
 t("فقط یکی از آن دو نشان خورد", (dup.match(/تکراری؟<\/span>/g)||[]).length===1);
 t("ثبت با متراژ متفاوت نشان نخورد", !/opmdup[^>]*data-opmrow="d3"/.test(dup));

 // کلیک واقعی روی ثبت باید جعبه‌ی اصلاح را باز کند (پیش از این باز نمی‌شد)
 await p.evaluate(()=>{ modalClose&&modalClose(); S.opprod[0].shift="روز"; render(); });
 await p.waitForTimeout(400);
 const opened=await p.evaluate(async()=>{
   S.opprod=[{id:"o1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:120,shift:"روز",src:"sms-fix"}];
   document.getElementById("main").innerHTML=vOpMon();
   const el=document.querySelector('button.opmhit[data-ocedit]');
   if(!el) return "no-row";
   el.click();
   await new Promise(r=>setTimeout(r,250));
   return document.getElementById("ocV")?"open":"closed";
 });
 t("کلیک روی ثبت، جعبه‌ی اصلاح را باز می‌کند", opened==="open");

 // کشیدن و رها کردن: از دستگیره تا خانه‌ی شیفت شب همان روز
 const dnd=await p.evaluate(async()=>{
   modalClose&&modalClose();
   const id=S.opprod[0].id, date=S.opprod[0].date;
   S.opprod[0].shift="روز";
   document.getElementById("main").innerHTML=vOpMon();
   await new Promise(r=>setTimeout(r,120));
   const grip=document.querySelector(`[data-opmrow="${id}"] .opmgrip`);
   const td=document.querySelector(`td[data-cell="${date}|شب"]`);
   if(!grip||!td) return {err:"no grip/target"};
   const a=grip.getBoundingClientRect(), b=td.getBoundingClientRect();
   const ev=(t,x,y)=>new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerId:1});
   grip.dispatchEvent(ev("pointerdown",a.x+3,a.y+3));
   const ghost=!!document.querySelector(".opmghost");
   document.dispatchEvent(ev("pointermove",b.x+b.width/2,b.y+8));
   const lit=!!document.querySelector("td.opmdrop");
   document.dispatchEvent(ev("pointerup",b.x+b.width/2,b.y+8));
   await new Promise(r=>setTimeout(r,600));
   return {ghost,lit,err:"",shift:S.opprod.find(x=>x.id===id).shift,
     src:S.opprod.find(x=>x.id===id).src,
     left:!!document.querySelector(".opmghost")};
 });
 t("هنگام کشیدن، تصویر شناور ساخته می‌شود", dnd.ghost===true);
 t("خانه‌ی زیر انگشت روشن می‌شود", dnd.lit===true);
 t("با رها کردن، ثبت به شیفت شب رفت (شد "+dnd.shift+")", dnd.shift==="شب");
 t("ثبت جابه‌جاشده‌ی پیامکی «اصلاح‌شده» شد", dnd.src==="sms-fix");
 t("تصویر شناور بعد از رها کردن پاک شد", dnd.left===false);

 // هر اصلاح و جابه‌جایی باید در «سابقه و ممیزی» رد بگذارد
 const au=await p.evaluate(async()=>{
   modalClose&&modalClose();
   S.opprod=[{id:"h1",date:"2026-10-25",contactId:"c1",machineId:"b1",volume:100,shift:"روز",src:"sms"}];
   opmCellBox("2026-10-25","روز","h1");
   document.getElementById("ocV").value="150";
   await opmCellSave("2026-10-25","روز","h1");
   await opmMove("h1","2026-10-26","شب");
   const rows=auditRows(50);
   return {n:rows.length, f:rows.map(x=>x.f),
     vol:rows.find(x=>x.f==="volume"), dt:rows.find(x=>x.f==="date")};
 });
 t("اصلاح متراژ در سابقه ثبت شد", !!au.vol);
 t("سابقه مقدار قبل و بعد را دارد ("+(au.vol&&au.vol.a)+"→"+(au.vol&&au.vol.b)+")",
   !!au.vol&&String(au.vol.a)==="100"&&String(au.vol.b)==="150");
 t("جابه‌جایی تاریخ هم در سابقه ثبت شد", !!au.dt);


 // متن کامل پیام و تاریخ، داخل همان جعبه‌ی اصلاح
 const box2=await p.evaluate(()=>{
   S.contacts=[{id:"c1",name:"طاهری",role:"اپراتور بچینگ"}];
   S.sms=[{id:"q1",contactId:"c1",date:"2026-11-27",body:"ششم اذر ماه178متر بار بتناژ 433400 با دستگاه b"}];
   S.opprod=[{id:"s_q1_0",date:"2026-11-28",shift:"روز",contactId:"c1",machineId:"b1",volume:178,tons:433.4,src:"sms"}];
   opmCellBox("2026-11-28","روز","s_q1_0");
   const h=document.getElementById("modal").innerHTML;
   return {txt:/ششم اذر ماه178متر/.test(h), copy:/id="ocCopy"/.test(h),
     dateIn:!!document.getElementById("ocD"), val:(document.getElementById("ocD")||{}).value};
 });
 t("متن کامل پیام در جعبه‌ی اصلاح می‌آید", box2.txt);
 t("دکمه‌ی کپی متن هست", box2.copy);
 t("فیلد تاریخ هست و پر است ("+box2.val+")", box2.dateIn&&/^[\d\u06F0-\u06F9]{4}/.test(box2.val||""));

 const moved2=await p.evaluate(async()=>{
   document.getElementById("ocD").value="1405/09/06";
   document.getElementById("ocV").value="178";
   await opmCellSave("2026-11-28","روز","s_q1_0");
   const r=S.opprod.find(x=>x.id==="s_q1_0");
   return {d:r.date,v:r.volume};
 });
 t("اصلاح تاریخ از همان جعبه کار می‌کند (شد "+moved2.d+")", moved2.d==="2026-11-27");
 t("متراژ دست‌نخورده ماند", moved2.v===178);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
