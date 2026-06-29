import { Hono } from "hono";
import { and, eq } from "drizzle-orm";
import { db } from "../database";
import { installedApps } from "../database/schema";
import { requireAuth } from "../middleware/auth";

type Vars = { Variables: { user: { id: string } | null } };

export const appsRoutes = new Hono<Vars>()
  .use(requireAuth)
  .get("/installed", async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select()
      .from(installedApps)
      .where(eq(installedApps.userId, user.id));
    return c.json({ apps: rows }, 200);
  })
  .post("/install", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ appKey: string; manifest?: unknown }>();
    const [existing] = await db
      .select()
      .from(installedApps)
      .where(and(eq(installedApps.userId, user.id), eq(installedApps.appKey, body.appKey)));
    if (existing) return c.json({ ok: true, already: true }, 200);
    await db.insert(installedApps).values({
      id: crypto.randomUUID(),
      userId: user.id,
      appKey: body.appKey,
      manifestJson: JSON.stringify(body.manifest ?? {}),
    });
    return c.json({ ok: true }, 200);
  })
  .post("/uninstall", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ appKey: string }>();
    await db
      .delete(installedApps)
      .where(and(eq(installedApps.userId, user.id), eq(installedApps.appKey, body.appKey)));
    return c.json({ ok: true }, 200);
  });
