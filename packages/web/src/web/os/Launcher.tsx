import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useWindowStore } from "./stores/windowStore";
import { useAppStore } from "./stores/appStore";
import { APPS, type AppManifest } from "./registry";

export function Launcher({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const open = useWindowStore((s) => s.open);
  const installed = useAppStore((s) => s.installed);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const available = APPS.filter((a) => a.core || installed.has(a.key));
  const filtered = q
    ? available.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()))
    : available;

  function launch(app: AppManifest) {
    open(app.key, app.name, { w: app.width, h: app.height });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[9500] flex items-start justify-center pt-[12vh] fade-in"
      style={{ background: "rgba(5,7,9,.55)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Enter" && filtered[0]) launch(filtered[0]);
      }}
    >
      <div
        className="w-[640px] max-w-[90vw] rounded-xl overflow-hidden"
        style={{ background: "var(--os-surface)", border: "1px solid var(--os-border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2 px-4 h-12"
          style={{ borderBottom: "1px solid var(--os-border)" }}
        >
          <Search size={16} style={{ color: "var(--os-text-mute)" }} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search apps…"
            className="flex-1 bg-transparent outline-none text-[14px]"
            style={{ color: "var(--os-text)" }}
          />
        </div>
        <div className="p-4 grid grid-cols-5 gap-3 max-h-[50vh] overflow-y-auto">
          {filtered.map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.key}
                onClick={() => launch(app)}
                className="flex flex-col items-center gap-2 p-2 rounded-lg"
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--os-surface-2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div
                  className="w-12 h-12 rounded-[12px] grid place-items-center"
                  style={{ background: "var(--os-surface-2)" }}
                >
                  <Icon size={24} style={{ color: app.color }} />
                </div>
                <span
                  className="text-[12px] text-center truncate w-full"
                  style={{ color: "var(--os-text-dim)" }}
                >
                  {app.name}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div
              className="col-span-5 text-center py-8 text-[13px]"
              style={{ color: "var(--os-text-mute)" }}
            >
              No apps match “{q}”
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
