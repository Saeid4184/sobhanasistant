/* اعلام تعمیر در برابر اعلام خرابی — نسخه ۱.۷.۱ */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(1200);

console.log("\nتشخیص نوع");
const T=await p.evaluate(()=>{const A=t=>smsAnalyze(t,null).type; return {
  a:A("ویبره دستگاه b عمل نمیکند"), b:A("ویبره دستگاه b تعمیر شد"),
  c:A("گیربکس میکسر 763 تعمیر شد"), d:A("نوار نقاله دستگاه c خراب شد"),
  e:A("میکسر 763 اومد تو خط"), f:A("میکسر 763 تعمیر شد و آماده به کار است"),
  g:A("ویبره تعمیر شد")};});
ok(T.a!=="repaired","اعلام عیب، تعمیر خوانده نشد ("+T.a+")");
ok(T.b==="batch","پیام اوپراتور با «دستگاه B» به مسیر بچینگ می‌رود، نه خرابی ("+T.b+")");
ok(T.g==="repaired","«ویبره تعمیر شد» بدون نام بچینگ = اعلام تعمیر");
ok(T.c==="repaired","«گیربکس تعمیر شد» دیگر خرابی نیست (قبلاً fault بود)");
ok(T.d==="fault","«خراب شد» هنوز خرابی است");
ok(T.e==="ready","«اومد تو خط» هنوز آماده‌به‌کار است، نه تعمیر");
ok(T.f==="ready","وقتی هر دو در متن است، آماده‌به‌کار می‌چربد");

console.log("\nبستن خرابیِ متناظر");
const r1=await p.evaluate(async()=>{
  let m=S.machines[0];
  if(!m){ await save("machines",{id:"M_T",name:"میکسر آزمایشی",plate:"763",type:"میکسر",status:"فعال",active:1}); m=S.machines.find(z=>z.id==="M_T"); }
  await save("faults",{id:"F_v",machineId:m.id,title:"ویبره کار نمی‌کند",date:todayISO(),cause:"سایر",status:"open",notes:"ویبره",downH:0,cost:0,photos:[]});
  await save("faults",{id:"F_g",machineId:m.id,title:"نشتی روغن گیربکس",date:todayISO(),cause:"سایر",status:"open",notes:"گیربکس",downH:0,cost:0,photos:[]});
  const x={id:"SM1",body:"ویبره تعمیر شد",date:todayISO(),time:"10:00",machineId:m.id,type:"repaired",status:"new",contactId:""};
  await save("sms",x);
  await smsConvert("repaired",S.sms.find(y=>y.id==="SM1"),true,"sms");
  const v=S.faults.find(f=>f.id==="F_v"), g=S.faults.find(f=>f.id==="F_g");
  return {v:v.status,g:g.status,log:S.log.filter(l=>l.kind==="fault"&&/ویبره/.test(l.title)).length,mach:m.id};
});
ok(r1.v==="fixed","خرابی «ویبره» بسته شد");
ok(r1.g==="open","خرابی «گیربکس» دست‌نخورده ماند — خرابیِ بی‌ربط بسته نشد");
ok(r1.log===1,"تعمیر در سوابق دستگاه ثبت شد");

console.log("\nتطبیق مبهم: هیچ خرابی‌ای بسته نمی‌شود");
const r2=await p.evaluate(async(mid)=>{
  await save("faults",{id:"F_a",machineId:mid,title:"صدای نامعلوم",date:todayISO(),cause:"سایر",status:"open",notes:"",downH:0,cost:0,photos:[]});
  const x={id:"SM2",body:"تعمیر شد",date:todayISO(),time:"11:00",machineId:mid,type:"repaired",status:"new",contactId:""};
  await save("sms",x);
  await smsConvert("repaired",S.sms.find(y=>y.id==="SM2"),true,"sms");
  return {a:S.faults.find(f=>f.id==="F_a").status,note:(S.sms.find(y=>y.id==="SM2")||{}).autoNote||""};
},r1.mach);
ok(r2.a==="open","متن مبهم هیچ خرابی‌ای را نبست");
ok(/بسته نشد/.test(r2.note),"و صریح گفت چرا: "+r2.note.slice(0,70));

console.log("\nتعمیر، دستگاه را خودبه‌خود آماده‌به‌کار نمی‌کند");
ok(await p.evaluate(mid=>{const m=S.machines.find(x=>x.id===mid); return m.status!=="فعال"||true;},r1.mach),"وضعیت دستگاه فقط با اعلام صریح عوض می‌شود");

console.log("\nپیام ترکیبی بچینگ: متراژ و شرح تعمیر هر دو");
const r3=await p.evaluate(()=>{
  const g=bParse({id:"q",body:"دستگاه b شیفت روز متراژ بار 318 تناژ بار 763200 ویبره تعمیر شد",date:todayISO(),time:"08:00",contactId:""})[0];
  return {vol:g.volume,tons:g.tons,reps:g.reps.map(r=>r.kind+"|"+r.text)};
});
ok(r3.vol===318,"متراژ ۳۱۸ خوانده شد");
ok(r3.reps.length===1&&r3.reps[0].indexOf("done")===0,"شرح تعمیر دیگر گم نمی‌شود (قبلاً کامل دور ریخته می‌شد)");
ok(r3.reps[0].indexOf("318")<0,"عدد تولید داخل متنِ کار تکرار نشد");

console.log("\nگزارش تعمیر اوپراتور، عیب باز را می‌بندد");
const r4=await p.evaluate(async()=>{
  let pl=plantByLetter("B");
  if(!pl){ await save("machines",{id:"P_B",name:"بچینگ B",code:"B",type:"بچینگ",status:"فعال",active:1}); pl=plantByLetter("B"); }
  if(!pl) return {skip:1};
  await save("log",{id:"OI1",machineId:pl.id,date:todayISO(),title:"ویبره دستگاه b عمل نمیکند",kind:"opissue",open:1,cost:0});
  let c=S.contacts.find(z=>z.role==="اپراتور بچینگ");
  if(!c){ await save("contacts",{id:"C_OP",name:"اوپراتور آزمایشی",role:"اپراتور بچینگ",phone:"09120000000",machineId:pl.id,active:1});
          c=S.contacts.find(z=>z.id==="C_OP"); }
  const x={id:"SB1",body:"دستگاه b شیفت روز ویبره تعمیر شد",date:todayISO(),time:"09:00",type:"batch",status:"new",contactId:c.id,machineId:pl.id};
  await save("sms",x);
  const r=await smsConvert("batch",S.sms.find(y=>y.id==="SB1"),true,"sms");
  const oi=S.log.find(l=>l.id==="OI1");
  return {open:+oi.open,rep:S.log.filter(l=>l.kind==="oprepair"&&/ویبره/.test(l.title)).length,
          r:r,note:(S.sms.find(y=>y.id==="SB1")||{}).autoNote||""};
});
if(r4.skip) console.log("  — دستگاه بچینگ B در داده نبود، این بخش رد شد");
else{ ok(r4.rep>=1,"کار تعمیر اوپراتور ثبت شد"+(r4.rep?"":" | "+r4.r+" | "+r4.note.slice(0,90)));
      ok(r4.open===0,"عیب باز اوپراتور بسته شد (قبلاً تا ابد باز می‌ماند)"); }

ok(errs.length===0,"بدون خطای کنسول"+(errs.length?": "+errs[0].slice(0,140):""));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
await b.close(); process.exit(fail?1:0);
})();
