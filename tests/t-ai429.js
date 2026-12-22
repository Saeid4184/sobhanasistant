// خطای ۴۲۹ (سهمیه): باید کد و زمان صبرش به اپ برسد و روی سهمیه‌ی دقیقه‌ای
// خود اپ یک بار صبر کند و دوباره بزند.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});

 const e1=await p.evaluate(async()=>{
   LS.set("cfg",{url:"https://ai.test",token:"tk"});
   window.fetch=async()=>({ok:false,status:429,
     json:async()=>({error:"سهمیه‌ی روزانه تمام شده.",retryAfter:0,quota:"روزانه"})});
   try{ await callClaude("x"); return {err:"نبود"}; }
   catch(e){ return {msg:e.message,st:e.httpStatus,ra:e.retryAfter,q:e.quota}; }
 });
 t("پیام فارسی سرویس عیناً بالا می‌آید", /سهمیه/.test(e1.msg||""));
 t("کد ۴۲۹ به اپ می‌رسد", e1.st===429);
 t("نوع سهمیه به اپ می‌رسد", e1.q==="روزانه");

 const e2=await p.evaluate(async()=>{
   window.fetch=async()=>({ok:false,status:429,
     json:async()=>({error:"شلوغ است",retryAfter:7,quota:"دقیقه‌ای"})});
   try{ await callClaude("x"); return {}; }catch(e){ return {ra:e.retryAfter}; }
 });
 t("زمان صبر به اپ می‌رسد", e2.ra===7);

 // سهمیه‌ی دقیقه‌ای: اپ باید خودش صبر کند و بار دوم موفق شود
 const r=await p.evaluate(async()=>{
   const said=[]; window.alert=m=>said.push(String(m));
   S.contacts=[{id:"c1",name:"یاراحمدی",role:"اپراتور بچینگ"}];
   S.sms=[{id:"m1",status:"new",contactId:"c1",body:"۱۰۰ متر زدیم",ts:Date.now()}];
   S.smsSeg=[]; S.machines=[];
   let n=0;
   window.fetch=async()=>{ n++;
     if(n===1) return {ok:false,status:429,json:async()=>({error:"شلوغ",retryAfter:1,quota:"دقیقه‌ای"})};
     return {ok:true,status:200,json:async()=>({text:JSON.stringify(
       [{id:"m1",segments:[{text:"۱۰۰ متر زدیم",kind:"batch",machine:null,conf:0.9}]}])})};
   };
   await aiExtract(true);
   return {calls:n,said};
 });
 t("بعد از ۴۲۹ دقیقه‌ای، دوباره تلاش شد", r.calls===2);
 t("به کاربر گفته شد چقدر صبر می‌کند", r.said.some(x=>/صبر می‌کنم/.test(x)));
 t("بار دوم موفق بود (پیام ناموفق نیامد)", !r.said.some(x=>/ناموفق/.test(x)));

 // سهمیه‌ی روزانه: صبر بی‌فایده است، نباید دوباره بزند
 const r2=await p.evaluate(async()=>{
   const said=[]; window.alert=m=>said.push(String(m));
   S.sms=[{id:"m2",status:"new",contactId:"c1",body:"۲۰۰ متر زدیم",ts:Date.now()}];
   S.smsSeg=[];
   let n=0;
   window.fetch=async()=>{ n++; return {ok:false,status:429,
     json:async()=>({error:"سهمیه‌ی روزانه‌ی سرویس هوش مصنوعی تمام شده.",retryAfter:0,quota:"روزانه"})}; };
   await aiExtract(true);
   return {calls:n,said};
 });
 t("روی سهمیه‌ی روزانه تلاش دوباره نمی‌شود", r2.calls===1);
 t("علت روزانه به کاربر گفته می‌شود", r2.said.some(x=>/روزانه/.test(x)));

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
