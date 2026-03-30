import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sessionsTable = pgTable("medikid_sessions", {
  id: serial("id").primaryKey(),
  location: text("location").notNull().default("Unknown"),
  characterName: text("character_name").notNull().default("Buddy"),
  chatSummary: text("chat_summary"),
  painLevel: integer("pain_level"),
  bodyPart: text("body_part"),
  isHighPain: boolean("is_high_pain").notNull().default(false),
  isSafeguarding: boolean("is_safeguarding").notNull().default(false),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ id: true, startedAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessionsTable.$inferSelect;
