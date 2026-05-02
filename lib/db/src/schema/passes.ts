import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { busRoutesTable } from "./routes";

export const busPassesTable = pgTable("bus_passes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  routeId: integer("route_id").references(() => busRoutesTable.id, { onDelete: "set null" }),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  duration: text("duration").notNull(),
  age: integer("age").notNull(),
  idProofType: text("id_proof_type").notNull(),
  idProofNumber: text("id_proof_number").notNull(),
  status: text("status").notNull().default("pending"),
  passNumber: text("pass_number"),
  validFrom: timestamp("valid_from", { withTimezone: true }),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBusPassSchema = createInsertSchema(busPassesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBusPass = z.infer<typeof insertBusPassSchema>;
export type BusPass = typeof busPassesTable.$inferSelect;
