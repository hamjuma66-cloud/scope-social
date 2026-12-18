import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { communities, communityMembers, invites, joinRequests, members, messages } from "../../db/schema.js";

type Member = typeof members.$inferSelect;

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function makeRefCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SC";
  for (let i = 0; i < 7; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/** Returns the signed-in member, creating their SCOPE profile on first visit. */
async function requireMember(body?: Record<string, unknown>): Promise<Member> {
  const user = await getUser();
  if (!user || !user.email) throw new HttpError(401, "Please log in to continue.");

  const [existing] = await db.select().from(members).where(eq(members.userId, user.id));
  if (existing) return existing;

  const name =
    clean(body?.name, 60) || clean(user.name, 60) || clean(user.userMetadata?.full_name, 60) || user.email.split("@")[0];
  let referredBy: string | null = clean(body?.ref, 20).toUpperCase() || null;
  if (referredBy) {
    const [referrer] = await db.select({ id: members.id }).from(members).where(eq(members.refCode, referredBy));
    if (!referrer) referredBy = null;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const [created] = await db
      .insert(members)
      .values({ userId: user.id, name, email: user.email.toLowerCase(), refCode: makeRefCode(), referredBy })
      .onConflictDoNothing()
      .returning();
    if (created) return created;
    // Either another request created this user's row, or the referral code collided.
    const [raced] = await db.select().from(members).where(eq(members.userId, user.id));
    if (raced) return raced;
  }
  throw new HttpError(500, "Could not create your membership. Please try again.");
}

async function getRole(communityId: number, userId: string): Promise<string | null> {
  const [row] = await db
    .select({ role: communityMembers.role })
    .from(communityMembers)
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.userId, userId)));
  return row?.role ?? null;
}

async function getCommunity(id: number) {
  const [community] = await db.select().from(communities).where(eq(communities.id, id));
  if (!community) throw new HttpError(404, "Community not found.");
  return community;
}

async function requireRole(communityId: number, userId: string, needed: "member" | "admin") {
  const role = await getRole(communityId, userId);
  if (!role) throw new HttpError(403, "Only members of this community can do that.");
  if (needed === "admin" && role !== "admin") throw new HttpError(403, "Only community admins can do that.");
  return role;
}

async function adminCount(communityId: number) {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(communityMembers)
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.role, "admin")));
  return row?.n ?? 0;
}

// ---------- Handlers ----------

async function getMe(me: Member) {
  const [refs] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(members)
    .where(eq(members.referredBy, me.refCode));

  const myInvites = await db
    .select({
      id: invites.id,
      communityId: communities.id,
      communityName: communities.name,
      focus: communities.focus,
      invitedBy: members.name,
    })
    .from(invites)
    .innerJoin(communities, eq(communities.id, invites.communityId))
    .leftJoin(members, eq(members.userId, invites.invitedBy))
    .where(and(eq(invites.email, me.email), eq(invites.status, "pending")))
    .orderBy(desc(invites.createdAt));

  return json({
    member: { number: me.id, name: me.name, email: me.email, refCode: me.refCode, joined: me.createdAt },
    referralCount: refs?.n ?? 0,
    invites: myInvites,
  });
}

async function listCommunities(me: Member) {
  const rows = await db
    .select({
      id: communities.id,
      name: communities.name,
      focus: communities.focus,
      description: communities.description,
      conversationStopped: communities.conversationStopped,
      createdAt: communities.createdAt,
      creatorName: members.name,
      memberCount: sql<number>`(select count(*)::int from community_members cm where cm.community_id = ${communities.id})`,
    })
    .from(communities)
    .leftJoin(members, eq(members.userId, communities.createdBy))
    .orderBy(desc(communities.createdAt));

  const ids = rows.map((r) => r.id);
  const roles = ids.length
    ? await db
        .select({ communityId: communityMembers.communityId, role: communityMembers.role })
        .from(communityMembers)
        .where(and(eq(communityMembers.userId, me.userId), inArray(communityMembers.communityId, ids)))
    : [];
  const pending = ids.length
    ? await db
        .select({ communityId: joinRequests.communityId })
        .from(joinRequests)
        .where(and(eq(joinRequests.userId, me.userId), eq(joinRequests.status, "pending")))
    : [];
  const invited = await db
    .select({ communityId: invites.communityId, id: invites.id })
    .from(invites)
    .where(and(eq(invites.email, me.email), eq(invites.status, "pending")));

  const roleMap = new Map(roles.map((r) => [r.communityId, r.role]));
  const pendingSet = new Set(pending.map((p) => p.communityId));
  const inviteMap = new Map(invited.map((i) => [i.communityId, i.id]));

  return json({
    communities: rows.map((r) => ({
      ...r,
      status: roleMap.get(r.id) ?? (inviteMap.has(r.id) ? "invited" : pendingSet.has(r.id) ? "requested" : "none"),
      inviteId: inviteMap.get(r.id) ?? null,
    })),
  });
}

async function createCommunity(me: Member, body: Record<string, unknown>) {
  const name = clean(body.name, 80);
  if (name.length < 3) throw new HttpError(400, "Give your community a name (at least 3 characters).");
  const [community] = await db
    .insert(communities)
    .values({ name, focus: clean(body.focus, 60), description: clean(body.description, 600), createdBy: me.userId })
    .returning();
  await db.insert(communityMembers).values({ communityId: community.id, userId: me.userId, role: "admin" });
  return json({ community }, 201);
}

async function communityDetail(me: Member, id: number) {
  const community = await getCommunity(id);
  const role = await getRole(id, me.userId);
  const base = {
    id: community.id,
    name: community.name,
    focus: community.focus,
    description: community.description,
    conversationStopped: community.conversationStopped,
    createdAt: community.createdAt,
    myRole: role,
  };
  if (!role) return json({ community: base });

  const memberList = await db
    .select({ userId: communityMembers.userId, role: communityMembers.role, name: members.name, joinedAt: communityMembers.joinedAt })
    .from(communityMembers)
    .leftJoin(members, eq(members.userId, communityMembers.userId))
    .where(eq(communityMembers.communityId, id))
    .orderBy(asc(communityMembers.joinedAt));

  let requests: unknown[] = [];
  let pendingInvites: unknown[] = [];
  if (role === "admin") {
    requests = await db
      .select({ id: joinRequests.id, name: members.name, email: members.email, message: joinRequests.message, createdAt: joinRequests.createdAt })
      .from(joinRequests)
      .leftJoin(members, eq(members.userId, joinRequests.userId))
      .where(and(eq(joinRequests.communityId, id), eq(joinRequests.status, "pending")))
      .orderBy(asc(joinRequests.createdAt));
    pendingInvites = await db
      .select({ id: invites.id, email: invites.email, createdAt: invites.createdAt })
      .from(invites)
      .where(and(eq(invites.communityId, id), eq(invites.status, "pending")))
      .orderBy(desc(invites.createdAt));
  }

  return json({ community: base, members: memberList, requests, invites: pendingInvites, me: me.userId });
}

async function requestToJoin(me: Member, id: number, body: Record<string, unknown>) {
  await getCommunity(id);
  if (await getRole(id, me.userId)) throw new HttpError(400, "You are already a member of this community.");
  const [existing] = await db
    .select({ id: joinRequests.id })
    .from(joinRequests)
    .where(and(eq(joinRequests.communityId, id), eq(joinRequests.userId, me.userId), eq(joinRequests.status, "pending")));
  if (existing) return json({ ok: true, status: "requested" });
  await db.insert(joinRequests).values({ communityId: id, userId: me.userId, message: clean(body.message, 300) });
  return json({ ok: true, status: "requested" }, 201);
}

async function decideRequest(me: Member, id: number, requestId: number, body: Record<string, unknown>) {
  await requireRole(id, me.userId, "admin");
  const action = body.action === "approve" ? "approved" : body.action === "decline" ? "declined" : null;
  if (!action) throw new HttpError(400, "Choose approve or decline.");
  const [request] = await db
    .update(joinRequests)
    .set({ status: action })
    .where(and(eq(joinRequests.id, requestId), eq(joinRequests.communityId, id), eq(joinRequests.status, "pending")))
    .returning();
  if (!request) throw new HttpError(404, "That request has already been handled.");
  if (action === "approved") {
    await db.insert(communityMembers).values({ communityId: id, userId: request.userId, role: "member" }).onConflictDoNothing();
  }
  return json({ ok: true });
}

async function inviteMember(me: Member, id: number, body: Record<string, unknown>) {
  await requireRole(id, me.userId, "admin");
  const email = clean(body.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");

  const [invitee] = await db.select().from(members).where(eq(members.email, email));
  if (invitee && (await getRole(id, invitee.userId))) throw new HttpError(400, "That person is already a member.");

  await db
    .insert(invites)
    .values({ communityId: id, email, invitedBy: me.userId })
    .onConflictDoUpdate({
      target: [invites.communityId, invites.email],
      set: { status: "pending", invitedBy: me.userId, createdAt: new Date() },
    });
  return json({ ok: true, registered: Boolean(invitee) }, 201);
}

async function cancelInvite(me: Member, id: number, inviteId: number) {
  await requireRole(id, me.userId, "admin");
  await db.delete(invites).where(and(eq(invites.id, inviteId), eq(invites.communityId, id)));
  return json({ ok: true });
}

async function answerInvite(me: Member, inviteId: number, body: Record<string, unknown>) {
  const action = body.action === "accept" ? "accepted" : body.action === "decline" ? "declined" : null;
  if (!action) throw new HttpError(400, "Choose accept or decline.");
  const [invite] = await db
    .update(invites)
    .set({ status: action })
    .where(and(eq(invites.id, inviteId), eq(invites.email, me.email), eq(invites.status, "pending")))
    .returning();
  if (!invite) throw new HttpError(404, "This invitation is no longer available.");
  if (action === "accepted") {
    await db.insert(communityMembers).values({ communityId: invite.communityId, userId: me.userId, role: "member" }).onConflictDoNothing();
    await db
      .update(joinRequests)
      .set({ status: "approved" })
      .where(and(eq(joinRequests.communityId, invite.communityId), eq(joinRequests.userId, me.userId), eq(joinRequests.status, "pending")));
  }
  return json({ ok: true, communityId: invite.communityId });
}

async function listMessages(me: Member, id: number) {
  const community = await getCommunity(id);
  const role = await requireRole(id, me.userId, "member");
  const rows = await db
    .select({
      id: messages.id,
      userId: messages.userId,
      body: messages.body,
      removed: messages.removed,
      createdAt: messages.createdAt,
      name: members.name,
    })
    .from(messages)
    .leftJoin(members, eq(members.userId, messages.userId))
    .where(eq(messages.communityId, id))
    .orderBy(desc(messages.id))
    .limit(150);

  return json({
    conversationStopped: community.conversationStopped,
    myRole: role,
    me: me.userId,
    messages: rows.reverse().map((m) => (m.removed ? { ...m, body: "" } : m)),
  });
}

async function postMessage(me: Member, id: number, body: Record<string, unknown>) {
  const community = await getCommunity(id);
  await requireRole(id, me.userId, "member");
  if (community.conversationStopped) throw new HttpError(423, "The admin has stopped this conversation.");
  const text = clean(body.body, 2000);
  if (!text) throw new HttpError(400, "Write a message first.");
  const [message] = await db.insert(messages).values({ communityId: id, userId: me.userId, body: text }).returning();
  return json({ message }, 201);
}

async function removeMessage(me: Member, id: number, messageId: number) {
  await requireRole(id, me.userId, "admin");
  await db.update(messages).set({ removed: true }).where(and(eq(messages.id, messageId), eq(messages.communityId, id)));
  return json({ ok: true });
}

async function setConversation(me: Member, id: number, body: Record<string, unknown>) {
  await requireRole(id, me.userId, "admin");
  const stopped = body.stopped === true;
  await db.update(communities).set({ conversationStopped: stopped }).where(eq(communities.id, id));
  return json({ ok: true, conversationStopped: stopped });
}

async function removeMember(me: Member, id: number, userId: string) {
  await requireRole(id, me.userId, "admin");
  if (userId === me.userId) throw new HttpError(400, "Use “Leave community” to remove yourself.");
  const role = await getRole(id, userId);
  if (!role) throw new HttpError(404, "That person is not a member.");
  if (role === "admin") throw new HttpError(400, "Remove their admin role before removing them.");
  await db.delete(communityMembers).where(and(eq(communityMembers.communityId, id), eq(communityMembers.userId, userId)));
  return json({ ok: true });
}

async function setMemberRole(me: Member, id: number, userId: string, body: Record<string, unknown>) {
  await requireRole(id, me.userId, "admin");
  const role = body.role === "admin" ? "admin" : body.role === "member" ? "member" : null;
  if (!role) throw new HttpError(400, "Choose admin or member.");
  const current = await getRole(id, userId);
  if (!current) throw new HttpError(404, "That person is not a member.");
  if (current === "admin" && role === "member" && (await adminCount(id)) <= 1) {
    throw new HttpError(400, "A community needs at least one admin.");
  }
  await db
    .update(communityMembers)
    .set({ role })
    .where(and(eq(communityMembers.communityId, id), eq(communityMembers.userId, userId)));
  return json({ ok: true });
}

async function leaveCommunity(me: Member, id: number) {
  const role = await requireRole(id, me.userId, "member");
  if (role === "admin" && (await adminCount(id)) <= 1) {
    throw new HttpError(400, "You are the only admin. Make someone else an admin before leaving.");
  }
  await db.delete(communityMembers).where(and(eq(communityMembers.communityId, id), eq(communityMembers.userId, me.userId)));
  return json({ ok: true });
}

// ---------- Router ----------

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const method = req.method;

  try {
    const body = method === "POST" ? await readBody(req) : {};
    const me = await requireMember(body);
    const [resource, rawId, sub, rawSubId, action] = parts;
    const id = Number(rawId);
    const subId = Number(rawSubId);

    if (resource === "me" && !rawId) return getMe(me);

    if (resource === "invites" && rawId && method === "POST") return answerInvite(me, id, body);

    if (resource === "communities") {
      if (!rawId) {
        if (method === "GET") return listCommunities(me);
        if (method === "POST") return createCommunity(me, body);
      } else if (Number.isInteger(id)) {
        if (!sub && method === "GET") return communityDetail(me, id);
        if (sub === "request" && method === "POST") return requestToJoin(me, id, body);
        if (sub === "leave" && method === "POST") return leaveCommunity(me, id);
        if (sub === "conversation" && method === "POST") return setConversation(me, id, body);
        if (sub === "requests" && rawSubId && method === "POST") return decideRequest(me, id, subId, body);
        if (sub === "invites" && !rawSubId && method === "POST") return inviteMember(me, id, body);
        if (sub === "invites" && rawSubId && method === "DELETE") return cancelInvite(me, id, subId);
        if (sub === "messages" && !rawSubId) {
          if (method === "GET") return listMessages(me, id);
          if (method === "POST") return postMessage(me, id, body);
        }
        if (sub === "messages" && rawSubId && action === "remove" && method === "POST") return removeMessage(me, id, subId);
        if (sub === "members" && rawSubId && action === "remove" && method === "POST") return removeMember(me, id, rawSubId);
        if (sub === "members" && rawSubId && action === "role" && method === "POST") return setMemberRole(me, id, rawSubId, body);
      }
    }
    return json({ error: "Not found." }, 404);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    console.error(error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
};

export const config: Config = {
  path: "/api/*",
};
