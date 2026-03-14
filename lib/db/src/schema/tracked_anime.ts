import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const trackedAnimeTable = pgTable("tracked_anime", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  malId: integer("mal_id").notNull(),
  title: text("title").notNull(),
  imageUrl: text("image_url"),
  totalEpisodes: integer("total_episodes"),
  currentEpisode: integer("current_episode").default(0).notNull(),
  currentSeason: integer("current_season").default(1).notNull(),
  episodeDurationMin: integer("episode_duration_min").default(24).notNull(),
  status: text("status").default("watching").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTrackedAnimeSchema = createInsertSchema(trackedAnimeTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrackedAnime = z.infer<typeof insertTrackedAnimeSchema>;
export type TrackedAnime = typeof trackedAnimeTable.$inferSelect;
