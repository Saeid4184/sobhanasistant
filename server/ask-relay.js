#!/usr/bin/env node
/* رله‌ی هوش مصنوعی — روی سرور خارج از ایران اجرا می‌شود.
 *
 * چرا: سرور ایرانِ کارخانه به سرویس‌های هوش مصنوعی دسترسی ندارد.
 * این رله درخواست را از سرور ایران می‌گیرد و خودش به سرویس می‌زند.
 * کلید اصلی فقط اینجا می‌ماند و هرگز وارد سرور ایران نمی‌شود.
 *
 * ورودی:  POST /ask   هدر x-relay-token   بدنه {"prompt":"...","max":4096}
 * خروجی:  {"ok":true,"text":"..."}
 *
 * هیچ وابستگی‌ای ندارد. Node 18 به بالا.
 */
"use strict";
const http = require("http");
const https = require("https");

const TOKEN   = process.env.RELAY_TOKEN || "";
const PORT    = +(process.env.PORT || 9090);
const BIND    = process.env.BIND || "0.0.0.0";
const AI_URL  = process.env.AI_URL   || "";
const AI_KEY  = process.env.AI_KEY   || "";
const AI_MODEL= process.env.AI_MODEL || "";
/* کامنتِ ته خط در EnvironmentFile جزو مقدار خوانده می‌شود؛
   پس تا اولین فاصله یا # بریده می‌شود تا یک اشتباه تایپی سرویس را نخواباند. */
const AI_FMT  = (process.env.AI_FORMAT || "openai").toLowerCase().trim().split(/[\s#]/)[0];
const MAXTOK  = +(process.env.AI_MAX_TOKENS || 4096);
const TIMEOUT = +(process.env.AI_TIMEOUT_S || 120) * 1000;
const MAXCH   = +(process.env.AI_MAX_CHARS || 120000);
/* فقط این نشانی‌ها اجازه دارند به رله وصل شوند. خالی یعنی هر نشانی. */
const ALLOW   = (process.env.ALLOW_IPS || "").split(",").map(x => x.trim()).filter(Boolean);

if (!TOKEN) { console.error("RELAY_TOKEN تنظیم نشده. اجرا متوقف شد."); process.exit(1); }
if (!AI_URL || !AI_KEY) { console.error("AI_URL یا AI_KEY تنظیم نشده. اجرا متوقف شد."); process.exit(1); }

function post(urlStr, headers, bodyStr) {
  return new Promise((resolve, reject) => {
    let u; try { u = new URL(urlStr); } catch (e) { return reject(new Error("آدرس سرویس نامعتبر")); }
    const secure = u.protocol === "https:";
    const buf = Buffer.from(bodyStr, "utf8");
    const req = (secure ? https : http).request({
      method: "POST", host: u.hostname, port: +u.port || (secure ? 443 : 80),
      path: u.pathname + u.search,
      headers: Object.assign({}, headers, { "content-length": buf.length })
    }, res => {
      const p = []; res.on("data", c => p.push(c));
      res.on("end", () => resolve({ status: res.statusCode, text: Buffer.concat(p).toString("utf8") }));
    });
    req.setTimeout(TIMEOUT, () => req.destroy(new Error("زمان پاسخ سرویس تمام شد")));
    req.on("error", reject);
    req.end(buf);
  });
}

function readBody(req, cap) {
  return new Promise((resolve, reject) => {
    let n = 0; const p = [];
    req.on("data", c => { n += c.length; if (n > cap) { req.destroy(); reject(new Error("بدنه بزرگ است")); return; } p.push(c); });
    req.on("end", () => resolve(Buffer.concat(p).toString("utf8")));
    req.on("error", reject);
  });
}

const peer = req => String(req.socket.remoteAddress || "").replace(/^::ffff:/, "");

http.createServer(async (req, res) => {
  const json = (c, o) => { res.writeHead(c, { "content-type": "application/json; charset=utf-8" }); res.end(JSON.stringify(o)); };

  if (req.url === "/health" && req.method === "GET") {
    /* بدون رمز فقط «زنده‌ام». نام مدل و قالب سرویس به هر رهگذری گفته نمی‌شود. */
    if ((req.headers["x-relay-token"] || "") !== TOKEN) return json(200, { ok: true });
    return json(200, { ok: true, format: AI_FMT, model: AI_MODEL || "(پیش‌فرض)",
      allow: ALLOW.length ? ALLOW.length : "همه" });
  }

  if (req.url !== "/ask" || req.method !== "POST") return json(404, { ok: false, error: "مسیر نادرست" });

  if (ALLOW.length && !ALLOW.includes(peer(req))) {
    console.log(new Date().toISOString(), "رد شد از", peer(req));
    return json(403, { ok: false, error: "این نشانی اجازه ندارد" });
  }
  if ((req.headers["x-relay-token"] || "") !== TOKEN) {
    console.log(new Date().toISOString(), "رمز رله نادرست از", peer(req));
    return json(401, { ok: false, error: "رمز رله نامعتبر" });
  }

  let body;
  try { body = JSON.parse(await readBody(req, MAXCH * 2) || "{}"); }
  catch (e) { return json(400, { ok: false, error: "بدنه‌ی درخواست نامعتبر" }); }

  const prompt = String(body.prompt || "");
  if (!prompt.trim()) return json(400, { ok: false, error: "پرسش خالی است" });
  if (prompt.length > MAXCH) return json(413, { ok: false, error: "پرسش بلندتر از " + MAXCH + " نویسه است" });
  const mt = Math.min(MAXTOK, Math.max(256, +body.max || MAXTOK));

  let url = AI_URL.replace(/\/+$/, ""), headers, payload;
  if (AI_FMT === "anthropic") {
    if (!/\/messages$/.test(url))
      url += /\/(v\d[^/]*|anthropic)$/.test(url) ? "/messages" : "/v1/messages";
    headers = { "content-type": "application/json", "x-api-key": AI_KEY, "anthropic-version": "2023-06-01" };
    payload = { model: AI_MODEL || "claude-sonnet-4-5", max_tokens: mt, messages: [{ role: "user", content: prompt }] };
  } else if (AI_FMT === "gemini") {
    /* درگاه بومی گوگل. کلیدهای تازه‌ی AQ. روی درگاه سازگار با OpenAI گاهی
       رد می‌شوند؛ این مسیر همیشه آنها را می‌پذیرد. مدل در خودِ آدرس می‌آید. */
    const mdl = AI_MODEL || "gemini-flash-latest";
    if (!/:generateContent$/.test(url))
      url = url.replace(/\/openai$/, "").replace(/\/models(\/.*)?$/, "")
          + "/models/" + encodeURIComponent(mdl) + ":generateContent";
    headers = { "content-type": "application/json", "x-goog-api-key": AI_KEY };
    payload = { contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: { maxOutputTokens: mt } };
  } else {
    /* آدرس بعضی سرویس‌ها خودش نسخه را دارد (گوگل: /v1beta/openai)،
       پس /v1 دوباره چسبانده نمی‌شود. */
    if (!/\/chat\/completions$/.test(url))
      url += /\/(v\d[^/]*|openai)$/.test(url) ? "/chat/completions" : "/v1/chat/completions";
    headers = { "content-type": "application/json", "authorization": "Bearer " + AI_KEY };
    payload = { model: AI_MODEL || "gpt-4o-mini", max_tokens: mt, messages: [{ role: "user", content: prompt }] };
  }

  const t0 = Date.now();
  try {
    const r = await post(url, headers, JSON.stringify(payload));
    let j = null; try { j = JSON.parse(r.text); } catch (e) {}
    if (r.status < 200 || r.status > 299) {
      const m = (j && (j.error && (j.error.message || j.error.type) || j.message || j.error)) || "";
      /* متن خطای سرویس بریده می‌شود تا کلید در آن بازتاب نیابد. */
      console.log(new Date().toISOString(), "خطای سرویس", r.status, (Date.now() - t0) + "ms");
      return json(502, { ok: false, error: "سرویس هوش مصنوعی کد " + r.status + (m ? ": " + String(m).slice(0, 200) : "") });
    }
    if (!j) return json(502, { ok: false, error: "پاسخ سرویس JSON نبود" });
    const text = AI_FMT === "gemini"
      ? ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(x => x && x.text || "").join("").trim()
      : AI_FMT === "anthropic"
      ? (j.content || []).map(c => c && c.text || "").join("").trim()
      : ((((j.choices || [])[0] || {}).message || {}).content || "");
    if (!String(text).trim()) return json(502, { ok: false, error: "پاسخ سرویس خالی بود" });
    console.log(new Date().toISOString(), "ok", prompt.length + "ch", (Date.now() - t0) + "ms");
    return json(200, { ok: true, text: String(text) });
  } catch (e) {
    console.log(new Date().toISOString(), "خطا", String(e.message || e).slice(0, 120));
    return json(502, { ok: false, error: String(e.message || e).slice(0, 200) });
  }
}).listen(PORT, BIND, () => {
  console.log("رله‌ی هوش مصنوعی روی " + BIND + ":" + PORT + " — قالب " + AI_FMT +
    (ALLOW.length ? " — فقط از " + ALLOW.join("، ") : " — بدون محدودیت نشانی"));
});
