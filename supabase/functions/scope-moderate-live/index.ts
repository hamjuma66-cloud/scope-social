import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return reply({ error: "Sign in to use Live." }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const admin = createClient(url, service);

  const { data: auth, error: authError } = await userClient.auth.getUser();
  if (authError || !auth.user) return reply({ error: "Your session is invalid." }, 401);

  try {
    const body = await req.json();
    const liveKey = String(body.liveKey || "").trim();
    const context = String(body.context || "live").slice(0, 40);
    const text = String(body.text || "").slice(0, 6000);
    const frames = Array.isArray(body.imageFrames) ? body.imageFrames.slice(0, 3) : [];
    const audioData = String(body.audioData || "");
    if (!liveKey || liveKey.length > 180 || /[\\/]/.test(liveKey)) return reply({ error: "Invalid Live session." }, 400);
    if (!["live", "duo-live"].includes(context)) return reply({ error: "Invalid Live moderation context." }, 400);
    if (!text && !frames.length && !audioData) return reply({ decision: "review", reason: "No media sample was available. Live remains held." });

    const { data: session, error: readError } = await admin
      .from("scope_live_sessions")
      .select("live_key,host_id,status,mode")
      .eq("live_key", liveKey)
      .eq("host_id", auth.user.id)
      .maybeSingle();
    if (readError || !session) return reply({ error: "This Live session does not belong to your account." }, 403);
    if (["ended", "under_review"].includes(String(session.status))) {
      return reply({ decision: "review", reason: "This Live session is already closed or held for review." }, 409);
    }

    let duel: any = null;
    let duelId = "";
    if (context === "duo-live") {
      const suffix = "-" + auth.user.id;
      if (!liveKey.startsWith("duo-") || !liveKey.endsWith(suffix)) {
        return reply({ error: "Invalid Duo Live session key." }, 400);
      }
      duelId = liveKey.slice(4, -suffix.length);
      const { data, error } = await admin.from("scope_live_duels")
        .select("id,host_id,guest_id,status,host_ready,guest_ready")
        .eq("id", duelId).maybeSingle();
      if (error || !data || ![data.host_id, data.guest_id].includes(auth.user.id)) {
        return reply({ error: "This Duo Live is not available to your account." }, 403);
      }
      if (data.status === "ended") return reply({ decision: "review", reason: "This Duo Live has ended." }, 409);
      duel = data;
    }

    const scanResponse = await fetch("https://scope-social.hamjuma66.workers.dev/api/moderation/scan", {
      method: "POST",
      headers: { Authorization: authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ context, text, imageFrames: frames, audioData }),
    });
    const scan = await scanResponse.json().catch(() => ({}));
    if (!scanResponse.ok) {
      await admin.from("scope_live_sessions").update({ status: "under_review", ended_at: new Date().toISOString() })
        .eq("live_key", liveKey).eq("host_id", auth.user.id);
      if (duelId) await admin.from("scope_live_duels").update({ status: "ended", updated_at: new Date().toISOString() }).eq("id", duelId);
      return reply({ error: scan.error || "AI moderation is unavailable. Live has been held." }, 503);
    }

    const decision = scan.decision === "allow" ? "allow" : scan.decision === "block" ? "block" : "review";
    if (decision !== "allow") {
      await admin.from("scope_live_sessions").update({ status: "under_review", ended_at: new Date().toISOString() })
        .eq("live_key", liveKey).eq("host_id", auth.user.id).in("status", ["pending_ai_scan", "live"]);
      if (duelId) await admin.from("scope_live_duels").update({ status: "ended", updated_at: new Date().toISOString() }).eq("id", duelId);
      return reply({ decision, reason: String(scan.reason || "Live content did not pass safety review.").slice(0, 500), categories: scan.categories || [] });
    }

    const sessionPatch: Record<string, unknown> = { status: "live" };
    if (session.status === "pending_ai_scan") sessionPatch.started_at = new Date().toISOString();
    const { error: publishError } = await admin.from("scope_live_sessions").update(sessionPatch)
      .eq("live_key", liveKey).eq("host_id", auth.user.id).in("status", ["pending_ai_scan", "live"]);
    if (publishError) return reply({ error: "The AI check passed, but the Live publication gate could not be updated." }, 503);

    let duelStatus = "";
    if (duel) {
      const readyPatch = auth.user.id === duel.host_id ? { host_ready: true } : { guest_ready: true };
      const { error: readyError } = await admin.from("scope_live_duels")
        .update({ ...readyPatch, updated_at: new Date().toISOString() }).eq("id", duelId);
      if (readyError) return reply({ error: "Duo safety passed, but participant readiness could not be saved." }, 503);
      const { data: latest, error: duelReadError } = await admin.from("scope_live_duels")
        .select("host_ready,guest_ready,status").eq("id", duelId).maybeSingle();
      if (duelReadError || !latest) return reply({ error: "Could not verify both Duo participants." }, 503);
      if (latest.status === "ended") return reply({ decision: "review", reason: "This Duo Live has ended." }, 409);
      if (latest.host_ready && latest.guest_ready) {
        const { error } = await admin.from("scope_live_duels")
          .update({ status: "live", updated_at: new Date().toISOString() }).eq("id", duelId);
        if (error) return reply({ error: "Both safety checks passed, but Duo Live could not be opened." }, 503);
        duelStatus = "live";
      } else {
        duelStatus = "waiting_for_other_participant";
      }
    }

    return reply({
      decision: "allow",
      reason: String(scan.reason || "").slice(0, 500),
      categories: Array.isArray(scan.categories) ? scan.categories : [],
      scannedFrames: frames.length,
      scannedAudio: Boolean(audioData),
      scannedText: Boolean(text),
      duelStatus,
    });
  } catch (error) {
    console.error("SCOPE Live moderation failed:", error);
    return reply({ error: "Live safety scanning failed. The stream must remain held." }, 503);
  }
});