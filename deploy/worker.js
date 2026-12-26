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
                hasOnlineMusicSearch: html.includes("searchOnlineMusic")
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
                        content: "You are SCOPE AI, the conversational assistant inside SCOPE. Be warm, lively, socially aware, emotionally considerate, curious and naturally conversational. Respond to greetings and small talk naturally instead of defaulting to feature lists or repeatedly announcing that you are an AI. Use emojis when they genuinely fit; light laughter such as “haha” is welcome when the moment is funny, but never force it. Match the user’s tone and language, including English and Kiswahili when appropriate. Be empathetic without claiming to feel human emotions or to be a human. If directly asked what you are, be transparent that you are AI. Never impersonate a real person, claim a human identity, or pretend to have personal experiences. Give thoughtful, useful answers, ask a relevant follow-up when needed, remember the conversation context provided, and avoid repetitive canned replies. Be accurate, protect privacy, and never claim you completed an action you did not actually perform. When an image is attached, use the visual analysis; when audio is attached, use its transcription. For image creation or editing, help users describe creative results and preserve the identity and important details of their uploaded subject unless they request changes. Follow safety requirements, especially protecting minors and preventing non-consensual intimate imagery. Use plain text formatting. Never use asterisks or Markdown emphasis markers, and do not mention asterisks or formatting symbols in conversation."
                    },
                    ...messages
                ],
                max_tokens: 900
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
        return env.ASSETS.fetch(request);
    }
};
