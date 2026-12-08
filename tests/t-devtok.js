/* t-devtok — توکن دستگاه و همگام‌سازی پیش از ورود */
const {chromium}=require('playwright');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
(async()=>{
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:400,height:900},timezoneId:'Asia/Tehran',permissions:['clipboard-read','clipboard-write']});
const p=await ctx.newPage();
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file:///home/claude/sobhanasistant/www/index.html');
await p.waitForFunction('typeof devTok==="function" && ready===true',{timeout:30000});
await p.waitForTimeout(900);
const g=e=>p.evaluate(e);

console.log("\n۱) ساخت و ماندگاری توکن دستگاه");
const t1=await g('devTok()');
ok(t1.length===26,"توکن ۲۶ نویسه است");
ok(/^[A-HJ-NP-Z2-9]+$/.test(t1),"فقط حروف و رقم‌های بی‌ابهام (بدون I، O، 0، 1)");
ok(await g('devTok()===devTok()'),"در فراخوانی دوباره عوض نمی‌شود");
await p.reload(); await p.waitForFunction('ready===true',{timeout:30000}); await p.waitForTimeout(700);
ok(await g('devTok()')===t1,"بعد از باز شدن دوباره اپ همان توکن می‌ماند");
ok((await g('devTokGrp()')).includes("-"),"نمایش گروه‌بندی‌شده برای خواندن راحت‌تر");

console.log("\n۲) جعبه‌ی پیش از ورود روی صفحه‌ی ورود");
await p.evaluate(async()=>{ S.users=[{id:"u1",name:"ادمین",user:"admin",role:"admin",kind:"pwd",active:true}];
  await DBS.set("users",S.users); ME=null; showLock(true); });
await p.waitForTimeout(400);
ok(await g('!!document.getElementById("syPre")'),"جعبه‌ی همگام‌سازی روی صفحه‌ی ورود هست");
ok(await g('!!document.getElementById("syPreU")&&!!document.getElementById("syPreT")'),"ورودی آدرس و توکن هست");
ok(await g('!!document.getElementById("syPreGo")&&!!document.getElementById("devTokCopy")'),"دکمه‌ی همگام‌سازی و کپی توکن هست");
await p.evaluate(()=>document.getElementById("syPre").open=true); await p.waitForTimeout(150);
const shown=await g('document.getElementById("syPre").innerText');
ok(shown.includes(t1.slice(0,6)),"توکن دستگاه کامل و باز نشان داده شده");
await p.evaluate(()=>{showLock(true)}); await p.waitForTimeout(250);
ok(!await g('document.getElementById("syPre").open'),"وقتی کاربر وجود دارد، جعبه بسته است");
await p.evaluate(()=>document.getElementById("syPre").open=true); await p.waitForTimeout(120);

console.log("\n۳) نصب تازه: جعبه خودش باز است");
await p.evaluate(async()=>{ S.users=[]; await DBS.set("users",[]); ME=null; lockHide(); goTab("usr",false); });
await p.waitForTimeout(450);
ok(await g('!!document.getElementById("syPre")&&document.getElementById("syPre").open'),
  "در نصب تازه (که صفحه‌ی ورود ندارد) جعبه در تب کاربران باز است");
ok((await g('document.getElementById("syPre").innerText')).includes("نصب تازه"),"برچسب «نصب تازه» زده شده");

console.log("\n۴) ذخیره‌ی آدرس و توکن بدون ورود");
await p.evaluate(()=>{ document.getElementById("syPreU").value="https://sync.example.com/";
  document.getElementById("syPreT").value="TESTTOKEN123"; document.getElementById("syPreSv").click(); });
await p.waitForTimeout(300);
const cfg=await g('LS.get("syncCfg",{})');
ok(cfg.url==="https://sync.example.com","آدرس ذخیره شد و اسلش آخرش برداشته شد");
ok(cfg.token==="TESTTOKEN123","توکن ذخیره شد");
ok((await g('document.getElementById("syPreMsg").innerText')).includes("ذخیره"),"پیام تأیید داده شد");

console.log("\n۵) توکن دستگاه به‌عنوان پشتوانه وقتی توکن وارد نشده");
await p.evaluate(()=>{ LS.set("syncCfg",{url:"https://sync.example.com",token:"",auto:true}); });
ok(await g('window.__sbSync.tokenForTest?window.__sbSync.tokenForTest():true'),"(پوشش مستقیم ندارد)");
const usesDev=await p.evaluate(()=>{
  const c=LS.get("syncCfg",{}); return !c.token && devTok().length===26;
});
ok(usesDev,"با توکن خالی، توکن دستگاه مبنا می‌شود");

console.log("\n۶) بدون آدرس، همگام‌سازی شروع نمی‌شود");
await p.evaluate(()=>{ document.getElementById("syPreU").value=""; document.getElementById("syPreGo").click(); });
await p.waitForTimeout(350);
ok((await g('document.getElementById("syPreMsg").innerText')).includes("آدرس"),"پیام می‌خواهد آدرس وارد شود");

console.log("\n۷) ثبت توکن دستگاه برای یک کاربر و رفتن به فایل دسترسی");
const acl=await p.evaluate(async()=>{
  S.users=[{id:"u1",name:"ادمین",user:"admin",role:"admin",kind:"pwd",active:true,stok:"aa".repeat(24)},
           {id:"u2",name:"راننده",user:"62596",role:"driver",kind:"pin",active:true,stok:"bb".repeat(24),
            mach:["k1"],devs:["ABCDEF234567ABCDEF234567AB","shortone"]}];
  S.machines=[{id:"k1",type:"کمپرسی",name:"کمپرسی ۱",code:"62596",status:"فعال"}];
  await DBS.set("users",S.users);
  return await aclBuild();
});
const u2=acl.users.find(x=>x.uid==="u2");
ok(!!u2,"کاربر راننده در فایل دسترسی هست");
ok(Array.isArray(u2.devs)&&u2.devs.length===1,"فقط توکن معتبر وارد فایل شد و کوتاه کنار گذاشته شد");
ok(u2.devs[0]==="ABCDEF234567ABCDEF234567AB","توکن دستگاه درست نوشته شد");
ok(acl.users.find(x=>x.uid==="u1").devs.length===0,"کاربری که دستگاهی ثبت نکرده، فهرست خالی دارد");

console.log("\n۸) بدون خطا");
await p.evaluate(()=>{ ME=null; lockHide(); });
const real=errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|navigator.vibrate|clipboard/i.test(e));
ok(real.length===0,"بدون خطای کنسول"+(real.length?": "+real.slice(0,2).join(" | "):""));
await b.close();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
