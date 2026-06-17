import { create } from "zustand";

interface TerrainStore {
  excavationDepth: number;
  cameraResetTrigger: number;
  setExcavationDepth: (d: number) => void;
  resetTerrain: () => void;
  resetCamera: () => void;
}

export const useTerrainStore = create<TerrainStore>((set) => ({
  excavationDepth: 0,
  cameraResetTrigger: 0,
  setExcavationDepth: (d: number) => set({ excavationDepth: d }),
  resetTerrain: () => set({ excavationDepth: 0 }),
  resetCamera: () => set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 })),
}));
