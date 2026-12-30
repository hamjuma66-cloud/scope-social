import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const WORLD = {
  slug: "the-lost-city",
  title: "The Lost City",
  tagline: "The Door Beneath the Lake",
  description: "A shared expedition through a vanished city. Choose a character, join a team and uncover its story."
};
const EPISODES = [
  {
    number: 1, title: "The Door Beneath the Lake", subtitle: "The first discovery",
    story: "At the edge of the vanished city, a stone doorway has appeared beneath the water. Five symbols glow across its surface. Your expedition must identify the sign that opens the ancient seal.",
    question: "The five carvings show a moon, a wave, a rising sun, a leaf and a star. The archivist says the city always began its day by greeting the horizon. Which symbol opens the door?",
    answers: ["The moon", "The rising sun", "The leaf"], correct: 1,
    success: "The seal releases. Water drains from the doorway and a stairway descends into the dark."
  },
  {
    number: 2, title: "The Sunken Archive", subtitle: "The records below",
    story: "Beyond the doorway lies an archive protected from the lake. A brass mechanism is missing one piece, and the city's last record is trapped behind it. Your expedition must restore the archive without destroying its memory.",
    question: "The archive inscription reads: “I have pages but no voice, a spine but no bones, and hold the memory of a city.” What belongs in the empty mechanism?",
    answers: ["A book", "A compass", "A lantern"], correct: 0,
    success: "The mechanism turns. The archive opens and reveals a map leading to the city's central tower."
  },
  {
    number: 3, title: "The Heart of the City", subtitle: "The final signal",
    story: "The map leads your team to a tower above the old city. A signal beacon is silent. Its power source is split between three chambers, and the city will remain hidden unless the beacon is restored.",
    question: "The tower can only be powered by joining the three things the city protected: knowledge, direction and light. Which set completes the circuit?",
    answers: ["Book, compass and lantern", "Crown, sword and shield", "Shell, feather and stone"], correct: 0,
    success: "The beacon shines across the lake. The Lost City is revealed, and your expedition completes its first great journey."
  }
];

function progressFor(rows: any[]) {
  const completed = [...new Set((rows || []).map(row => Number(row.episode_number)))].sort((a, b) => a - b);
  let unlocked = 1;
  while (completed.includes(unlocked)) unlocked++;
  return { completedEpisodes: completed, highestUnlockedEpisode: unlocked };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Sign in to play Living Worlds." }, 401);

  const url = Deno.env.get("SUPABASE_URL") || "";
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";
  if (!url || !anon || !service) return json({ error: "Living Worlds service is not configured." }, 503);

  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: auth, error: authError } = await userClient.auth.getUser(token);
  if (authError || !auth.user) return json({ error: "Your SCOPE session has expired. Sign in again." }, 401);
  const userId = auth.user.id;

  try {
    const body = await req.json();
    const action = String(body.action || "");
    if (!["catalog", "complete"].includes(action)) return json({ error: "Unknown Living Worlds action." }, 400);

    const readProgress = async () => {
      const { data, error } = await admin.from("scope_living_world_episode_progress")
        .select("episode_number,completed_at")
        .eq("user_id", userId).eq("world_slug", WORLD.slug)
        .order("episode_number", { ascending: true });
      if (error) throw error;
      return data || [];
    };

    const rows = await readProgress();
    const progress = progressFor(rows);

    if (action === "catalog") {
      return json({
        world: WORLD,
        progress,
        episodes: EPISODES.map(episode => ({
          number: episode.number, title: episode.title, subtitle: episode.subtitle,
          unlocked: episode.number <= progress.highestUnlockedEpisode,
          completed: progress.completedEpisodes.includes(episode.number),
          playable: episode.number <= progress.highestUnlockedEpisode
        }))
      });
    }

    const episodeNumber = Number(body.episodeNumber);
    const answerIndex = Number(body.answerIndex);
    const episode = EPISODES.find(item => item.number === episodeNumber);
    if (!Number.isInteger(episodeNumber) || !episode) return json({ error: "This episode does not exist." }, 404);
    if (progress.completedEpisodes.includes(episodeNumber)) {
      return json({ ok: true, alreadyCompleted: true, progress });
    }
    if (episodeNumber !== progress.highestUnlockedEpisode) {
      return json({ error: "Finish the previous episode before unlocking this one." }, 403);
    }
    if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= episode.answers.length) {
      return json({ error: "Choose one of the available answers." }, 400);
    }
    if (answerIndex !== episode.correct) {
      return json({ error: "That answer does not solve the expedition challenge. Try again." }, 422);
    }

    const teamId = body.teamId ? String(body.teamId).slice(0, 100) : null;
    const { error: insertError } = await admin.from("scope_living_world_episode_progress").insert({
      user_id: userId, world_slug: WORLD.slug, episode_number: episodeNumber, team_id: teamId
    });
    if (insertError) {
      const refreshed = progressFor(await readProgress());
      if (!refreshed.completedEpisodes.includes(episodeNumber)) throw insertError;
      return json({ ok: true, alreadyCompleted: true, progress: refreshed });
    }
    const refreshed = progressFor(await readProgress());
    return json({ ok: true, completed: true, success: episode.success, progress: refreshed });
  } catch (error) {
    console.error("scope-living-worlds:", error);
    return json({ error: "The expedition progress could not be saved. Please try again." }, 500);
  }
});
