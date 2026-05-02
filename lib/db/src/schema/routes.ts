import { pgTable, text, serial, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const busRoutesTable = pgTable("bus_routes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  fare: real("fare").notNull(),
  distance: real("distance"),
  frequency: text("frequency"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBusRouteSchema = createInsertSchema(busRoutesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBusRoute = z.infer<typeof insertBusRouteSchema>;
export type BusRoute = typeof busRoutesTable.$inferSelect;
