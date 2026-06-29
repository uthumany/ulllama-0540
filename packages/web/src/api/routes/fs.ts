import { Hono } from "hono";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../database";
import { fsNodes } from "../database/schema";
import { requireAuth } from "../middleware/auth";

type Vars = { Variables: { user: { id: string } | null } };

const rid = () => crypto.randomUUID();

export const fsRoutes = new Hono<Vars>()
  .use(requireAuth)
  // list children of a directory (parentId omitted = root)
  .get("/list", async (c) => {
    const user = c.get("user")!;
    const parentId = c.req.query("parentId") ?? null;
    const rows = await db
      .select()
      .from(fsNodes)
      .where(
        parentId
          ? and(eq(fsNodes.userId, user.id), eq(fsNodes.parentId, parentId))
          : and(eq(fsNodes.userId, user.id), isNull(fsNodes.parentId)),
      );
    return c.json({ nodes: rows }, 200);
  })
  // full tree for the user (used to seed the in-memory VFS)
  .get("/tree", async (c) => {
    const user = c.get("user")!;
    const rows = await db.select().from(fsNodes).where(eq(fsNodes.userId, user.id));
    return c.json({ nodes: rows }, 200);
  })
  .get("/node/:id", async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    const [row] = await db
      .select()
      .from(fsNodes)
      .where(and(eq(fsNodes.id, id), eq(fsNodes.userId, user.id)));
    if (!row) return c.json({ message: "Not found" }, 404);
    return c.json({ node: row }, 200);
  })
  .post("/create", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{
      parentId?: string | null;
      name: string;
      type: "file" | "dir";
      content?: string;
      mime?: string;
    }>();
    const id = rid();
    const content = body.content ?? "";
    await db.insert(fsNodes).values({
      id,
      userId: user.id,
      parentId: body.parentId ?? null,
      name: body.name,
      type: body.type,
      content,
      mime: body.mime ?? (body.type === "dir" ? "inode/directory" : "text/plain"),
      size: content.length,
    });
    const [row] = await db.select().from(fsNodes).where(eq(fsNodes.id, id));
    return c.json({ node: row }, 200);
  })
  .post("/write", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string; content: string }>();
    await db
      .update(fsNodes)
      .set({ content: body.content, size: body.content.length, updatedAt: new Date() })
      .where(and(eq(fsNodes.id, body.id), eq(fsNodes.userId, user.id)));
    return c.json({ ok: true }, 200);
  })
  .post("/rename", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string; name: string }>();
    await db
      .update(fsNodes)
      .set({ name: body.name, updatedAt: new Date() })
      .where(and(eq(fsNodes.id, body.id), eq(fsNodes.userId, user.id)));
    return c.json({ ok: true }, 200);
  })
  .post("/move", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string; parentId: string | null }>();
    await db
      .update(fsNodes)
      .set({ parentId: body.parentId, updatedAt: new Date() })
      .where(and(eq(fsNodes.id, body.id), eq(fsNodes.userId, user.id)));
    return c.json({ ok: true }, 200);
  })
  .post("/delete", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ id: string }>();
    // recursive delete
    const all = await db.select().from(fsNodes).where(eq(fsNodes.userId, user.id));
    const toDelete = new Set<string>([body.id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of all) {
        if (n.parentId && toDelete.has(n.parentId) && !toDelete.has(n.id)) {
          toDelete.add(n.id);
          changed = true;
        }
      }
    }
    for (const id of toDelete) {
      await db.delete(fsNodes).where(and(eq(fsNodes.id, id), eq(fsNodes.userId, user.id)));
    }
    return c.json({ ok: true, deleted: [...toDelete] }, 200);
  });
