import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const caregiverSettingsTable = pgTable("caregiver_settings", {
  id: serial("id").primaryKey(),
  caregiverName: text("caregiver_name").notNull(),
  caregiverPhone: text("caregiver_phone").notNull(),
  childName: text("child_name").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCaregiverSettingsSchema = createInsertSchema(caregiverSettingsTable).omit({ id: true, updatedAt: true });
export type InsertCaregiverSettings = z.infer<typeof insertCaregiverSettingsSchema>;
export type CaregiverSettings = typeof caregiverSettingsTable.$inferSelect;
