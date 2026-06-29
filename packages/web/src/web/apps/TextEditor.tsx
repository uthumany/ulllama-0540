import { useEffect, useRef, useState } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { markdown } from "@codemirror/lang-markdown";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { X, Plus, Save, Check } from "lucide-react";
import type { AppProps } from "../os/registry";
import { useFsStore } from "../os/stores/fsStore";

interface Tab {
  fileId: string;
  name: string;
  dirty: boolean;
}

function langFor(name: string) {
  if (/\.(jsx?|tsx?|mjs)$/.test(name)) return javascript({ jsx: true, typescript: true });
  if (/\.md$/.test(name)) return markdown();
  if (/\.html?$/.test(name)) return html();
  if (/\.css$/.test(name)) return css();
  if (/\.json$/.test(name)) return json();
  return [];
}

export default function TextEditor({ props }: AppProps) {
  const { nodes, write } = useFsStore();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // open file passed in props
  useEffect(() => {
    const fid = props?.fileId as string | undefined;
    if (fid && nodes[fid]) {
      openTab(fid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props?.fileId]);

  function openTab(fileId: string) {
    const node = nodes[fileId];
    if (!node) return;
    setTabs((t) => (t.find((x) => x.fileId === fileId) ? t : [...t, { fileId, name: node.name, dirty: false }]));
    setActive(fileId);
  }

  // mount editor when active changes
  useEffect(() => {
    if (!hostRef.current || !active) return;
    const node = nodes[active];
    if (!node) return;
    viewRef.current?.destroy();

    const state = EditorState.create({
      doc: node.content ?? "",
      extensions: [
        lineNumbers(),
        history(),
        highlightActiveLine(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        oneDark,
        langFor(node.name),
        EditorView.theme({
          "&": { height: "100%", background: "var(--os-surface)" },
          ".cm-gutters": { background: "var(--os-surface)", border: "none" },
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) {
            setSaved(false);
            if (saveTimer.current) clearTimeout(saveTimer.current);
            saveTimer.current = setTimeout(() => {
              void write(active, u.state.doc.toString());
              setSaved(true);
            }, 600);
          }
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => view.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function saveNow() {
    if (active && viewRef.current) {
      void write(active, viewRef.current.state.doc.toString());
      setSaved(true);
    }
  }

  function closeTab(fileId: string) {
    setTabs((t) => {
      const next = t.filter((x) => x.fileId !== fileId);
      if (active === fileId) setActive(next[next.length - 1]?.fileId ?? null);
      return next;
    });
  }

  // list of files to pick from when no tab
  const allFiles = Object.values(nodes).filter((n) => n.type === "file");

  return (
    <div className="h-full flex flex-col">
      {/* tab bar */}
      <div
        className="flex items-center h-9 shrink-0 overflow-x-auto"
        style={{ borderBottom: "1px solid var(--os-border)", background: "var(--os-bg-2)" }}
      >
        {tabs.map((tab) => (
          <div
            key={tab.fileId}
            onClick={() => setActive(tab.fileId)}
            className="flex items-center gap-2 px-3 h-full text-[13px] cursor-pointer shrink-0"
            style={{
              background: active === tab.fileId ? "var(--os-surface)" : "transparent",
              borderRight: "1px solid var(--os-border)",
              color: active === tab.fileId ? "var(--os-text)" : "var(--os-text-dim)",
            }}
          >
            {tab.name}
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.fileId);
              }}
              style={{ color: "var(--os-text-mute)" }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <div className="flex-1" />
        {active && (
          <button
            onClick={saveNow}
            className="px-3 h-full flex items-center gap-1 text-[12px]"
            style={{ color: saved ? "var(--os-green)" : "var(--os-accent)" }}
            title="Save"
          >
            {saved ? <Check size={13} /> : <Save size={13} />}
            {saved ? "Saved" : "Save"}
          </button>
        )}
      </div>

      {/* editor / picker */}
      {active ? (
        <div ref={hostRef} className="flex-1 min-h-0 allow-select" />
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-[13px] mb-3 flex items-center gap-1.5" style={{ color: "var(--os-text-mute)" }}>
            <Plus size={14} /> Open a file
          </div>
          <div className="flex flex-col gap-1">
            {allFiles.length === 0 && (
              <div className="text-[13px]" style={{ color: "var(--os-text-mute)" }}>
                No files yet. Create one in Files.
              </div>
            )}
            {allFiles.map((f) => (
              <button
                key={f.id}
                onClick={() => openTab(f.id)}
                className="text-left px-3 h-9 rounded-lg text-[13px] hover:bg-[var(--os-surface-2)]"
                style={{ color: "var(--os-text)" }}
              >
                {useFsStore.getState().pathOf(f.id)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
