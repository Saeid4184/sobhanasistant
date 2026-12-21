// نسخه‌ی سرویس‌ورکر باید با نسخه‌ی اپ یکی باشد، وگرنه کش نسخه‌ی قدیمی را می‌دهد.
const fs=require("fs"), path=require("path");
const root=path.join(__dirname,"..");
let ok=0,bad=0;
const t=(n,c)=>{ c?(ok++,console.log("  ✓ "+n)):(bad++,console.log("  ✗ "+n)); };

const idx=fs.readFileSync(path.join(root,"www/index.html"),"utf8");
const sw =fs.readFileSync(path.join(root,"www/sw.js"),"utf8");
const build=(idx.match(/const APP_BUILD\s*=\s*"([^"]+)"/)||[])[1];
const swv  =(sw.match(/const APP_VERSION\s*=\s*'([^']+)'/)||[])[1];

t("APP_BUILD در index.html پیدا شد ("+build+")", !!build);
t("APP_VERSION در sw.js پیدا شد ("+swv+")", !!swv);
t("هر دو یک نسخه‌اند", !!build&&build===swv);
t("نسخه قالب x.y.z دارد", /^\d+\.\d+\.\d+$/.test(build||""));

// patch-android.js هم همین عدد را روی APK می‌نشاند
const pa=path.join(root,"tools/patch-android.js");
if(fs.existsSync(pa))
  t("patch-android.js نسخه را از index.html می‌خواند",
    /APP_BUILD/.test(fs.readFileSync(pa,"utf8")));

console.log(`\n==== نتیجه: ${ok} موفق، ${bad} ناموفق ====`);
process.exit(bad?1:0);
