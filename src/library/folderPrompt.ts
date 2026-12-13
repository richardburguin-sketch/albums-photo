import { create } from 'zustand';
import type { Nesting } from '../sources/nesting';

interface FolderPromptState {
  pending: { pickedLabel: string; nesting: Nesting; resolve(go: boolean): void } | null;
  /** Shows the warning dialog and waits for "Continuer" (true) or "Annuler" (false) */
  ask(pickedLabel: string, nesting: Nesting): Promise<boolean>;
  answer(go: boolean): void;
}

export const useFolderPrompt = create<FolderPromptState>()((set, get) => ({
  pending: null,
  ask: (pickedLabel, nesting) =>
    new Promise<boolean>((resolve) => {
      // A question still open is answered "Annuler", so its caller never waits forever
      get().pending?.resolve(false);
      set({ pending: { pickedLabel, nesting, resolve } });
    }),
  answer(go) {
    get().pending?.resolve(go);
    set({ pending: null });
  },
}));
