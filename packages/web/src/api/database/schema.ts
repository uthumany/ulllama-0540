import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export * from "./auth-schema";

const now = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;

/** Virtual filesystem nodes (files + directories) per user */
export const fsNodes = sqliteTable(
  "fs_nodes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    parentId: text("parent_id"), // null = root
    name: text("name").notNull(),
    type: text("type", { enum: ["file", "dir"] }).notNull(),
    content: text("content").default(""), // file content (text)
    mime: text("mime").default("text/plain"),
    size: integer("size").default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(now).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(now).notNull(),
  },
  (t) => [index("fs_user_idx").on(t.userId), index("fs_parent_idx").on(t.parentId)],
);

/** Apps installed by a user (beyond the always-present core apps) */
export const installedApps = sqliteTable(
  "installed_apps",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    appKey: text("app_key").notNull(),
    manifestJson: text("manifest_json").notNull().default("{}"),
    installedAt: integer("installed_at", { mode: "timestamp_ms" }).default(now).notNull(),
  },
  (t) => [index("apps_user_idx").on(t.userId)],
);

/** Per-user OS settings (single row) */
export const settings = sqliteTable("settings", {
  userId: text("user_id").primaryKey(),
  theme: text("theme").default("dark"),
  accent: text("accent").default("#F5A524"),
  wallpaper: text("wallpaper").default("midnight"),
  json: text("json").default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(now).notNull(),
});

/** Notes app entries */
export const notes = sqliteTable(
  "notes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    title: text("title").notNull().default("Untitled"),
    markdown: text("markdown").default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(now).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(now).notNull(),
  },
  (t) => [index("notes_user_idx").on(t.userId)],
);

/** Chat rooms */
export const chatRooms = sqliteTable("chat_rooms", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  isDirect: integer("is_direct", { mode: "boolean" }).default(false),
  createdBy: text("created_by").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(now).notNull(),
});

/** Chat room membership */
export const chatMembers = sqliteTable(
  "chat_members",
  {
    id: text("id").primaryKey(),
    roomId: text("room_id").notNull(),
    userId: text("user_id").notNull(),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" }).default(now).notNull(),
  },
  (t) => [index("cm_room_idx").on(t.roomId), index("cm_user_idx").on(t.userId)],
);

/** Chat messages */
export const chatMessages = sqliteTable(
  "chat_messages",
  {
    id: text("id").primaryKey(),
    roomId: text("room_id").notNull(),
    userId: text("user_id").notNull(),
    body: text("body").notNull().default(""),
    mediaUrl: text("media_url"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(now).notNull(),
  },
  (t) => [index("msg_room_idx").on(t.roomId)],
);
