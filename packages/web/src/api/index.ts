import { Hono } from "hono";
import { cors } from "hono/cors";
import { generateText } from "ai";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { fsRoutes } from "./routes/fs";
import { appsRoutes } from "./routes/apps";
import { settingsRoutes } from "./routes/settings";
import { notesRoutes } from "./routes/notes";
import { gateway } from "./agent/gateway";

type Vars = {
  Variables: {
    user: { id: string; email: string; name: string } | null;
    session: unknown;
  };
};

const app = new Hono<Vars>()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use(authMiddleware)
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .get("/me", (c) => {
    const user = c.get("user");
    return c.json({ user }, 200);
  })
  // AI assistant — plain text generation for OS AI app + terminal AI
  .post("/ai/chat", async (c) => {
    if (!c.get("user")) return c.json({ message: "Unauthorized" }, 401);
    const { prompt, system } = await c.req.json<{ prompt: string; system?: string }>();
    const { text } = await generateText({
      model: gateway("anthropic/claude-haiku-4.5"),
      system:
        system ??
        "You are UthLmaan AI, the built-in assistant of UthLmaan OS — a flat, modern web operating system. Be concise, helpful, and a little witty. Answer in plain text.",
      prompt,
    });
    return c.json({ text }, 200);
  })
  .route("/fs", fsRoutes)
  .route("/apps", appsRoutes)
  .route("/settings", settingsRoutes)
  .route("/notes", notesRoutes);

export type AppType = typeof app;
export default app;
