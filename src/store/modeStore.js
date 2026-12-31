import { create } from 'zustand';

export const useModeStore = create((set) => ({
  mode: 'singles',
  setMode: (mode) => set({ mode }),
}));
