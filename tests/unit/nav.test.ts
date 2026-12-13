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

// Review of PR #13: a dialog closed then a screen change in the same click leaves no extra step
describe('Navigation history', () => {
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

  it('a dialog closed then a screen change: one "back" goes back one screen', async () => {
    // History: guard, first screen (#/), albums, album a1
    const { renderHook } = await import('@testing-library/react');
    const nav = await import('../../src/app/nav');
    nav.resetHistoryForTests();
    nav.resetNavForTests();
    window.history.replaceState(null, '', '#/');
    nav.startHistory();
    nav.useNav.getState().go({ name: 'albums' });
    nav.useNav.getState().go({ name: 'album', id: 'a1' });
    await settle();

    // Delete dialog: opened, then "Supprimer" closes it and goes to the list in the same tick
    const dialog = renderHook(() => nav.useBackCloses(() => undefined));
    await settle();
    dialog.unmount();
    nav.useNav.getState().go({ name: 'albums' });
    await settle();
    expect(window.location.hash).toBe('#/albums');

    // The list was the screen before the album: Ambrea went back to it, no new entry
    expect(window.history.state).toMatchObject({ ambrea: 'view', idx: 2 });
    window.history.back();
    await settle();
    // One more "back": the first screen, never the deleted album
    expect(nav.useNav.getState().view).toBeNull();
    expect(window.location.hash).toBe('#/');
    nav.resetHistoryForTests();
  });
});

describe('Navigation history (more)', () => {
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

  it('a dialog closed then a new screen: the dialog entry goes, "back" returns to the album', async () => {
    const { renderHook } = await import('@testing-library/react');
    const nav = await import('../../src/app/nav');
    nav.resetHistoryForTests();
    nav.resetNavForTests();
    window.history.replaceState(null, '', '#/');
    nav.startHistory();
    nav.useNav.getState().go({ name: 'album', id: 'a1' });
    await settle();
    const dialog = renderHook(() => nav.useBackCloses(() => undefined));
    await settle();
    dialog.unmount();
    nav.useNav.getState().go({ name: 'editor', id: 'a1' });
    await settle();
    expect(window.location.hash).toBe('#/editor/a1');
    window.history.back();
    await settle();
    expect(nav.useNav.getState().view).toEqual({ name: 'album', id: 'a1' });
    nav.resetHistoryForTests();
  });
});
