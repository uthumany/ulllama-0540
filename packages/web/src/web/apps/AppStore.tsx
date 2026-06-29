import { useEffect, useState } from "react";
import { Check, Download, Trash2, Play } from "lucide-react";
import type { AppProps } from "../os/registry";
import { APPS, type AppManifest } from "../os/registry";
import { useAppStore } from "../os/stores/appStore";
import { useWindowStore } from "../os/stores/windowStore";
import { Btn } from "../os/ui";

const CATS = [
  { key: "all", label: "All" },
  { key: "system", label: "System" },
  { key: "productivity", label: "Productivity" },
  { key: "media", label: "Media" },
  { key: "network", label: "Network" },
  { key: "dev", label: "Developer" },
] as const;

export default function AppStore(_props: AppProps) {
  const [cat, setCat] = useState<string>("all");
  const { installed, isInstalled, install, uninstall } = useAppStore();
  const open = useWindowStore((s) => s.open);

  useEffect(() => {
    void useAppStore.getState().load();
  }, []);

  const list = APPS.filter((a) => cat === "all" || a.category === cat);

  function launch(app: AppManifest) {
    open(app.key, app.name, { w: app.width, h: app.height });
  }

  return (
    <div className="h-full flex">
      <div className="w-40 shrink-0 p-2" style={{ background: "var(--os-bg-2)", borderRight: "1px solid var(--os-border)" }}>
        {CATS.map((c) => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className="w-full text-left px-3 h-9 rounded-lg text-[13px] mb-0.5"
            style={{
              background: cat === c.key ? "var(--os-surface-2)" : "transparent",
              color: cat === c.key ? "var(--os-text)" : "var(--os-text-dim)",
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="text-[15px] font-semibold mb-1" style={{ color: "var(--os-text)" }}>
          App Store
        </div>
        <div className="text-[12px] mb-4" style={{ color: "var(--os-text-mute)" }}>
          {installed.size} installed · {APPS.length} available · tip: run{" "}
          <span className="font-mono">uthos install &lt;app&gt;</span> in Terminal
        </div>

        <div className="grid grid-cols-2 gap-3">
          {list.map((app) => {
            const Icon = app.icon;
            const inst = isInstalled(app.key);
            return (
              <div
                key={app.key}
                className="rounded-lg p-3 flex gap-3"
                style={{ background: "var(--os-surface-2)", border: "1px solid var(--os-border)" }}
              >
                <div
                  className="w-12 h-12 rounded-[12px] grid place-items-center shrink-0"
                  style={{ background: "var(--os-bg)" }}
                >
                  <Icon size={24} style={{ color: app.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14px] font-medium" style={{ color: "var(--os-text)" }}>
                      {app.name}
                    </span>
                    {app.core && (
                      <span className="text-[10px] px-1.5 rounded" style={{ background: "var(--os-bg)", color: "var(--os-text-mute)" }}>
                        core
                      </span>
                    )}
                    {app.stub && (
                      <span className="text-[10px] px-1.5 rounded" style={{ background: "var(--os-bg)", color: "var(--os-yellow)" }}>
                        preview
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] mt-0.5 line-clamp-2" style={{ color: "var(--os-text-mute)" }}>
                    {app.description}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {inst ? (
                      <>
                        <Btn variant="primary" className="h-7 px-2" onClick={() => launch(app)}>
                          <Play size={13} /> Open
                        </Btn>
                        {!app.core && (
                          <Btn variant="danger" className="h-7 px-2" onClick={() => uninstall(app.key)}>
                            <Trash2 size={13} />
                          </Btn>
                        )}
                      </>
                    ) : (
                      <Btn variant="secondary" className="h-7 px-2" onClick={() => install(app.key)}>
                        <Download size={13} /> Install
                      </Btn>
                    )}
                    {inst && app.core && (
                      <span className="flex items-center gap-1 text-[12px]" style={{ color: "var(--os-green)" }}>
                        <Check size={13} /> Installed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
