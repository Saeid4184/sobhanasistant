// صفحه‌ی «کاربران» باید از داخل اپ باز شود؛ یک بار بی‌راه مانده بود و
// QR شخصی هر راننده عملاً دست‌نیافتنی شده بود.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 p.on("pageerror",e=>{bad++;console.log("  ✗ خطای صفحه: "+e.message);});
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const r=await p.evaluate(()=>{
   LS.set("syncCfg",{url:"https://x.example/sync",token:"T0K3N"});
   const d=document.createElement("div"); d.innerHTML=vSet();
   return {n:d.querySelectorAll('[data-tab="usr"]').length, has:/کاربران و توکن‌ها/.test(d.innerHTML)};
 });
 t("در تنظیمات راهی به صفحه‌ی کاربران هست", r.n>0);
 t("نامش گویاست", r.has);

 // کلیک واقعی باید تب را عوض کند
 const go=await p.evaluate(async()=>{
   tab="set"; render(); await new Promise(r=>setTimeout(r,200));
   const el=document.querySelector('#main [data-tab="usr"]');
   if(!el) return "دکمه در صفحه نیست";
   el.click(); await new Promise(r=>setTimeout(r,300));
   return tab;
 });
 t("کلیک، صفحه‌ی کاربران را باز می‌کند (tab="+go+")", go==="usr");

 const u=await p.evaluate(()=>{
   S.users=[{id:"u1",name:"رضا کریمی",user:"12ج345",role:"راننده",stok:"abc123"}];
   const d=document.createElement("div"); d.innerHTML=vUsers();
   return {tok:d.querySelectorAll('[data-um="toklist"]').length};
 });
 t("دکمه‌ی فهرست توکن‌ها سر جایش است", u.tok>0);

 const q=await p.evaluate(()=>{ tokModal(""); return document.body.innerHTML; });
 t("هر کاربر با توکن، دکمه‌ی QR خودش را دارد", /data-uqr="u1"/.test(q));

 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 await b.close(); process.exit(bad?1:0);
})();
