import { useState } from "react";
import { Palette, Image as ImageIcon, Info, User } from "lucide-react";
import type { AppProps } from "../os/registry";
import { useSettingsStore, WALLPAPERS } from "../os/stores/settingsStore";
import { useSessionStore } from "../os/stores/sessionStore";

const ACCENTS = ["#F5A524", "#3FB950", "#58A6FF", "#F85149", "#D29922", "#A371F7", "#E8590C"];

const SECTIONS = [
  { key: "appearance", label: "Appearance", icon: Palette },
  { key: "wallpaper", label: "Wallpaper", icon: ImageIcon },
  { key: "account", label: "Account", icon: User },
  { key: "about", label: "About", icon: Info },
] as const;

export default function Settings(_props: AppProps) {
  const [section, setSection] = useState<string>("appearance");
  const { accent, wallpaper, update } = useSettingsStore();
  const user = useSessionStore((s) => s.user);

  return (
    <div className="h-full flex">
      <div className="w-44 shrink-0 p-2" style={{ background: "var(--os-bg-2)", borderRight: "1px solid var(--os-border)" }}>
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.key}
              onClick={() => setSection(s.key)}
              className="w-full flex items-center gap-2 px-3 h-9 rounded-lg text-[13px] mb-0.5"
              style={{
                background: section === s.key ? "var(--os-surface-2)" : "transparent",
                color: section === s.key ? "var(--os-text)" : "var(--os-text-dim)",
              }}
            >
              <Icon size={15} /> {s.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {section === "appearance" && (
          <Section title="Accent color">
            <div className="flex flex-wrap gap-3">
              {ACCENTS.map((c) => (
                <button
                  key={c}
                  onClick={() => update({ accent: c })}
                  className="w-10 h-10 rounded-full grid place-items-center"
                  style={{ background: c, outline: accent === c ? "2px solid var(--os-text)" : "none", outlineOffset: 2 }}
                />
              ))}
            </div>
          </Section>
        )}

        {section === "wallpaper" && (
          <Section title="Desktop wallpaper">
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(WALLPAPERS).map(([key, bg]) => (
                <button
                  key={key}
                  onClick={() => update({ wallpaper: key })}
                  className="h-20 rounded-lg flex items-end p-2 capitalize text-[12px]"
                  style={{
                    background: bg,
                    border: wallpaper === key ? "2px solid var(--os-accent)" : "1px solid var(--os-border)",
                    color: "var(--os-text-dim)",
                  }}
                >
                  {key}
                </button>
              ))}
            </div>
          </Section>
        )}

        {section === "account" && (
          <Section title="Account">
            <Row label="Name" value={user?.name ?? "—"} />
            <Row label="Email" value={user?.email ?? "—"} />
            <Row label="User ID" value={user?.id ?? "—"} mono />
          </Section>
        )}

        {section === "about" && (
          <Section title="About UthLmaan OS">
            <Row label="Version" value="1.0.0 (Phase 1)" />
            <Row label="Shell" value="uthsh — real on desktop, simulated on web" />
            <Row label="Storage" value="Turso (synced)" />
            <Row label="Design" value="Flat / mango" />
            <div className="mt-4 text-[12px]" style={{ color: "var(--os-text-mute)" }}>
              A web-native operating system. Flat design. Real shell on desktop. Synced storage.
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[15px] font-semibold mb-4" style={{ color: "var(--os-text)" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2.5" style={{ borderBottom: "1px solid var(--os-border)" }}>
      <span className="text-[13px]" style={{ color: "var(--os-text-dim)" }}>
        {label}
      </span>
      <span
        className={`text-[13px] ${mono ? "font-mono" : ""} truncate ml-4 allow-select`}
        style={{ color: "var(--os-text)" }}
      >
        {value}
      </span>
    </div>
  );
}
