import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AlbumView } from '../../src/albums/AlbumView';
import { resetAlbumsForTests, useAlbums } from '../../src/albums/store';
import { resetNavForTests, useNav } from '../../src/app/nav';
import { EditorView } from '../../src/editor/EditorView';
import { autoFill, placedFingerprints } from '../../src/editor/layout';
import { resetEditorForTests, useEditor } from '../../src/editor/store';
import i18n from '../../src/i18n';
import { resetLibraryForTests, useLibrary } from '../../src/library/store';
import type { PhotoRecord } from '../../src/library/types';
import { getDb } from '../../src/storage/db';
import { Toast } from '../../src/ui/Toast';

const fp = (n: number) => n.toString(16).padStart(64, '0');

function makePhotos(count: number): PhotoRecord[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `s|IMG_${i}.jpg`,
    sourceId: 's',
    path: `IMG_${i}.jpg`,
    name: `IMG_${i}.jpg`,
    size: 1000,
    lastModified: 0,
    fingerprint: fp(i + 1),
    takenAt: Date.UTC(2025, 6, 1) + i * 3600 * 1000,
    dateEstimated: false,
    dateSource: 'exif',
    width: 4000,
    height: 3000,
    orientation: 1,
    isPortrait: false,
    status: 'ok',
    favorite: false,
    indexedAt: 0,
  }));
}

async function seed(count: number) {
  const photos = makePhotos(count);
  const db = await getDb();
  const tx = db.transaction('photos', 'readwrite');
  await Promise.all([...photos.map((p) => tx.store.put(p)), tx.done]);
  await act(() => useLibrary.getState().load());
  const album = (await useAlbums.getState().create('Test J3'))!;
  await useAlbums.getState().addPhotos(album.id, photos);
  return album.id;
}

const album = (id: string) => useAlbums.getState().albums.find((a) => a.id === id)!;

beforeEach(async () => {
  resetLibraryForTests();
  resetAlbumsForTests();
  resetEditorForTests();
  resetNavForTests();
  await i18n.changeLanguage('fr');
});

describe('Page editor (J3)', () => {
  // CT-J3-01
  it('opens from the album, auto-fills the book and shows it as spreads', async () => {
    const user = userEvent.setup();
    const id = await seed(13);
    const { rerender } = render(<AlbumView id={id} />);
    await user.click(screen.getByRole('button', { name: 'Mettre en page' }));
    expect(useNav.getState().view).toEqual({ name: 'editor', id });

    rerender(
      <>
        <EditorView id={id} />
        <Toast />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Faisons de cet album un livre' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Placer les photos pour moi' }));
    expect(await screen.findByTestId('toast')).toHaveTextContent('Enregistré, pour toujours.');

    // Cover alone, then pages by two
    expect(screen.getByTestId('spread-position')).toHaveTextContent('Couverture');
    expect(screen.getAllByTestId('page')).toHaveLength(1);
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('spread-position')).toHaveTextContent(/Pages 2–3 sur \d+/);
    expect(screen.getAllByTestId('page')).toHaveLength(2);
    expect(screen.getByTestId('unplaced-count')).toHaveTextContent(
      'Toutes les photos sont placées.',
    );
    await waitFor(() => expect(placedFingerprints(album(id).layout!).size).toBe(13));
    // Drag and drop help is in French and points to the keyboard way (review B-1)
    expect(document.body.textContent).not.toMatch(/To pick up|draggable item/);
    expect(document.body.textContent).toContain('choisissez d’abord une case'.replace('’', "'"));
  });

  // CT-J3-02
  it('changes a template, keeps the extra photos not placed, and undoes it', async () => {
    const user = userEvent.setup();
    const id = await seed(5);
    // cover + 4 photos: the fill splits the grid in two pages of two photos
    await useAlbums
      .getState()
      .setLayout(
        id,
        autoFill(makePhotos(5).map((p) => ({ fingerprint: p.fingerprint!, takenAt: p.takenAt }))),
      );
    render(<EditorView id={id} />);
    await user.click(screen.getByRole('button', { name: 'Double page suivante' }));
    await user.click(screen.getByRole('button', { name: 'Changer de modèle (page 2)' }));
    const dialog = screen.getByTestId('template-dialog');
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(5);
    await user.click(within(dialog).getByRole('button', { name: 'Une photo pleine page' }));
    expect(screen.getByTestId('unplaced-count')).toHaveTextContent('1 photo non placée');

    await user.click(screen.getByRole('button', { name: 'Annuler la dernière action' }));
    expect(screen.getByTestId('unplaced-count')).toHaveTextContent(
      'Toutes les photos sont placées.',
    );
    await user.keyboard('{Control>}y{/Control}');
    expect(screen.getByTestId('unplaced-count')).toHaveTextContent('1 photo non placée');
  });

  // CT-J3-03
  it('places a photo with the keyboard, crops it with the arrows and writes a caption', async () => {
    const user = userEvent.setup();
    const id = await seed(2);
    render(<EditorView id={id} />);
    await user.click(screen.getByRole('button', { name: 'Commencer avec une page vide' }));
    await user.click(screen.getByRole('button', { name: 'Double page suivante' }));

    const slot = screen.getAllByTestId('slot')[0]!;
    expect(slot).toHaveAccessibleName('Case 1 sur 1, vide : choisir une photo');
    await user.click(slot);
    expect(screen.getByText('Choisir une photo pour la case')).toBeVisible();
    const choice = screen.getAllByTestId('panel-photo')[1]!;
    choice.focus();
    await user.keyboard('{Enter}');
    expect(screen.getAllByTestId('slot')[0]).toHaveAccessibleName(/^Case 1 sur 1, .*IMG_1\.jpg/);
    expect(screen.getByTestId('unplaced-count')).toHaveTextContent('1 photo non placée');

    await user.click(screen.getByRole('button', { name: 'Recadrer' }));
    await waitFor(() => expect(screen.getAllByTestId('slot')[0]).toHaveFocus());
    await user.keyboard('{ArrowRight}{ArrowRight}++');
    await user.click(screen.getByRole('button', { name: 'Valider le recadrage' }));
    const crop = useEditor.getState().layout!.pages[1]!.slots[0]!.crop;
    expect(crop.x).toBeCloseTo(0.6);
    expect(crop.zoom).toBeCloseTo(1.2);

    await user.click(screen.getByRole('button', { name: 'Ajouter une légende à la page 2' }));
    await user.type(screen.getAllByRole('textbox', { name: 'Légende' })[0]!, 'Plage de Pornic');
    await user.tab();
    expect(useEditor.getState().layout!.pages[1]!.texts[0]).toBe('Plage de Pornic');
    // Typing was one step: a single undo removes the whole caption
    await user.click(screen.getByRole('button', { name: 'Annuler la dernière action' }));
    expect(useEditor.getState().layout!.pages[1]!.texts[0]).toBe('');
    await waitFor(() => expect(album(id).layout).toBe(useEditor.getState().layout));
  });

  // CT-J3-04
  it('asks before deleting two pages, and before removing a placed photo from the album', async () => {
    const user = userEvent.setup();
    const id = await seed(13);
    await useAlbums
      .getState()
      .setLayout(
        id,
        autoFill(makePhotos(13).map((p) => ({ fingerprint: p.fingerprint!, takenAt: p.takenAt }))),
      );
    const before = album(id).layout!.pages.length;
    const { unmount } = render(<EditorView id={id} />);
    await user.click(screen.getByRole('button', { name: 'Double page suivante' }));
    await user.click(screen.getByRole('button', { name: 'Supprimer ces pages' }));
    const dialog = screen.getByTestId('delete-spread-dialog');
    expect(dialog).toHaveTextContent('Les photos restent dans l');
    await user.click(within(dialog).getByRole('button', { name: 'Annuler' }));
    expect(useEditor.getState().layout!.pages).toHaveLength(before);
    await user.click(screen.getByRole('button', { name: 'Supprimer ces pages' }));
    await user.click(
      within(screen.getByTestId('delete-spread-dialog')).getByRole('button', { name: 'Supprimer' }),
    );
    expect(useEditor.getState().layout!.pages).toHaveLength(before - 2);
    expect(screen.getByTestId('unplaced-count')).not.toHaveTextContent('Toutes les photos');
    unmount();

    render(<AlbumView id={id} />);
    const placedFingerprint = [...placedFingerprints(album(id).layout!)][0]!;
    const tile = document.querySelector(`[data-fingerprint="${placedFingerprint}"]`)!;
    await user.click(within(tile as HTMLElement).getByRole('button', { name: /Retirer/ }));
    expect(screen.getByTestId('remove-placed-dialog')).toHaveTextContent(
      'utilisée dans la mise en page',
    );
    await user.click(
      within(screen.getByTestId('remove-placed-dialog')).getByRole('button', { name: 'Retirer' }),
    );
    await waitFor(() =>
      expect(placedFingerprints(album(id).layout!).has(placedFingerprint)).toBe(false),
    );
  });
});
