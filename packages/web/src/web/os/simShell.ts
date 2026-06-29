import { useFsStore, type FsNode } from "./stores/fsStore";
import { api } from "../lib/api";

export interface ShellState {
  cwd: string | null; // node id, null = root
}

const HELP = `UthLmaan Shell — available commands:
  help              show this help
  pwd               print working directory
  ls [path]         list directory
  cd <path>         change directory  (.. = up, / = root)
  cat <file>        print file contents
  mkdir <name>      create a directory
  touch <name>      create an empty file
  echo <text>       print text  (echo x > file to write)
  rm <name>         remove a file or directory
  mv <a> <b>        rename a file/dir
  tree              show filesystem tree
  whoami            current user
  date              current date/time
  ai <prompt>       ask UthLmaan AI
  clear             clear the screen
  neofetch          system info`;

function resolve(state: ShellState, path: string): string | null | undefined {
  const fs = useFsStore.getState();
  if (path === "/" || path === "~") return null;
  let cur = path.startsWith("/") ? null : state.cwd;
  const parts = path.split("/").filter(Boolean);
  for (const part of parts) {
    if (part === ".") continue;
    if (part === "..") {
      const node = cur ? fs.nodes[cur] : null;
      cur = node?.parentId ?? null;
      continue;
    }
    const children = fs.children(cur);
    const found = children.find((c) => c.name === part);
    if (!found) return undefined; // not found
    cur = found.id;
  }
  return cur;
}

function nameAt(id: string | null): string {
  if (!id) return "/";
  return useFsStore.getState().pathOf(id);
}

export async function runCommand(
  raw: string,
  state: ShellState,
  user: { name: string; email: string } | null,
): Promise<{ out: string; clear?: boolean }> {
  const line = raw.trim();
  if (!line) return { out: "" };
  const fs = useFsStore.getState();

  // handle redirection: echo text > file
  const redirect = line.match(/^echo\s+(.*?)\s*>\s*(\S+)$/);
  if (redirect) {
    const text = redirect[1].replace(/^["']|["']$/g, "");
    const fname = redirect[2];
    const existing = fs.children(state.cwd).find((c) => c.name === fname);
    if (existing) await fs.write(existing.id, text);
    else await fs.create(state.cwd, fname, "file", text);
    return { out: "" };
  }

  const [cmd, ...args] = line.split(/\s+/);
  const arg = args.join(" ");

  switch (cmd) {
    case "help":
      return { out: HELP };
    case "clear":
      return { out: "", clear: true };
    case "pwd":
      return { out: nameAt(state.cwd) };
    case "whoami":
      return { out: user?.name ?? user?.email ?? "guest" };
    case "date":
      return { out: new Date().toString() };
    case "ls": {
      const target = arg ? resolve(state, arg) : state.cwd;
      if (target === undefined) return { out: `ls: ${arg}: no such directory` };
      const children = fs.children(target ?? null);
      if (children.length === 0) return { out: "" };
      return {
        out: children
          .map((c) => (c.type === "dir" ? `\x1b[1;34m${c.name}/\x1b[0m` : c.name))
          .join("  "),
      };
    }
    case "cd": {
      if (!arg || arg === "~" || arg === "/") {
        state.cwd = null;
        return { out: "" };
      }
      const target = resolve(state, arg);
      if (target === undefined) return { out: `cd: ${arg}: no such directory` };
      const node = target ? fs.nodes[target] : null;
      if (node && node.type !== "dir") return { out: `cd: ${arg}: not a directory` };
      state.cwd = target ?? null;
      return { out: "" };
    }
    case "cat": {
      if (!arg) return { out: "cat: missing file" };
      const target = resolve(state, arg);
      if (!target) return { out: `cat: ${arg}: no such file` };
      const node = fs.nodes[target];
      if (node.type === "dir") return { out: `cat: ${arg}: is a directory` };
      return { out: node.content ?? "" };
    }
    case "mkdir": {
      if (!arg) return { out: "mkdir: missing name" };
      await fs.create(state.cwd, arg, "dir");
      return { out: "" };
    }
    case "touch": {
      if (!arg) return { out: "touch: missing name" };
      const existing = fs.children(state.cwd).find((c) => c.name === arg);
      if (!existing) await fs.create(state.cwd, arg, "file", "");
      return { out: "" };
    }
    case "echo":
      return { out: arg.replace(/^["']|["']$/g, "") };
    case "rm": {
      if (!arg) return { out: "rm: missing operand" };
      const target = resolve(state, arg);
      if (!target) return { out: `rm: ${arg}: no such file or directory` };
      await fs.remove(target);
      return { out: "" };
    }
    case "mv": {
      if (args.length < 2) return { out: "mv: usage: mv <src> <newname>" };
      const target = resolve(state, args[0]);
      if (!target) return { out: `mv: ${args[0]}: no such file` };
      await fs.rename(target, args[1]);
      return { out: "" };
    }
    case "tree": {
      const lines: string[] = [];
      const walk = (parentId: string | null, depth: number) => {
        for (const c of fs.children(parentId)) {
          lines.push("  ".repeat(depth) + (c.type === "dir" ? `\x1b[1;34m${c.name}/\x1b[0m` : c.name));
          if (c.type === "dir") walk(c.id, depth + 1);
        }
      };
      walk(null, 0);
      return { out: lines.join("\n") || "(empty)" };
    }
    case "neofetch": {
      const count = Object.keys(fs.nodes).length;
      return {
        out: `\x1b[33m  UthLmaan OS\x1b[0m
  ──────────────
  user      ${user?.name ?? "guest"}
  shell     uthsh (simulated)
  files     ${count} nodes
  desktop   UthWM
  theme     mango-flat`,
      };
    }
    case "ai": {
      if (!arg) return { out: "ai: ask me something. e.g. ai how do I list files?" };
      try {
        const res = await api.ai.chat.$post({ json: { prompt: arg } });
        if (!res.ok) return { out: "ai: assistant unavailable" };
        const { text } = await res.json();
        return { out: `\x1b[33m${text}\x1b[0m` };
      } catch {
        return { out: "ai: assistant unavailable" };
      }
    }
    default:
      return { out: `${cmd}: command not found. Type 'help'.` };
  }
}

export function promptStr(state: ShellState, user: { name?: string } | null): string {
  const path = state.cwd === null ? "~" : nameAt(state.cwd).replace(/^\//, "~/");
  const u = user?.name?.split(" ")[0]?.toLowerCase() ?? "user";
  return `\x1b[32m${u}@uthlmaan\x1b[0m:\x1b[34m${path}\x1b[0m$ `;
}

export type { FsNode };
