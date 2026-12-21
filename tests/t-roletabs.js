// هر تب را با هر نقش باز می‌کند. جاروب قبلی فقط ادمین را می‌سنجید و
// برای همین نفهمید که تب «گزارش من» برای راننده می‌ترکد.
const {chromium}=require("playwright");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 const errs=[];
 p.on("pageerror",e=>errs.push(String(e.message)));
 await p.goto("file:///home/claude/sobhanasistant/www/index.html");
 await p.waitForFunction('typeof render==="function" && ready===true',{timeout:30000});
 await p.waitForTimeout(1200);

 const roles=await p.evaluate(()=>Object.keys(UROLES));
 console.log("  نقش‌ها: "+roles.length);

 const res=await p.evaluate((roles)=>{
   const out=[];
   S.machines=[{id:"m1",name:"میکسر ۱",code:"101",plate:"12ع345",type:"میکسر",status:"فعال",active:true}];
   S.contacts=[{id:"c1",name:"راننده",role:"راننده میکسر",machineId:"m1"}];
   for(const r of roles){
     S.users=[{id:"u1",user:"u1",name:"آزمون "+r,role:r,active:true,mach:["m1"],cid:"c1"}];
     ME=S.users[0];
     const def=UROLES[r];
     const tabs=def.tabs==="*"?TABS.map(x=>x[0]):(def.tabs||[]);
     for(const k of tabs){
       tab=k;
       try{ render(); }
       catch(e){ out.push({r,k,e:String(e.message).slice(0,90)}); }
     }
   }
   return out;
 },roles);

 console.log("");
 if(res.length){
   for(const x of res.slice(0,10)) console.log(`  ✗ نقش ${x.r} / تب ${x.k}: ${x.e}`);
   bad+=res.length;
 } else t("هر تب با هر نقش بدون خطا باز شد", true);

 const real=errs.filter(e=>!/favicon|net::/.test(e));
 t("خطای صفحه نبود"+(real.length?" ("+real[0].slice(0,70)+")":""), real.length===0);

 await b.close();
 console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
 process.exit(bad?1:0);
})();
