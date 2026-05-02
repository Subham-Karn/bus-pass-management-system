import { Router, type IRouter } from "express";
import { eq, ilike, or, sql, and, SQL } from "drizzle-orm";
import { db, busPassesTable, usersTable, busRoutesTable } from "@workspace/db";
import { CreatePassBody, UpdatePassBody, ListPassesQueryParams, GetPassParams, UpdatePassParams } from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/requireAuth";

const router: IRouter = Router();

function formatPass(
  pass: typeof busPassesTable.$inferSelect,
  userName?: string | null,
  userEmail?: string | null,
  routeName?: string | null,
) {
  return {
    id: pass.id,
    userId: pass.userId,
    userName: userName ?? null,
    userEmail: userEmail ?? null,
    routeId: pass.routeId,
    routeName: routeName ?? null,
    source: pass.source,
    destination: pass.destination,
    duration: pass.duration,
    age: pass.age,
    idProofType: pass.idProofType,
    idProofNumber: pass.idProofNumber,
    status: pass.status,
    passNumber: pass.passNumber,
    validFrom: pass.validFrom?.toISOString() ?? null,
    validUntil: pass.validUntil?.toISOString() ?? null,
    adminNote: pass.adminNote,
    createdAt: pass.createdAt.toISOString(),
    updatedAt: pass.updatedAt.toISOString(),
  };
}

function generatePassNumber(): string {
  const now = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `BP${now.toString().slice(-8)}${random}`;
}

function getValidUntil(duration: string, from: Date): Date {
  const d = new Date(from);
  if (duration === "1_month") d.setMonth(d.getMonth() + 1);
  else if (duration === "3_months") d.setMonth(d.getMonth() + 3);
  else if (duration === "6_months") d.setMonth(d.getMonth() + 6);
  else if (duration === "1_year") d.setFullYear(d.getFullYear() + 1);
  return d;
}

router.get("/passes", requireAuth, async (req, res): Promise<void> => {
  const params = ListPassesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { status, userId, search, page = 1, limit = 20 } = params.data;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [];

  if (req.userRole !== "admin") {
    conditions.push(eq(busPassesTable.userId, req.userId!));
  } else if (userId) {
    conditions.push(eq(busPassesTable.userId, userId));
  }

  if (status) {
    conditions.push(eq(busPassesTable.status, status));
  }

  if (search) {
    conditions.push(
      or(
        ilike(usersTable.name, `%${search}%`),
        ilike(usersTable.email, `%${search}%`),
        ilike(busPassesTable.source, `%${search}%`),
        ilike(busPassesTable.destination, `%${search}%`),
      )!
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      pass: busPassesTable,
      userName: usersTable.name,
      userEmail: usersTable.email,
      routeName: busRoutesTable.name,
    })
    .from(busPassesTable)
    .leftJoin(usersTable, eq(busPassesTable.userId, usersTable.id))
    .leftJoin(busRoutesTable, eq(busPassesTable.routeId, busRoutesTable.id))
    .where(whereClause)
    .limit(limit)
    .offset(offset)
    .orderBy(sql`${busPassesTable.createdAt} DESC`);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(busPassesTable)
    .leftJoin(usersTable, eq(busPassesTable.userId, usersTable.id))
    .where(whereClause);

  const passes = rows.map((r) => formatPass(r.pass, r.userName, r.userEmail, r.routeName));
  res.json({ passes, total: count, page, limit });
});

router.post("/passes", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [pass] = await db
    .insert(busPassesTable)
    .values({ ...parsed.data, userId: req.userId!, status: "pending" })
    .returning();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  let routeName: string | null = null;
  if (pass.routeId) {
    const [route] = await db.select().from(busRoutesTable).where(eq(busRoutesTable.id, pass.routeId));
    routeName = route?.name ?? null;
  }
  res.status(201).json(formatPass(pass, user?.name, user?.email, routeName));
});

router.get("/passes/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetPassParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select({
      pass: busPassesTable,
      userName: usersTable.name,
      userEmail: usersTable.email,
      routeName: busRoutesTable.name,
    })
    .from(busPassesTable)
    .leftJoin(usersTable, eq(busPassesTable.userId, usersTable.id))
    .leftJoin(busRoutesTable, eq(busPassesTable.routeId, busRoutesTable.id))
    .where(eq(busPassesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Pass not found" });
    return;
  }
  if (req.userRole !== "admin" && row.pass.userId !== req.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  res.json(formatPass(row.pass, row.userName, row.userEmail, row.routeName));
});

router.patch("/passes/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const idParsed = UpdatePassParams.safeParse({ id: raw });
  if (!idParsed.success) {
    res.status(400).json({ error: idParsed.error.message });
    return;
  }
  const parsed = UpdatePassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Partial<typeof busPassesTable.$inferInsert> = {};
  if (parsed.data.status) updates.status = parsed.data.status;
  if (parsed.data.adminNote) updates.adminNote = parsed.data.adminNote;

  if (parsed.data.status === "approved") {
    const validFrom = parsed.data.validFrom ? new Date(parsed.data.validFrom) : new Date();
    const [existing] = await db.select().from(busPassesTable).where(eq(busPassesTable.id, idParsed.data.id));
    updates.passNumber = generatePassNumber();
    updates.validFrom = validFrom;
    updates.validUntil = getValidUntil(existing.duration, validFrom);
  }

  const [pass] = await db
    .update(busPassesTable)
    .set(updates)
    .where(eq(busPassesTable.id, idParsed.data.id))
    .returning();

  if (!pass) {
    res.status(404).json({ error: "Pass not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, pass.userId));
  let routeName: string | null = null;
  if (pass.routeId) {
    const [route] = await db.select().from(busRoutesTable).where(eq(busRoutesTable.id, pass.routeId));
    routeName = route?.name ?? null;
  }
  res.json(formatPass(pass, user?.name, user?.email, routeName));
});

export default router;
