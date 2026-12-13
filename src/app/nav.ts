import { create } from 'zustand';

export type View =
  | { name: 'home' }
  | { name: 'library' }
  | { name: 'albums' }
  | { name: 'album'; id: string }
  | { name: 'editor'; id: string };

interface NavState {
  /** null until the user navigates: the app then picks home or library by itself */
  view: View | null;
  /** Album being filled from the library ("Ajouter des photos"), or null */
  pickFor: string | null;
  go(view: View): void;
  startPicking(albumId: string): void;
  stopPicking(): void;
}

export const useNav = create<NavState>()((set) => ({
  view: null,
  pickFor: null,
  go: (view) => set({ view, pickFor: null }),
  startPicking: (albumId) => set({ view: { name: 'library' }, pickFor: albumId }),
  stopPicking: () => set({ pickFor: null }),
}));

/** Tests only */
export function resetNavForTests(): void {
  useNav.setState({ view: null, pickFor: null });
}
