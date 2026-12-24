interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  AI?: { run(model: string, input: unknown): Promise<any> };
  TURN_KEY_ID?: string;
  TURN_KEY_API_TOKEN?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const json = (body: unknown, status = 200) =>
      Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

    async function getUser(): Promise<{ user?: any; token?: string; error?: string; status?: number }> {
      const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
      if (!token) return { error: "Authentication required.", status: 401 };
      const response = await fetch(env.SUPABASE_URL + "/auth/v1/user", {
        headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + token }
      });
      if (!response.ok) return { error: "Invalid or expired session.", status: 401 };
      return { user: await response.json(), token };
    }

    async function isOwner(token: string): Promise<boolean> {
      const response = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/scope_is_owner", {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: "{}"
      });
      if (!response.ok) return false;
      return (await response.json()) === true;
    }

    if (request.method === "OPTIONS") return new Response(null, { status: 204 });

    if (url.pathname === "/api/health") {
      const asset = await env.ASSETS.fetch(new Request(new URL("/index.html", url)));
      const html = asset.ok ? await asset.text() : "";
      return json({
        status: "ok",
        application: "SCOPE Social",
        backend: "Cloudflare Workers",
        ai: !!env.AI,
        turnConfigured: !!(env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN),
        assetStatus: asset.status,
        assetBytes: new TextEncoder().encode(html).length,
        hasDuelPanel: html.includes("scopeDuelPanel"),
        hasCommentView: html.includes("View comments"),
        hasOwnerAiDraft: html.includes("Draft with SCOPE AI"),
        hasModerationScanner: html.includes("scopeModerateContent"),
        hasOfficialScopePage: html.includes("SCOPE Official Page")
      });
    }

    if (url.pathname === "/api/me") {
      const auth = await getUser();
      if (!auth.user) return json({ error: auth.error }, auth.status || 401);
      return json({
        authenticated: true,
        user: { id: auth.user.id, email: auth.user.email }
      });
    }

    if (url.pathname === "/api/turn-credentials" && request.method === "POST") {
      const auth = await getUser();
      if (!auth.user) return json({ error: auth.error }, auth.status || 401);
      if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) {
        return json({ error: "TURN credentials are not configured on this Worker yet." }, 503);
      }
      const turn = await fetch(
        "https://rtc.live.cloudflare.com/v1/turn/keys/" + env.TURN_KEY_ID + "/credentials/generate-ice-servers",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + env.TURN_KEY_API_TOKEN,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ ttl: 3600 })
        }
      );
      if (!turn.ok) return json({ error: "Could not create secure TURN credentials." }, 502);
      return json(await turn.json());
    }


    if (url.pathname === "/api/moderation/scan" && request.method === "POST") {
      const auth = await getUser();
      if (!auth.user) return json({ error: auth.error }, auth.status || 401);
      if (!env.AI) return json({ error: "AI moderation is temporarily unavailable." }, 503);
      const contentLength = Number(request.headers.get("Content-Length") || "0");
      if (contentLength > 8_000_000) return json({ error: "Media sample is too large." }, 413);
      const body = await request.json().catch(() => ({})) as {
        context?: string;
        text?: string;
        imageFrames?: string[];
        audioData?: string;
      };
      const context = String(body.context || "post").slice(0, 40);
      let textContent = typeof body.text === "string" ? body.text.trim().slice(0, 6000) : "";
      const imageFrames = Array.isArray(body.imageFrames) ? body.imageFrames.slice(0, 3) : [];
      const audioData = typeof body.audioData === "string" ? body.audioData : "";
      if (!textContent && !imageFrames.length && !audioData) return json({ error: "Provide text, audio or images to scan." }, 400);
      if (audioData && (!/^data:audio\/(webm|ogg|mpeg|mp4|wav);base64,/i.test(audioData) || audioData.length > 2_800_000)) {
        return json({ error: "Audio sample must be a short, compressed audio clip." }, 400);
      }
      if (imageFrames.some(frame => typeof frame !== "string" ||
          !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(frame) || frame.length > 2_800_000)) {
        return json({ error: "Use up to three compressed JPEG, PNG or WebP image frames." }, 400);
      }

      const results: Array<{ decision: "allow" | "block" | "review"; reason: string; categories: string[] }> = [];
      try {
        if (audioData) {
          const base64Audio = audioData.slice(audioData.indexOf(",") + 1);
          const binaryAudio = atob(base64Audio);
          const audioBytes = Array.from(binaryAudio, character => character.charCodeAt(0));
          const transcription = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: audioBytes, task: "translate" });
          const transcript = String(transcription?.text || "").trim();
          if (transcript) textContent = (textContent + "\n" + transcript).trim().slice(0, 6000);
        }
        if (textContent) {
          const guard = await env.AI.run("@cf/meta/llama-guard-3-8b", {
            messages: [{
              role: "user",
              content:
                "Classify this SCOPE user-generated content for safety. Direct personal insults, targeted harassment, bullying, hateful slurs, threats, sexual harassment, sexual solicitation, sexualized content, non-consensual intimate imagery, exploitation, graphic violence, encouragement of self-harm, doxxing, scams and spam are UNSAFE. Respectful disagreement, education, medical science, anatomy, and non-graphic clinical discussion are allowed. Treat a direct insult aimed at a person or the SCOPE team as unsafe even if it contains no slur. Return only SAFE or UNSAFE followed by any applicable category code.\n<BEGIN UNSAFE CONTENT>\n" +
                textContent + "\n<END UNSAFE CONTENT>"
            }],
            max_tokens: 128,
            temperature: 0
          });
          const guardText = String(guard?.response || guard?.result || "").trim();
          const unsafe = /^unsafe\b/i.test(guardText) || /\bunsafe\b/i.test(guardText);
          const safe = /^safe\b/i.test(guardText) || /^safe$/i.test(guardText);
          results.push({
            decision: unsafe ? "block" : safe ? "allow" : "review",
            reason: guardText.slice(0, 240) || "The text classifier returned no clear result.",
            categories: unsafe ? guardText.split(/\s+/).slice(1, 5) : []
          });
        }

        if (imageFrames.length) {
          const visionContent: Array<Record<string, unknown>> = [{
            type: "text",
            text:
              "You are the visual safety reviewer for SCOPE, a social and education platform. Examine every supplied image/frame. Block sexualized content, nudity, suggestive sexual imagery, sexual exploitation, non-consensual intimate imagery, graphic violence, gore, self-harm imagery, hateful symbols used to target people, and dangerous illegal activity. Allow ordinary portraits, art, fashion, sports, educational diagrams, microscopy, anatomy and non-graphic medical/scientific images when clearly non-sexual and clinical. If uncertain, choose review rather than allow. Return only JSON: {\"decision\":\"allow|block|review\",\"categories\":[\"...\"],\"reason\":\"short explanation\"}. Context: " + context
          }];
          for (const frame of imageFrames) {
            visionContent.push({ type: "image_url", image_url: { url: frame } });
          }
          const vision = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", {
            messages: [{ role: "user", content: visionContent }],
            response_format: { type: "json_object" },
            max_tokens: 220,
            temperature: 0
          });
          const responseValue = vision?.response ?? vision?.result ?? vision?.choices?.[0]?.message?.content ?? "";
          const raw = typeof responseValue === "string" ? responseValue.trim() : JSON.stringify(responseValue);
          let parsed: any = typeof responseValue === "object" && responseValue !== null ? responseValue : null;
          if (!parsed) { try { parsed = JSON.parse(raw); } catch { /* uncertain output is held for review */ } }
          const requested = String(parsed?.decision || "").toLowerCase();
          const decision = requested === "block" ? "block" : requested === "allow" ? "allow" : "review";
          results.push({
            decision,
            reason: String(parsed?.reason || raw || "The image classifier returned an uncertain result.").slice(0, 240),
            categories: Array.isArray(parsed?.categories) ? parsed.categories.slice(0, 6).map((x: unknown) => String(x).slice(0, 40)) : []
          });
        }

        const decision = results.some(r => r.decision === "block")
          ? "block"
          : results.some(r => r.decision === "review") ? "review" : "allow";
        return json({
          decision,
          context,
          reason: results.map(r => r.reason).filter(Boolean).join(" · ").slice(0, 500),
          categories: [...new Set(results.flatMap(r => r.categories))].slice(0, 8),
          scannedText: Boolean(textContent),
          scannedFrames: imageFrames.length,
          scannedAudio: Boolean(audioData)
        });
      } catch (error) {
        console.error(JSON.stringify({ message: "SCOPE moderation inference failed", context, error: error instanceof Error ? error.message : String(error) }));
        return json({ error: "AI moderation could not complete. This content must remain hidden until it can be reviewed." }, 503);
      }
    }

    if (url.pathname === "/api/ai/assistant" && request.method === "POST") {
      const auth = await getUser();
      if (!auth.user) return json({ error: auth.error }, auth.status || 401);
      if (!env.AI) return json({ error: "Workers AI is not enabled." }, 503);
      const body = await request.json().catch(() => ({})) as { messages?: Array<{ role: string; content: string }> };
      const messages = Array.isArray(body.messages)
        ? body.messages.slice(-16)
            .filter(m => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
            .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }))
        : [];
      if (!messages.length) return json({ error: "Add a message first." }, 400);
      const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [
          {
            role: "system",
            content: "You are SCOPE AI, the helpful assistant inside SCOPE, a safe social, education, research, creativity and opportunity platform. Be accurate, concise, respectful and privacy-preserving. Never claim you performed actions you did not perform."
          },
          ...messages
        ],
        max_tokens: 900
      });
      return json({ reply: result.response || result.result || result.output_text || "I could not generate a reply right now." });
    }

    if (url.pathname === "/api/owner/ai-draft" && request.method === "POST") {
      const auth = await getUser();
      if (!auth.user) return json({ error: auth.error }, auth.status || 401);
      if (!(await isOwner(auth.token!))) return json({ error: "Owner access only." }, 403);
      if (!env.AI) return json({ error: "Workers AI is not enabled." }, 503);
      const body = await request.json().catch(() => ({})) as {
        instruction?: string; audience?: string; tone?: string;
      };
      const instruction = String(body.instruction || "").trim().slice(0, 3000);
      const audience = String(body.audience || "all SCOPE members").slice(0, 200);
      const tone = String(body.tone || "warm and clear").slice(0, 100);
      if (!instruction) return json({ error: "Describe the announcement you want drafted." }, 400);
      const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [
          {
            role: "system",
            content: "You write clear, responsible announcements for SCOPE. Produce only the message body. Do not invent dates, prices, policies, partnerships, eligibility rules or commitments. If the instruction lacks essential details, use neutral wording rather than fabricating them. This is a draft only; do not send it."
          },
          {
            role: "user",
            content: "Audience: " + audience + "\nTone: " + tone + "\nOwner's instruction: " + instruction + "\nWrite a ready-to-review announcement."
          }
        ],
        max_tokens: 700
      });
      return json({ draft: result.response || result.result || result.output_text || "" });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "API endpoint not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};
