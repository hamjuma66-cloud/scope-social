import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemToBytes(pem: string): Uint8Array {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "").replace(/\s/g, "");
  const binary = atob(body);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function googleAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
  project_id: string;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })));
  const unsigned = header + "." + claim;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(serviceAccount.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned),
  ));
  const assertion = unsigned + "." + base64Url(signature);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) throw new Error("Google OAuth token request failed");
  const data = await response.json();
  return data.access_token as string;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) return json({ error: "Push service is not configured" }, 503);

    // Read the webhook secret from Vault through a service-role-only RPC.
    const secretResponse = await fetch(supabaseUrl + "/rest/v1/rpc/scope_get_push_webhook_secret", {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: "Bearer " + serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    if (!secretResponse.ok) return json({ error: "Push webhook authentication is not configured" }, 503);
    const expectedSecret = await secretResponse.json() as string;
    if (!expectedSecret || request.headers.get("x-scope-webhook-secret") !== expectedSecret) {
      return json({ error: "Unauthorized webhook" }, 401);
    }

    const serviceAccountRaw = Deno.env.get("FIREBASE_SERVICE_ACCOUNT_JSON");
    if (!serviceAccountRaw) return json({ error: "Firebase service account is not configured" }, 503);
    const serviceAccount = JSON.parse(serviceAccountRaw);
    const payload = await request.json();
    const record = payload.record ?? payload;
    const recipientId = record.recipient_id;
    if (!recipientId || !record.title) return json({ error: "Missing notification recipient or title" }, 400);

    const preferencesResponse = await fetch(
      supabaseUrl + "/rest/v1/scope_notification_preferences?user_id=eq." +
        encodeURIComponent(recipientId) + "&select=push_enabled,message_notifications,comment_notifications,reply_notifications,mention_notifications,reaction_notifications,opportunity_notifications,announcement_notifications",
      { headers: { apikey: serviceRoleKey, Authorization: "Bearer " + serviceRoleKey } },
    );
    if (!preferencesResponse.ok) throw new Error("Unable to retrieve notification preferences");
    const preferenceRows = await preferencesResponse.json() as Array<Record<string, boolean>>;
    const preferences = preferenceRows[0];
    if (preferences?.push_enabled === false) return json({ sent: 0, message: "Push notifications disabled by member" });

    const eventType = String(record.event_type ?? record.type ?? "").toLowerCase();
    const preferenceForEvent: Record<string, string> = {
      message: "message_notifications",
      new_message: "message_notifications",
      comment: "comment_notifications",
      new_comment: "comment_notifications",
      reply: "reply_notifications",
      comment_reply: "reply_notifications",
      mention: "mention_notifications",
      reaction: "reaction_notifications",
      opportunity: "opportunity_notifications",
      new_opportunity: "opportunity_notifications",
      announcement: "announcement_notifications",
    };
    const preferenceKey = preferenceForEvent[eventType];
    if (preferenceKey && preferences?.[preferenceKey] === false) {
      return json({ sent: 0, message: "This notification category is disabled by member" });
    }

    if ((eventType === "message" || eventType === "new_message") && record.actor_id) {
      const muteResponse = await fetch(
        supabaseUrl + "/rest/v1/scope_user_safety_controls?user_id=eq." +
          encodeURIComponent(recipientId) + "&target_user_id=eq." +
          encodeURIComponent(record.actor_id) + "&control_type=eq.mute&select=id",
        { headers: { apikey: serviceRoleKey, Authorization: "Bearer " + serviceRoleKey } },
      );
      if (!muteResponse.ok) throw new Error("Unable to check conversation mute settings");
      const muteRows = await muteResponse.json();
      if (muteRows.length > 0) return json({ sent: 0, message: "Conversation is muted by member" });
    }

    const tokensResponse = await fetch(
      supabaseUrl + "/rest/v1/scope_mobile_push_tokens?user_id=eq." +
        encodeURIComponent(recipientId) + "&is_active=eq.true&select=fcm_token",
      { headers: { apikey: serviceRoleKey, Authorization: "Bearer " + serviceRoleKey } },
    );
    if (!tokensResponse.ok) throw new Error("Unable to retrieve device tokens");
    const tokens = await tokensResponse.json() as Array<{ fcm_token: string }>;
    if (tokens.length === 0) return json({ sent: 0, message: "No active Android devices" });

    const accessToken = await googleAccessToken(serviceAccount);
    const results = await Promise.all(tokens.map(async ({ fcm_token }) => {
      const response = await fetch(
        "https://fcm.googleapis.com/v1/projects/" + serviceAccount.project_id + "/messages:send",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + accessToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: {
              token: fcm_token,
              notification: {
                title: record.title,
                body: record.message ?? "You have a new SCOPE update.",
              },
              android: {
                priority: "HIGH",
                notification: { channel_id: "scope_updates", sound: "default" },
              },
              data: {
                notification_id: String(record.id ?? ""),
                event_type: eventType || "activity",
                actor_id: String(record.actor_id ?? ""),
                target_type: String(record.target_type ?? ""),
                target_id: String(record.target_id ?? ""),
                action_url: String(record.action_url ?? record.link ?? ""),
              },
            },
          }),
        },
      );
      return { success: response.ok, status: response.status };
    }));

    return json({ sent: results.filter((result) => result.success).length, results });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Push delivery failed" }, 500);
  }
});
