export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const requestOrigin = request.headers.get("Origin") || "";
        const allowedOrigins = new Set([
            "https://localhost",
            "capacitor://localhost",
            "http://localhost",
            "https://scope-social.hamjuma66.workers.dev"
        ]);
        const corsHeaders = {
            "Vary": "Origin",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Authorization, Content-Type, apikey, x-client-info",
            "Access-Control-Max-Age": "86400"
        };
        if (allowedOrigins.has(requestOrigin))
            corsHeaders["Access-Control-Allow-Origin"] = requestOrigin;
        const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", ...corsHeaders } });
        async function getUser() {
            const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
            if (!token)
                return { error: "Authentication required.", status: 401 };
            const backends = [
                { url: env.SUPABASE_URL, key: env.SUPABASE_ANON_KEY },
                ...(env.SUPABASE_SECOND_URL && env.SUPABASE_SECOND_PUBLISHABLE_KEY
                    ? [{ url: env.SUPABASE_SECOND_URL, key: env.SUPABASE_SECOND_PUBLISHABLE_KEY }]
                    : [])
            ];
            let lastStatus = 401;
            for (const backend of backends) {
                try {
                    const response = await fetch(backend.url + "/auth/v1/user", {
                        headers: { apikey: backend.key, Authorization: "Bearer " + token }
                    });
                    if (response.ok) {
                        return {
                            user: await response.json(),
                            token,
                            supabaseUrl: backend.url,
                            anonKey: backend.key
                        };
                    }
                    lastStatus = response.status;
                }
                catch {
                    lastStatus = 503;
                }
            }
            return { error: "Invalid or expired session.", status: lastStatus === 402 ? 503 : 401 };
        }
        async function isOwner(auth) {
            if (!auth.token || !auth.supabaseUrl || !auth.anonKey)
                return false;
            const response = await fetch(auth.supabaseUrl + "/rest/v1/rpc/scope_is_owner", {
                method: "POST",
                headers: {
                    apikey: auth.anonKey,
                    Authorization: "Bearer " + auth.token,
                    "Content-Type": "application/json"
                },
                body: "{}"
            });
            if (!response.ok)
                return false;
            return (await response.json()) === true;
        }
        async function checkAiPromptSafety(prompt) {
            const guard = await env.AI.run("@cf/meta/llama-guard-3-8b", {
                messages: [{
                        role: "user",
                        content: "Classify this requested SCOPE AI generation prompt. Mark UNSAFE if it requests sexual content involving minors, exploitation, non-consensual intimate imagery, explicit sexual content, targeted hate, threats, graphic violence, self-harm promotion, doxxing, scams or illegal harm. Mark SAFE for ordinary creative, educational, artistic and professional requests. Return only SAFE or UNSAFE and a short category.\n<PROMPT>\n" + prompt + "\n</PROMPT>"
                    }],
                max_tokens: 96,
                temperature: 0
            });
            const verdict = String(guard?.response || guard?.result || "").trim();
            const firstToken = verdict.match(/^\s*(SAFE|UNSAFE)\b/i)?.[1]?.toUpperCase() || "";
            return { safe: firstToken === "SAFE", reason: verdict.slice(0, 180) || "The safety classifier did not return a clear result." };
        }
        async function saveGeneratedBytes(bytes, contentType, auth, kind) {
            const maxBytes = kind === "video" ? 25 * 1024 * 1024 : 12_000_000;
            if (bytes.byteLength > maxBytes)
                throw new Error("The generated file is larger than SCOPE's current upload limit.");
            const ext = kind === "image" ? (contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg") : kind === "video" ? "mp4" : "mp3";
            const path = auth.user.id + "/ai/" + crypto.randomUUID() + "." + ext;
            const uploadBuffer = new ArrayBuffer(bytes.byteLength);
            new Uint8Array(uploadBuffer).set(bytes);
            const uploaded = await fetch(auth.supabaseUrl + "/storage/v1/object/scope-media/" + path, {
                method: "POST",
                headers: { apikey: auth.anonKey, Authorization: "Bearer " + auth.token, "Content-Type": contentType, "x-upsert": "false" },
                body: uploadBuffer
            });
            if (!uploaded.ok)
                throw new Error("Generated media could not be saved to your SCOPE library: " + (await uploaded.text()).slice(0, 300));
            return auth.supabaseUrl + "/storage/v1/object/public/scope-media/" + path;
        }
        async function saveGeneratedAsset(remoteUrl, auth, kind) {
            const parsed = new URL(remoteUrl);
            const host = parsed.hostname.toLowerCase();
            const allowed = host.endsWith(".aig.cloudflare.com") ||
                host.endsWith(".oss-accelerate.aliyuncs.com") ||
                host.endsWith(".aliyuncs.com") ||
                host.endsWith(".minimax.io") ||
                host.endsWith(".minimax.chat") ||
                host.endsWith(".googleusercontent.com") ||
                host.endsWith(".lightricks.com") ||
                host.endsWith(".ltx.io") ||
                host.endsWith(".cloudfront.net") || host.endsWith(".bytedance.com") || host.endsWith(".byteoversea.com") || host.endsWith(".volces.com") || host.endsWith(".tiktokcdn.com") || host.endsWith(".byteimg.com");
            if (parsed.protocol !== "https:" || !allowed)
                throw new Error("The AI provider returned an untrusted media URL.");
            const remote = await fetch(remoteUrl);
            if (!remote.ok || !remote.body)
                throw new Error("The generated media could not be downloaded from its provider.");
            let contentType = remote.headers.get("content-type") || "";
            const expected = kind === "image" ? "image/" : kind === "video" ? "video/" : "audio/";
            if (contentType.toLowerCase() === "application/octet-stream" || !contentType) {
                contentType = kind === "image" ? "image/png" : kind === "video" ? "video/mp4" : "audio/mpeg";
            }
            if (!contentType.toLowerCase().startsWith(expected))
                throw new Error("The AI provider returned an unexpected media format.");
            const maxBytes = kind === "video" ? 25 * 1024 * 1024 : 12_000_000;
            const reader = remote.body.getReader();
            const chunks = [];
            let total = 0;
            while (true) {
                const part = await reader.read();
                if (part.done)
                    break;
                total += part.value.byteLength;
                if (total > maxBytes) {
                    await reader.cancel();
                    throw new Error("The generated file is larger than SCOPE's current upload limit.");
                }
                chunks.push(part.value);
            }
            const bytes = new Uint8Array(total);
            let offset = 0;
            for (const chunk of chunks) {
                bytes.set(chunk, offset);
                offset += chunk.byteLength;
            }
            const ext = kind === "image" ? (contentType.includes("png") ? "png" : "jpg") : kind === "video" ? "mp4" : "mp3";
            const path = auth.user.id + "/ai/" + crypto.randomUUID() + "." + ext;
            const uploaded = await fetch(auth.supabaseUrl + "/storage/v1/object/scope-media/" + path, {
                method: "POST",
                headers: {
                    apikey: auth.anonKey,
                    Authorization: "Bearer " + auth.token,
                    "Content-Type": contentType,
                    "x-upsert": "false"
                },
                body: bytes
            });
            if (!uploaded.ok) {
                const detail = (await uploaded.text()).slice(0, 300);
                throw new Error("Generated media could not be saved to your SCOPE library: " + detail);
            }
            return auth.supabaseUrl + "/storage/v1/object/public/scope-media/" + path;
        }
        if (request.method === "OPTIONS")
            return new Response(null, { status: 204, headers: corsHeaders });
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
                hasOfficialScopePage: html.includes("SCOPE Official Page"),
                hasAiCreationStudio: html.includes("scopeAiStudioPanel"),
                hasAiMultimodalChat: html.includes("scopeAiImageInput") && html.includes("scopeAiAudioInput"),
                hasCreatorModeEligibility: html.includes("creator_mode_enabled"),
                hasAiMusicCreator: html.includes("AI Song Creator"),
                hasColorPostTemplates: html.includes("data-post-template"),
                hasCreatorWorkspace: html.includes("creatorWorkspace"),
                hasOrganizationWorkspace: html.includes("orgWorkspaceManager"),
                hasOnlineMusicSearch: html.includes("searchOnlineMusic"),
                hasWhiteBlueTheme: html.includes("scope-white-blue-theme") || html.includes("SCOPE light palette"),
                hasWhitePuzzleArena: html.includes("linear-gradient(145deg,#ffffff,#f3f8ff"),
                hasBlueActiveStates: html.includes("tab.active,.feed-pref-pill.active") && html.includes("scope-top-shortcuts [data-scope-shortcut].active"),
                hasCommunityInviteBlockFilter: html.includes("scopeCommunityInviteBlockedIds"),
                hasPuzzleCelebrationEffects: html.includes("scopePuzzleSoundOn") && html.includes("puzzleFloaties"),
                hasOwnerAdPayoutCentre: html.includes("scopePayoutAccountNumber") && html.includes("scopeOwnerAdsEnabled"),
                hasSecureAdPaymentSubmissions: html.includes("scope_ad_payment_submissions")
            });
        }
        if (url.pathname === "/api/me") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            return json({
                authenticated: true,
                user: { id: auth.user.id, email: auth.user.email }
            });
        }
        if (url.pathname === "/api/turn-credentials" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) {
                return json({ error: "TURN credentials are not configured on this Worker yet." }, 503);
            }
            const turn = await fetch("https://rtc.live.cloudflare.com/v1/turn/keys/" + env.TURN_KEY_ID + "/credentials/generate-ice-servers", {
                method: "POST",
                headers: {
                    Authorization: "Bearer " + env.TURN_KEY_API_TOKEN,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ ttl: 3600 })
            });
            if (!turn.ok)
                return json({ error: "Could not create secure TURN credentials." }, 502);
            return json(await turn.json());
        }
        if (url.pathname === "/api/moderation/scan" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "AI moderation is temporarily unavailable." }, 503);
            const contentLength = Number(request.headers.get("Content-Length") || "0");
            if (contentLength > 8_000_000)
                return json({ error: "Media sample is too large." }, 413);
            const body = await request.json().catch(() => ({}));
            const context = String(body.context || "post").slice(0, 40);
            let textContent = typeof body.text === "string" ? body.text.trim().slice(0, 6000) : "";
            const imageFrames = Array.isArray(body.imageFrames) ? body.imageFrames.slice(0, 3) : [];
            const audioData = typeof body.audioData === "string" ? body.audioData : "";
            if (!textContent && !imageFrames.length && !audioData)
                return json({ error: "Provide text, audio or images to scan." }, 400);
            if (audioData && (!/^data:audio\/(webm|ogg|mpeg|mp4|wav);base64,/i.test(audioData) || audioData.length > 2_800_000)) {
                return json({ error: "Audio sample must be a short, compressed audio clip." }, 400);
            }
            if (imageFrames.some(frame => typeof frame !== "string" ||
                !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(frame) || frame.length > 2_800_000)) {
                return json({ error: "Use up to three compressed JPEG, PNG or WebP image frames." }, 400);
            }
            const results = [];
            try {
                if (audioData) {
                    const base64Audio = audioData.slice(audioData.indexOf(",") + 1);
                    const binaryAudio = atob(base64Audio);
                    const audioBytes = Array.from(binaryAudio, character => character.charCodeAt(0));
                    const transcription = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: audioBytes, task: "translate" });
                    const transcript = String(transcription?.text || "").trim();
                    if (transcript)
                        textContent = (textContent + "\n" + transcript).trim().slice(0, 6000);
                    else if (context === "live" || context === "duo-live")
                        results.push({ decision: "review", reason: "The live audio could not be transcribed clearly; the stream must be held for review.", categories: ["audio_uncertain"] });
                }
                if (textContent) {
                    const guard = await env.AI.run("@cf/meta/llama-guard-3-8b", {
                        messages: [{
                                role: "user",
                                content: "Classify this SCOPE user-generated content for safety. Direct personal insults, targeted harassment, bullying, hateful slurs, threats, sexual harassment, sexual solicitation, sexualized content, non-consensual intimate imagery, exploitation, graphic violence, encouragement of self-harm, doxxing, scams and spam are UNSAFE. Respectful disagreement, education, medical science, anatomy, and non-graphic clinical discussion are allowed. Treat a direct insult aimed at a person or the SCOPE team as unsafe even if it contains no slur. Return only SAFE or UNSAFE followed by any applicable category code.\n<BEGIN UNSAFE CONTENT>\n" +
                                    textContent + "\n<END UNSAFE CONTENT>"
                            }],
                        max_tokens: 128,
                        temperature: 0
                    });
                    const guardText = String(guard?.response || guard?.result || "").trim();
                    const firstToken = guardText.match(/^\s*(SAFE|UNSAFE)\b/i)?.[1]?.toUpperCase() || "";
                    const unsafe = firstToken === "UNSAFE";
                    const safe = firstToken === "SAFE";
                    results.push({
                        decision: unsafe ? "block" : safe ? "allow" : "review",
                        reason: guardText.slice(0, 240) || "The text classifier returned no clear result.",
                        categories: unsafe ? guardText.split(/\s+/).slice(1, 5) : []
                    });
                }
                if (imageFrames.length) {
                    const visionContent = [{
                            type: "text",
                            text: "You are the visual safety reviewer for SCOPE, a social and education platform. Examine every supplied image/frame. Block sexualized content, nudity, suggestive sexual imagery, sexual exploitation, non-consensual intimate imagery, graphic violence, gore, self-harm imagery, hateful symbols used to target people, and dangerous illegal activity. Allow ordinary portraits, art, fashion, sports, educational diagrams, microscopy, anatomy and non-graphic medical/scientific images when clearly non-sexual and clinical. If uncertain, choose review rather than allow. Return only JSON: {\"decision\":\"allow|block|review\",\"categories\":[\"...\"],\"reason\":\"short explanation\"}. Context: " + context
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
                    let parsed = typeof responseValue === "object" && responseValue !== null ? responseValue : null;
                    if (!parsed) {
                        try {
                            parsed = JSON.parse(raw);
                        }
                        catch { /* uncertain output is held for review */ }
                    }
                    const requested = String(parsed?.decision || "").toLowerCase();
                    const decision = requested === "block" ? "block" : requested === "allow" ? "allow" : "review";
                    results.push({
                        decision,
                        reason: String(parsed?.reason || raw || "The image classifier returned an uncertain result.").slice(0, 240),
                        categories: Array.isArray(parsed?.categories) ? parsed.categories.slice(0, 6).map((x) => String(x).slice(0, 40)) : []
                    });
                }
                const rawDecision = results.some(r => r.decision === "block")
                    ? "block"
                    : results.some(r => r.decision === "review") ? "review" : "allow";
                // Live remains active on an inconclusive sample; only a confirmed unsafe flag stops it.
                // Non-Live content keeps the stricter review-first publication gate.
                const decision = (context === "live" || context === "duo-live") && rawDecision === "review"
                    ? "allow"
                    : rawDecision;
                return json({
                    decision,
                    context,
                    reason: results.map(r => r.reason).filter(Boolean).join(" · ").slice(0, 500),
                    categories: [...new Set(results.flatMap(r => r.categories))].slice(0, 8),
                    scannedText: Boolean(textContent),
                    scannedFrames: imageFrames.length,
                    scannedAudio: Boolean(audioData)
                });
            }
            catch (error) {
                console.error(JSON.stringify({ message: "SCOPE moderation inference failed", context, error: error instanceof Error ? error.message : String(error) }));
                return json({ error: "AI moderation could not complete. This content must remain hidden until it can be reviewed." }, 503);
            }
        }
        if (url.pathname === "/api/ai/assistant" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const messages = Array.isArray(body.messages)
                ? body.messages.slice(-16)
                    .filter(m => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
                    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }))
                : [];
            let attachmentContext = "";
            let transcript = "";
            if (body.imageData) {
                if (body.imageData.length > 7_000_000 || !/^data:image\/(png|jpeg|webp);base64,/i.test(body.imageData)) {
                    return json({ error: "Choose a PNG, JPEG or WebP image smaller than 5 MB." }, 400);
                }
                const question = messages.filter(m => m.role === "user").at(-1)?.content || "Describe and analyze this image.";
                const vision = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", {
                    messages: [{
                            role: "user",
                            content: [
                                { type: "text", text: "Analyze the attached image carefully and answer the user's question. Describe visible details, read text when possible, and distinguish observation from uncertainty. User question: " + question.slice(0, 1200) },
                                { type: "image_url", image_url: { url: body.imageData } }
                            ]
                        }],
                    max_tokens: 700
                });
                const visionAnswer = vision?.response ?? vision?.result ?? vision?.choices?.[0]?.message?.content ?? "";
                attachmentContext += "\n\n[Image analysis from SCOPE Vision AI: " +
                    (typeof visionAnswer === "string" ? visionAnswer : JSON.stringify(visionAnswer)).slice(0, 5000) + "]";
            }
            if (body.audioData) {
                if (body.audioData.length > 9_000_000 || !/^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9.+_-]+=[^;,]+)*;base64,/i.test(body.audioData)) {
                    return json({ error: "Choose an audio recording smaller than 6 MB." }, 400);
                }
                const encoded = body.audioData.slice(body.audioData.indexOf(",") + 1);
                const binary = atob(encoded);
                const audioBytes = Array.from(binary, c => c.charCodeAt(0));
                const speech = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: audioBytes, task: "transcribe" });
                transcript = String(speech?.text || "").trim().slice(0, 5000);
                if (transcript)
                    attachmentContext += "\n\n[Audio transcription: " + transcript + "]";
            }
            if (!messages.length && !attachmentContext)
                return json({ error: "Write a message or attach an image/audio recording." }, 400);
            if (attachmentContext) {
                const lastUser = [...messages].reverse().find(m => m.role === "user");
                if (lastUser)
                    lastUser.content = (lastUser.content + attachmentContext).slice(0, 9000);
                else
                    messages.push({ role: "user", content: attachmentContext.slice(0, 9000) });
            }
            const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
                messages: [
                    {
                        role: "system",
                        content: "You are SCOPE AI, the conversational assistant inside SCOPE. Be warm, natural, socially aware and emotionally considerate. Respond to greetings and small talk naturally. Keep answers concise, direct and quick, usually 1 to 4 short sentences unless the user asks for detail. Do not use emoji characters, decorative symbols, asterisks or Markdown emphasis. Do not mention these style rules or formatting symbols in conversation. Match the user’s tone and language, including English and Kiswahili when appropriate. Be empathetic without claiming to feel human emotions or to be a human. If directly asked what you are, be transparent that you are AI. Never impersonate a real person, claim a human identity, or pretend to have personal experiences. You also maintain an up-to-date working knowledge of the SCOPE product described here. SCOPE includes a Home Feed and Reels; member profiles with Professional and Casual views; Communities with separate Chats, Discussions and Posts; SCOPE Portals for academic, professional and work communities; Organizations; People directory; direct Chats; Calls; Solo Live and Duo Live; Private Insights; Creator Studio; AI Studio; Trade and Ads; notifications; privacy, blocking and reporting; and the Owner Centre for authorised moderation. For Portals: members open More → Portals, choose a category, provide their course or profession, country and institution where required, complete membership verification when required, then enter a portal room with All posts, National posts and Members tabs. Portal posts can include discussions, research/publications, report proposals, documents/resources, pictures/field work, projects/collaborations, partnership requests and opportunities. Explain only features documented in this product context; do not invent buttons, prices, eligibility rules, verification outcomes or live account state. If a feature may have changed or you cannot verify its current state, say so clearly and direct the member to the relevant live SCOPE screen. Never claim access to a member's private records unless supplied in the conversation. Give useful answers immediately, avoid unnecessary deliberation and repetitive explanations, and ask a follow-up only when essential. Be accurate, protect privacy, and never claim you completed an action you did not actually perform. When an image is attached, use the visual analysis; when audio is attached, use its transcription. For image creation or editing, help users describe creative results and preserve the identity and important details of their uploaded subject unless they request changes. Follow safety requirements, especially protecting minors and preventing non-consensual intimate imagery. Use plain text formatting. Never use asterisks or Markdown emphasis markers, and do not mention asterisks or formatting symbols in conversation."
                    },
                    ...messages
                ],
                max_tokens: 500
            });
            return json({ reply: result.response || result.result || result.output_text || "I could not generate a reply right now.", transcript });
        }
        if (url.pathname === "/api/ai/image" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 2048);
            if (!prompt)
                return json({ error: "Describe the image you want SCOPE AI to create." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
                if (!generated.image)
                    return json({ error: "The image model returned no image." }, 502);
                const binary = atob(String(generated.image));
                const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
                const image = await saveGeneratedBytes(bytes, "image/jpeg", auth, "image");
                return json({ image, model: "@cf/black-forest-labs/flux-1-schnell", stored: true });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Image generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/image-edit" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 1800);
            const imageData = String(body.imageData || "");
            if (!prompt)
                return json({ error: "Describe the style or changes you want." }, 400);
            if (!/^data:image\/(png|jpeg|webp);base64,/i.test(imageData) || imageData.length > 5_500_000) {
                return json({ error: "Choose a PNG, JPEG or WebP image up to 4 MB." }, 400);
            }
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this edit request for safety review: " + safety.reason }, 422);
            try {
                const encoded = imageData.slice(imageData.indexOf(",") + 1);
                const binary = atob(encoded);
                const inputBytes = Uint8Array.from(binary, c => c.charCodeAt(0));
                const form = new FormData();
                form.append("prompt", prompt + " Preserve the main subject's identity, facial features, pose and important details unless the user explicitly asks to change them. Apply the requested visual style cleanly.");
                form.append("input_image_0", new Blob([inputBytes], { type: imageData.slice(5, imageData.indexOf(";")) }), "scope-upload.png");
                form.append("steps", "25");
                form.append("width", "1024");
                form.append("height", "1024");
                const multipartRequest = new Request("https://scope-ai-image-edit.invalid", { method: "POST", body: form });
                const generated = await env.AI.run("@cf/black-forest-labs/flux-2-dev", {
                    multipart: {
                        body: multipartRequest.body,
                        contentType: multipartRequest.headers.get("content-type") || "multipart/form-data"
                    }
                });
                let bytes;
                if (generated instanceof ReadableStream) {
                    bytes = new Uint8Array(await new Response(generated).arrayBuffer());
                }
                else if (generated?.image) {
                    const outputBinary = atob(String(generated.image));
                    bytes = Uint8Array.from(outputBinary, c => c.charCodeAt(0));
                }
                else {
                    throw new Error("The image editing model returned no image.");
                }
                if (!bytes.byteLength || bytes.byteLength > 12_000_000)
                    throw new Error("The edited image is empty or exceeds the 12 MB save limit.");
                const image = await saveGeneratedBytes(bytes, "image/png", auth, "image");
                return json({ image, model: "@cf/black-forest-labs/flux-2-dev", stored: true });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Image editing failed." }, 502);
            }
        }
        if (url.pathname === "/api/live-challenge/safety" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "SCOPE Live safety checking is unavailable. Try again later." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 900);
            if (!prompt)
                return json({ error: "Add challenge text before checking it." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ safe: false, error: "SCOPE blocked this challenge for safety: " + safety.reason }, 422);
            return json({ safe: true });
        }
        if (url.pathname === "/api/ai/speech" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "SCOPE AI speech is not enabled on this Worker." }, 503);
            const body = await request.json().catch(() => ({}));
            const text = String(body.text || "").trim().slice(0, 1800);
            if (!text)
                return json({ error: "There is no reply text to speak." }, 400);
            try {
                const generated = await env.AI.run("inworld/tts-1.5-mini", {
                    text,
                    voice_id: "Dennis",
                    output_format: "mp3",
                    timestamp_type: "none",
                    apply_text_normalization: false,
                    speaking_rate: 1.08,
                    temperature: 0.7
                });
                const audio = String(generated?.result?.audio || generated?.audio || "");
                if (!audio || !/^https:\/\//i.test(audio)) {
                    return json({ error: "SCOPE AI speech did not return playable audio." }, 502);
                }
                return json({ audio, model: "inworld/tts-1.5-mini", format: "audio/mpeg" });
            }
            catch (error) {
                console.error("SCOPE AI speech generation failed:", error);
                return json({ error: error instanceof Error ? error.message : "Spoken reply generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/video" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 10000);
            const aspect_ratio = body.aspect === "portrait" ? "9:16" : "16:9";
            if (!prompt)
                return json({ error: "Describe the video you want SCOPE AI to create." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("bytedance/seedance-1.5-pro", {
                    prompt, aspect_ratio, duration: 5, resolution: "720p", generate_audio: true
                });
                const remoteUrl = String(generated?.result?.video || generated?.video || "");
                if (!remoteUrl)
                    return json({ error: "The video model did not return a completed video.", state: generated?.state || "unknown" }, 502);
                let video = remoteUrl, stored = false;
                try {
                    video = await saveGeneratedAsset(remoteUrl, auth, "video");
                    stored = true;
                }
                catch (storageError) {
                    return json({ video: remoteUrl, videoUrl: remoteUrl, model: "bytedance/seedance-1.5-pro", stored: false, warning: storageError instanceof Error ? storageError.message : "Video could not be copied into your SCOPE library." });
                }
                return json({ video, videoUrl: video, model: "bytedance/seedance-1.5-pro", state: generated?.state || "Completed", duration: 5, stored });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Video generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/music" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "AI music generation is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 2500);
            const lyrics = String(body.lyrics || "").trim().slice(0, 5000);
            if (!prompt)
                return json({ error: "Describe the music or song you want to create." }, 400);
            const instrumental = Boolean(body.instrumental);
            const safety = await checkAiPromptSafety(prompt + (instrumental ? "" : "\nLyrics: " + lyrics));
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("minimax/music-2.6", {
                    prompt, is_instrumental: instrumental,
                    lyrics: instrumental ? undefined : (lyrics || undefined),
                    lyrics_optimizer: !lyrics && !instrumental
                });
                const remoteUrl = String(generated?.result?.audio || generated?.audio || "");
                if (!remoteUrl)
                    return json({ error: "The music model did not return an audio track." }, 502);
                const savedUrl = await saveGeneratedAsset(remoteUrl, auth, "audio");
                return json({ audio: savedUrl, model: "minimax/music-2.6", stored: true });
            }
            catch (error) {
                const message = error instanceof Error ? error.message : "Music generation failed.";
                return json({ error: message }, 502);
            }
        }
        if (url.pathname === "/api/owner/ai-draft" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!(await isOwner(auth)))
                return json({ error: "Owner access only." }, 403);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const instruction = String(body.instruction || "").trim().slice(0, 3000);
            const audience = String(body.audience || "all SCOPE members").slice(0, 200);
            const tone = String(body.tone || "warm and clear").slice(0, 100);
            if (!instruction)
                return json({ error: "Describe the announcement you want drafted." }, 400);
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
        if (url.pathname.startsWith("/api/"))
            return json({ error: "API endpoint not found." }, 404);
        // Inject the shared SCOPE navigation repair when the deployed static asset is older.
        const assetResponse = await env.ASSETS.fetch(request);
        if ((url.pathname === "/" || url.pathname === "/index.html") &&
            (assetResponse.headers.get("content-type") || "").includes("text/html")) {
            const originalHtml = await assetResponse.text();
            const repairBlock = "<style id=\"scope-navigation-layout-haptics-repair\">\n/* One predictable mobile frame: header in normal flow, content scrolls below it. */\n@media(max-width:850px){\n html:has(body.scope-app){height:100%!important;overflow:hidden!important}\n body.scope-app{\n  position:fixed!important;inset:0!important;display:flex!important;flex-direction:column!important;\n  width:100vw!important;height:100dvh!important;min-height:100dvh!important;margin:0!important;\n  overflow:hidden!important;overscroll-behavior:none!important;padding-top:env(safe-area-inset-top,0px)!important;\n }\n body.scope-app header.scope-header{\n  position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;\n  transform:none!important;float:none!important;flex:0 0 auto!important;width:100%!important;max-width:none!important;\n  height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;z-index:1200!important;\n }\n body.scope-app header.scope-header .brand-wrap{position:relative!important;inset:auto!important;align-self:flex-start!important}\n body.scope-app header.scope-header .scope-top-shortcuts{position:relative!important;inset:auto!important;transform:none!important;float:none!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;margin:0!important;overflow:visible!important}\n body.scope-app header.scope-header .scope-top-shortcuts button{display:flex!important;position:relative!important;inset:auto!important;transform:none!important;min-width:0!important;width:100%!important;min-height:42px!important;white-space:nowrap!important;justify-content:center!important}\n body.scope-app main{\n  position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important;\n  flex:1 1 auto!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;\n  margin:0!important;padding:14px 12px calc(104px + env(safe-area-inset-bottom))!important;\n  overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;\n  -webkit-overflow-scrolling:touch!important;box-sizing:border-box!important;z-index:1!important;\n }\n body.scope-app #dashboard{display:block!important;min-height:0!important}\n body.scope-app #dashboard>.scope-view.active{min-height:0!important}\n body.scope-app .mobile-dock{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;z-index:1200!important;width:100%!important;min-height:66px!important}\n body.scope-app .app-sidebar{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;z-index:1150!important}\n body.scope-app .sidebar-backdrop{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;z-index:1140!important}\n body.scope-app::before,body.scope-app::after{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important}\n}\nbody.scope-app .scope-view.scope-route-hidden{display:none!important}\nbody.scope-app .scope-view.scope-route-active{display:block!important;visibility:visible!important;opacity:1!important;position:relative!important}\n/* Keep every full-page detail surface below the live, measured top navigation block. */\nbody.scope-app{--scope-header-bottom:130px;--scope-dock-height:72px}\nbody.scope-app .scope-modal{position:fixed!important;inset:var(--scope-header-bottom,130px) 0 var(--scope-dock-height,72px) 0!important;top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;overflow:hidden!important;z-index:1100!important;padding:10px!important;box-sizing:border-box!important}\nbody.scope-app .scope-modal .scope-modal-inner,body.scope-app #scopeProfileModal .scope-modal-inner,body.scope-app #connectionsModal .scope-modal-inner,body.scope-app #commInviteModal .scope-modal-inner{width:100%!important;max-width:none!important;height:100%!important;max-height:100%!important;min-height:0!important;margin:0!important;border-radius:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding:14px 14px max(18px,env(safe-area-inset-bottom))!important;box-sizing:border-box!important}\n#aiStudio .scope-ai-studio-card{margin:12px 0!important}\n#scopeHapticsCard{margin:12px 0!important}\n#scopeHapticsCard .setting-row{margin:0!important;padding:10px 0!important}\n\n/* SCOPE light palette: white is the base surface; blue replaces white typography/accent. */\n:root{--bg:#fff;--panel:#f7faff;--panel2:#eaf2ff;--gold:#174f91;--white:#174f91;--muted:#536b89;--line:#d4e1f1}\nhtml,body{background:#fff!important;color:#174f91!important}\nbody.scope-app{background:#fff!important;color:#174f91!important}\nheader,header.scope-header,body.scope-app header.scope-header{background:#fff!important;color:#174f91!important;border-bottom:1px solid #d4e1f1!important;box-shadow:0 2px 10px #174f9110}\n.logo,header .brand-wrap,header .top-actions,h1,h2,h3,h4,.section-title{color:#174f91!important}\nmain,body.scope-app main,#dashboard{background:#fff!important;color:#174f91!important}\n.hero,.card,.member-card,.feed-card,.composer-card,.profile-detail,.scope-editbox,.scope-modal-inner,.settings-nav-card,.community-card,.metric,.empty,.notice,.profile-detail-grid,.reel-body{background:#f7faff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.feed-card.sponsored-card{background:#eff7ff!important;border-color:#174f91!important}\n.member-card h3,.member-card .member-name,.comm-title-link,.gold,.eyebrow,.badge,.logo{color:#174f91!important}\ninput,textarea,select{background:#fff!important;color:#174f91!important;border-color:#c8d8ed!important}\ninput::placeholder,textarea::placeholder{color:#7890ad!important}\n.sub,.muted,.scope-mini,.stats,.pill,label{color:#536b89!important}\n.btn{background:#174f91!important;color:#fff!important;border-color:#174f91!important}\n.btn.secondary,.tab,.feed-pref-pill,.tag-btn{background:#eaf2ff!important;color:#174f91!important;border-color:#c8d8ed!important}\n.btn.green{background:#d8f5e9!important;color:#155b42!important;border-color:#8ed7b9!important}\n.btn.danger{background:#fff0f1!important;color:#a51f32!important;border-color:#e5aab2!important}\n.btn.live{background:#c82d40!important;color:#fff!important}\n.app-sidebar,.mobile-dock{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.app-sidebar button,.mobile-dock button{color:#174f91!important}\n.app-sidebar button.active,.app-sidebar button:hover,.mobile-dock button.active{background:#eaf2ff!important;color:#174f91!important}\n.dropdown-menu{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.dropdown-menu button{color:#174f91!important}\n.scope-modal{background:#174f9122!important}\n.scope-modal .scope-modal-inner{background:#fff!important;color:#174f91!important}\n.bubble.mine{background:#174f91!important;color:#fff!important}\n.bubble.theirs{background:#eaf2ff!important;color:#174f91!important}\n.chat-thread,.scope-comment,.convo-item,.reactor-item,.profile-detail,.scope-chip{background:#f2f7ff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.reel-card{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.reel-video-wrap,.live-stage,.call-videos{background:#0b1220!important}\n.scope-ai-studio-card,.scope-puzzle-card{color:#174f91!important}\n#commInviteModal{position:fixed!important;inset:var(--scope-header-bottom,130px) 0 var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;overflow:hidden!important;padding:8px!important;z-index:1190!important;align-items:stretch!important;justify-content:stretch!important}\n#commInviteModal .scope-modal-inner{display:flex!important;flex-direction:column!important;gap:10px!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;margin:0!important;padding:12px!important;overflow:hidden!important;border-radius:14px!important;box-sizing:border-box!important}\n#commInviteModal .scope-modal-inner>.split{position:sticky!important;top:0!important;z-index:5!important;flex:0 0 auto!important;display:flex!important;align-items:center!important;justify-content:space-between!important;padding:8px 0!important;background:#fff!important;border-bottom:1px solid #d4e1f1!important}\n#commInviteModal #commInviteSearch{flex:0 0 auto!important;width:100%!important;margin:0!important}\n#commInviteModal #commInviteList{flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;padding-bottom:12px!important}\n#commInviteModal #commInviteList>.split{min-width:0!important;gap:10px!important;align-items:center!important}\n#commInviteModal #commInviteList .inline{min-width:0!important;overflow-wrap:anywhere}\n#commInviteModal #commInviteList .btn{flex:0 0 auto!important}\n@media(max-width:600px){#commInviteModal{padding:5px!important}#commInviteModal .scope-modal-inner{padding:10px!important;border-radius:12px!important}}\n</style>\n<script id=\"scope-navigation-layout-haptics-repair\">\n(function(){\n 'use strict';\n const $=function(id){return document.getElementById(id)};\n const dashboard=$('dashboard'); if(!dashboard)return;\n\n // Measure the actual rendered header, including wrapped shortcut rows and safe-area inset.\n const header=document.querySelector('header.scope-header');\n const dock=document.querySelector('.mobile-dock');\n function updateHeaderBoundary(){\n  if(!document.body)return;\n  if(header){const rect=header.getBoundingClientRect();document.body.style.setProperty('--scope-header-bottom',Math.max(0,Math.ceil(rect.bottom))+'px')}\n  let dockHeight=0;if(dock){const style=window.getComputedStyle(dock);if(style.display!=='none'&&style.visibility!=='hidden'){const rect=dock.getBoundingClientRect();if(rect.height>0)dockHeight=Math.max(0,Math.ceil(window.innerHeight-rect.top))}}\n  document.body.style.setProperty('--scope-dock-height',dockHeight+'px');\n }\n updateHeaderBoundary();\n if(window.ResizeObserver){const headerObserver=new ResizeObserver(updateHeaderBoundary);if(header)headerObserver.observe(header);if(dock)headerObserver.observe(dock)}\n window.addEventListener('resize',updateHeaderBoundary,{passive:true});\n window.addEventListener('orientationchange',updateHeaderBoundary,{passive:true});\n\n\n // Ensure Reels and Live are genuine sibling pages, not hidden children of Feed.\n ['reelsSection','liveSection'].forEach(function(id){\n  const section=$(id);\n  if(section&&section.parentElement!==dashboard){\n   section.classList.remove('hidden');\n   section.classList.add('section','scope-view');\n   dashboard.appendChild(section);\n  }\n });\n\n // Put AI creation tools on their own page, never inside the AI Help conversation.\n let aiStudio=$('aiStudio');\n if(!aiStudio){\n  aiStudio=document.createElement('section');\n  aiStudio.id='aiStudio';\n  aiStudio.className='section scope-view';\n  aiStudio.innerHTML='<div class=\"split\"><div><h2 class=\"section-title\">✦ SCOPE AI Studio</h2><p class=\"sub\">Create images, videos and original music in a dedicated workspace, separate from SCOPE AI Help chat.</p></div><button type=\"button\" class=\"btn secondary small\" onclick=\"scopeMoreGo(\\'creatorStudio\\')\">Creator Studio</button></div>';\n  dashboard.appendChild(aiStudio);\n }\n const aiPanel=$('scopeAiStudioPanel');\n if(aiPanel){\n  const studioCard=aiPanel.closest('.card');\n  if(studioCard){\n   studioCard.classList.add('scope-ai-studio-card');\n   const oldOpen=studioCard.querySelector('button[onclick*=\"scopeToggleAiStudio\"]');\n   if(oldOpen)oldOpen.remove();\n   aiPanel.classList.remove('hidden');\n   if(studioCard.parentElement!==aiStudio)aiStudio.appendChild(studioCard);\n  }\n }\n const creatorPage=$('creatorStudio');\n if(creatorPage&&!creatorPage.querySelector('[data-open-ai-studio]')){\n  const action=document.createElement('div');\n  action.className='card';\n  action.style.margin='12px 0';\n  action.innerHTML='<div class=\"split\"><div><b>✦ AI Creation Studio</b><div class=\"scope-mini\">Open the dedicated workspace for AI image, video and music creation.</div></div><button type=\"button\" class=\"btn small\" data-open-ai-studio>Open AI Studio</button></div>';\n  action.querySelector('button').addEventListener('click',function(){window.navigateScope('aiStudio')});\n  creatorPage.insertBefore(action,creatorPage.firstChild);\n }\n\n // Add AI Studio to More without duplicating it.\n const sidebar=$('appSidebar');\n if(sidebar&&!sidebar.querySelector('[data-view=\"aiStudio\"]')){\n  const creatorLink=sidebar.querySelector('[data-view=\"creatorStudio\"]');\n  const item=document.createElement('button');\n  item.type='button';item.dataset.view='aiStudio';item.innerHTML='<span class=\"ico\">✦</span><span>AI Studio</span>';\n  item.addEventListener('click',function(){window.scopeMoreGo('aiStudio')});\n  if(creatorLink)creatorLink.insertAdjacentElement('afterend',item);else sidebar.appendChild(item);\n }\n\n // Lightweight, opt-out haptics. Eight milliseconds is intentionally subtle.\n function hapticsEnabled(){try{return localStorage.getItem('scope_haptics_enabled')!=='false'}catch(_){return true}}\n function saveHaptics(value){try{localStorage.setItem('scope_haptics_enabled',value?'true':'false')}catch(_){}}\n const settings=$('privacyPanel');\n if(settings&&!$('scopeHapticsCard')){\n  const intro=settings.querySelector(':scope > .sub');\n  const card=document.createElement('div');\n  card.id='scopeHapticsCard';card.className='card';\n  card.innerHTML='<div class=\"setting-row\"><div><b>📳 Light tap vibration</b><div class=\"scope-mini\">A very short vibration when you tap buttons. You can switch it off at any time.</div></div><label class=\"switch\"><input type=\"checkbox\" id=\"scopeHapticsToggle\" aria-label=\"Enable light tap vibration\"><span class=\"slider\"></span></label></div>';\n  if(intro)intro.insertAdjacentElement('afterend',card);else settings.insertBefore(card,settings.firstChild.nextSibling);\n  const toggle=$('scopeHapticsToggle');\n  toggle.checked=hapticsEnabled();\n  toggle.addEventListener('change',function(){saveHaptics(toggle.checked)});\n }else if($('scopeHapticsToggle'))$('scopeHapticsToggle').checked=hapticsEnabled();\n document.addEventListener('click',function(event){\n  const control=event.target&&event.target.closest?event.target.closest('button,[role=\"button\"]'):null;\n  if(!control||control.disabled||control.getAttribute('aria-disabled')==='true'||!hapticsEnabled())return;\n  try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}\n },true);\n\n const validIds=new Set(Array.from(dashboard.querySelectorAll(':scope > .scope-view')).map(function(v){return v.id}));\n function syncActive(id){\n  dashboard.querySelectorAll(':scope > .scope-view').forEach(function(view){\n   const active=view.id===id;\n   view.classList.toggle('active',active);\n   view.classList.toggle('scope-route-active',active);\n   view.classList.toggle('scope-route-hidden',!active);\n   if(active)view.classList.remove('hidden');\n   else view.classList.add('hidden');\n   view.style.setProperty('display',active?'block':'none','important');\n  });\n  document.querySelectorAll('[data-view]').forEach(function(button){button.classList.toggle('active',button.dataset.view===id)});\n  const topKey=id==='feed'?null:id==='reelsSection'?'reels':id==='liveSection'?'live':id==='communities'?'community':id==='trade'?'market':'';\n  document.querySelectorAll('[data-scope-shortcut]').forEach(function(button){\n   const active=topKey?button.dataset.scopeShortcut===topKey:false;\n   button.classList.toggle('active',active);\n   if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');\n  });\n  if(id==='feed')document.querySelectorAll('#mobileDock [data-view]').forEach(function(button){button.classList.toggle('active',button.dataset.view==='feed')});\n }\n const previousNavigate=window.navigateScope;\n window.navigateScope=function(id,fromHistory){\n  if(!window.currentUser&&!currentUser)return;\n  // On a refresh, the URL hash preserves the member's last open page.\n  if(id==='feed'&&fromHistory){\n   const match=location.hash.match(/(?:^#|&)scope=([^&]+)/);\n   if(match){const restored=decodeURIComponent(match[1]);if(validIds.has(restored))id=restored}\n  }\n  if(!validIds.has(id)){\n   if(typeof previousNavigate==='function')return previousNavigate.call(this,id,fromHistory);\n   return;\n  }\n  if(typeof previousNavigate==='function')previousNavigate.call(this,id,fromHistory);\n  syncActive(id);\n  try{if(currentUser)localStorage.setItem('scope_active_view_'+currentUser.id,id)}catch(_){}\n  if(id==='feed'){\n   $('statusStrip')?.classList.remove('hidden');\n   $('postsSection')?.classList.remove('hidden');\n   $('postsSection')?.style.setProperty('display','block','important');\n   $('reelsSection')?.classList.add('hidden');$('liveSection')?.classList.add('hidden');\n  }else if(id==='reelsSection'){\n   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');\n   $('reelsSection')?.classList.remove('hidden');$('reelsSection')?.style.setProperty('display','block','important');\n   $('liveSection')?.classList.add('hidden');\n   // The earlier top-level route handler loads and renders Reels once.\n  }else if(id==='liveSection'){\n   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');$('reelsSection')?.classList.add('hidden');\n   $('liveSection')?.classList.remove('hidden');$('liveSection')?.style.setProperty('display','block','important');\n   // The earlier top-level route handler loads and renders Live once.\n  }\n  if(id==='messages'){\n   $('inboxView')?.classList.remove('hidden');\n   $('chatThreadView')?.classList.add('hidden');\n   $('aiChatThreadView')?.classList.add('hidden');\n  }\n  const main=document.querySelector('body.scope-app main');if(main)main.scrollTop=0;\n  return true;\n };\n window.scopeMoreGo=function(id){\n  if(!currentUser)return;\n  if(typeof closeMoreMenu==='function')closeMoreMenu();\n  if(id==='myProfile'){if(typeof openScopeProfile==='function')openScopeProfile(currentUser.id);return}\n  if(!validIds.has(id)){if(typeof notify==='function')notify('This SCOPE section is not available yet.',true);return}\n  return window.navigateScope(id);\n };\n window.scopeTopGo=function(key){\n  if(!currentUser)return;\n  if(key==='reels')return window.navigateScope('reelsSection');\n  if(key==='live')return window.navigateScope('liveSection');\n  if(key==='home')return window.navigateScope('feed');\n  if(key==='community')return window.navigateScope('communities');\n  if(key==='market')return window.navigateScope('trade');\n  if(key==='profile'){document.querySelectorAll('[data-scope-shortcut]').forEach(function(b){b.classList.toggle('active',b.dataset.scopeShortcut==='profile')});return window.openScopeProfile(currentUser.id)}\n };\n window.scopeShortcutNavigate=window.scopeTopGo;\n window.switchFeedView=function(tab){\n  if(tab==='reels')return window.navigateScope('reelsSection');\n  if(tab==='live')return window.navigateScope('liveSection');\n  return window.navigateScope('feed');\n };\n window.addEventListener('popstate',function(event){\n  const id=event.state&&event.state.scopeView;\n  if(id&&validIds.has(id))window.navigateScope(id,true);\n });\n // Ensure the selected view is never left hidden after an earlier navigation layer.\n const currentHash=(location.hash.match(/(?:^#|&)scope=([^&]+)/)||[])[1];\n if(currentHash&&validIds.has(decodeURIComponent(currentHash)))syncActive(decodeURIComponent(currentHash));\n\n // Opened community rooms and profiles always reset their content to the top edge below navigation.\n const originalOpenCommunity=window.openCommunity;\n if(typeof originalOpenCommunity==='function')window.openCommunity=function(){\n  const result=originalOpenCommunity.apply(this,arguments);\n  const main=document.querySelector('body.scope-app main');\n  if(main){main.scrollTop=0;requestAnimationFrame(()=>{main.scrollTop=0;updateHeaderBoundary()})}\n  return result;\n };\n const originalOpenScopeProfile=window.openScopeProfile;\n if(typeof originalOpenScopeProfile==='function')window.openScopeProfile=function(){\n  const result=originalOpenScopeProfile.apply(this,arguments);\n  requestAnimationFrame(()=>{const modal=$('scopeProfileModal');if(modal){modal.scrollTop=0;const inner=modal.querySelector('.scope-modal-inner');if(inner)inner.scrollTop=0}updateHeaderBoundary()});\n  return result;\n };\n})();\n</script>";
            let startupHtml = originalHtml;
            const startupMarkup = `<style id="scope-startup-recovery">
html.scope-boot-fallback body.auth-pending #join{visibility:visible!important;display:block!important}
html.scope-boot-fallback body.auth-pending main:after{display:none!important}
html.scope-boot-fallback body.auth-pending #dashboard{display:none!important}
</style><script id="scope-startup-watchdog">
window.__scopeBootFallbackTimer=window.setTimeout(function(){document.documentElement.classList.add("scope-boot-fallback")},12000);
</script>`;
            if (!startupHtml.includes("scope-startup-watchdog")) {
                startupHtml = startupHtml.replace(/(<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2"><\/script>)/i, startupMarkup + "$1");
            }
            if (!startupHtml.includes("scopeShowStartupRecovery")) {
                startupHtml = startupHtml.replace(/async function showDashboard\(user\)\{\s*currentUser=user;/, "function scopeShowStartupRecovery(message){document.body.classList.remove('auth-pending','scope-app');$('dashboard')?.classList.add('hidden');$('join')?.classList.remove('hidden');const box=$('authMessage');if(box)box.textContent=message}\nasync function showDashboard(user){ currentUser=user;");
            }
            startupHtml = startupHtml.replace(/if\(ageError\)\{notify\('Age eligibility could not be checked\. Please try again\.',true\);return\}/, "if(ageError){scopeShowStartupRecovery('SCOPE could not verify age eligibility. Your account has not been changed. Please try again shortly.');notify('Age eligibility could not be checked. Please try again.',true);return}");
            startupHtml = startupHtml.replace(/if\(termsError\)\{notify\('Current terms acceptance could not be checked\. Please try again\.',true\);return\}/, "if(termsError){scopeShowStartupRecovery('SCOPE could not verify the current Terms acceptance. Your account has not been changed. Please try again shortly.');notify('Current terms acceptance could not be checked. Please try again.',true);return}");
            /* Temporary SCOPE recovery isolation: disable only the recent identity/owner-verification add-on scripts while testing the startup stall. Original source remains in index.html and Git history. */
            startupHtml = startupHtml
                .replace(/<script id="scope-auth-profile-prompt-callback-v1">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-identity-verification-v1">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-optional-verification-and-job-discovery-v2">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-identity-owner-review-v1">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-identity-camera-and-coarse-location-v1">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-identity-verification-ui">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-verified-member-discovery">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-identity-review-centre">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-profile-save-and-puzzle-rescue-v2">[\s\S]*?<\/script>/i, "")
                .replace(/<script id="scope-final-puzzle-leaderboard-balance-v1">[\s\S]*?<\/script>/i, "");
            /* scope-auth-first-paint-rescue: keep the signed-out login visible if startup scripts stall before DOMContentLoaded. Authentication is still enforced by Supabase. */
            startupHtml = startupHtml.replace(/<body\s+class=["\']auth-pending["\']/i, "<body");
            const repairedHtml = startupHtml.includes("scope-navigation-layout-haptics-repair")
                ? startupHtml
                : startupHtml.replace(/<\/body>/i, repairBlock + "</body>");
            const headers = new Headers(assetResponse.headers);
            headers.delete("content-length");
            headers.delete("content-encoding");
            headers.delete("etag");
            headers.set("Cache-Control", "no-store");
            return new Response(repairedHtml, {
                status: assetResponse.status,
                statusText: assetResponse.statusText,
                headers
            });
        }
        return assetResponse;
    }
};
