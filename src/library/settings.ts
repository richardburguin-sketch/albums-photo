import { create } from 'zustand';

const DEDUPE_KEY = 'ambrea.dedupe';

function readDedupe(): boolean {
  try {
    return localStorage.getItem(DEDUPE_KEY) !== 'off';
  } catch {
    return true;
  }
}

interface SettingsState {
  /**
   * "Dédoublonnage automatique" (decision D-10): identical copies are shown once. On by default,
   * the user can untick it when choosing a folder. Display only: nothing is ever deleted.
   */
  dedupe: boolean;
  setDedupe(on: boolean): void;
}

export const useSettings = create<SettingsState>()((set) => ({
  dedupe: readDedupe(),
  setDedupe(on) {
    try {
      localStorage.setItem(DEDUPE_KEY, on ? 'on' : 'off');
    } catch {
      // Storage unavailable: the choice lasts until the page is reloaded
    }
    set({ dedupe: on });
  },
}));
