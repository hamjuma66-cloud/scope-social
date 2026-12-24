import { createClient } from "npm:@supabase/supabase-js@2";

const WORKER_SCAN_URL = "https://scope-social.hamjuma66.workers.dev/api/moderation/scan";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store"
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function readKeyMap(name: string): Record<string, string> {
  try { return JSON.parse(Deno.env.get(name) || "{}"); } catch { return {}; }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    const authorization = req.headers.get("Authorization") || "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Sign in to submit content for moderation." }, 401);
    const url = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || readKeyMap("SUPABASE_PUBLISHABLE_KEYS").default || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || readKeyMap("SUPABASE_SECRET_KEYS").default || "";
    if (!url || !anonKey || !serviceKey) return json({ error: "Moderation service credentials are not configured." }, 503);

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: authError } = await userClient.auth.getUser(token);
    const user = userData?.user;
    if (authError || !user) return json({ error: "Your session is invalid or expired." }, 401);

    const body = await req.json().catch(() => ({})) as { contentType?: string; contentId?: string; context?: string; text?: string; imageFrames?: string[]; audioData?: string; forceReview?: boolean };
    const contentType = String(body.contentType || "");
    const contentId = String(body.contentId || "").trim().slice(0, 200);
    if (!["post", "comment", "blog", "live", "profile"].includes(contentType) || !contentId) return json({ error: "Invalid content type or content ID." }, 400);
    const text = typeof body.text === "string" ? body.text.trim().slice(0, 6000) : "";
    const imageFrames = Array.isArray(body.imageFrames) ? body.imageFrames.slice(0, 3) : [];
    const audioData = typeof body.audioData === "string" ? body.audioData : "";
    if (audioData && (!/^data:audio\/(webm|ogg|mpeg|mp4|wav);base64,/i.test(audioData) || audioData.length > 2_800_000)) return json({ error: "Audio sample must be a short, compressed audio clip." }, 400);
    if (!text && !imageFrames.length && !audioData && !body.forceReview) return json({ error: "There is no text or media to scan." }, 400);
    if (imageFrames.some(frame => typeof frame !== "string" || !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(frame) || frame.length > 2_800_000)) return json({ error: "Media frames must be compressed JPEG, PNG or WebP images." }, 400);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let owned = false;
    if (contentType === "post") {
      const { data } = await admin.from("posts").select("id,user_id,page_id").eq("id", contentId).maybeSingle();
      owned = Boolean(data && data.user_id === user.id);
      if (owned && data?.page_id) { const { data: page } = await admin.from("scope_pages").select("id").eq("id", data.page_id).eq("owner_id", user.id).maybeSingle(); owned = Boolean(page); }
    } else if (contentType === "comment") {
      const { data } = await admin.from("post_comments").select("id,user_id,page_id").eq("id", contentId).maybeSingle();
      owned = Boolean(data && data.user_id === user.id);
      if (owned && data?.page_id) {
        const { data: page } = await admin.from("scope_pages").select("id").eq("id", data.page_id).eq("owner_id", user.id).eq("is_official", true).eq("username", "scope").maybeSingle();
        owned = Boolean(page);
      }
    } else if (contentType === "blog") {
      const { data } = await admin.from("scope_blog_posts").select("id,author_id").eq("id", contentId).maybeSingle(); owned = Boolean(data && data.author_id === user.id);
    } else if (contentType === "live") {
      const { data } = await admin.from("scope_live_sessions").select("id,host_id").eq("live_key", contentId).maybeSingle(); owned = Boolean(data && data.host_id === user.id);
    } else if (contentType === "profile") owned = contentId === user.id;
    if (!owned) return json({ error: "You can only moderate content belonging to your account." }, 403);

    let decision: "allow" | "block" | "review" = "review", reason = "AI moderation did not return a clear decision.", categories: string[] = [];
    try {
      if (body.forceReview) {
        decision = "review";
        reason = "This media type does not yet have a reliable automated scanner and is held for human review.";
      } else {
      const scan = await fetch(WORKER_SCAN_URL, { method: "POST", headers: { Authorization: authorization, "Content-Type": "application/json" }, body: JSON.stringify({ context: body.context || contentType, text, imageFrames, audioData }) });
      const result = await scan.json().catch(() => ({})) as { decision?: string; reason?: string; categories?: string[] };
      decision = scan.ok && result.decision === "allow" ? "allow" : scan.ok && result.decision === "block" ? "block" : "review";
      reason = String(result.reason || result.error || reason).slice(0, 500);
      categories = Array.isArray(result.categories) ? result.categories.slice(0, 8).map(x => String(x).slice(0, 40)) : [];
      }
    } catch (error) {
      reason = "AI moderation is temporarily unavailable; content is held for human review.";
      console.error("SCOPE moderation worker call failed:", error instanceof Error ? error.message : String(error));
    }

    const { data: existingQueue } = await admin.from("scope_moderation_review_queue").select("report_count").eq("content_type", contentType).eq("content_id", contentId).maybeSingle();
    if (decision === "allow" && Number(existingQueue?.report_count || 0) >= 3) {
      decision = "review";
      reason = "This item has reached the three-report threshold and must be reviewed by the SCOPE Owner Centre.";
    }
    const held = decision !== "allow";
    let updateError: unknown = null;
    if (contentType === "post") updateError = (await admin.from("posts").update({ moderation_status: held ? "under_review" : "visible" }).eq("id", contentId).eq("user_id", user.id)).error;
    else if (contentType === "comment") updateError = (await admin.from("post_comments").update({ moderation_status: held ? "under_review" : "visible" }).eq("id", contentId).eq("user_id", user.id)).error;
    else if (contentType === "blog") updateError = (await admin.from("scope_blog_posts").update({ moderation_status: held ? "under_review" : "visible" }).eq("id", contentId).eq("author_id", user.id)).error;
    else if (contentType === "live") {
      updateError = (await admin.from("scope_live_sessions").update({ status: held ? "under_review" : "live" }).eq("live_key", contentId).eq("host_id", user.id)).error;
      if (held && contentId.startsWith("duo-")) {
        const duelId = contentId.slice(4, 40);
        await admin.from("scope_live_duels").update({ status: "ended", updated_at: new Date().toISOString() }).eq("id", duelId);
      }
    }
    else if (contentType === "profile") updateError = (await admin.from("profiles").update({ is_temporarily_hidden: held }).eq("id", user.id)).error;
    if (updateError) return json({ error: "The moderation result could not be saved. Content remains held." }, 500);

    if (held) {
      await admin.from("scope_moderation_review_queue").upsert({ content_type: contentType, content_id: contentId, report_count: Number(existingQueue?.report_count || 0), status: "pending", updated_at: new Date().toISOString() }, { onConflict: "content_type,content_id" });
    } else {
      await admin.from("scope_moderation_review_queue").update({ status: "approved", updated_at: new Date().toISOString() }).eq("content_type", contentType).eq("content_id", contentId);
    }
    return json({ decision, reason, categories, heldForReview: held });
  } catch (error) {
    console.error("SCOPE moderation function error:", error instanceof Error ? error.message : String(error));
    return json({ error: "Moderation could not be completed. Content remains hidden for review." }, 500);
  }
});
