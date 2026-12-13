import { create } from 'zustand';
import { useAlbums } from '../albums/store';
import type { Layout } from './types';

const MAX_HISTORY = 100;

interface EditorState {
  albumId: string | null;
  layout: Layout | null;
  past: Layout[];
  future: Layout[];
  /** Layout before a gesture in progress (typing a caption, dragging a crop) */
  gestureStart: Layout | null;
  open(albumId: string, layout: Layout | null): void;
  close(): void;
  /** One change that can be undone */
  apply(next: Layout): void;
  /** A gesture made of many small changes, undone in one step: begin, preview…, end */
  begin(): void;
  preview(next: Layout): void;
  end(): void;
  undo(): void;
  redo(): void;
}

/** Every change is saved at once: nothing to lose if the tab is closed (UT-J3-08). */
function persist(albumId: string | null, layout: Layout | null) {
  if (albumId && layout) void useAlbums.getState().setLayout(albumId, layout);
}

export const useEditor = create<EditorState>()((set, get) => ({
  albumId: null,
  layout: null,
  past: [],
  future: [],
  gestureStart: null,

  open: (albumId, layout) => set({ albumId, layout, past: [], future: [], gestureStart: null }),

  close: () => {
    get().end();
    set({ albumId: null, layout: null, past: [], future: [], gestureStart: null });
  },

  apply: (next) => {
    const { layout, past, albumId } = get();
    if (next === layout) return;
    get().end();
    const before = get().layout;
    set({
      layout: next,
      past: before ? [...past, before].slice(-MAX_HISTORY) : past,
      future: [],
    });
    persist(albumId, next);
  },

  begin: () => {
    const { gestureStart, layout } = get();
    if (!gestureStart && layout) set({ gestureStart: layout });
  },

  preview: (next) => {
    if (!get().gestureStart) get().begin();
    set({ layout: next });
    persist(get().albumId, next);
  },

  end: () => {
    const { gestureStart, layout, past } = get();
    if (!gestureStart) return;
    set({
      gestureStart: null,
      ...(layout !== gestureStart
        ? { past: [...past, gestureStart].slice(-MAX_HISTORY), future: [] }
        : {}),
    });
  },

  undo: () => {
    get().end();
    const { past, future, layout, albumId } = get();
    const previous = past[past.length - 1];
    if (!previous || !layout) return;
    set({ layout: previous, past: past.slice(0, -1), future: [layout, ...future] });
    persist(albumId, previous);
  },

  redo: () => {
    get().end();
    const { past, future, layout, albumId } = get();
    const next = future[0];
    if (!next || !layout) return;
    set({ layout: next, past: [...past, layout], future: future.slice(1) });
    persist(albumId, next);
  },
}));

/** Tests only */
export function resetEditorForTests(): void {
  useEditor.setState({ albumId: null, layout: null, past: [], future: [], gestureStart: null });
}
