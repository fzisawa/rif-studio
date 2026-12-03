import { createClient } from "npm:@supabase/supabase-js@2";

const GIF = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));
const H = { "Content-Type": "image/gif", "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0", "Content-Length": String(GIF.length) };

// 읽음 표시: 처음 읽은 시각만 한 번 기록해요 (이미 읽은 메일은 DB를 건드리지 않아요)
Deno.serve(async (req) => {
  try {
    const t = new URL(req.url).searchParams.get("t") || "";
    if (/^[0-9a-f-]{36}$/i.test(t)) {
      const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      // 발송 직후 15초 안의 요청은 메일 서버의 자동 검사로 보고 무시
      const after = new Date(Date.now() - 15000).toISOString();
      await sb.from("mail_outbox").update({ opened_at: new Date().toISOString(), open_count: 1 }).eq("token", t).is("opened_at", null).lt("created_at", after);
    }
  } catch (e) { console.error(e); }
  return new Response(GIF, { status: 200, headers: H });
});
