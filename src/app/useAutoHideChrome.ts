import { useEffect, useState } from 'react';

/** Focus that came from the keyboard (not from a touch or a click), as the browser shows it */
const keyboardFocus = (element: Element): boolean => {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true; // Old browser: behave as before
  }
};

/** Screens where the top of the page folds away while browsing (A-J3-01): tablets and phones */
export const AUTO_HIDE_QUERY = '(max-width: 900px)';
const HIDE_AFTER = 120; // px scrolled from the top before the bars may fold away
const SHOW_NEAR_TOP = 60;
const MIN_DELTA = 8;
/** Folding the bars moves the content: ignore the scroll events this causes */
const COOLDOWN_MS = 350;

const scrollTop = (target: EventTarget | null): number | null => {
  if (target === document || target === window) return document.scrollingElement?.scrollTop ?? 0;
  return target instanceof HTMLElement ? target.scrollTop : null;
};

/**
 * On small screens, the app bar, the navigation and the library header fold away when the user
 * scrolls down through photos, and come back as soon as they scroll up or reach the top
 * (A-J3-01). The gallery scrolls inside its own box, so scroll events are listened to on the
 * whole page (capture phase). Keyboard users never lose the bars: focus in them shows them.
 */
export function useAutoHideChrome(resetKey: string): boolean {
  const [hidden, setHidden] = useState(false);
  // New screen: the bars are back
  const [lastKey, setLastKey] = useState(resetKey);
  if (lastKey !== resetKey) {
    setLastKey(resetKey);
    setHidden(false);
  }

  useEffect(() => {
    const media = window.matchMedia?.(AUTO_HIDE_QUERY);
    const last = new WeakMap<object, number>();
    let quietUntil = 0;
    let state = false;
    const set = (value: boolean) => {
      if (value === state) return;
      state = value;
      quietUntil = performance.now() + COOLDOWN_MS;
      setHidden(value);
    };

    const onScroll = (event: Event) => {
      if (!media?.matches) return set(false);
      const target = event.target === document ? document : event.target;
      const top = scrollTop(target);
      if (top === null || !target) return;
      const key = target as object;
      const before = last.get(key);
      last.set(key, top);
      // Horizontal strips (navigation, page strip) do not change scrollTop: ignored
      if (before === undefined || before === top) return;
      if (performance.now() < quietUntil) return;
      // Only a keyboard user in the bars keeps them; a touched tab keeps the focus too, but must
      // not stop the bars from folding away (A-J35-03)
      const active = document.activeElement;
      const chromeHasFocus = !!active?.closest('.appbar, .sidebar') && keyboardFocus(active);
      if (top < SHOW_NEAR_TOP || chromeHasFocus) set(false);
      else if (top - before > MIN_DELTA && top > HIDE_AFTER) set(true);
      else if (before - top > MIN_DELTA) set(false);
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest?.('.appbar, .sidebar, .library__header, .library__toolbar') &&
        keyboardFocus(target)
      )
        set(false);
    };
    const onMedia = () => {
      if (!media?.matches) set(false);
    };

    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    document.addEventListener('focusin', onFocus);
    media?.addEventListener?.('change', onMedia);
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      document.removeEventListener('focusin', onFocus);
      media?.removeEventListener?.('change', onMedia);
    };
  }, []);

  return hidden;
}
