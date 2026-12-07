/* t-leak — بازبینی مستقل نشت بین دو واحد.
   هر رکورد یک نشانه‌ی یکتا دارد. هر صفحه در هر واحد رندر می‌شود و اگر
   نشانه‌ی واحد دیگر در متن صفحه دیده شود، نشت است. */
const {chromium}=require('playwright');
let pass=0,fail=0; const leaks=[];
const ok=(c,m)=>{c?(pass++):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran'})).newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('ready===true',{timeout:30000}); await p.waitForTimeout(1200);

const seeded=await p.evaluate(async()=>{
  const d1=addDays(todayISO(),-1), d3=addDays(todayISO(),-3), d10=addDays(todayISO(),-10);
  const mk=(id,type,name)=>({id,type,name,code:name,status:"فعال",usage:1000});
  S.machines=[mk("mA","بچینگ","بچینگQQPROD A"),mk("mB","بچینگ","بچینگQQPROD B"),
              mk("k1","کمپرسی","کمپرسیQQFLEET ۱"),mk("x1","میکسر","میکسرQQFLEET ۱"),
              mk("p1","پمپ بتن","پمپQQFLEET ۱"),mk("l1","لودر","لودرQQFLEET ۱")];
  S.contacts=[{id:"cOp",name:"اوپراتورQQPROD",role:"اپراتور بچینگ",machineId:"mA",phone:"09120000001",active:true},
              {id:"cWk",name:"کارگرQQPROD",role:"کارگر بچینگ",phone:"09120000004",active:true},
              {id:"cDr",name:"رانندهQQFLEET",role:"راننده",machineId:"k1",phone:"09120000002",active:true},
              {id:"cFix",name:"تعمیرکارمشترک",role:"تعمیرکار",post:"برقکار",active:true}];
  // واحد تولید
  S.prod=[{id:"pr1",date:d1,volume:400,reject:3,downtime:40}];
  S.opprod=[{id:"o1",date:d1,machineId:"mA",contactId:"cOp",volume:400,tons:960,note:"تولیدQQPROD"}];
  S.silos=[{id:"si1",date:d1,silo:"A1",qty:200,bands:5}];
  S.receipts=[{id:"rc1",date:d1,material:"سیمان",supplier:"تامینQQPROD",qty:30}];
  S.counts=[{id:"cn1",date:d1,material:"gravel",qty:50}];
  S.batches=[{id:"ba1",date:d1,volume:20,cement:300}];
  S.mixes=[{id:"mx1",grade:"C25QQPROD",cement:350}];
  S.calib=[{id:"cb1",item:"باسکولQQPROD",date:d10,result:"سالم"}];
  S.returns=[{id:"rt1",date:d1,volume:2,reason:"برگشتQQPROD"}];
  // واحد حمل
  S.trips=[{id:"t1",date:d1,machineId:"k1",site:"معدنQQFLEET",kind:"مصالح",tons:25,stage:4},
           {id:"t2",date:d1,machineId:"x1",site:"پروژهQQFLEET",volume:7,stage:4}];
  S.fuel=[{id:"fu1",date:d1,machineId:"k1",liters:120,cost:1000,station:"جایگاهQQFLEET"}];
  S.tires=[{id:"ti1",date:d10,machineId:"k1",brand:"لاستیکQQFLEET"}];
  S.washes=[{id:"wa1",date:d1,machineId:"x1",by:"شستشوQQFLEET"}];
  S.pumpjobs=[{id:"pj1",date:d1,pumpId:"p1",prj:"مقطعQQFLEET",m3:50}];
  S.looks=[{id:"lk1",date:d1,machineId:"k1",score:8,notes:"ظاهرQQFLEET"}];
  // مشترک از نظر منبع، ولی هر کدام مال یک واحد
  S.faults=[{id:"f1",date:d1,machineId:"mA",title:"خرابیQQPROD نوار",status:"open",rep:"cFix",downH:5},
            {id:"f2",date:d3,machineId:"k1",title:"خرابیQQFLEET ترمز",status:"fixed",fixedDate:d1,rep:"cFix",downH:3}];
  S.stops=[{id:"s1",date:d1,machineId:"mA",cat:"خرابی فنی",min:120,notes:"توقفQQPROD"},
           {id:"s2",date:d1,machineId:"k1",cat:"نبود مأموریت",min:60,notes:"توقفQQFLEET"}];
  S.log=[{id:"lg1",date:d1,machineId:"mA",kind:"oprepair",title:"کارQQPROD",by:"cOp",cost:0},
         {id:"lg2",date:d1,machineId:"k1",kind:"service",title:"کارQQFLEET",cost:0}];
  S.att=[{id:"a1",date:d1,contactId:"cOp",status:"حاضر"},{id:"a2",date:d1,contactId:"cDr",status:"غیبت"}];
  S.scores=[{id:"sc1",date:d1,contactId:"cOp",machineId:"mA",kind:"reward",notes:"نمرهQQPROD"},
            {id:"sc2",date:d1,contactId:"cDr",machineId:"k1",kind:"shortfall",cause:"",notes:"نمرهQQFLEET"}];
  S.parts=[{id:"pt1",date:d1,machineId:"mA",name:"قطعهQQPROD",status:"مورد نیاز",unit:"عدد"},
           {id:"pt2",date:d1,machineId:"k1",name:"قطعهQQFLEET",status:"مورد نیاز",unit:"عدد"}];
  S.avail=[{id:"av1",date:d1,machineId:"mA",code:"بچینگQQPROD A",k:"ready",st:"آماده"},
           {id:"av2",date:d1,machineId:"k1",code:"کمپرسیQQFLEET ۱",k:"ready",st:"آماده"}];
  S.sms=[{id:"sm1",date:d1,phone:"09120000001",contactId:"cOp",body:"پیامQQPROD",status:"new",type:"batch"},
         {id:"sm2",date:d1,phone:"09120000002",contactId:"cDr",body:"پیامQQFLEET",status:"new",type:"trip"}];
  S.tcheck=[{id:"tc1",date:d1,machineId:"mA",notes:"چکQQPROD"},{id:"tc2",date:d1,machineId:"k1",notes:"چکQQFLEET"}];
  S.cases=[{id:"ca1",subject:"mA",kind:"توقف",state:"open",openedAt:Date.now()-36e5,events:[],rep:"پرونده QQPROD"},
           {id:"ca2",subject:"k1",kind:"توقف",state:"open",openedAt:Date.now()-36e5,events:[],rep:"پرونده QQFLEET"}];
  await domMigrate(true);
  return {m:S.machines.length};
});
console.log("داده‌ی نشانه‌دار ریخته شد:", seeded.m, "دستگاه\n");
p.DBG=1;

const MARK={prod:/QQFLEET/, fleet:/QQPROD/};   // نشانه‌ی واحدِ دیگر
const tabs=await p.evaluate(()=>TABS.map(t=>t[0]).filter(canTab));
const rsubs=await p.evaluate(()=>typeof RSUBS!=="undefined"?RSUBS.map(x=>x[0]):[]);
const psubs=["mach","drv","wrk","wash","abs"];

async function scan(dom,label,setter){
  await p.evaluate(setter); await p.waitForTimeout(260);
  const r=await p.evaluate(()=>{
    const m=document.getElementById("main");
    const h=document.querySelector("header");
    return {d:curDom(), t:(h?h.innerText:"")+"\n"+(m?m.innerText:"")};
  });
  /* واحد واقعیِ بعد از ناوبری سنجیده می‌شود: تبی که انحصاری واحد دیگر
     است خودش واحد را عوض می‌کند و این نشت نیست. */
  dom=r.d; const txt=r.t;
  if(MARK[dom].test(txt)){
    const line=txt.split("\n").find(l=>MARK[dom].test(l))||"";
    leaks.push(`${dom} / ${label} → ${line.trim().slice(0,90)}`);
    return false;
  }
  return true;
}

for(const dom of ["prod","fleet"]){
  console.log(`— واحد ${dom==="prod"?"تولید":"حمل"} —`);
  for(const t of tabs){
    let o; try{ o=await scan(dom,"تب "+t,new Function(`setDom("${dom}");goTab("${t}",false);`)); }catch(e){ o=false; leaks.push(`${dom} / تب ${t} → خطا: ${String(e.message).slice(0,70)}`); }
    ok(o,`نشت در تب ${t} (واحد ${dom})`);
  }
  for(const r of rsubs){
    const o=await scan(dom,"گزارش/"+r,new Function(`setDom("${dom}");rsub="${r}";goTab("rep",false);`));
    ok(o,`نشت در زیربخش گزارش ${r} (واحد ${dom})`);
  }
  for(const s of psubs){
    const o=await scan(dom,"عملکرد/"+s,new Function(`setDom("${dom}");psub="${s}";goTab("perf",false);`));
    ok(o,`نشت در زیربخش عملکرد ${s} (واحد ${dom})`);
  }
}

console.log("\n— خروجی گزارش مدیریت —");
for(const dom of ["prod","fleet"]){
  const h=await p.evaluate(d=>mgHtmlDoc(addDays(todayISO(),-29),todayISO(),"تست",d),dom);
  const bad=MARK[dom].test(h);
  if(bad) leaks.push(`${dom} / خروجی HTML مدیریت`);
  ok(!bad,`نشت در خروجی HTML گزارش مدیریت (واحد ${dom})`);
}

const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate/i.test(e));
ok(real.length===0,"خطای کنسول: "+real.slice(0,3).join(" | "));

await b.close();
console.log("\n==== بازبینی نشت: "+pass+" صفحه پاک، "+fail+" مورد مشکوک ====");
if(leaks.length){ console.log("\nموارد مشکوک:"); leaks.forEach(l=>console.log("  • "+l)); }
process.exit(fail?1:0);
})();
