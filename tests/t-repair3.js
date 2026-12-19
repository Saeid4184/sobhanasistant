// «تعمیر پمپ ساعتی از ۱۲ تا ۱۵ عصر» باید سه رکورد بسازد:
// اعلام خرابی، توقف ۳ ساعته، و بستن پرونده.
const {chromium}=require("playwright");
const F="file:///home/claude/sobhanasistant/www/index.html";
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };

(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto(F); await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const r=await p.evaluate(async()=>{
   S.machines=[{id:"m1",code:"432",name:"پمپ ۴۳۲",type:"پمپ بتن",status:"فعال",sec:"pump"}];
   S.faults=[]; S.stops=[]; S.log=[];
   const a=smsAnalyze("تعمیر پمپ ۴۳۲ ساعتی از ۱۲ تا ۱۵ عصر","");
   return {kind:a.type,from:a.fromT,to:a.toT,min:a.minutes};
 });
 t("نوع پیام «اعلام تعمیر» شناخته شد", r.kind==="repaired");
 t("بازه‌ی ساعت خوانده شد: "+r.from+" تا "+r.to, r.from==="12:00"&&r.to==="15:00");
 t("مدت ۱۸۰ دقیقه درآمد (شد "+r.min+")", r.min===180);

 // ====== خودِ سه رکورد ======
 const z=await p.evaluate(async()=>{
   S.machines=[{id:"m1",code:"432",name:"پمپ ۴۳۲",type:"پمپ بتن",status:"در تعمیر",sec:"pump"}];
   S.faults=[]; S.stops=[]; S.log=[];
   const a=smsAnalyze("تعمیر پمپ ۴۳۲ ساعتی از ۱۲ تا ۱۵ عصر","");
   a.machineId="m1"; a.date="2026-12-19"; a.body="تعمیر پمپ ۴۳۲ ساعتی از ۱۲ تا ۱۵ عصر";
   await smsConvert("repaired",a,true,"sms");
   return {f:S.faults.map(x=>({id:x.id,st:x.status,fx:x.fixedDate,dh:x.downH,ref:x.ref})),
           s:S.stops.map(x=>({min:x.min,cat:x.cat,from:x.fromT,to:x.toT,ref:x.ref})),
           lg:S.log.length, mst:S.machines[0].status};
 });
 console.log("");
 t("یک پرونده‌ی خرابی ساخته شد", z.f.length===1);
 t("پرونده بسته شد (وضعیت: "+(z.f[0]||{}).st+")", z.f[0]&&z.f[0].st==="fixed"&&z.f[0].fx==="2026-12-19");
 t("خواب ۳ ساعت روی پرونده نشست", z.f[0]&&z.f[0].dh===3);
 t("یک رکورد توقف ساخته شد", z.s.length===1);
 t("توقف ۱۸۰ دقیقه از ۱۲:۰۰ تا ۱۵:۰۰", z.s[0]&&z.s[0].min===180&&z.s[0].from==="12:00"&&z.s[0].to==="15:00");
 t("علت توقف «خرابی فنی» است، نه «سایر»", z.s[0]&&z.s[0].cat==="خرابی فنی");
 t("هر سه با یک شناسه به هم وصل‌اند", z.f[0]&&z.s[0]&&z.f[0].ref&&z.f[0].ref===z.s[0].ref);
 t("اعلام تعمیر در سوابق ماشین هم ثبت شد", z.lg===1);
 t("دستگاه به خط برگشت (شد: "+z.mst+")", z.mst==="فعال");

 // ====== خواندن دوباره‌ی همان پیام نباید توقف تکراری بسازد ======
 const d=await p.evaluate(async()=>{
   const a=smsAnalyze("تعمیر پمپ ۴۳۲ ساعتی از ۱۲ تا ۱۵ عصر","");
   a.machineId="m1"; a.date="2026-12-19"; a.body="تعمیر پمپ ۴۳۲ ساعتی از ۱۲ تا ۱۵ عصر";
   await smsConvert("repaired",a,true,"sms");
   return S.stops.length;
 });
 console.log("");
 t("پیام تکراری توقف دوم نساخت (شد "+d+")", d===1);

 // ====== بدون بازه‌ی ساعت هیچ مدتی ساخته نمی‌شود ======
 const n=await p.evaluate(async()=>{
   S.machines=[{id:"m2",code:"226",name:"پمپ ۲۲۶",type:"پمپ بتن",status:"فعال",sec:"pump"}];
   S.faults=[]; S.stops=[];
   const a=smsAnalyze("پمپ ۲۲۶ تعمیر شد","");
   a.machineId="m2"; a.date="2026-12-19"; a.body="پمپ ۲۲۶ تعمیر شد";
   await smsConvert("repaired",a,true,"sms");
   return {s:S.stops.length,f:S.faults.length};
 });
 t("بدون بازه، توقفِ ساختگی ثبت نشد", n.s===0);
 t("بدون بازه، خرابیِ ساختگی ساخته نشد", n.f===0);

 // ====== درخواست تعمیر، اعلام تعمیر نیست ======
 const q=await p.evaluate(()=>smsAnalyze("پمپ ۴۳۲ نیاز به تعمیر دارد از ۱۲ تا ۱۵ معطل شد","").type);
 t("«نیاز به تعمیر» اعلام تعمیر شمرده نشد (شد: "+q+")", q!=="repaired");


 // ====== وقتی خرابی قبلاً خبر داده شده: پرونده‌ی تکراری ساخته نشود ======
 const e=await p.evaluate(async()=>{
   S.machines=[{id:"m3",code:"555",name:"پمپ ۵۵۵",type:"پمپ بتن",status:"در تعمیر",sec:"pump"}];
   S.faults=[{id:"f0",machineId:"m3",title:"نشتی روغن پمپ",date:"2026-12-19",cause:"سایر",
              status:"open",stopped:true,downH:0,notes:"نشتی روغن",photos:[]}];
   S.stops=[];
   const a=smsAnalyze("نشتی روغن پمپ ۵۵۵ تعمیر شد از ۱۲ تا ۱۵","");
   a.machineId="m3"; a.date="2026-12-19"; a.body="نشتی روغن پمپ ۵۵۵ تعمیر شد از ۱۲ تا ۱۵";
   await smsConvert("repaired",a,true,"sms");
   return {n:S.faults.length,id:S.faults[0].id,st:S.faults[0].status,s:S.stops.length,
           sm:S.stops[0]&&S.stops[0].machineId};
 });
 console.log("");
 t("پرونده‌ی تکراری ساخته نشد (تعداد: "+e.n+")", e.n===1);
 t("همان پرونده‌ی قبلی بسته شد", e.id==="f0"&&e.st==="fixed");
 t("توقف به همان ماشین چسبید", e.s===1&&e.sm==="m3");

 await b.close();
 console.log(`\n${ok} درست، ${bad} نادرست`); process.exit(bad?1:0);
})();
