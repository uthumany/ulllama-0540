import { create } from "zustand";
import { api } from "../../lib/api";

export interface FsNode {
  id: string;
  userId: string;
  parentId: string | null;
  name: string;
  type: "file" | "dir";
  content: string | null;
  mime: string | null;
  size: number | null;
  updatedAt: number;
}

interface FsStore {
  nodes: Record<string, FsNode>;
  loaded: boolean;
  load: () => Promise<void>;
  seedIfEmpty: () => Promise<void>;
  children: (parentId: string | null) => FsNode[];
  byPath: (path: string) => FsNode | null;
  pathOf: (id: string) => string;
  create: (parentId: string | null, name: string, type: "file" | "dir", content?: string, mime?: string) => Promise<FsNode>;
  write: (id: string, content: string) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  move: (id: string, parentId: string | null) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useFsStore = create<FsStore>((set, get) => ({
  nodes: {},
  loaded: false,
  load: async () => {
    const res = await api.fs.tree.$get();
    if (res.ok) {
      const { nodes } = await res.json();
      const map: Record<string, FsNode> = {};
      for (const n of nodes) map[n.id] = n as FsNode;
      set({ nodes: map, loaded: true });
    }
  },
  seedIfEmpty: async () => {
    await get().load();
    if (Object.keys(get().nodes).length > 0) return;
    // create default home structure
    const docs = await get().create(null, "Documents", "dir");
    const dl = await get().create(null, "Downloads", "dir");
    await get().create(null, "Pictures", "dir");
    await get().create(null, "Music", "dir");
    void dl;
    await get().create(
      docs.id,
      "welcome.md",
      "file",
      "# Welcome to UthLmaan OS\n\nThis is your home filesystem. It syncs across devices.\n\n- Open the **Terminal** and try `ls`, `cd`, `cat welcome.md`.\n- Use the **File Manager** to organize files.\n- Everything is flat. Everything is yours.\n",
      "text/markdown",
    );
    await get().create(
      null,
      "readme.txt",
      "file",
      "UthLmaan OS — a web-native operating system.\nFlat design. Real shell on desktop. Synced storage.\n",
      "text/plain",
    );
  },
  children: (parentId) =>
    Object.values(get().nodes)
      .filter((n) => n.parentId === parentId)
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
        return a.name.localeCompare(b.name);
      }),
  byPath: (path) => {
    const parts = path.split("/").filter(Boolean);
    let parentId: string | null = null;
    let node: FsNode | null = null;
    for (const part of parts) {
      const found = Object.values(get().nodes).find(
        (n) => n.parentId === parentId && n.name === part,
      );
      if (!found) return null;
      node = found;
      parentId = found.id;
    }
    return node;
  },
  pathOf: (id) => {
    const { nodes } = get();
    const parts: string[] = [];
    let cur: FsNode | undefined = nodes[id];
    while (cur) {
      parts.unshift(cur.name);
      cur = cur.parentId ? nodes[cur.parentId] : undefined;
    }
    return "/" + parts.join("/");
  },
  create: async (parentId, name, type, content = "", mime) => {
    const res = await api.fs.create.$post({
      json: { parentId, name, type, content, mime },
    });
    const { node } = await res.json();
    set((s) => ({ nodes: { ...s.nodes, [node.id]: node as FsNode } }));
    return node as FsNode;
  },
  write: async (id, content) => {
    set((s) => ({
      nodes: {
        ...s.nodes,
        [id]: { ...s.nodes[id], content, size: content.length, updatedAt: Date.now() },
      },
    }));
    await api.fs.write.$post({ json: { id, content } });
  },
  rename: async (id, name) => {
    set((s) => ({ nodes: { ...s.nodes, [id]: { ...s.nodes[id], name } } }));
    await api.fs.rename.$post({ json: { id, name } });
  },
  move: async (id, parentId) => {
    set((s) => ({ nodes: { ...s.nodes, [id]: { ...s.nodes[id], parentId } } }));
    await api.fs.move.$post({ json: { id, parentId } });
  },
  remove: async (id) => {
    const res = await api.fs.delete.$post({ json: { id } });
    const { deleted } = await res.json();
    set((s) => {
      const next = { ...s.nodes };
      for (const d of deleted) delete next[d];
      return { nodes: next };
    });
  },
}));
