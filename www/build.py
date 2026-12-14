# -*- coding: utf-8 -*-
"""
بیلد نسخه ۱.۶.۱ دستیار سبحان بتن
ورودی: index.html اصلی  →  خروجی: www/index.html

هر وصله با رشته‌ی دقیق کار می‌کند و اگر الگو پیدا نشود، بیلد با خطا می‌ایستد؛
پس هیچ تغییری نیمه‌کاره اعمال نمی‌شود.
"""
import io, sys, shutil, os

SRC = sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads/badd44e3-index.html'
OUT = 'www/index.html'
s = io.open(SRC, encoding='utf-8').read()
n0 = len(s)
MIXER = io.open('mixer.svg.txt', encoding='utf-8').read().strip()

def rep(old, new, n=1, label=''):
    global s
    c = s.count(old)
    assert c == n, 'وصله ناموفق [%s]: انتظار %d بار، یافت %d' % (label, n, c)
    s = s.replace(old, new)

# ═══════════════ ۱) سربرگ: فونت محلی، PWA، iOS ═══════════════
GF = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
      '<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700&display=swap" rel="stylesheet">')

AR = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'
LA = 'U+0000-00FF,U+2000-206F,U+2113,U+2122,U+2190-21BB,U+2212,U+2215,U+FEFF,U+FFFD'
ff = []
for w in (400, 500, 700, 800):
    ff.append('@font-face{font-family:Vazirmatn;font-style:normal;font-weight:%d;font-display:swap;'
              'src:url(fonts/vazir-la-%d.woff2) format("woff2");unicode-range:%s}' % (w, w, LA))
    ff.append('@font-face{font-family:Vazirmatn;font-style:normal;font-weight:%d;font-display:swap;'
              'src:url(fonts/vazir-ar-%d.woff2) format("woff2");unicode-range:%s}' % (w, w, AR))

HEAD = ('<!-- فونت محلی: نه CDN، نه نیاز به اینترنت. زیرمجموعه‌ی عربی و لاتین جدا هستند -->\n'
        '<style>\n' + '\n'.join(ff) + '\n</style>\n\n'
        '<!-- ===== PWA و iOS ===== -->\n'
        '<link rel="manifest" href="manifest.json">\n'
        '<meta name="theme-color" content="#061325">\n'
        '<meta name="color-scheme" content="dark light">\n'
        '<!-- بدون این سه، آیکون هوم‌اسکرین آیفون اسکرین‌شات صفحه می‌شود و اپ تمام‌صفحه باز نمی‌شود -->\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
        '<meta name="apple-mobile-web-app-title" content="سبحان بتن">\n'
        '<link rel="apple-touch-icon" href="icons/icon-180.png">\n'
        '<link rel="icon" href="icons/icon-192.png">\n'
        '<!-- Safari پلاک و کد ملی را به لینک تماس تبدیل نکند -->\n'
        '<meta name="format-detection" content="telephone=no">')
rep(GF, HEAD, 1, 'fonts+meta')
print('  ✓ فونت محلی و متاهای iOS')

# ═══════════════ ۲) ذخیره‌ی فایل روی iOS ═══════════════
# <a download> در حالت نصب‌شده روی آیفون کار نمی‌کند: یا هیچ اتفاقی نمی‌افتد،
# یا فایل در همان پنجره باز می‌شود و اپ از دست می‌رود — همان ایراد ویندوز.
rep('''  try{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([bytes],{type:mime})); a.download=name;
    document.body.appendChild(a); a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},3000); }
  catch(e){ alert("ذخیره‌ی فایل انجام نشد: "+(e.message||e)); throw e; } }''',
'''  const blob=new Blob([bytes],{type:mime||"application/octet-stream"});
  if(window.IS_IOS){
    /* آیفون: اول منوی هم‌رسانی، بعد باز کردن در تب تازه */
    if(navigator.canShare&&typeof File==="function"){
      try{ const f=new File([blob],name,{type:blob.type});
        if(navigator.canShare({files:[f]})){
          try{ await navigator.share({files:[f],title:name}); return name; }
          catch(e){ if(e&&e.name==="AbortError") return name; } } }catch(e){}
    }
    const u=URL.createObjectURL(blob), w=window.open(u,"_blank");
    if(!w) tdToast("بازشو مسدود شد. از تنظیمات Safari اجازه بده، یا دوباره بزن.");
    setTimeout(()=>URL.revokeObjectURL(u),60000);
    return name; }
  try{ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},3000); }
  catch(e){ alert("ذخیره‌ی فایل انجام نشد: "+(e.message||e)); throw e; } }''', 1, 'saveShare')
print('  ✓ ذخیره‌ی فایل روی iOS')

# ═══════════════ ۳) پشتیبان: فایل به‌جای کد طولانی ═══════════════
rep('''  <div class="card"><h3>پشتیبان‌گیری</h3>
    <div class="note">داده‌ها فقط روی همین گوشی است. هر چند وقت یک بار پشتیبان را کپی کن و جایی امن (مثلاً پیام‌رسان خودت) نگه دار. عکس‌های خرابی داخل این متن نیستند.</div>
    <div class="row" style="margin-top:9px"><button class="primary" id="expBtn">کپی پشتیبان</button>
    <button class="ghost" id="impBtn">بازگردانی از متن زیر</button></div>
    <textarea id="bk" dir="ltr" placeholder="متن پشتیبان را اینجا بچسبان" style="margin-top:9px"></textarea>
  </div>`;''',
'''  <div class="card"><h3>روش قدیمی پشتیبان — کد متنی</h3>
    <div class="note">پشتیبان اصلی فایل است؛ کارت «پشتیبان داده» بالای همین صفحه. این کادر فقط برای وقتی می‌ماند که فایل‌خوانی روی گوشی خاصی کار نکند. کپی دستی را تا ناچار نشدی انجام نده: اگر یک تکه از کد جا بیفتد، پشتیبان بی‌صدا خراب می‌شود و موقع بازگردانی تازه معلوم می‌شود.</div>
    <div class="row" style="margin-top:9px"><button class="ghost" id="expBtn">نمایش و کپی کد</button>
    <button class="ghost" id="impBtn">بازگردانی از متن زیر</button></div>
    <textarea id="bk" dir="ltr" placeholder="متن پشتیبان را اینجا بچسبان" style="margin-top:9px"></textarea>
  </div>`;''', 1, 'backup-card')

# کد قدیمی نسخه‌ی ۱ بود و تنظیمات را نمی‌برد؛ حالا همان backupObj کامل
rep('if(b.id==="expBtn"){ const data={}; COLS.forEach(c=>data[c]=S[c]); const txt=JSON.stringify({app:"sobhan-beton",v:1,date:todayISO(),data});',
    'if(b.id==="expBtn"){ const txt=JSON.stringify(backupObj());', 1, 'expBtn')

# ایراد از قبل‌موجود: دو دکمه با شناسه‌ی bkNow در یک صفحه. شنونده اولی را
# می‌گرفت و return می‌کرد، پس «پشتیبان‌گیری الان» سرور هیچ‌وقت اجرا نمی‌شد.
rep('<button class="primary" id="bkNow">پشتیبان‌گیری الان</button><button class="ghost" id="bkRestore">',
    '<button class="primary" id="srvBkNow">پشتیبان‌گیری الان</button><button class="ghost" id="bkRestore">', 1, 'srv-btn')
rep('if(b.id==="bkNow"){ b.disabled=true; b.textContent="در حال ارسال..."; await serverBackup(false); b.disabled=false; b.textContent="پشتیبان‌گیری الان"; return; }',
    'if(b.id==="srvBkNow"){ b.disabled=true; b.textContent="در حال ارسال..."; await serverBackup(false); b.disabled=false; b.textContent="پشتیبان‌گیری الان"; return; }', 1, 'srv-handler')
print('  ✓ پشتیبان فایلی و رفع شناسه‌ی تکراری bkNow')

# ═══════════════ ۴) صفحه‌ی اصلی: کپسول‌ها به‌جای هاله‌های نئونی ═══════════════
rep('''  const labels=links.filter(okLink).map(x=>{const L=labOf(x.id);
    return L?`<text class="ps-lab ${x.kind}" x="${L.cx}" y="${L.y}">${PLANT_WORD[x.id]||x.short||""}</text>`:"";}).join("");''',
'''  /* کپسول نام بخش: کادر گرد تیره + نقطه‌ی رنگی + نام. جای کپسول از خود شکل
     حساب می‌شود، پس با تصویر جابه‌جا می‌شود؛ و اگر از لبه بزند، به داخل کشیده می‌شود. */
  const VBW=640;
  const pill=x=>{const L=labOf(x.id); if(!L) return "";
    const t=PLANT_WORD[x.id]||x.short||"";
    const w=Math.max(86,t.length*11.4+48), h=34, r=h/2;
    const cx=Math.min(Math.max(L.cx,w/2+8),VBW-w/2-8), rx=cx-w/2, ry=L.y-h-2;
    return `<g class="pLab ${x.kind}" data-plant="${x.id}" role="button" tabindex="0" aria-label="${x.label}"><title>${x.label}</title>`+
      `<rect class="pBox" x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${r}"/>`+
      `<circle class="pDot" cx="${(rx+17).toFixed(1)}" cy="${(ry+r).toFixed(1)}" r="4.6"/>`+
      `<text class="pTxt" x="${(cx+9).toFixed(1)}" y="${(ry+r+6.6).toFixed(1)}">${t}</text></g>`;};
  const labels=links.filter(okLink).map(pill).join("");''', 1, 'pills')

rep('${shp(x.id,"ps-hit")}${shp(x.id,"ps-base")}${shp(x.id,"ps-run")}${shp(x.id,"ps-run2")}${shp(x.id,"ps-run3")}${shp(x.id,"ps-spark")}',
    '${shp(x.id,"ps-hit")}${shp(x.id,"ps-base")}', 1, 'strip-neon')
rep('<g class="plant-labels" aria-hidden="true">${labels}</g>',
    '<g class="plant-labels">${labels}</g>', 1, 'labels-group')

# نوار پایین تصویر: راهنما + چیپ‌های دسترسی سریع
# نام کلاس عمداً pq-wrap است، چون .plant-quick از قبل در اپ گرید سه‌ستونه است.
rep('<div class="plant-hint">برای ورود به هر بخش، خودِ سیلو یا خودرو را لمس کنید</div>',
'''<div class="pq-wrap">
     <div class="pq-hint">روی نام بخش، یا خودِ سیلو و خودرو بزن</div>
     <div class="pq-row">${plantChips()}</div>
   </div>''', 1, 'chips')

rep('<div class="plant-head"><span>مرکز مدیریت و پایش عملکرد کارخانه</span></div>',
    '<div class="plant-head"><span>' + MIXER.replace('class="mx"','class="mx mx-sm"') + ' مرکز مدیریت و پایش عملکرد کارخانه</span></div>', 1, 'head-mixer')

# ═══════════════ ۵) توابع کمکی ═══════════════
HELPERS = r'''
/* ---- چیپ‌های دسترسی سریع: آیکن خطی، بدون شکلک ---- */
const PQ_IC={
 today:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
 batch:'<path d="M6 3h12M7 3v6l-2 3v9h14v-9l-2-3V3M5 16h14"/>',
 mach: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 21H3l9.7-9.7a4 4 0 0 1 2-4.9z"/>',
 wash: '<path d="M12 3s6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 6-10 6-10z"/>',
 rep:  '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 dash: '<path d="M12 14l4-4M3.5 18a9 9 0 1 1 17 0"/>',
 pm:   '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 sms:  '<path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.1A8 8 0 1 1 21 12z"/>',
 mat:  '<path d="M3 8l9-5 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 pumpt:'<path d="M3 20h18M5 20v-6h6v6M11 14l8-8M15 6h5v5"/>',
 home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
 imp:  '<path d="M12 3v11M8 11l4 4 4-4M4 19h16"/>',
 usr:  '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M18 20a5.6 5.6 0 0 0-2-4.3"/>',
 shop: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
 trans:'<path d="M2 17V7h11v10M13 10h4l3 3v4M2 17h2M9 17h5M20 17h2"/><circle cx="6.5" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/>',
 notes:'<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h5"/>',
 crew: '<circle cx="12" cy="7" r="3.2"/><path d="M5 21a7 7 0 0 1 14 0M7 6a5 5 0 0 1 10 0"/>',
 about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.6"/>',
 fleet:'<path d="M4 15a8 8 0 0 1 8-8M4 20a13 13 0 0 1 13-13"/><circle cx="4.5" cy="19.5" r="1.4"/>',
 check:'<path d="M20 6L9 17l-5-5"/>',
 look: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 my:   '<circle cx="12" cy="8" r="3.4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
 flx:  '<path d="M4 7h11M4 12h7M4 17h13M18 5v8M15 10l3 3 3-3"/>',
 set:  '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
 plus: '<path d="M12 6v12M6 12h12"/>'};
const PQ_LIST=[["today","امروز","today"],["batch","بچینگ","batch"],["mach","ماشین‌آلات","mach"],
  ["mat","مصالح","mat"],["wash","کارواش","wash"],["pumpt","پمپ‌ها","pumpt"],
  ["pm","سرویس","pm"],["sms","پیامک","sms"],["rep","گزارش‌ها","rep"],["dash","داشبورد","dash"]];
const pqIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${PQ_IC[k]||PQ_IC.mach}</svg>`;
function plantChips(){
  return PQ_LIST.filter(([t])=>canTab(t)&&(typeof inCurDom!=="function"||inCurDom(t)))
   .map(([t,n,ic])=>`<button class="pq" data-tab="${t}">${pqIcon(ic)}<span>${n}</span></button>`).join("");
}
/* ---- نوار پایین صفحه‌ی اصلی ---- */
function homeBar(){
  const it=[`<button class="hb on" data-tab="home">${pqIcon("home")}<span>خانه</span></button>`];
  if(canTab("mach"))  it.push(`<button class="hb" data-tab="mach">${pqIcon("mach")}<span>ماشین‌آلات</span></button>`);
  if(canTab("today")) it.push(`<button class="hb mid" data-tab="today">${pqIcon("plus")}<span>امروز</span></button>`);
  if(canTab("batch")) it.push(`<button class="hb" data-tab="batch">${pqIcon("batch")}<span>بچینگ</span></button>`);
  if(canTab("secs"))  it.push(`<button class="hb" data-tab="secs">${pqIcon("menu")}<span>بخش‌ها</span></button>`);
  return `<div class="nvbar">${it.join("")}</div>`;
}
'''
rep('function vHome(){', HELPERS + '\nfunction vHome(){', 1, 'helpers')
rep('if(tab==="home") return canTab("secs")?`<button class="crumb-b wide" data-tab="secs">☰ همه بخش‌ها</button>`:"";',
    'if(tab==="home") return homeBar();', 1, 'home-bar')
print('  ✓ کپسول‌ها، چیپ‌ها، نوار پایین و دیگ میکسر')

# ═══ شکلک‌ها در فهرست بخش‌ها → آیکن خطی ═══
# با الگوی منظم کار می‌کنیم تا به نوشتن خودِ شکلک‌ها در این فایل نیاز نباشد.
import re as _re
_n = len(_re.findall(r'  const MORE_IC=\{[^}]*\};\n', s))
assert _n == 2, 'MORE_IC: یافت %d' % _n
s = _re.sub(r'  const MORE_IC=\{[^}]*\};\n', '', s)

_old = r'\.map\(\(\[k,n\]\)=>`<button data-tab="\$\{k\}"><span>\$\{MORE_IC\[k\]\|\|"[^"]*"\}</span>\$\{esc\(n\)\}</button>`\)\.join\(""\);'
_n = len(_re.findall(_old, s)); assert _n == 2, 'more-btn: یافت %d' % _n
s = _re.sub(_old, '.map(([k,n])=>`<button data-tab="${k}">${pqIcon(k)}${esc(n)}</button>`).join("");', s)

# آرایه‌ی دسترسی سریع: شکلک → کلید آیکن
_old = r'\["rep","گزارش‌های مدیریتی","[^"]*","generalReports"\]'
_n = len(_re.findall(_old, s)); assert _n == 2, 'quick-rep: یافت %d' % _n
s = _re.sub(_old, '["rep","گزارش‌های مدیریتی","rep","generalReports"]', s)
_old = r'\["dash","داشبورد و هشدارها","[^"]*",null\]'
_n = len(_re.findall(_old, s)); assert _n == 2, 'quick-dash: یافت %d' % _n
s = _re.sub(_old, '["dash","داشبورد و هشدارها","dash",null]', s)

for _a, _b in [
  ('`<button ${routeId?`data-plant="${routeId}"`:`data-tab="${tabId}"`}><span>${ic}</span>${label}</button>`',
   '`<button ${routeId?`data-plant="${routeId}"`:`data-tab="${tabId}"`}>${pqIcon(ic)}${label}</button>`'),
  ('`<button ${rid?`data-plant="${rid}"`:`data-tab="${t}"`}><span>${ic}</span>${l}</button>`',
   '`<button ${rid?`data-plant="${rid}"`:`data-tab="${t}"`}>${pqIcon(ic)}${l}</button>`')]:
    assert s.count(_a) == 1, 'quick-btn'
    s = s.replace(_a, _b)
print('  ✓ شکلک‌ها به آیکن خطی تبدیل شدند')

# ═══ شماره نسخه، هم‌راستا با APP_VERSION سرویس‌ورکر ═══
rep('APP_BUILD="1.5.0"', 'APP_BUILD="1.6.1"', 1, 'version')
print('  ✓ نسخه ۱.۶.۱')

# ═══════════════ ۶) استایل تازه ═══════════════
# مهم: بیرون از <style> قبلی تزریق می‌شود. اگر داخلش برود، مرورگر «<style>»
# را آغاز یک قاعده می‌خواند و اولین قاعده‌ی بلوک — یعنی تعریف متغیرها — دور می‌ریزد.
CSS = r'''
/* ============================================================
   بازطراحی ظاهر — نسخه ۱.۶.۱
   فقط متغیرها بازنویسی می‌شوند تا هر ۲۳ تب با هم عوض شوند و
   هیچ قاعده‌ی قبلی حذف نشود.
   ============================================================ */
:root,:root[data-theme="dark"]{
  --bg:#061325; --surface:#0b2038; --surface2:#112b47; --line:#1e3a5c;
  --text:#f4f8ff; --muted:#a8c0d8; --brand:#ff7a1a; --brand-ink:#1d0d00;
  --ok:#2ee59d; --warn:#ffb020; --bad:#ff6b76; --accent:#ff3b47; --accent-ink:#fff;
  --card:rgba(255,255,255,.05);
  --grad:linear-gradient(135deg,#ffb020,#ff7a1a 55%,#ff3b47);
  --sa-top:env(safe-area-inset-top,0px); --sa-bot:env(safe-area-inset-bottom,0px);
  --sa-l:env(safe-area-inset-left,0px);  --sa-r:env(safe-area-inset-right,0px);
}
:root[data-theme="light"]{
  --bg:#eef2f7; --surface:#fff; --surface2:#e7edf5; --line:#ccd7e4;
  --text:#132234; --muted:#46586f; --brand:#bf4a06; --brand-ink:#fff;
  --ok:#0d7a4d; --warn:#946309; --bad:#b4302a; --accent:#b51f29; --accent-ink:#fff;
  --card:rgba(10,30,54,.04);
  --grad:linear-gradient(135deg,#f0960f,#d2590a 55%,#c62530);
}
body{
  background:
    radial-gradient(760px 420px at 88% -6%,rgba(255,59,71,.13),transparent 60%),
    radial-gradient(700px 520px at 2% 24%,rgba(56,182,255,.10),transparent 60%),
    linear-gradient(180deg,#0a1e36,var(--bg) 58%) fixed;
  -webkit-text-size-adjust:100%; -webkit-tap-highlight-color:transparent;
  overscroll-behavior-y:none;
}
:root[data-theme="light"] body{background:linear-gradient(180deg,#f7fafd,var(--bg) 60%) fixed}

/* ---------- iOS ---------- */
input,select,textarea{font-size:16px}   /* زیر ۱۶ پیکسل، Safari هنگام فوکوس زوم می‌کند */
.scrollable,table,pre,#nav,#subnav{-webkit-overflow-scrolling:touch}
@media (display-mode:standalone){
  body{user-select:none;-webkit-user-select:none}
  input,textarea,pre,code,td,th,.m,.note{user-select:text;-webkit-user-select:text}
}

/* ---------- هاله‌های نئونی خاموش؛ شکل‌ها فقط ناحیه‌ی لمس ---------- */
.plant-shape{filter:none}
.plant-shape .ps-hit{animation:none;fill-opacity:.015}
.plant-shape .ps-base{animation:none;stroke:rgba(255,255,255,.32);stroke-width:1.5;opacity:.42}
.plant-shape:active .ps-base,.plant-shape:focus-visible .ps-base{stroke:var(--brand);stroke-width:3;opacity:1}

/* ---------- کپسول نام بخش ---------- */
.pLab{cursor:pointer;pointer-events:auto}
.pLab .pBox{fill:rgba(5,16,32,.84);stroke:rgba(255,255,255,.26);stroke-width:1.1}
.pLab .pDot{fill:#ff8a1f}
.pLab.vehicle .pDot{fill:#38b6ff}
.pLab.dump .pDot{fill:#ffd23f}
.pLab .pTxt{font-family:inherit;font-size:18.5px;font-weight:800;fill:#f4f8ff;
  text-anchor:middle;direction:rtl;letter-spacing:-.2px}
.pLab:active .pBox,.pLab:focus-visible .pBox{fill:#ff7a1a;stroke:transparent}
.pLab:active .pTxt,.pLab:focus-visible .pTxt,
.pLab:active .pDot,.pLab:focus-visible .pDot{fill:#1d0d00}
.pLab:focus-visible{outline:none}

/* ---------- پایین تصویر: راهنما و چیپ‌ها ---------- */
.pq-wrap{position:absolute;z-index:6;left:0;right:0;bottom:0;display:block;padding:14px 0 12px;
  background:linear-gradient(180deg,rgba(3,13,29,0),rgba(3,13,29,.9) 42%)}
.pq-hint{display:block;width:100%;text-align:center;font-size:11.5px;font-weight:700;
  color:#cfe0f2;margin:0 0 9px;padding:0 14px}
.pq-row{display:flex;gap:8px;overflow-x:auto;padding:2px 12px;scrollbar-width:none;
  -webkit-overflow-scrolling:touch}
.pq-row::-webkit-scrollbar{display:none}
.pq{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:8px 14px;
  border:1px solid rgba(255,255,255,.16);border-radius:999px;background:rgba(255,255,255,.08);
  color:#eaf2fb;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
.pq svg{width:17px;height:17px;fill:none;stroke:#ff9d4d;stroke-width:1.9;
  stroke-linecap:round;stroke-linejoin:round;flex:none}
.pq:active{background:var(--grad);color:#1d0d00;border-color:transparent}
.pq:active svg{stroke:#1d0d00}

/* آیکن‌های فهرست بخش‌ها (جای شکلک‌های قبلی) */
.plant-quick button{display:flex;flex-direction:column;align-items:center;gap:6px}
.plant-quick button svg{width:21px;height:21px;fill:none;stroke:var(--brand);
  stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}

/* ---------- نوار پایین ---------- */
#nav:has(.nvbar){padding:0;background:transparent;border:0}
.nvbar{display:flex;align-items:flex-end;justify-content:space-between;gap:2px;width:100%;
  padding:7px 6px calc(7px + var(--sa-bot));border-radius:20px 20px 0 0;
  background:rgba(7,22,42,.95);border-top:1px solid rgba(255,255,255,.1)}
@supports (backdrop-filter:blur(10px)){.nvbar{backdrop-filter:blur(14px);background:rgba(7,22,42,.82)}}
:root[data-theme="light"] .nvbar{background:rgba(255,255,255,.96);border-top-color:var(--line)}
.nvbar .hb{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;
  padding:7px 2px;border:0;background:none;background-color:transparent;box-shadow:none;color:var(--muted);
  font:inherit;font-size:10.5px;font-weight:700;cursor:pointer;border-radius:14px}
.nvbar .hb svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;
  stroke-linecap:round;stroke-linejoin:round}
.nvbar .hb span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nvbar .hb.on{color:var(--brand)}
.nvbar .hb:active{background:rgba(255,255,255,.1)}
.nvbar .hb.mid{flex:0 0 auto;margin-top:-20px;color:var(--brand)}
.nvbar .hb.mid svg{width:26px;height:26px;stroke-width:2.4;stroke:#1d0d00;
  box-sizing:content-box;padding:11px;border-radius:50%;
  background-image:var(--grad);box-shadow:0 8px 22px rgba(255,122,26,.42)}
body:has(.plant-home) #micFab{bottom:calc(136px + var(--sa-bot))}

/* ---------- تراک‌میکسر ----------
   دیگ با همان رنگ ناوگان خود کارخانه: کابین سفید، راه‌راه نارنجی.
   چرخش با حرکت تسمه‌های مارپیچ نشان داده می‌شود، نه با نور؛ و حرکت
   فقط transform است تا روی گوشی ضعیف هم روان بماند. */
.mx{display:inline-block;vertical-align:-.34em;width:62px;height:30px}
.mx.mx-sm{width:56px;height:27px;margin-inline-end:7px}
.mx .mx-chassis{stroke:#43576e;stroke-width:4;stroke-linecap:round}
.mx .mx-cab{fill:#f2f6fa;stroke:#2b3a4a;stroke-width:1.6;stroke-linejoin:round}
.mx .mx-glass{fill:#5d7f99;stroke:#2b3a4a;stroke-width:1.2;stroke-linejoin:round}
.mx .mx-stripe{stroke:#e2561a;stroke-width:3.4;stroke-linecap:round}
.mx .mx-edge{fill:none;stroke:#2b3a4a;stroke-width:1.7}
.mx .mx-bands{fill:none;stroke:#e2561a;opacity:.78;stroke-width:5.6;stroke-linecap:round;
  animation:mxTurn 2.6s linear infinite}
/* جابه‌جایی دقیقاً به اندازه‌ی فاصله‌ی تسمه‌هاست، پس حلقه بی‌پرش است */
@keyframes mxTurn{from{transform:translateX(0)}to{transform:translateX(19px)}}
.mx .mx-shade{fill:rgba(20,34,52,.16)}
.mx .mx-mouth{fill:#44596f;stroke:#2b3a4a;stroke-width:1.5}
.mx .mx-hole{fill:#101922}
.mx .mx-chute{fill:#8d9eae;stroke:#2b3a4a;stroke-width:1.3}
.mx .mx-roll{fill:#4a5f74;stroke:#2b3a4a;stroke-width:1.2}
.mx .mx-wheel circle{fill:#1b2430;stroke:#0d141c;stroke-width:2}
.mx .mx-hubc circle{fill:#8ea1b4}
@media(prefers-reduced-motion:reduce){.mx .mx-bands{animation:none}}

.plant-head span{display:inline-flex;align-items:center;background:rgba(5,16,32,.66);
  border-color:rgba(255,255,255,.2)}

/* ---------- نوار «نسخه تازه» ---------- */
#swBar{position:fixed;inset-inline:0;bottom:0;z-index:99999;display:none;gap:12px;
  align-items:center;justify-content:center;
  padding:12px calc(12px + var(--sa-r)) calc(12px + var(--sa-bot)) calc(12px + var(--sa-l));
  background-image:var(--grad);color:#1d0d00;font:inherit;font-size:14px;font-weight:700}
#swBar button{background:#0b2038;color:#fff;border:0;border-radius:10px;
  padding:8px 16px;font:inherit;font-weight:800;cursor:pointer}
'''
MARK = '</style>\n</head>\n<body>'
assert s.count(MARK) == 1, 'نقطه‌ی تزریق استایل یکتا نیست'
s = s.replace(MARK, '</style>\n<style>' + CSS + '</style>\n</head>\n<body>', 1)
print('  ✓ استایل تازه (بیرون از استایل اصلی)')

# ═══════════════ ۷) راه‌اندازی PWA ═══════════════
BOOT = r'''
<script>
/* ============================================================
   لایه‌ی PWA و iOS — به هیچ متغیر داخلی اپ وابسته نیست
   و با Capacitor و Electron تداخل ندارد.
   ============================================================ */
(function(){"use strict";
  var UA=navigator.userAgent||"";
  window.IS_IOS=/iPad|iPhone|iPod/.test(UA)||(UA.indexOf("Mac")>-1&&"ontouchend" in document);
  window.IS_STANDALONE=navigator.standalone===true||
    (window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches);
  window.IS_NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

  if("serviceWorker" in navigator && !window.IS_NATIVE && location.protocol!=="file:"){
    window.addEventListener("load",function(){
      navigator.serviceWorker.register("sw.js",{scope:"./"}).then(function(reg){
        reg.addEventListener("updatefound",function(){
          var sw=reg.installing; if(!sw) return;
          sw.addEventListener("statechange",function(){
            if(sw.state==="installed"&&navigator.serviceWorker.controller) bar(reg); });
        });
        reg.update().catch(function(){});
      }).catch(function(e){ console.warn("[pwa]",e); });
      var busy=false;
      navigator.serviceWorker.addEventListener("controllerchange",function(){
        if(busy) return; busy=true; location.reload(); });
    });
  }
  function bar(reg){
    var el=document.getElementById("swBar");
    if(!el){ el=document.createElement("div"); el.id="swBar";
      el.innerHTML="<span>نسخه‌ی تازه آماده است</span>";
      var b=document.createElement("button"); b.textContent="به‌روزرسانی";
      b.onclick=function(){ if(reg.waiting) reg.waiting.postMessage("SKIP_WAITING"); };
      el.appendChild(b); document.body.appendChild(el); }
    el.style.display="flex";
  }

  /* بدون این، Safari می‌تواند بعد از چند هفته بی‌استفاده ماندن sb_data و sb_photos را پاک کند */
  if(navigator.storage&&navigator.storage.persist){
    navigator.storage.persisted().then(function(ok){ return ok||navigator.storage.persist(); })
      .then(function(ok){ window.SB_PERSISTENT=!!ok; }).catch(function(){});
  }
  window.sbStorageInfo=function(){
    if(!navigator.storage||!navigator.storage.estimate) return Promise.resolve(null);
    return navigator.storage.estimate().then(function(q){
      return {used:q.usage||0,quota:q.quota||0,persistent:!!window.SB_PERSISTENT}; });
  };
  window.sbInstallHint=function(){
    if(!window.IS_IOS||window.IS_STANDALONE||window.IS_NATIVE) return null;
    return "در Safari دکمه‌ی هم‌رسانی را بزن، بعد «Add to Home Screen».";
  };
})();
</script>
</body>'''
assert s.count('\n</body>') == 1, 'تگ پایانی body یکتا نیست'
s = s.replace('\n</body>', '\n' + BOOT, 1)
print('  ✓ راه‌اندازی PWA')

io.open(OUT, 'w', encoding='utf-8').write(s)
print('\nبیلد کامل شد: %s  (%d → %d بایت)' % (OUT, n0, len(s)))
