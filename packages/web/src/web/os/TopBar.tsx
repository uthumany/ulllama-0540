import { useEffect, useState } from "react";
import { Wifi, Volume2, BatteryFull, Search, Power } from "lucide-react";
import { MangoLogo } from "./Logo";
import { useWindowStore } from "./stores/windowStore";
import { useSessionStore } from "./stores/sessionStore";
import { getApp } from "./registry";
import { authClient, clearToken } from "../lib/auth";

export function TopBar({ onLauncher }: { onLauncher: () => void }) {
  const [now, setNow] = useState(new Date());
  const [menu, setMenu] = useState(false);
  const { windows, focused } = useWindowStore();
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const activeWin = windows.find((w) => w.id === focused);
  const activeApp = activeWin ? getApp(activeWin.appKey) : null;

  async function logout() {
    await authClient.signOut();
    clearToken();
    location.reload();
  }

  return (
    <div
      className="fixed top-0 left-0 right-0 h-7 flex items-center px-3 text-[12px] z-[9000]"
      style={{ background: "var(--os-bg-2)", borderBottom: "1px solid var(--os-border)" }}
    >
      <div className="flex items-center gap-2 relative">
        <button
          className="flex items-center gap-1.5 hover:opacity-80"
          onClick={() => setMenu((m) => !m)}
        >
          <MangoLogo size={16} />
          <span className="font-semibold" style={{ color: "var(--os-text)" }}>
            UthLmaan
          </span>
        </button>
        {activeApp && (
          <span className="ml-1" style={{ color: "var(--os-text-dim)" }}>
            {activeApp.name}
          </span>
        )}
        {menu && (
          <>
            <div className="fixed inset-0 z-[9001]" onClick={() => setMenu(false)} />
            <div
              className="absolute top-7 left-0 w-52 rounded-lg py-1 z-[9002] fade-in"
              style={{ background: "var(--os-surface-2)", border: "1px solid var(--os-border)" }}
            >
              <div className="px-3 py-2 text-[12px]" style={{ color: "var(--os-text-mute)" }}>
                Signed in as
                <div className="text-[13px] truncate" style={{ color: "var(--os-text)" }}>
                  {user?.name ?? user?.email}
                </div>
              </div>
              <div style={{ borderTop: "1px solid var(--os-border)" }} />
              <button
                className="w-full text-left px-3 py-1.5 text-[13px] flex items-center gap-2 hover:bg-[var(--os-surface)]"
                style={{ color: "var(--os-red)" }}
                onClick={logout}
              >
                <Power size={13} /> Log out
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-3" style={{ color: "var(--os-text-dim)" }}>
        <button onClick={onLauncher} className="hover:text-[var(--os-text)]" title="Search apps">
          <Search size={14} />
        </button>
        <Wifi size={14} />
        <Volume2 size={14} />
        <BatteryFull size={14} />
        <span style={{ color: "var(--os-text)" }} className="tabular-nums">
          {now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}{" "}
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
