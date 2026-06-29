import { create } from "zustand";

export interface OSUser {
  id: string;
  email: string;
  name: string;
}

interface SessionStore {
  user: OSUser | null;
  booted: boolean;
  setUser: (u: OSUser | null) => void;
  setBooted: (b: boolean) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  user: null,
  booted: false,
  setUser: (user) => set({ user }),
  setBooted: (booted) => set({ booted }),
}));
