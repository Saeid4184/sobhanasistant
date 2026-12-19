/* گفت‌وگو و مرخصی از مسیر واقعی سرور همگام‌سازی — نسخه ۱.۹.۲
   این تست برخلاف t-chat روی حافظه‌ی اپ کار نمی‌کند: درخواست HTTP واقعی به
   sync-server می‌زند، چون ایراد دقیقاً همان‌جا بود. */
const {spawn}=require('child_process'); const fs=require('fs'); const http=require('http');
let pass=0,fail=0; const ok=(c,m)=>{c?(pass++,console.log("  ✓ "+m)):(fail++,console.log("  ✗ "+m));};
const DIR="/tmp/srvchat"; const PORT=18799;
fs.rmSync(DIR,{recursive:true,force:true}); fs.mkdirSync(DIR,{recursive:true});
const T_DRV="drvtoken".padEnd(48,"a"), T_CHF="chftoken".padEnd(48,"b"),
      T_ADM="admtoken".padEnd(48,"c"), T_OTH="othtoken".padEnd(48,"d");
fs.writeFileSync(DIR+"/sync-users.json",JSON.stringify({users:[
  {token:T_DRV,uid:"uD",name:"رضا",role:"driver",cid:"c2",own:true,ownw:true,w:true,
   secs:["dump"],mach:["K1"],machw:["K1"],devs:[]},
  {token:T_OTH,uid:"uX",name:"حمید",role:"mixdriver",cid:"c9",own:true,ownw:true,w:true,
   secs:["mixer"],mach:["X1"],machw:["X1"],devs:[]},
  {token:T_CHF,uid:"uC",name:"سیروس",role:"chief",cid:"c1",w:true,secs:["dump"],mach:["K1"],machw:["K1"],devs:[]},
  {token:T_ADM,uid:"uA",name:"ادمین",role:"admin",full:true,w:true,devs:[]}
]},null,1));
const DEVOF={}; let devN=0;
const devFor=t=>DEVOF[t]||(DEVOF[t]="dev"+(++devN));
const req=(tok,path,body)=>new Promise(res=>{
  if(body&&!body.device) body.device=devFor(tok);
  const d=body?JSON.stringify(body):null;
  const r=http.request({host:"127.0.0.1",port:PORT,path,method:body?"POST":"GET",
    headers:Object.assign({"x-app-token":tok},d?{"content-type":"application/json","content-length":Buffer.byteLength(d)}:{})},
    s=>{let b="";s.on("data",c=>b+=c);s.on("end",()=>{let j=null;try{j=JSON.parse(b)}catch(e){}res({st:s.statusCode,j,b});});});
  r.on("error",e=>res({st:0,err:e.message})); if(d) r.write(d); r.end();});
const push=async(tok,col,recs)=>{const r=await req(tok,"/sync",{cursor:0,changes:{[col]:recs},tombs:[]});
  r.skip=(r.j&&r.j.got&&r.j.got.skipped)||0; return r;};
const pull=async(tok,col)=>{ const r=await req(tok,"/sync",{cursor:0,changes:{},tombs:[]});
  return ((r.j&&r.j.changes&&r.j.changes[col])||[]); };
const U=()=>Date.now();

(async()=>{
const srv=spawn("node",[process.cwd()+"/server/sync-server.js"],
  {env:Object.assign({},process.env,{APP_TOKEN:"APPSECRET",PORT:String(PORT),DIR,
    DATA_FILE:DIR+"/sync-data.json",USERS_FILE:DIR+"/sync-users.json"}),stdio:["ignore","pipe","pipe"]});
let log=""; srv.stdout.on("data",d=>log+=d); srv.stderr.on("data",d=>log+=d);
await new Promise(r=>setTimeout(r,1300));

console.log("\n۱) پیام راننده به ادمین");
const m1={id:"m1",u:U(),room:"uA|uD",by:"uD",byName:"رضا",role:"driver",to:"uA",at:U(),text:"لاستیک کم‌باد است"};
const p1=await push(T_DRV,"chat",[m1]);
ok(p1.st===200,"سرور پذیرفت (HTTP "+p1.st+")");
ok(p1.skip===0,"هیچ رکوردی دور ریخته نشد (skipped="+p1.skip+")");
ok((await pull(T_ADM,"chat")).some(x=>x.id==="m1"),"ادمین پیام را گرفت");

console.log("\n۲) جواب ادمین به همان راننده");
const m2={id:"m2",u:U(),room:"uA|uD",by:"uA",byName:"ادمین",role:"admin",to:"uD",at:U(),text:"در آلکا ثبت شد"};
await push(T_ADM,"chat",[m2]);
const dchat=await pull(T_DRV,"chat");
ok(dchat.some(x=>x.id==="m2"),"راننده جواب ادمین را گرفت");
/* سرور رکوردی را که خودِ همان دستگاه فرستاده پس نمی‌دهد، پس m1 در این
   فهرست نیست؛ راننده آن را از قبل روی گوشی خودش دارد. */
ok(dchat.length===1&&dchat[0].id==="m2","و چیزی جز گفت‌وگوی خودش نمی‌گیرد");

console.log("\n۳) مرز خصوصی بودن");
const m3={id:"m3",u:U(),room:"uA|uX",by:"uX",byName:"حمید",role:"mixdriver",to:"uA",at:U(),text:"روغن می‌خواهم"};
await push(T_OTH,"chat",[m3]);
ok(!(await pull(T_DRV,"chat")).some(x=>x.id==="m3"),"راننده پیام رانندهٔ دیگر را نمی‌گیرد");
ok(!(await pull(T_CHF,"chat")).some(x=>x.id==="m3"),"سرشوفر هم آن را نمی‌گیرد");
const ach=await pull(T_ADM,"chat");
ok(ach.length===2&&ach.some(x=>x.id==="m1")&&ach.some(x=>x.id==="m3"),
   "ادمین پیام هر دو راننده را دارد (m2 را خودش فرستاده بود)");
const fake={id:"m4",u:U(),room:"uA|uX",by:"uX",byName:"حمید",role:"mixdriver",to:"uA",at:U(),text:"جعلی"};
const pf=await push(T_DRV,"chat",[fake]);
ok(pf.skip===1,"پیام به نام کس دیگر رد شد");
ok(!(await pull(T_ADM,"chat")).some(x=>x.id==="m4"),"و به ادمین نرسید");

console.log("\n۴) سرشوفر");
const m5={id:"m5",u:U(),room:"uA|uC",by:"uC",byName:"سیروس",role:"chief",to:"uA",at:U(),text:"تریلی ۳۱۰ تعمیرگاه است"};
const p5=await push(T_CHF,"chat",[m5]);
ok(p5.st===200&&p5.skip===0,"پیام سرشوفر پذیرفته شد");
ok((await pull(T_ADM,"chat")).some(x=>x.id==="m5"),"و به ادمین رسید");

console.log("\n۵) درخواست مرخصی");
const L={id:"L1",u:U(),by:"uD",byName:"رضا",cid:"c2",contactName:"رضا",from:"2026-12-22",to:"2026-12-23",
  days:2,kind:"استحقاقی",st:"wait",at:U()};
const pl=await push(T_DRV,"leaves",[L]);
ok(pl.st===200&&pl.skip===0,"درخواست راننده پذیرفته شد");
ok((await pull(T_ADM,"leaves")).some(x=>x.id==="L1"),"به صف ادمین رسید");
ok(!(await pull(T_OTH,"leaves")).some(x=>x.id==="L1"),"رانندهٔ دیگر آن را نمی‌بیند");

console.log("\n۶) تأیید و برگشتش به راننده");
const L2=Object.assign({},L,{u:U(),st:"ok",byOk:"uA",byOkName:"ادمین",okAt:U(),okNote:"موافقم"});
await push(T_ADM,"leaves",[L2]);
const dl=(await pull(T_DRV,"leaves")).find(x=>x.id==="L1");
ok(dl&&dl.st==="ok","راننده تأیید را گرفت");
const bad=Object.assign({},L2,{u:U(),st:"ok",days:30});
const pb=await push(T_DRV,"leaves",[bad]);
ok(pb.skip===1,"راننده نمی‌تواند درخواستِ تصمیم‌گرفته‌شده را دوباره بنویسد");

console.log("\n۷) رکورد حضور — دقیقاً همان چیزی که ایراد را ساخت");
const A={id:"lv_L1_2026-12-22",u:U(),date:"2026-12-22",contactId:"c2",status:"مرخصی",src:"leave:L1"};
const pa=await push(T_CHF,"att",[A]);
ok(pa.skip===1,"سرور رکورد حضورِ سرشوفر را همچنان رد می‌کند (تغییر نکرده)");
const pa2=await push(T_ADM,"att",[A]);
ok(pa2.skip===0,"ولی از دستگاه ادمین پذیرفته می‌شود — و اپ همان‌جا می‌سازدش");

srv.kill();
console.log("\n==== نتیجه: "+pass+" موفق، "+fail+" ناموفق ====");
process.exit(fail?1:0);
})();
