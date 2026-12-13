import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { useToast } from '../ui/toast';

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

/*
 * Browser history (A-RM-01, recette RM-J2 on a phone): every screen has its own address
 * (`#/album/<id>`…) and every dialog or large view its own history entry, so the phone's back
 * button (or the browser's) goes back one step instead of leaving Ambrea. A guard entry sits
 * under the first screen: the first "back" there only shows a hint, the second one leaves.
 */

type EntryKind = 'guard' | 'view' | 'overlay';
interface EntryState {
  ambrea: EntryKind;
  idx: number;
}

interface Overlay {
  idx: number;
  close(): void;
}

let started = false;
/** Index of the history entry on screen */
let currentIdx = 0;
/** Dialogs and large views open, innermost last */
const overlays: Overlay[] = [];
/** `history.back()` calls of our own whose popstate is still to come */
let pendingBacks = 0;
/** History changes to make once our own pending "back" has landed */
let queued: (() => void)[] = [];
let exitArmed = false;
let exitTimer: ReturnType<typeof setTimeout> | undefined;

const EXIT_WINDOW_MS = 3000;

export function urlFor(view: View | null, pickFor: string | null): string {
  if (pickFor) return `#/library/pick/${encodeURIComponent(pickFor)}`;
  if (!view) return '#/';
  if (view.name === 'album' || view.name === 'editor')
    return `#/${view.name}/${encodeURIComponent(view.id)}`;
  return `#/${view.name}`;
}

function safeDecode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export function parseUrl(hash: string): { view: View | null; pickFor: string | null } {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(safeDecode);
  const [name, a, b] = parts;
  switch (name) {
    case 'home':
    case 'library':
    case 'albums':
      if (name === 'library' && a === 'pick' && b) return { view: { name: 'library' }, pickFor: b };
      return { view: { name }, pickFor: null };
    case 'album':
    case 'editor':
      if (a) return { view: { name, id: a }, pickFor: null };
      return { view: null, pickFor: null };
    default:
      return { view: null, pickFor: null };
  }
}

function entry(ambrea: EntryKind, idx: number): EntryState {
  return { ambrea, idx };
}

function push(url: string, kind: EntryKind = 'view'): void {
  if (!started) return;
  later(() => {
    currentIdx += 1;
    window.history.pushState(entry(kind, currentIdx), '', url);
  });
}

/** Runs now, or after our own pending "back" (a dialog closing) has landed: never before it */
function later(change: () => void): void {
  if (pendingBacks > 0) queued.push(change);
  else change();
}

function replace(url: string): void {
  if (!started) return;
  window.history.replaceState(entry('view', currentIdx), '', url);
}

export const useNav = create<NavState>()((set, get) => ({
  view: null,
  pickFor: null,
  go: (view) => {
    const { pickFor } = get();
    if (pickFor && view.name === 'album' && view.id === pickFor && started && currentIdx >= 2) {
      // Done choosing photos for the album: go back to its entry, so "back" afterwards does not
      // reopen the choice of photos
      set({ view, pickFor: null });
      pendingBacks += 1;
      window.history.back();
      return;
    }
    const before = urlFor(get().view, pickFor);
    set({ view, pickFor: null });
    const after = urlFor(view, null);
    if (after !== before) push(after);
  },
  startPicking: (albumId) => {
    set({ view: { name: 'library' }, pickFor: albumId });
    push(urlFor({ name: 'library' }, albumId));
  },
  stopPicking: () => {
    set({ pickFor: null });
    replace(urlFor(get().view, null));
  },
}));

function onPopState(event: PopStateEvent): void {
  const state = (event.state ?? null) as EntryState | null;
  const idx = typeof state?.idx === 'number' ? state.idx : 0;
  currentIdx = idx;

  if (pendingBacks > 0) {
    pendingBacks -= 1;
    if (pendingBacks === 0) {
      const changes = queued;
      queued = [];
      changes.forEach((change) => change());
    }
    return;
  }

  // "Back" closes the dialogs and large views opened after this entry, one step at a time
  let closed = false;
  while (
    overlays.length > 0 &&
    overlays[overlays.length - 1]!.idx >= 0 &&
    overlays[overlays.length - 1]!.idx > idx
  ) {
    overlays.pop()!.close();
    closed = true;
  }

  if (state?.ambrea === 'guard') {
    if (exitArmed) {
      // Second "back" in a row on the first screen: leave Ambrea, as the user asked
      window.history.back();
      return;
    }
    exitArmed = true;
    clearTimeout(exitTimer);
    exitTimer = setTimeout(() => (exitArmed = false), EXIT_WINDOW_MS);
    useToast.getState().show('nav.exitHint');
    const { view, pickFor } = useNav.getState();
    currentIdx += 1;
    window.history.pushState(entry('view', currentIdx), '', urlFor(view, pickFor));
    return;
  }
  if (closed && state?.ambrea === 'overlay') return;

  const { view, pickFor } = parseUrl(window.location.hash);
  const nav = useNav.getState();
  if (urlFor(view, pickFor) !== urlFor(nav.view, nav.pickFor)) {
    useNav.setState(view ? { view, pickFor } : { view: null, pickFor: null });
  }
}

/**
 * Starts following the browser history: the address of the page decides the first screen, and a
 * guard entry is placed under it. Called once by the app.
 */
export function startHistory(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const { view, pickFor } = parseUrl(window.location.hash);
  if (view) useNav.setState({ view, pickFor });
  const url = window.location.hash ? window.location.hash : '#/';
  currentIdx = 0;
  window.history.replaceState(entry('guard', 0), '', url);
  currentIdx = 1;
  window.history.pushState(entry('view', 1), '', url);
  window.addEventListener('popstate', onPopState);
}

/**
 * A dialog or large view gets its own history entry while it is open: "back" closes it. Closing
 * it on screen takes that entry away again.
 */
export function useBackCloses(onClose: () => void): void {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!started) return;
    const overlay: Overlay = { idx: -1, close: () => closeRef.current() };
    overlays.push(overlay);
    later(() => {
      if (!overlays.includes(overlay)) return; // Closed before its entry was made
      currentIdx += 1;
      overlay.idx = currentIdx;
      window.history.pushState(entry('overlay', overlay.idx), '', window.location.hash || '#/');
    });
    return () => {
      const at = overlays.indexOf(overlay);
      if (at < 0) return; // Already closed by "back"
      overlays.splice(at, 1);
      const state = window.history.state as EntryState | null;
      // Only take our entry away if it is still the one on screen (nothing pushed since)
      if (overlay.idx >= 0 && state?.ambrea === 'overlay' && state.idx === overlay.idx) {
        pendingBacks += 1;
        window.history.back();
      }
    };
  }, []);
}

/** Tests only */
export function resetNavForTests(): void {
  useNav.setState({ view: null, pickFor: null });
}
