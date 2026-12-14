import { useSyncExternalStore } from 'react';

/** Phone format (D-17, D-22): the same breakpoint as the CSS */
export const PHONE_QUERY = '(max-width: 600px)';

/** True while the media query matches; follows rotations and window resizes. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia?.(query);
      media?.addEventListener('change', onChange);
      return () => media?.removeEventListener('change', onChange);
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}

export const useIsPhone = (): boolean => useMedia(PHONE_QUERY);
