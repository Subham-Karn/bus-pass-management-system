import { Router, type IRouter } from "express";
import { sql, eq } from "drizzle-orm";
import { db, busPassesTable, usersTable, busRoutesTable } from "@workspace/db";
import { GetRecentActivityQueryParams } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAdmin";

const router: IRouter = Router();

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const [totalUsers] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
  const [totalPasses] = await db.select({ count: sql<number>`count(*)::int` }).from(busPassesTable);
  const [pendingPasses] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(busPassesTable)
    .where(eq(busPassesTable.status, "pending"));
  const [approvedPasses] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(busPassesTable)
    .where(eq(busPassesTable.status, "approved"));
  const [rejectedPasses] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(busPassesTable)
    .where(eq(busPassesTable.status, "rejected"));
  const [totalRoutes] = await db.select({ count: sql<number>`count(*)::int` }).from(busRoutesTable);
  const [passesThisMonth] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(busPassesTable)
    .where(sql`${busPassesTable.createdAt} >= date_trunc('month', now())`);

  res.json({
    totalUsers: totalUsers.count,
    totalPasses: totalPasses.count,
    pendingPasses: pendingPasses.count,
    approvedPasses: approvedPasses.count,
    rejectedPasses: rejectedPasses.count,
    totalRoutes: totalRoutes.count,
    passesThisMonth: passesThisMonth.count,
  });
});

router.get("/admin/recent-activity", requireAdmin, async (req, res): Promise<void> => {
  const params = GetRecentActivityQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 10) : 10;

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
    .orderBy(sql`${busPassesTable.createdAt} DESC`)
    .limit(limit);

  const passes = rows.map((r) => ({
    id: r.pass.id,
    userId: r.pass.userId,
    userName: r.userName ?? null,
    userEmail: r.userEmail ?? null,
    routeId: r.pass.routeId,
    routeName: r.routeName ?? null,
    source: r.pass.source,
    destination: r.pass.destination,
    duration: r.pass.duration,
    age: r.pass.age,
    idProofType: r.pass.idProofType,
    idProofNumber: r.pass.idProofNumber,
    status: r.pass.status,
    passNumber: r.pass.passNumber,
    validFrom: r.pass.validFrom?.toISOString() ?? null,
    validUntil: r.pass.validUntil?.toISOString() ?? null,
    adminNote: r.pass.adminNote,
    createdAt: r.pass.createdAt.toISOString(),
    updatedAt: r.pass.updatedAt.toISOString(),
  }));

  res.json(passes);
});

export default router;
