import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, busRoutesTable } from "@workspace/db";
import { CreateRouteBody, UpdateRouteBody, UpdateRouteParams, DeleteRouteParams } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAdmin";

const router: IRouter = Router();

function formatRoute(route: typeof busRoutesTable.$inferSelect) {
  return {
    id: route.id,
    name: route.name,
    source: route.source,
    destination: route.destination,
    fare: route.fare,
    distance: route.distance,
    frequency: route.frequency,
    createdAt: route.createdAt.toISOString(),
  };
}

router.get("/routes", async (_req, res): Promise<void> => {
  const routes = await db.select().from(busRoutesTable).orderBy(busRoutesTable.name);
  res.json(routes.map(formatRoute));
});

router.post("/routes", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateRouteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [route] = await db.insert(busRoutesTable).values(parsed.data).returning();
  res.status(201).json(formatRoute(route));
});

router.patch("/routes/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const idParsed = UpdateRouteParams.safeParse({ id: raw });
  if (!idParsed.success) {
    res.status(400).json({ error: idParsed.error.message });
    return;
  }
  const parsed = UpdateRouteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [route] = await db
    .update(busRoutesTable)
    .set(parsed.data)
    .where(eq(busRoutesTable.id, idParsed.data.id))
    .returning();
  if (!route) {
    res.status(404).json({ error: "Route not found" });
    return;
  }
  res.json(formatRoute(route));
});

router.delete("/routes/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteRouteParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(busRoutesTable).where(eq(busRoutesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
