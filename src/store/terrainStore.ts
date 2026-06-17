import { create } from "zustand";

interface TerrainStore {
  excavationDepth: number;
  cameraResetTrigger: number;
  profileMode: "idle" | "start" | "end";
  profileStart: [number, number] | null;
  profileEnd: [number, number] | null;
  setExcavationDepth: (d: number) => void;
  resetTerrain: () => void;
  resetCamera: () => void;
  enterProfileStartMode: () => void;
  enterProfileEndMode: () => void;
  setProfileStart: (point: [number, number]) => void;
  setProfileEnd: (point: [number, number]) => void;
  clearProfile: () => void;
}

export const useTerrainStore = create<TerrainStore>((set) => ({
  excavationDepth: 0,
  cameraResetTrigger: 0,
  profileMode: "idle",
  profileStart: null,
  profileEnd: null,
  setExcavationDepth: (d: number) => set({ excavationDepth: d }),
  resetTerrain: () =>
    set({
      excavationDepth: 0,
      profileMode: "idle",
      profileStart: null,
      profileEnd: null,
    }),
  resetCamera: () => set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 })),
  enterProfileStartMode: () =>
    set({ profileMode: "start", profileStart: null, profileEnd: null }),
  enterProfileEndMode: () =>
    set({ profileMode: "end", profileStart: null, profileEnd: null }),
  setProfileStart: (point) => set({ profileStart: point, profileMode: "idle" }),
  setProfileEnd: (point) => set({ profileEnd: point, profileMode: "idle" }),
  clearProfile: () =>
    set({ profileMode: "idle", profileStart: null, profileEnd: null }),
}));

