import { pgTable, serial, varchar, text, date, timestamp, json } from "drizzle-orm/pg-core";

export const entries = pgTable("entries", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  date: date("date").notNull(),
  eventName: varchar("event_name", { length: 100 }).notNull(),
  targetAudience: varchar("target_audience", { length: 100 }).notNull(),
  impact: varchar("impact", { length: 500 }).notNull(),
  eventDetails: text("event_details").notNull(),
  moodTag: varchar("mood_tag", { length: 20 }).notNull(),
  summary: varchar("summary", { length: 200 }).notNull(),
  suggestions: json("suggestions").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Entry = typeof entries.$inferSelect;
export type NewEntry = typeof entries.$inferInsert;
