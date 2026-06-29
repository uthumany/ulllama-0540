import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../database";
import { settings } from "../database/schema";
import { requireAuth } from "../middleware/auth";

type Vars = { Variables: { user: { id: string } | null } };

export const settingsRoutes = new Hono<Vars>()
  .use(requireAuth)
  .get("/", async (c) => {
    const user = c.get("user")!;
    const [row] = await db.select().from(settings).where(eq(settings.userId, user.id));
    if (!row) {
      const def = {
        userId: user.id,
        theme: "dark",
        accent: "#F5A524",
        wallpaper: "midnight",
        json: "{}",
      };
      await db.insert(settings).values(def);
      return c.json({ settings: { ...def, updatedAt: Date.now() } }, 200);
    }
    return c.json({ settings: row }, 200);
  })
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{
      theme?: string;
      accent?: string;
      wallpaper?: string;
      json?: string;
    }>();
    const [existing] = await db.select().from(settings).where(eq(settings.userId, user.id));
    if (!existing) {
      await db.insert(settings).values({ userId: user.id, ...body });
    } else {
      await db
        .update(settings)
        .set({ ...body, updatedAt: new Date() })
        .where(eq(settings.userId, user.id));
    }
    const [row] = await db.select().from(settings).where(eq(settings.userId, user.id));
    return c.json({ settings: row }, 200);
  });
