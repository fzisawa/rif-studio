// RIF STUDIO 스토어 PayPal 결제 (착수금 · 잔금)
// - 맞춤 제작: '착수금 결제 대기(deposit)' 상태면 착수금, '납품 · 잔금 결제 대기(shipped)' 상태면 남은 금액을 결제해요.
// - 굿즈: '발송함(shipped)' 상태에서 합계를 결제해요 (착수금 없음 = 받은 돈 0원 기준으로 남은 금액).
// - 손님 화면은 주문번호 + 연락처(이메일 또는 디스코드 아이디)만 보내요. 금액은 항상 서버가 주문(store_orders)에서 다시 계산해요.
// - 환율은 store_settings.usd_rate (1달러 = 몇 원) 를 써요. 자동이면 서버가 매일 받아 오는 환율, 직접 입력이면 어드민에 적은 값이에요.
//   스토어 영어 화면도 같은 값으로 금액을 보여 주기 때문에 화면 금액과 결제 금액이 같아요.
// - PAYPAL_SECRET 은 Supabase Secrets 에만 있어요 (코드 · GitHub 에 없음).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const LIVE_SECRET = Deno.env.get("PAYPAL_LIVE_SECRET") ?? "";
const SANDBOX_SECRET = Deno.env.get("PAYPAL_SECRET") ?? Deno.env.get("paypal") ?? Deno.env.get("PAYPAL") ?? "";
const ENV = (Deno.env.get("PAYPAL_ENV") ?? (LIVE_SECRET ? "live" : "sandbox")).toLowerCase() === "live" ? "live" : "sandbox";
const CLIENT_ID = ENV === "live"
  ? (Deno.env.get("PAYPAL_LIVE_CLIENT_ID") ?? "BAAMoqz_dMTva6-gWEWheQ31hbRUVGB80aAL4-T8E0h-f2-3_4indrLmXLHDPJwMczn2wKbclXhbMibC_k")
  : (Deno.env.get("PAYPAL_CLIENT_ID") ?? "AbrTM6PAYcByBPtB7hWIIImIO_P9N3NFFTGf2JGmUbyJ34JxvHmYsjrvOx2uPTJk7xsyf4x0nJa20uHb");
const SECRET = ENV === "live" ? LIVE_SECRET : SANDBOX_SECRET;
const API = ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
const CUR = "USD";
const PAYABLE = new Set(["deposit", "shipped"]);
const ORIGINS = new Set(["https://rif-studio.com", "https://www.rif-studio.com", "http://localhost:8765"]);
const cors = (o: string | null) => ({
  "Access-Control-Allow-Origin": o && ORIGINS.has(o) ? o : "https://rif-studio.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function token(): Promise<string> {
  const sec = SECRET;
  if (!sec) throw new Error("paypal not configured");
  const r = await fetch(API + "/v1/oauth2/token", {
    method: "POST",
    headers: { Authorization: "Basic " + btoa(CLIENT_ID + ":" + sec), "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error("paypal auth failed");
  return j.access_token;
}
const usd = (krw: number, rate: number) => (Math.ceil((krw / rate) * 100) / 100).toFixed(2);
// 지금 받아야 할 금액(원) — DB 함수 store_due 와 같은 규칙
const dueOf = (o: { status: string; deposit: number | null; total: number; paid_amount: number | null }) =>
  Math.max(0, o.status === "deposit" ? (Number(o.deposit) || 0) - (Number(o.paid_amount) || 0)
    : o.status === "shipped" ? (Number(o.total) || 0) - (Number(o.paid_amount) || 0) : 0);

// 주문번호 + 연락처(주문할 때 쓴 이메일 또는 디스코드 아이디)가 맞아야 해요
async function findOrder(no: string, contact: string) {
  const { data } = await sb.from("store_orders").select("id,no,email,discord,total,deposit,paid_amount,status,items,pp_order,pp_amount,pay_method").eq("no", String(no || "").trim()).maybeSingle();
  if (!data) return null;
  const c = String(contact || "").trim().toLowerCase();
  const okMail = !!data.email && String(data.email).toLowerCase() === c;
  const okDc = !!data.discord && String(data.discord).toLowerCase() === c.replace(/^@/, "");
  return c && (okMail || okDc) ? data : null;
}
// usd_rate = 지금 적용되는 환율 (자동 연동 값 또는 직접 입력 값). 못 읽으면 예전처럼 pp_rate, 그것도 없으면 1450
async function settings() {
  const { data } = await sb.from("store_settings").select("pp_on,pp_rate,usd_rate").eq("id", 1).maybeSingle();
  return { on: data?.pp_on !== false, rate: Number(data?.usd_rate) || Number(data?.pp_rate) || 1450 };
}

Deno.serve(async (req) => {
  const h = { ...cors(req.headers.get("origin")), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  try {
    const { action, no, email, id, redirect, msg } = await req.json();
    if (action === "log") { console.log("client-paypal", String(msg ?? "").slice(0, 500)); return out({ ok: true }); }
    const st = await settings();
    if (action === "config") return out({ on: st.on && !!SECRET, client: CLIENT_ID, env: ENV, currency: CUR, rate: st.rate });
    if (action === "ping") { await token(); return out({ ok: true, env: ENV }); }
    if (!st.on) return out({ error: "paypal off" }, 400);
    const o = await findOrder(no, email);
    if (!o) return out({ error: "order not found" }, 404);
    if (!PAYABLE.has(o.status)) return out({ error: o.status === "paid" || o.status === "done" ? "already paid" : o.status === "new" ? "not payable yet" : "order not payable" }, 400);
    const due = dueOf(o);
    const amount = usd(due, st.rate);
    if (due <= 0 || Number(amount) < 0.01) return out({ error: "nothing to pay" }, 400);
    const stage = o.status === "deposit" ? "deposit" : "balance";

    if (action === "quote") return out({ amount, currency: CUR, rate: st.rate, krw: due, stage });

    if (action === "create") {
      const tk = await token();
      const r = await fetch(API + "/v2/checkout/orders", {
        method: "POST",
        headers: { Authorization: "Bearer " + tk, "Content-Type": "application/json", "PayPal-Request-Id": "rif-" + o.id + "-" + stage + "-" + amount + (redirect ? "-r" : "") },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{ reference_id: o.no, custom_id: o.no, description: ("RIF STUDIO order " + o.no + (stage === "deposit" ? " (deposit)" : "")).slice(0, 127), amount: { currency_code: CUR, value: amount } }],
          application_context: { brand_name: "RIF STUDIO", shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW", ...(redirect ? { return_url: "https://rif-studio.com/store/?ppret=1", cancel_url: "https://rif-studio.com/store/?ppret=0" } : {}) },
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.id) return out({ error: "paypal create failed", detail: j?.name || j?.message }, 502);
      await sb.from("store_orders").update({ pp_order: j.id, pp_amount: amount, pp_currency: CUR, updated_at: new Date().toISOString() }).eq("id", o.id);
      const link = (j.links || []).find((l: { rel: string }) => l.rel === "approve" || l.rel === "payer-action")?.href;
      return out({ id: j.id, amount, currency: CUR, link, stage });
    }

    if (action === "capture") {
      if (!id || id !== o.pp_order) return out({ error: "order mismatch" }, 400);
      const tk = await token();
      const r = await fetch(API + "/v2/checkout/orders/" + encodeURIComponent(id) + "/capture", {
        method: "POST", headers: { Authorization: "Bearer " + tk, "Content-Type": "application/json", "PayPal-Request-Id": "cap-" + id },
      });
      const j = await r.json();
      const pu = j?.purchase_units?.[0], cap = pu?.payments?.captures?.[0];
      const ok = r.ok && j.status === "COMPLETED" && cap?.status === "COMPLETED" && cap?.amount?.currency_code === CUR &&
        Number(cap?.amount?.value) === Number(o.pp_amount) && (pu?.custom_id ?? cap?.custom_id ?? o.no) === o.no;
      if (!ok) return out({ error: "payment not completed", status: j?.status || j?.name }, 402);
      const now = new Date().toISOString();
      const paid = (Number(o.paid_amount) || 0) + due;
      const upd: Record<string, unknown> = { pay_method: "paypal", pp_capture: cap.id, paid_amount: paid, updated_at: now };
      if (stage === "deposit") { upd.status = "working"; upd.deposit_paid_at = now; } else { upd.status = "paid"; upd.paid_at = now; }
      await sb.from("store_orders").update(upd).eq("id", o.id).eq("status", o.status);
      await sb.from("store_payments").insert({ order_id: o.id, method: "paypal", provider: "paypal" + (ENV === "live" ? "" : "-sandbox"), status: "paid", amount: Number(cap.amount.value), currency: CUR, krw_amount: due, ref: cap.id, memo: stage === "deposit" ? "착수금" : "잔금", raw: { order: id, stage, payer: j?.payer?.payer_id ?? null, country: j?.payer?.address?.country_code ?? null }, created_by: "paypal" });
      return out({ ok: true, no: o.no, amount: o.pp_amount, currency: CUR, stage });
    }
    return out({ error: "bad action" }, 400);
  } catch (e) {
    const m = String((e as Error)?.message || e);
    return out({ error: m === "paypal not configured" || m === "paypal auth failed" ? m : "server error" }, m === "paypal not configured" ? 503 : 500);
  }
});
