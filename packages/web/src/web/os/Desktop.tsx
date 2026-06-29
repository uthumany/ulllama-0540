import { useEffect, useState } from "react";
import { TopBar } from "./TopBar";
import { Dock } from "./Dock";
import { Launcher } from "./Launcher";
import { Window } from "./Window";
import { useWindowStore } from "./stores/windowStore";
import { useFsStore } from "./stores/fsStore";
import { useAppStore } from "./stores/appStore";
import { useSettingsStore, WALLPAPERS } from "./stores/settingsStore";

export function Desktop() {
  const windows = useWindowStore((s) => s.windows);
  const [launcher, setLauncher] = useState(false);
  const wallpaper = useSettingsStore((s) => s.wallpaper);

  useEffect(() => {
    void useFsStore.getState().seedIfEmpty();
    void useAppStore.getState().load();
    void useSettingsStore.getState().load();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.code === "Space") {
        e.preventDefault();
        setLauncher((l) => !l);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: WALLPAPERS[wallpaper] ?? WALLPAPERS.midnight }}>
      <TopBar onLauncher={() => setLauncher(true)} />
      <Dock onLauncher={() => setLauncher(true)} />

      {/* desktop area */}
      <div className="absolute left-14 top-7 right-0 bottom-0">
        {windows.map((w) => (
          <Window key={w.id} win={w} />
        ))}
      </div>

      {launcher && <Launcher onClose={() => setLauncher(false)} />}
    </div>
  );
}
