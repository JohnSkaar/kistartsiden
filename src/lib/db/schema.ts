import { relations, sql } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const userStatus = pgEnum("user_status", ["active", "suspended"]);

/**
 * Livsløp for et prosjekt:
 *  scanning        – sendt inn/endret, automatisk kontroll pågår (ikke synlig)
 *  pending_review  – mistanke om brudd, venter på manuell vurdering (ikke synlig)
 *  published       – synlig for alle
 *  rejected        – avvist av moderator (ikke synlig)
 *  unpublished     – skjult av eier eller moderator (ikke synlig)
 */
export const projectStatus = pgEnum("project_status", [
  "scanning",
  "pending_review",
  "published",
  "rejected",
  "unpublished",
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    /** Fullt navn – vises aldri offentlig, bare for moderatorer. */
    name: text("name").notNull(),
    /** Offentlig, anonymt brukernavn: initialer + løpenummer, f.eks. «JS-007». */
    username: text("username"),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("user"),
    status: userStatus("status").notNull().default("active"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    termsVersion: text("terms_version").notNull(),
    termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email), uniqueIndex("users_username_idx").on(t.username)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 av sesjonstokenet. Selve tokenet lagres bare i brukerens cookie. */
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const emailTokens = pgTable("email_tokens", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose", { enum: ["verify", "reset"] }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ModerationFlag = {
  code: string;
  severity: "block" | "review" | "info";
  label: string;
  evidence?: string;
  source: "tekst" | "lenke" | "nettside" | "ki" | "rapport" | "system";
};

export type AiVerdict = {
  verdict: "ok" | "review" | "block";
  categories: string[];
  reasoning: string;
  model: string;
};

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    url: text("url").notNull(),
    repoUrl: text("repo_url"),
    category: text("category").notNull(),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    // Felt fra første versjon av skjemaet. Ikke lenger spurt om eller vist offentlig.
    aiTools: text("ai_tools").notNull().default(""),
    dataSources: text("data_sources"),
    license: text("license").notNull().default(""),
    personalData: text("personal_data").notNull().default("unknown"),
    riskArea: text("risk_area").notNull().default("none"),
    status: projectStatus("status").notNull().default("scanning"),
    /** Settes når en moderator har grepet inn. Da kan endringer aldri publiseres automatisk. */
    requiresManualReview: boolean("requires_manual_review").notNull().default(false),
    riskScore: integer("risk_score").notNull().default(0),
    flags: jsonb("flags").$type<ModerationFlag[]>().notNull().default([]),
    aiVerdict: jsonb("ai_verdict").$type<AiVerdict | null>(),
    pageTitle: text("page_title"),
    pageHash: text("page_hash"),
    pageCheckedAt: timestamp("page_checked_at", { withTimezone: true }),
    /** Tidspunkt for siste skjermbilde av siden (brukes også til å bryte mellomlager). */
    screenshotAt: timestamp("screenshot_at", { withTimezone: true }),
    lastScanAt: timestamp("last_scan_at", { withTimezone: true }),
    reviewNote: text("review_note"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("projects_slug_idx").on(t.slug),
    index("projects_status_idx").on(t.status),
    index("projects_owner_idx").on(t.ownerId),
  ],
);

export const declarations = pgTable(
  "declarations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    version: text("version").notNull(),
    items: jsonb("items").$type<string[]>().notNull(),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("declarations_project_idx").on(t.projectId)],
);

export const moderationEvents = pgTable(
  "moderation_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    actor: text("actor", { enum: ["system", "admin", "owner", "report"] }).notNull(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    fromStatus: text("from_status"),
    toStatus: text("to_status"),
    reason: text("reason"),
    details: jsonb("details").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("moderation_events_project_idx").on(t.projectId)],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
    reason: text("reason").notNull(),
    message: text("message"),
    ipHash: text("ip_hash"),
    status: text("status", { enum: ["open", "resolved"] }).notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reports_project_idx").on(t.projectId)],
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("rate_limits_key_idx").on(t.key, t.createdAt)],
);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/** Skjermbilde av den lenkede siden – «et glimt inn» som vises på kortene. */
export const projectScreenshots = pgTable("project_screenshots", {
  projectId: uuid("project_id")
    .primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  image: bytea("image").notNull(),
  contentType: text("content_type").notNull(),
  takenAt: timestamp("taken_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Private meldinger mellom medlemmer. E-postadresser deles aldri – svar skjer på siden. */
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientId: uuid("recipient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    reportedAt: timestamp("reported_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("messages_recipient_idx").on(t.recipientId, t.createdAt), index("messages_sender_idx").on(t.senderId, t.createdAt)],
);

export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
  declarations: many(declarations),
  events: many(moderationEvents),
  reports: many(reports),
}));

export type User = typeof users.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type ProjectStatus = Project["status"];
