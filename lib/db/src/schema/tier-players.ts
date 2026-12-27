import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
} from "drizzle-orm/pg-core";

export const tierPlayersTable = pgTable("tier_players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  skinName: text("skin_name"),
  power: integer("power").notNull().default(0),
  region: text("region").notNull().default("Europa"),
  tiers: jsonb("tiers")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
});

export type TierPlayer = typeof tierPlayersTable.$inferSelect;
export type InsertTierPlayer = typeof tierPlayersTable.$inferInsert;
