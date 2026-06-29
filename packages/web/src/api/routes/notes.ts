import { Hono } from "hono";
import { and, eq, desc } from "drizzle-orm";
import { db } from "../database";
import { notes } from "../database/schema";
import { requireAuth } from "../middleware/auth";

type Vars = { Variables: { user: { id: string } | null } };

export const notesRoutes = new Hono<Vars>()
  .use(requireAuth)
  .get("/", async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select()
      .from(notes)
      .where(eq(notes.userId, user.id))
      .orderBy(desc(notes.updatedAt));
    return c.json({ notes: rows }, 200);
  })
  .post("/create", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ title?: string; markdown?: string }>();
    const id = crypto.randomUUID();
    await db.insert(notes).values({
      id,
      userId: user.id,
      title: body.title ?? "Untitled",
      markdown: body.markdown ?? "",
    });
    const [row] = await db.select().from(notes).where(eq(notes.id, id));
    return c.json({ note: row }, 200);
  })
  .post("/update", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string; title?: string; markdown?: string }>();
    await db
      .update(notes)
      .set({
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.markdown !== undefined ? { markdown: body.markdown } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(notes.id, body.id), eq(notes.userId, user.id)));
    return c.json({ ok: true }, 200);
  })
  .post("/delete", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string }>();
    await db.delete(notes).where(and(eq(notes.id, body.id), eq(notes.userId, user.id)));
    return c.json({ ok: true }, 200);
  });
