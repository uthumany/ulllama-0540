import { create } from "zustand";

export interface WinState {
  id: string;
  appKey: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  // pre-maximize bounds
  prev?: { x: number; y: number; w: number; h: number };
  props?: Record<string, unknown>;
}

interface WindowStore {
  windows: WinState[];
  focused: string | null;
  topZ: number;
  open: (appKey: string, title: string, opts?: Partial<WinState>) => string;
  close: (id: string) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number, x?: number, y?: number) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  restore: (id: string) => void;
  setTitle: (id: string, title: string) => void;
}

let counter = 0;

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  focused: null,
  topZ: 10,
  open: (appKey, title, opts) => {
    // if a single-instance app is already open, just focus it
    const existing = get().windows.find((w) => w.appKey === appKey);
    if (existing && !opts?.props) {
      get().restore(existing.id);
      get().focus(existing.id);
      return existing.id;
    }
    counter += 1;
    const id = `win-${counter}`;
    const z = get().topZ + 1;
    const offset = (get().windows.length % 6) * 28;
    const w = opts?.w ?? 760;
    const h = opts?.h ?? 520;
    const win: WinState = {
      id,
      appKey,
      title,
      x: opts?.x ?? 120 + offset,
      y: opts?.y ?? 80 + offset,
      w,
      h,
      z,
      minimized: false,
      maximized: false,
      props: opts?.props,
    };
    set((s) => ({ windows: [...s.windows, win], focused: id, topZ: z }));
    return id;
  },
  close: (id) =>
    set((s) => ({
      windows: s.windows.filter((w) => w.id !== id),
      focused: s.focused === id ? null : s.focused,
    })),
  focus: (id) =>
    set((s) => {
      const z = s.topZ + 1;
      return {
        focused: id,
        topZ: z,
        windows: s.windows.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)),
      };
    }),
  move: (id, x, y) =>
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)) })),
  resize: (id, w, h, x, y) =>
    set((s) => ({
      windows: s.windows.map((win) =>
        win.id === id
          ? { ...win, w, h, ...(x !== undefined ? { x } : {}), ...(y !== undefined ? { y } : {}) }
          : win,
      ),
    })),
  minimize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)),
      focused: s.focused === id ? null : s.focused,
    })),
  toggleMaximize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => {
        if (w.id !== id) return w;
        if (w.maximized) {
          return { ...w, maximized: false, ...(w.prev ?? {}) };
        }
        return {
          ...w,
          maximized: true,
          prev: { x: w.x, y: w.y, w: w.w, h: w.h },
        };
      }),
    })),
  restore: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: false } : w)),
    })),
  setTitle: (id, title) =>
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, title } : w)) })),
}));
