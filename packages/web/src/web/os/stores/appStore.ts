import { create } from "zustand";
import { api } from "../../lib/api";
import { APPS } from "../registry";

interface AppStore {
  installed: Set<string>;
  loaded: boolean;
  load: () => Promise<void>;
  isInstalled: (key: string) => boolean;
  install: (key: string) => Promise<void>;
  uninstall: (key: string) => Promise<void>;
}

const coreKeys = new Set(APPS.filter((a) => a.core).map((a) => a.key));

export const useAppStore = create<AppStore>((set, get) => ({
  installed: new Set(coreKeys),
  loaded: false,
  load: async () => {
    try {
      const res = await api.apps.installed.$get();
      if (res.ok) {
        const { apps } = await res.json();
        const set2 = new Set(coreKeys);
        for (const a of apps) set2.add(a.appKey);
        set({ installed: set2, loaded: true });
      }
    } catch {
      set({ loaded: true });
    }
  },
  isInstalled: (key) => coreKeys.has(key) || get().installed.has(key),
  install: async (key) => {
    set((s) => ({ installed: new Set(s.installed).add(key) }));
    try {
      await api.apps.install.$post({ json: { appKey: key } });
    } catch {
      /* ignore */
    }
  },
  uninstall: async (key) => {
    if (coreKeys.has(key)) return;
    set((s) => {
      const next = new Set(s.installed);
      next.delete(key);
      return { installed: next };
    });
    try {
      await api.apps.uninstall.$post({ json: { appKey: key } });
    } catch {
      /* ignore */
    }
  },
}));
