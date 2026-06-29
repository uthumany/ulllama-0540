import { create } from "zustand";
import { api } from "../../lib/api";

export interface OSSettings {
  theme: string;
  accent: string;
  wallpaper: string;
}

interface SettingsStore extends OSSettings {
  loaded: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<OSSettings>) => Promise<void>;
  apply: () => void;
}

export const WALLPAPERS: Record<string, string> = {
  midnight: "radial-gradient(circle at 30% 20%, #14181d 0%, #0b0d10 60%)",
  mango: "linear-gradient(135deg, #1a120b 0%, #0b0d10 70%)",
  forest: "linear-gradient(135deg, #0c1512 0%, #0b0d10 70%)",
  ocean: "linear-gradient(135deg, #0a1320 0%, #0b0d10 70%)",
  charcoal: "#0b0d10",
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  theme: "dark",
  accent: "#F5A524",
  wallpaper: "midnight",
  loaded: false,
  load: async () => {
    try {
      const res = await api.settings.$get();
      if (res.ok) {
        const { settings } = await res.json();
        set({
          theme: settings.theme ?? "dark",
          accent: settings.accent ?? "#F5A524",
          wallpaper: settings.wallpaper ?? "midnight",
          loaded: true,
        });
        get().apply();
      }
    } catch {
      set({ loaded: true });
    }
  },
  update: async (patch) => {
    set(patch as OSSettings);
    get().apply();
    try {
      await api.settings.$post({ json: patch });
    } catch {
      /* ignore */
    }
  },
  apply: () => {
    const { accent } = get();
    document.documentElement.style.setProperty("--os-accent", accent);
  },
}));
