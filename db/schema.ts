import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  boolean,
  primaryKey,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// One row per registered SCOPE member (linked to their Netlify Identity account).
// `id` doubles as the central, sequential founding-member number.
export const members = pgTable("members", {
  id: serial().primaryKey(),
  userId: text("user_id").notNull().unique(),
  name: text().notNull(),
  email: text().notNull(),
  refCode: text("ref_code").notNull().unique(),
  referredBy: text("referred_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// A Social Impact community: a private room that a member creates and controls.
export const communities = pgTable("communities", {
  id: serial().primaryKey(),
  name: text().notNull(),
  focus: text().notNull().default(""),
  description: text().notNull().default(""),
  createdBy: text("created_by").notNull(),
  // When true, the admin has stopped the conversation: nobody can post.
  conversationStopped: boolean("conversation_stopped").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const communityMembers = pgTable(
  "community_members",
  {
    communityId: integer("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    role: text().notNull().default("member"), // 'admin' | 'member'
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.communityId, t.userId] }), index("community_members_user_idx").on(t.userId)],
);

// A member asking to be let into a community; the admin approves or declines.
export const joinRequests = pgTable(
  "join_requests",
  {
    id: serial().primaryKey(),
    communityId: integer("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    message: text().notNull().default(""),
    status: text().notNull().default("pending"), // 'pending' | 'approved' | 'declined'
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("join_requests_community_idx").on(t.communityId)],
);

// An admin inviting someone (by email) into a community.
export const invites = pgTable(
  "invites",
  {
    id: serial().primaryKey(),
    communityId: integer("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    email: text().notNull(), // stored lower-cased
    invitedBy: text("invited_by").notNull(),
    status: text().notNull().default("pending"), // 'pending' | 'accepted' | 'declined'
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("invites_email_idx").on(t.email),
    uniqueIndex("invites_community_email_idx").on(t.communityId, t.email),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: serial().primaryKey(),
    communityId: integer("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    body: text().notNull(),
    removed: boolean().notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("messages_community_idx").on(t.communityId, t.id)],
);
