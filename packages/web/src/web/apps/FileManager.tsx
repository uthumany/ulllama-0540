import { useEffect, useState } from "react";
import {
  Folder,
  File as FileIcon,
  ChevronRight,
  FolderPlus,
  FilePlus,
  Trash2,
  Edit3,
  Download,
  Home,
  FileText as FileTextIcon,
} from "lucide-react";
import JSZip from "jszip";
import type { AppProps } from "../os/registry";
import { useFsStore, type FsNode } from "../os/stores/fsStore";
import { useWindowStore } from "../os/stores/windowStore";
import { Btn } from "../os/ui";

export default function FileManager(_props: AppProps) {
  const { nodes, children, create, remove, rename, pathOf } = useFsStore();
  const [cwd, setCwd] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);
  const open = useWindowStore((s) => s.open);

  useEffect(() => {
    void useFsStore.getState().load();
  }, []);

  const items = children(cwd);
  const crumbs: FsNode[] = [];
  let cur = cwd ? nodes[cwd] : null;
  while (cur) {
    crumbs.unshift(cur);
    cur = cur.parentId ? nodes[cur.parentId] : null;
  }

  function openItem(node: FsNode) {
    if (node.type === "dir") {
      setCwd(node.id);
      setSelected(null);
    } else {
      open("editor", "Text Editor", { w: 820, h: 560, props: { fileId: node.id } });
    }
  }

  async function newFolder() {
    const name = prompt("Folder name", "New Folder");
    if (name) await create(cwd, name, "dir");
  }
  async function newFile() {
    const name = prompt("File name", "untitled.txt");
    if (name) await create(cwd, name, "file", "");
  }
  async function doRename(id: string) {
    const node = nodes[id];
    const name = prompt("Rename", node.name);
    if (name && name !== node.name) await rename(id, name);
    setMenu(null);
  }
  async function doDelete(id: string) {
    if (confirm(`Delete "${nodes[id].name}"?`)) await remove(id);
    setMenu(null);
    setSelected(null);
  }
  async function downloadZip(id: string) {
    const zip = new JSZip();
    const node = nodes[id];
    const add = (n: FsNode, folder: JSZip) => {
      if (n.type === "file") folder.file(n.name, n.content ?? "");
      else {
        const sub = folder.folder(n.name)!;
        for (const c of children(n.id)) add(c, sub);
      }
    };
    add(node, zip);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${node.name}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setMenu(null);
  }

  return (
    <div className="h-full flex flex-col" onClick={() => setMenu(null)}>
      {/* toolbar */}
      <div
        className="flex items-center gap-2 px-3 h-11 shrink-0"
        style={{ borderBottom: "1px solid var(--os-border)" }}
      >
        <button onClick={() => setCwd(null)} title="Home" style={{ color: "var(--os-text-dim)" }}>
          <Home size={16} />
        </button>
        <div className="flex items-center gap-1 text-[13px] flex-1 min-w-0 overflow-hidden">
          <button onClick={() => setCwd(null)} style={{ color: "var(--os-text-dim)" }}>
            ~
          </button>
          {crumbs.map((c) => (
            <span key={c.id} className="flex items-center gap-1 min-w-0">
              <ChevronRight size={12} style={{ color: "var(--os-text-mute)" }} />
              <button
                onClick={() => setCwd(c.id)}
                className="truncate"
                style={{ color: "var(--os-text-dim)" }}
              >
                {c.name}
              </button>
            </span>
          ))}
        </div>
        <Btn onClick={newFolder} className="h-7 px-2">
          <FolderPlus size={14} /> Folder
        </Btn>
        <Btn onClick={newFile} className="h-7 px-2">
          <FilePlus size={14} /> File
        </Btn>
      </div>

      {/* grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {items.length === 0 ? (
          <div className="h-full grid place-items-center text-[13px]" style={{ color: "var(--os-text-mute)" }}>
            Empty folder
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2">
            {items.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelected(node.id)}
                onDoubleClick={() => openItem(node)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setSelected(node.id);
                  setMenu({ x: e.clientX, y: e.clientY, id: node.id });
                }}
                className="flex flex-col items-center gap-1.5 p-2 rounded-lg"
                style={{ background: selected === node.id ? "var(--os-surface-2)" : "transparent" }}
              >
                {node.type === "dir" ? (
                  <Folder size={34} style={{ color: "var(--os-accent)" }} fill="var(--os-accent)" fillOpacity={0.15} />
                ) : node.mime?.includes("markdown") ? (
                  <FileTextIcon size={32} style={{ color: "#58A6FF" }} />
                ) : (
                  <FileIcon size={32} style={{ color: "var(--os-text-dim)" }} />
                )}
                <span className="text-[12px] text-center break-all line-clamp-2" style={{ color: "var(--os-text)" }}>
                  {node.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* status bar */}
      <div
        className="h-7 px-3 flex items-center text-[12px] shrink-0"
        style={{ borderTop: "1px solid var(--os-border)", color: "var(--os-text-mute)" }}
      >
        {selected ? pathOf(selected) : `${items.length} item${items.length === 1 ? "" : "s"}`}
      </div>

      {/* context menu */}
      {menu && (
        <div
          className="fixed z-[9999] w-44 rounded-lg py-1 fade-in"
          style={{
            left: menu.x,
            top: menu.y,
            background: "var(--os-surface-2)",
            border: "1px solid var(--os-border)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {nodes[menu.id]?.type === "file" && (
            <MenuItem icon={<Edit3 size={13} />} onClick={() => openItem(nodes[menu.id])}>
              Open
            </MenuItem>
          )}
          <MenuItem icon={<Edit3 size={13} />} onClick={() => doRename(menu.id)}>
            Rename
          </MenuItem>
          <MenuItem icon={<Download size={13} />} onClick={() => downloadZip(menu.id)}>
            Download as ZIP
          </MenuItem>
          <MenuItem icon={<Trash2 size={13} />} danger onClick={() => doDelete(menu.id)}>
            Delete
          </MenuItem>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 h-8 text-[13px] hover:bg-[var(--os-surface)]"
      style={{ color: danger ? "var(--os-red)" : "var(--os-text)" }}
    >
      {icon}
      {children}
    </button>
  );
}
