import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import webpush from "npm:web-push@3.6.7";

const PUBLIC_KEY = "BMJu86FS8Cyk62Bw_lcwA2laefbq4adEX_T4fnUWyEojid3Pl2cKQyxuPtgXayo3rFMg9qg9QvR4_3LYIKUyBzk";
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), {
  status, headers: { "Content-Type": "application/json" },
});

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) return json({ error: "Push service is not configured" }, 503);
    const headers = { apikey: serviceRoleKey, Authorization: "Bearer " + serviceRoleKey, "Content-Type": "application/json" };
    const rpc = async (name: string) => {
      const response = await fetch(supabaseUrl + "/rest/v1/rpc/" + name, { method: "POST", headers, body: "{}" });
      if (!response.ok) throw new Error("Secure push configuration could not be read");
      return await response.json();
    };
    const expectedSecret = await rpc("scope_get_push_webhook_secret");
    if (!expectedSecret || request.headers.get("x-scope-webhook-secret") !== expectedSecret) {
      return json({ error: "Unauthorized webhook" }, 401);
    }
    const privateKey = await rpc("scope_get_web_push_vapid_private_key");
    if (!privateKey) return json({ error: "Web Push signing key is not configured" }, 503);

    const payload = await request.json();
    const record = payload.record ?? payload;
    const recipientId = record.recipient_id;
    if (!recipientId || !record.title) return json({ error: "Missing notification recipient or title" }, 400);

    const getRows = async (path: string) => {
      const response = await fetch(supabaseUrl + "/rest/v1/" + path, { headers });
      if (!response.ok) throw new Error("Notification delivery data could not be read");
      return await response.json();
    };
    const [accountSettings, preferences, subscriptions] = await Promise.all([
      getRows("scope_account_settings?user_id=eq." + encodeURIComponent(recipientId) + "&select=push_notifications"),
      getRows("scope_notification_preferences?user_id=eq." + encodeURIComponent(recipientId) + "&select=push_enabled,message_notifications,comment_notifications,reply_notifications,mention_notifications,reaction_notifications,opportunity_notifications,announcement_notifications"),
      getRows("scope_push_subscriptions?user_id=eq." + encodeURIComponent(recipientId) + "&is_active=eq.true&select=id,endpoint,p256dh_key,auth_key"),
    ]);
    if (accountSettings[0]?.push_notifications === false || preferences[0]?.push_enabled === false) {
      return json({ sent: 0, message: "Background notifications are disabled by the member" });
    }
    if (!subscriptions.length) return json({ sent: 0, message: "No active web push subscriptions" });

    const eventType = String(record.type ?? record.event_type ?? "").toLowerCase();
    const categoryMap: Record<string, string> = {
      message: "message_notifications", new_message: "message_notifications",
      comment: "comment_notifications", new_comment: "comment_notifications",
      reply: "reply_notifications", comment_reply: "reply_notifications",
      mention: "mention_notifications", reaction: "reaction_notifications",
      opportunity: "opportunity_notifications", new_opportunity: "opportunity_notifications",
      announcement: "announcement_notifications", founder_announcement: "announcement_notifications",
    };
    const category = categoryMap[eventType];
    if (category && preferences[0]?.[category] === false) {
      return json({ sent: 0, message: "This notification category is disabled" });
    }

    webpush.setVapidDetails("https://scope-social.hamjuma66.workers.dev", PUBLIC_KEY, privateKey);
    const link = typeof record.link === "string" && record.link.startsWith("/") ? record.link : "/";
    const message = {
      title: String(record.title).slice(0, 120),
      body: String(record.message ?? "You have a new SCOPE update.").slice(0, 240),
      icon: "/launchericon-192x192.png",
      badge: "/launchericon-192x192.png",
      tag: String(record.id ?? "scope-" + eventType),
      url: link,
    };
    const results = await Promise.all(subscriptions.map(async (sub: any) => {
      try {
        await webpush.sendNotification({
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh_key, auth: sub.auth_key },
        }, JSON.stringify(message), { TTL: 3600, urgency: "high" });
        return { success: true };
      } catch (error) {
        const status = Number((error as any)?.statusCode ?? 0);
        if (status === 404 || status === 410) {
          await fetch(supabaseUrl + "/rest/v1/scope_push_subscriptions?id=eq." + encodeURIComponent(sub.id), {
            method: "PATCH", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify({ is_active: false, updated_at: new Date().toISOString() }),
          });
        }
        return { success: false, status };
      }
    }));
    return json({ sent: results.filter((result) => result.success).length, attempted: results.length, results });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Web Push delivery failed" }, 500);
  }
});
