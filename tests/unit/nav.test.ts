import { describe, expect, it } from 'vitest';
import { parseUrl, urlFor } from '../../src/app/nav';

// UT-RM-01 (A-RM-01): every screen has its own address, read back the same way
describe('Navigation addresses', () => {
  it('round-trips every screen', () => {
    const cases = [
      { view: { name: 'home' as const }, pickFor: null },
      { view: { name: 'library' as const }, pickFor: null },
      { view: { name: 'albums' as const }, pickFor: null },
      { view: { name: 'album' as const, id: 'a b/1' }, pickFor: null },
      { view: { name: 'editor' as const, id: 'x1' }, pickFor: null },
      { view: { name: 'library' as const }, pickFor: 'alb-7' },
    ];
    for (const { view, pickFor } of cases) {
      expect(parseUrl(urlFor(view, pickFor))).toEqual({ view, pickFor });
    }
  });

  it('falls back to the automatic first screen on an unknown address', () => {
    expect(parseUrl('')).toEqual({ view: null, pickFor: null });
    expect(parseUrl('#/')).toEqual({ view: null, pickFor: null });
    expect(parseUrl('#/nope')).toEqual({ view: null, pickFor: null });
    expect(parseUrl('#/album')).toEqual({ view: null, pickFor: null });
    expect(urlFor(null, null)).toBe('#/');
  });
});
