// HAECHU：應援棒「AI 做 3D」（Supabase Edge Function：stick3d）
// 把設計圖正面送去 Hugging Face 的 TRELLIS.2（微軟，MIT 授權）排隊，再把排隊號碼交給手機自己等結果
// 需要的 Secret：HF_TOKEN（Hugging Face 的金鑰，權限選 Read 就好）。金鑰只在這裡用，不會傳到手機
// 只有登入中的藝人、管理員能用；部署時「Verify JWT」保持打開
import { createClient } from "jsr:@supabase/supabase-js@2";

const BASE = Deno.env.get("TRELLIS_URL") || "https://microsoft-trellis-2.hf.space";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function caller(req: Request): Promise<string> {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data } = await db.auth.getUser(jwt);
  if (!data?.user) return "";
  const { data: p } = await db.from("profiles").select("role,member").eq("id", data.user.id).maybeSingle();
  return p && (p.role === "admin" || p.role === "artist" || p.member) ? data.user.id : "";
}

// 等某一件排隊的事做完（只用在一開始「開房間」那一步，幾秒就好）
async function waitDone(session: string, event: string, H: HeadersInit) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 25_000);
  try {
    const r = await fetch(`${BASE}/gradio_api/queue/data?session_hash=${session}`, { headers: H, signal: ac.signal });
    const rd = r.body!.pipeThrough(new TextDecoderStream()).getReader(); let buf = "";
    while (true) {
      const { value, done } = await rd.read(); if (done) return;
      buf += value; const parts = buf.split("\n\n"); buf = parts.pop() || "";
      for (const p of parts) {
        const line = p.split("\n").find((l) => l.startsWith("data:")); if (!line) continue;
        const m = JSON.parse(line.slice(5)); if (m.event_id === event && m.msg === "process_completed") { ac.abort(); return; }
      }
    }
  } catch (_) { /* 逾時或中斷都當作做完，後面真的有問題會在做模型那一步報錯 */ } finally { clearTimeout(tm); }
}

export async function handle(req: Request, who = caller): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const tok = Deno.env.get("HF_TOKEN") || "";
  const b = await req.json().catch(() => ({}));
  if (!await who(req)) return out({ error: "not_allowed" }, 403);
  if (b.a === "ping") return out({ ok: !!tok });
  if (!tok) return out({ error: "no_token" }, 503);
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.img || ""));
  if (!m || m[2].length > 6_000_000) return out({ error: "bad_image" }, 400);

  const H = { "X-HF-Authorization": "Bearer " + tok };
  try {
    const cfg = await (await fetch(`${BASE}/config`, { headers: H })).json();
    const fn = (n: string) => { const d = (cfg.dependencies || []).find((x: { api_name?: string }) => x.api_name === n); if (!d) throw new Error("api_changed"); return d.id as number; };
    const gen = fn("generate_glb"), start = (cfg.dependencies || []).find((x: { api_name?: string }) => x.api_name === "start_session");
    const session = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    const join = async (fn_index: number, data: unknown[]) => {
      const r = await fetch(`${BASE}/gradio_api/queue/join`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ data, fn_index, session_hash: session, event_data: null, trigger_id: null }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.event_id) throw new Error(String(j.detail || j.error || "join " + r.status)); return j.event_id as string;
    };
    if (start) await waitDone(session, await join(start.id, []), H);

    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)), fd = new FormData();
    fd.append("files", new Blob([bin], { type: "image/" + m[1] }), "stick." + (m[1] === "png" ? "png" : "jpg"));
    const up = await (await fetch(`${BASE}/gradio_api/upload`, { method: "POST", headers: H, body: fd })).json();
    if (!Array.isArray(up) || !up[0]) throw new Error("upload");
    const img = { path: up[0], meta: { _type: "gradio.FileData" }, orig_name: "stick.png", mime_type: "image/" + m[1] };
    // 圖、種子、解析度、形狀兩階段、材質一階段、面數、貼圖大小（照它的預設，面數和貼圖用小一點的，傳得快）
    const event = await join(gen, [img, Math.floor(Math.random() * 2147483647), "1024", 7.5, 0.7, 12, 5, 7.5, 0.5, 12, 3, 1, 0, 12, 3, 150000, 2048]);
    return out({ ok: true, base: BASE + "/gradio_api", session, event });
  } catch (e) {
    return out({ error: String((e as Error).message || e).slice(0, 200) }, 502);
  }
}
if (import.meta.main) Deno.serve((r) => handle(r));
