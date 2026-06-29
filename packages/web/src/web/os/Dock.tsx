import { Grid3x3 } from "lucide-react";
import { useWindowStore } from "./stores/windowStore";
import { useAppStore } from "./stores/appStore";
import { APPS, type AppManifest } from "./registry";

export function Dock({ onLauncher }: { onLauncher: () => void }) {
  const { windows, open, focus, focused, minimize } = useWindowStore();
  const installed = useAppStore((s) => s.installed);

  // dock apps: default-dock core apps + any open app
  const openKeys = new Set(windows.map((w) => w.appKey));
  const dockApps: AppManifest[] = APPS.filter(
    (a) => (a.defaultDock || openKeys.has(a.key)) && (a.core || installed.has(a.key)),
  );

  function launch(app: AppManifest) {
    const win = windows.find((w) => w.appKey === app.key);
    if (win) {
      if (focused === win.id && !win.minimized) {
        minimize(win.id);
      } else {
        focus(win.id);
      }
    } else {
      open(app.key, app.name, { w: app.width, h: app.height });
    }
  }

  return (
    <div
      className="fixed left-0 top-7 bottom-0 w-14 flex flex-col items-center py-2 gap-1 z-[8000]"
      style={{ background: "var(--os-bg-2)", borderRight: "1px solid var(--os-border)" }}
    >
      {dockApps.map((app) => {
        const Icon = app.icon;
        const win = windows.find((w) => w.appKey === app.key);
        const isOpen = !!win;
        const isActive = win && focused === win.id && !win.minimized;
        return (
          <button
            key={app.key}
            onClick={() => launch(app)}
            title={app.name}
            className="relative w-10 h-10 rounded-[10px] grid place-items-center transition-colors"
            style={{
              background: isActive ? "var(--os-surface-2)" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.background = "var(--os-surface-2)";
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.background = "transparent";
            }}
          >
            <Icon size={20} style={{ color: app.color }} />
            {isOpen && (
              <span
                className="absolute left-0.5 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full"
                style={{ background: "var(--os-accent)" }}
              />
            )}
          </button>
        );
      })}

      <div className="flex-1" />
      <button
        onClick={onLauncher}
        title="All apps"
        className="w-10 h-10 rounded-[10px] grid place-items-center"
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--os-surface-2)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <Grid3x3 size={20} style={{ color: "var(--os-text-dim)" }} />
      </button>
    </div>
  );
}
