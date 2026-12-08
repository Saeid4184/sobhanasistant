/* t-devtok-srv — پذیرش توکن دستگاه در سرویس همگام‌سازی */
const {spawn}=require('child_process'); const fs=require('fs'); const http=require('http');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
const DIR="/tmp/srv"; const PORT=18788;
const DEV="ABCDEF234567ABCDEF234567AB";
fs.mkdirSync(DIR,{recursive:true});
fs.writeFileSync(DIR+"/sync-users.json",JSON.stringify({users:[
  {token:"usertoken".padEnd(48,"x"),uid:"u2",name:"راننده",role:"driver",cid:"cDr",
   own:true,ownw:true,w:true,secs:["dump"],mach:["k1"],machw:["k1"],devs:[DEV,"short"]},
  {token:"admintoken".padEnd(48,"y"),uid:"u1",name:"ادمین",role:"admin",full:true,w:true,devs:[]}
]},null,1));
const req=(tok,path,body)=>new Promise(res=>{
  const d=body?JSON.stringify(body):null;
  const r=http.request({host:"127.0.0.1",port:PORT,path,method:body?"POST":"GET",
    headers:Object.assign({"x-app-token":tok},d?{"content-type":"application/json","content-length":Buffer.byteLength(d)}:{})},
    s=>{let b="";s.on("data",c=>b+=c);s.on("end",()=>{let j=null;try{j=JSON.parse(b)}catch(e){}res({st:s.statusCode,j,b})});});
  r.on("error",e=>res({st:0,err:e.message})); if(d) r.write(d); r.end();});
(async()=>{
const srv=spawn("node",["/home/claude/sobhanasistant/server/sync-server.js"],
  {env:Object.assign({},process.env,{APP_TOKEN:"APPSECRET",PORT:String(PORT),DATA_DIR:DIR,
    USERS_FILE:DIR+"/sync-users.json"}),stdio:["ignore","pipe","pipe"]});
let log=""; srv.stdout.on("data",d=>log+=d); srv.stderr.on("data",d=>log+=d);
await new Promise(r=>setTimeout(r,1200));

console.log("\n۱) خواندن فایل دسترسی");
ok(/توکن دستگاه/.test(log),"سرویس توکن‌های دستگاه را شمرد و در لاگ نوشت");
ok(/1 توکن دستگاه/.test(log),"فقط یک توکن معتبر؛ توکن کوتاه کنار گذاشته شد");

console.log("\n۲) توکن دستگاه مثل توکن کاربر پذیرفته می‌شود");
const a=await req(DEV,"/sync",{since:0,changes:{}});
const u=await req("usertoken".padEnd(48,"x"),"/sync",{since:0,changes:{}});
ok(a.st===200,"درخواست با توکن دستگاه پذیرفته شد ("+a.st+")");
ok(u.st===200,"و با توکن خود کاربر هم ("+u.st+")");

console.log("\n۳) دامنه‌ی دسترسی همان کاربر است، نه بیشتر");
const st=await req(DEV,"/sync/stats");
ok(st.st===403||st.st===401,"توکن دستگاه راننده به آمار کامل دسترسی ندارد ("+st.st+")");
const sta=await req("admintoken".padEnd(48,"y"),"/sync/stats");
ok(sta.st===200,"ولی توکن ادمین دارد ("+sta.st+")");

console.log("\n۴) توکن ناشناس رد می‌شود");
const bad=await req("ZZZZZZZZZZZZZZZZZZZZZZZZZZ","/sync",{since:0,changes:{}});
ok(bad.st===401||bad.st===403,"توکن ثبت‌نشده پذیرفته نشد ("+bad.st+")");

console.log("\n۵) برداشتن دستگاه از فایل، دسترسی‌اش را قطع می‌کند");
const j=JSON.parse(fs.readFileSync(DIR+"/sync-users.json","utf8"));
j.users[0].devs=[]; fs.writeFileSync(DIR+"/sync-users.json",JSON.stringify(j,null,1));
await new Promise(r=>setTimeout(r,1100));
const gone=await req(DEV,"/sync",{since:0,changes:{}});
ok(gone.st===401||gone.st===403,"بعد از برداشتن سطر، همان توکن رد شد ("+gone.st+")");
const still=await req("usertoken".padEnd(48,"x"),"/sync",{since:0,changes:{}});
ok(still.st===200,"و توکن خود کاربر دست‌نخورده ماند ("+still.st+")");

srv.kill(); await new Promise(r=>setTimeout(r,200));
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
if(fail) console.log("\nلاگ سرویس:\n"+log.slice(0,1200));
process.exit(fail?1:0);
})();
