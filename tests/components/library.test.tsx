import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../../src/i18n';
import { Gallery } from '../../src/library/Gallery';
import { IndexingPanel } from '../../src/library/IndexingPanel';
import { LibraryView } from '../../src/library/LibraryView';
import { resetLibraryForTests, useLibrary } from '../../src/library/store';
import type { PhotoRecord } from '../../src/library/types';
import { getDb } from '../../src/storage/db';

function makePhotos(count: number): PhotoRecord[] {
  const start = Date.UTC(2024, 11, 31);
  return Array.from({ length: count }, (_, i) => ({
    id: `s|IMG_${i}.jpg`,
    sourceId: 's',
    path: `IMG_${i}.jpg`,
    name: `IMG_${i}.jpg`,
    size: 1000,
    lastModified: 0,
    // Every displayable photo has a content fingerprint (favourites and albums rely on it)
    fingerprint: i.toString(16).padStart(64, '0'),
    // One photo every 6 hours => spread over several months
    takenAt: start - i * 6 * 3600 * 1000,
    dateEstimated: false,
    width: 4000,
    height: 3000,
    orientation: 1,
    isPortrait: false,
    status: 'ok',
    favorite: false,
    indexedAt: 0,
  }));
}

async function seedLibrary(photos: PhotoRecord[]) {
  const db = await getDb();
  const tx = db.transaction('photos', 'readwrite');
  await Promise.all([...photos.map((p) => tx.store.put(p)), tx.done]);
  await act(() => useLibrary.getState().load());
}

// jsdom has no layout: give the scroll container a size so the virtualiser renders rows
const sizes = { clientWidth: 1024, clientHeight: 800 };
const originals = Object.fromEntries(
  Object.keys(sizes).map((k) => [k, Object.getOwnPropertyDescriptor(HTMLElement.prototype, k)]),
);

beforeAll(() => {
  for (const [key, value] of Object.entries(sizes)) {
    Object.defineProperty(HTMLElement.prototype, key, { configurable: true, get: () => value });
  }
});
afterAll(() => {
  for (const [key, descriptor] of Object.entries(originals)) {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, key, descriptor);
  }
});
beforeEach(async () => {
  resetLibraryForTests();
  await i18n.changeLanguage('fr');
});

describe('Gallery', () => {
  it('CT-03 keeps fewer than 300 thumbnail nodes in the DOM for 5 000 photos', () => {
    render(<Gallery photos={makePhotos(5000)} onOpen={() => {}} onToggleFavorite={() => {}} />);
    const tiles = screen.getAllByTestId('photo-tile');
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.length).toBeLessThan(300);
    expect(screen.getAllByTestId('year-heading')[0]).toHaveTextContent('2024');
    expect(screen.getAllByTestId('month-heading')[0]).toHaveTextContent('décembre 2024');
  });

  it('CT-04 toggles the favourite from the selection and with the F key, persisted and filterable', async () => {
    const user = userEvent.setup();
    await seedLibrary(makePhotos(30));
    render(<LibraryView />);

    // D-19: no heart on the thumbnails any more
    const firstTile = screen.getAllByTestId('photo-tile')[0]!;
    expect(within(firstTile).queryByRole('button', { name: 'Coup de cœur' })).toBeNull();
    // Touch = select, then « Coup de cœur » in the selection bar
    await user.click(within(firstTile).getByRole('button', { name: /IMG_0\.jpg/ }));
    const heart = screen.getByRole('button', { name: /Coup de cœur/ });
    expect(heart).toHaveAttribute('aria-pressed', 'false');
    await user.click(heart);

    // F key on the second photo
    const secondTile = screen.getAllByTestId('photo-tile')[1]!;
    within(secondTile)
      .getByRole('button', { name: /IMG_1\.jpg/ })
      .focus();
    await user.keyboard('f');

    // Persisted in IndexedDB, by content fingerprint since J2 (EV-08)
    await waitFor(async () => {
      const stored = await (await getDb()).getAll('favorites');
      expect(stored.map((f) => f.fingerprint)).toEqual(
        expect.arrayContaining([
          (0).toString(16).padStart(64, '0'),
          (1).toString(16).padStart(64, '0'),
        ]),
      );
    });

    // "Favourites" filter shows exactly those two
    await user.click(screen.getByRole('radio', { name: 'Coups de cœur' }));
    expect(screen.getAllByTestId('photo-tile')).toHaveLength(2);

    // Un-favourite with F again: disappears from the filter
    screen.getAllByRole('button', { name: /IMG_0\.jpg/ })[0]!.focus();
    await user.keyboard('F');
    expect(screen.getAllByTestId('photo-tile')).toHaveLength(1);

    // Still persisted after a reload of the store
    resetLibraryForTests();
    await act(() => useLibrary.getState().load());
    expect(
      useLibrary
        .getState()
        .photos.filter((p) => p.favorite)
        .map((p) => p.id),
    ).toEqual(['s|IMG_1.jpg']);
  });

  it('shows every photo in the "never used" filter until albums exist', async () => {
    const user = userEvent.setup();
    await seedLibrary(makePhotos(5));
    render(<LibraryView />);
    await user.click(screen.getByRole('radio', { name: 'Jamais utilisées' }));
    expect(screen.getAllByTestId('photo-tile')).toHaveLength(5);
  });

  it('CT-05 navigates the large view with ← / → and closes it with Escape', async () => {
    const user = userEvent.setup();
    await seedLibrary(makePhotos(10));
    render(<LibraryView />);

    // D-18: double-click (long press on a phone) opens the large view; a click selects
    await user.dblClick(screen.getByRole('button', { name: /^IMG_0\.jpg/ }));
    const dialog = screen.getByRole('dialog', { name: 'Photo en grand' });
    expect(dialog).toHaveTextContent('IMG_0.jpg');
    expect(dialog).toHaveTextContent('1 sur 10');
    expect(within(dialog).getByRole('button', { name: /Fermer/ })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(dialog).toHaveTextContent('IMG_1.jpg');
    expect(dialog).toHaveTextContent('2 sur 10');
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}');
    expect(dialog).toHaveTextContent('3 sur 10');
    // No wrap-around before the first photo
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(dialog).toHaveTextContent('1 sur 10');

    await user.keyboard('{ArrowRight}{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Focus goes back to the photo that was shown
    await waitFor(() => expect(screen.getByRole('button', { name: /^IMG_1\.jpg/ })).toHaveFocus());
  });

  it('D-18 a click selects, Entrée opens the large view, Espace selects', async () => {
    const user = userEvent.setup();
    await seedLibrary(makePhotos(4));
    render(<LibraryView />);

    await user.click(screen.getByRole('button', { name: /^IMG_0\.jpg/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^IMG_0\.jpg.*Sélectionnée/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('selected-count')).toHaveTextContent('1 photo sélectionnée');

    screen.getByRole('button', { name: /^IMG_1\.jpg/ }).focus();
    await user.keyboard(' ');
    expect(screen.getByTestId('selected-count')).toHaveTextContent('2 photos sélectionnées');

    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'Photo en grand' })).toHaveTextContent('IMG_1.jpg');
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Tout désélectionner' }));
    expect(screen.queryByTestId('selected-count')).not.toBeInTheDocument();
  });
});

describe('Empty library message (A-J35-04)', () => {
  it('CT-J35-04 with only hidden screen captures, « Toutes » does not claim the photos are in an album', async () => {
    const captures = makePhotos(3).map((p, i) => ({
      ...p,
      name: `Screenshot_${i}.jpg`,
      screenshot: true,
    }));
    await seedLibrary(captures);
    render(<LibraryView />);
    expect(screen.getByRole('radio', { name: 'Toutes' })).toHaveAttribute('aria-checked', 'true');
    expect(
      screen.queryByText('Toutes vos photos sont déjà dans un album.'),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Aucune photo à afficher/)).toBeInTheDocument();
  });
});

describe('Interrupted analysis message (A-J35-02)', () => {
  it('CT-J35-01 is one short line with « Reprendre », and « ✕ » hides it for good', async () => {
    const user = userEvent.setup();
    resetLibraryForTests();
    const state = {
      sourceId: 'folder:1',
      status: 'running' as const,
      total: 51,
      done: 16,
      updatedAt: 1,
    };
    await (await getDb()).put('indexingState', state);
    useLibrary.setState({
      ready: true,
      sources: [{ id: 'folder:1', kind: 'local-folder', label: 'Screenshots', createdAt: 1 }],
      interrupted: [state],
    });
    render(<IndexingPanel />);
    const banner = screen.getByTestId('interrupted-banner');
    // Short on screen; the folder stays known to screen readers and on hover
    expect(banner.querySelector('p')?.firstChild?.textContent).toBe('Analyse interrompue (16/51)');
    expect(banner).toHaveTextContent('Screenshots');
    expect(banner.querySelector('p')).toHaveAttribute(
      'title',
      'Analyse de « Screenshots » interrompue (16 sur 51).',
    );
    expect(within(banner).getByRole('button', { name: 'Reprendre' })).toBeInTheDocument();
    await user.click(within(banner).getByRole('button', { name: 'Ne plus afficher ce message' }));
    expect(screen.queryByTestId('interrupted-banner')).toBeNull();
    expect(await (await getDb()).get('indexingState', 'folder:1')).toBeUndefined();
  });
});

describe('Double toucher (A-v079-04)', () => {
  it('CT-LIB-20 a double tap with a finger never enlarges; a double click with the mouse does', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const { PhotoTile } = await import('../../src/library/PhotoTile');
    const onEnlarge = vi.fn();
    render(
      <PhotoTile
        photo={makePhotos(1)[0]!}
        index={0}
        size={120}
        tabbable
        usage={0}
        selecting
        selected={false}
        onOpen={() => undefined}
        onEnlarge={onEnlarge}
        onToggleFavorite={() => undefined}
        onKeyDown={() => undefined}
      />,
    );
    const tile = screen.getByRole('button', { name: /IMG_0\.jpg/ });
    fireEvent.pointerDown(tile, { pointerType: 'touch' });
    fireEvent.pointerUp(tile, { pointerType: 'touch' });
    fireEvent.doubleClick(tile);
    expect(onEnlarge).not.toHaveBeenCalled();
    fireEvent.pointerDown(tile, { pointerType: 'mouse' });
    fireEvent.doubleClick(tile);
    expect(onEnlarge).toHaveBeenCalledWith(0);
  });
});
