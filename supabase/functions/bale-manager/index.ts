// Baftani Holo — Bale manager bot
// Secrets required in Supabase Edge Function settings:
// BALE_BOT_TOKEN, BALE_WEBHOOK_SECRET, BALE_SETUP_SECRET, BALE_OWNER_CHAT_ID
// Optional: BALE_STAFF_CHAT_IDS (comma-separated chat IDs).
// Never put secrets in this file or in GitHub.

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

const env = (name: string) => (Deno.env.get(name) || "").trim();
const tehranDate = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran"
  }).format(d);
};
const money = (value: unknown) => Number(value || 0).toLocaleString("fa-IR") + " تومان";
const statusNames: Record<string, string> = {
  new: "جدید", preparing: "در حال آماده‌سازی", shipped: "ارسال‌شده",
  completed: "تکمیل‌شده", cancelled: "لغوشده"
};
const statusAliases: Record<string, string> = {
  "جدید": "new", "آماده‌سازی": "preparing", "درحال‌آماده‌سازی": "preparing",
  "در حال آماده‌سازی": "preparing", "ارسال": "shipped", "ارسال‌شده": "shipped",
  "تکمیل": "completed", "تکمیل‌شده": "completed", "لغو": "cancelled", "لغوشده": "cancelled",
  new: "new", preparing: "preparing", shipped: "shipped", completed: "completed", cancelled: "cancelled"
};

function getServiceKey() {
  const legacy = env("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return { key: legacy, bearer: true };
  try {
    const keys = JSON.parse(env("SUPABASE_SECRET_KEYS") || "{}");
    const key = String(keys.default || "");
    if (key) return { key, bearer: false };
  } catch { /* missing secret dictionary */ }
  throw new Error("Supabase server secret is not configured.");
}

async function dbRequest(path: string, init: RequestInit = {}) {
  const base = env("SUPABASE_URL");
  if (!base) throw new Error("SUPABASE_URL is missing.");
  const auth = getServiceKey();
  const headers = new Headers(init.headers || {});
  headers.set("apikey", auth.key);
  if (auth.bearer) headers.set("authorization", "Bearer " + auth.key);
  headers.set("content-type", "application/json");
  const response = await fetch(base + "/rest/v1/" + path, { ...init, headers });
  const raw = await response.text();
  if (!response.ok) throw new Error("Database request failed (" + response.status + "): " + raw.slice(0, 250));
  return raw ? JSON.parse(raw) : null;
}

async function bale(method: string, payload: Record<string, unknown>) {
  const token = env("BALE_BOT_TOKEN");
  if (!token) throw new Error("BALE_BOT_TOKEN is not configured.");
  const response = await fetch("https://tapi.bale.ai/bot" + token + "/" + method, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok || data?.ok === false) throw new Error("Bale API request failed.");
  return data;
}

async function send(chatId: number | string, text: string, menu = false) {
  const reply_markup = menu ? {
    keyboard: [
      [{ text: "📋 سفارش‌های آخر" }, { text: "🆕 سفارش‌های جدید" }],
      [{ text: "📊 آمار امروز" }, { text: "👥 مشتریان" }],
      [{ text: "راهنما" }]
    ],
    resize_keyboard: true
  } : undefined;
  await bale("sendMessage", { chat_id: chatId, text, ...(reply_markup ? { reply_markup } : {}) });
}

function roleFor(chatId: string) {
  if (chatId && chatId === env("BALE_OWNER_CHAT_ID")) return "owner";
  const staff = env("BALE_STAFF_CHAT_IDS").split(",").map(x => x.trim()).filter(Boolean);
  if (chatId && staff.includes(chatId)) return "staff";
  return "";
}

function maskPhone(value: unknown) {
  const phone = String(value || "");
  return phone.length > 4 ? "••••" + phone.slice(-4) : "ثبت نشده";
}

async function listOrders(limit: number, newerThan?: string) {
  const q = new URLSearchParams({
    select: "id,order_code,customer_name,phone,total,status,created_at",
    order: "created_at.desc",
    limit: String(limit)
  });
  if (newerThan) q.set("created_at", "gte." + newerThan);
  return await dbRequest("orders?" + q.toString()) as Array<Record<string, unknown>>;
}

function orderLine(order: Record<string, unknown>, role: string) {
  const phone = role === "owner" ? String(order.phone || "ثبت نشده") : maskPhone(order.phone);
  return "• " + String(order.order_code || order.id || "بدون کد") +
    " | " + String(order.customer_name || "مشتری") +
    " | " + money(order.total) +
    "\n  وضعیت: " + (statusNames[String(order.status)] || String(order.status || "نامشخص")) +
    " | تماس: " + phone +
    "\n  " + tehranDate(String(order.created_at || ""));
}

async function handleText(chatId: string, text: string) {
  const role = roleFor(chatId);
  const input = text.trim();
  const lower = input.toLowerCase();

  if (lower === "/start" || lower === "start") {
    if (!role) {
      await send(chatId, "سلام! ربات مدیریت بافتنی هلو فعال است، اما این حساب هنوز دسترسی مدیریتی ندارد.\nشناسه گفت‌وگوی بله شما: " + chatId + "\nاین شناسه را فقط به مدیر اصلی فروشگاه بده تا دسترسی مناسب تنظیم شود.");
      return;
    }
    await send(chatId, "سلام! به ربات مدیریت بافتنی هلو خوش آمدی 🌸\nسطح دسترسی: " + (role === "owner" ? "مدیر اصلی" : "ادمین") + "\nاز دکمه‌ها یا دستور /help استفاده کن.", true);
    return;
  }

  if (!role) {
    await send(chatId, "دسترسی این حساب تأیید نشده است. برای دریافت دسترسی با مدیر اصلی فروشگاه هماهنگ کن.\nشناسه بله: " + chatId);
    return;
  }

  if (lower === "/help" || input === "راهنما") {
    await send(chatId,
      "راهنمای ربات مدیریت هلو 🍑\n" +
      "/orders — ۱۰ سفارش آخر\n" +
      "/new — سفارش‌های جدید\n" +
      "/today — آمار سفارش‌های امروز\n" +
      "/order CODE — جزئیات یک سفارش\n" +
      "/status CODE STATUS — تغییر وضعیت\n" +
      (role === "owner" ? "/customers — مشتریان اخیر (فقط مدیر اصلی)\n/stats — آمار کلی فروش\n" : "") +
      "\nوضعیت‌ها: preparing، shipped، completed" + (role === "owner" ? "، cancelled" : "")
    );
    return;
  }

  if (lower === "/orders" || input === "📋 سفارش‌های آخر") {
    const rows = await listOrders(10);
    await send(chatId, rows.length ? "📋 ۱۰ سفارش آخر\n\n" + rows.map(o => orderLine(o, role)).join("\n\n") : "هنوز سفارشی ثبت نشده است.");
    return;
  }

  if (lower === "/new" || input === "🆕 سفارش‌های جدید") {
    const rows = await listOrders(30);
    const fresh = rows.filter(o => o.status === "new");
    await send(chatId, fresh.length ? "🆕 سفارش‌های جدید\n\n" + fresh.slice(0, 10).map(o => orderLine(o, role)).join("\n\n") : "سفارش جدیدی در انتظار بررسی نیست.");
    return;
  }

  if (lower === "/today" || input === "📊 آمار امروز") {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(now);
    const part = (type: string) => parts.find(x => x.type === type)?.value || "0";
    const tehranMidnightUtc = new Date(Date.UTC(Number(part("year")), Number(part("month")) - 1, Number(part("day"))) - (3.5 * 60 * 60 * 1000));
    const rows = await listOrders(1000, tehranMidnightUtc.toISOString());
    const total = rows.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const open = rows.filter(o => ["new", "preparing", "shipped"].includes(String(o.status))).length;
    await send(chatId, "📊 آمار امروز\nتعداد سفارش‌ها: " + rows.length.toLocaleString("fa-IR") +
      "\nمجموع مبلغ سفارش‌ها: " + money(total) + "\nسفارش‌های باز: " + open.toLocaleString("fa-IR"));
    return;
  }

  if (lower.startsWith("/order ")) {
    const code = input.slice(7).trim();
    if (!code || code.length > 80) { await send(chatId, "کد سفارش را بعد از /order وارد کن."); return; }
    const q = new URLSearchParams({ select: "id,order_code,customer_name,phone,total,status,items,created_at", order_code: "eq." + code, limit: "1" });
    const rows = await dbRequest("orders?" + q.toString()) as Array<Record<string, unknown>>;
    if (!rows.length) { await send(chatId, "سفارشی با این کد پیدا نشد."); return; }
    const o = rows[0];
    const items = Array.isArray(o.items) ? (o.items as Array<Record<string, unknown>>).map(i => "• " + String(i.name || "محصول") + " × " + String(i.qty || 1)).join("\n") : "—";
    await send(chatId, "🧾 جزئیات سفارش " + String(o.order_code || code) +
      "\nمشتری: " + String(o.customer_name || "مشتری") +
      "\nشماره تماس: " + (role === "owner" ? String(o.phone || "ثبت نشده") : maskPhone(o.phone)) +
      "\nمبلغ: " + money(o.total) +
      "\nوضعیت: " + (statusNames[String(o.status)] || String(o.status)) +
      "\nتاریخ: " + tehranDate(String(o.created_at || "")) +
      "\nمحصولات:\n" + items);
    return;
  }

  if (lower.startsWith("/status ")) {
    const parts = input.split(/\s+/);
    const code = parts[1] || "";
    const status = statusAliases[parts.slice(2).join(" ")] || statusAliases[String(parts[2] || "").toLowerCase()];
    const allowed = role === "owner" ? ["new", "preparing", "shipped", "completed", "cancelled"] : ["preparing", "shipped", "completed"];
    if (!code || !status || !allowed.includes(status)) {
      await send(chatId, "قالب دستور درست نیست.\nنمونه: /status HELO-12345678 preparing\nوضعیت‌های مجاز: " + allowed.join(", "));
      return;
    }
    const q = new URLSearchParams({ order_code: "eq." + code, select: "order_code,status" });
    const rows = await dbRequest("orders?" + q.toString(), {
      method: "PATCH", headers: { "prefer": "return=representation" },
      body: JSON.stringify({ status, updated_at: new Date().toISOString() })
    }) as Array<Record<string, unknown>>;
    if (!rows.length) { await send(chatId, "سفارش پیدا نشد یا وضعیت تغییر نکرد."); return; }
    await send(chatId, "✅ وضعیت سفارش " + code + " به «" + statusNames[status] + "» تغییر کرد.");
    return;
  }

  if (lower === "/customers" || input === "👥 مشتریان") {
    if (role !== "owner") { await send(chatId, "این بخش فقط برای مدیر اصلی فعال است."); return; }
    const rows = await listOrders(500);
    const seen = new Set<string>();
    const customers: Array<{ name: string; phone: string; count: number }> = [];
    for (const o of rows) {
      const phone = String(o.phone || "");
      if (!phone || seen.has(phone)) continue;
      seen.add(phone);
      customers.push({ name: String(o.customer_name || "مشتری"), phone, count: rows.filter(x => String(x.phone || "") === phone).length });
      if (customers.length >= 8) break;
    }
    await send(chatId, customers.length ? "👥 مشتریان اخیر\n\n" + customers.map(c => "• " + c.name + " — " + c.phone + "\n  تعداد سفارش: " + c.count.toLocaleString("fa-IR")).join("\n\n") : "هنوز اطلاعات مشتری ثبت نشده است.");
    return;
  }

  if (lower === "/stats") {
    if (role !== "owner") { await send(chatId, "این بخش فقط برای مدیر اصلی فعال است."); return; }
    const rows = await listOrders(2000);
    const completed = rows.filter(o => o.status === "completed");
    const revenue = completed.reduce((sum, o) => sum + Number(o.total || 0), 0);
    await send(chatId, "📈 آمار کلی فروشگاه\nکل سفارش‌ها: " + rows.length.toLocaleString("fa-IR") +
      "\nتکمیل‌شده: " + completed.length.toLocaleString("fa-IR") +
      "\nفروش سفارش‌های تکمیل‌شده: " + money(revenue));
    return;
  }

  await send(chatId, "دستور را نشناختم. برای دیدن راهنما /help را بفرست.");
}

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  const token = env("BALE_BOT_TOKEN");
  const webhookSecret = env("BALE_WEBHOOK_SECRET");
  const setupSecret = env("BALE_SETUP_SECRET");

  // Public setup only registers the bot to this fixed webhook URL.
  // It cannot accept or expose arbitrary callback URLs or bot credentials.
  if (req.method === "GET" && (url.pathname.endsWith("/setup") || (url.pathname.endsWith("/bale-manager") && url.searchParams.get("setup") === "1"))) {
    if (!token || !webhookSecret) return json({ error: "تنظیمات ربات کامل نیست؛ BALE_BOT_TOKEN و BALE_WEBHOOK_SECRET باید در Supabase ثبت شوند." }, 503);
    const projectUrl = env("SUPABASE_URL");
    if (!projectUrl) return json({ error: "SUPABASE_URL is missing." }, 503);
    const webhookUrl = projectUrl + "/functions/v1/bale-manager/" + webhookSecret;
    const result = await bale("setWebhook", { url: webhookUrl, allowed_updates: ["message"] });
    return json({ ok: result?.ok === true, webhook: result?.ok === true, message: result?.description || "اتصال اولیه ربات ثبت شد." });
  }

  if (req.method === "GET" && url.pathname.endsWith("/bale-manager")) {
    return json({ ok: true, service: "bale-manager", message: "تابع مدیریت بله فعال است. برای اتصال اولیه مسیر /setup را باز کنید." });
  }

  if (req.method !== "POST" || !webhookSecret || !url.pathname.endsWith("/" + webhookSecret)) {
    return json({ error: "Not found" }, 404);
  }

  if (!token) return json({ error: "Bot token is not configured." }, 503);
  try {
    const update = await req.json();
    const message = update?.message;
    if (message?.chat?.type !== "private" || !message?.chat?.id) return json({ ok: true });
    const chatId = String(message.chat.id);
    const text = String(message.text || "");
    if (text) await handleText(chatId, text);
    return json({ ok: true });
  } catch (error) {
    console.error("bale-manager error:", error instanceof Error ? error.message : "unknown");
    return json({ ok: false }, 200);
  }
});
