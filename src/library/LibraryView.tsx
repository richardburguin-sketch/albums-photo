import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AddToAlbumDialog } from '../albums/AddToAlbumDialog';
import { useAlbums, type AddResult } from '../albums/store';
import { useNav } from '../app/nav';
import { useToast } from '../ui/toast';
import { Gallery } from './Gallery';
import { IndexingPanel } from './IndexingPanel';
import { AmbreaSymbol } from '../ui/brand/Logo';
import { PhotoViewer } from './PhotoViewer';
import { pickFolder } from './folderPicker';
import { DedupeOption } from './DedupeOption';
import { FoldersDialog } from './FolderDialogs';
import { useSettings } from './settings';
import { dedupePhotos, filterPhotos, useLibrary, type LibraryFilter } from './store';

const FILTERS: LibraryFilter[] = ['all', 'favorites', 'unused'];

/** "Ma bibliothèque": all indexed photos, by year and month. */
export function LibraryView() {
  const { t } = useTranslation();
  const allPhotos = useLibrary((s) => s.photos);
  const dedupe = useSettings((s) => s.dedupe);
  // Identical copies shown once when "Dédoublonnage automatique" is on (D-10)
  const photos = useMemo(() => (dedupe ? dedupePhotos(allPhotos) : allPhotos), [allPhotos, dedupe]);
  const hiddenCopies = allPhotos.length - photos.length;
  const [managingFolders, setManagingFolders] = useState(false);
  const manageRef = useRef<HTMLButtonElement>(null);
  const sources = useLibrary((s) => s.sources);
  const filter = useLibrary((s) => s.filter);
  const setFilter = useLibrary((s) => s.setFilter);
  const viewerId = useLibrary((s) => s.viewerId);
  const openViewer = useLibrary((s) => s.openViewer);
  const closeViewer = useLibrary((s) => s.closeViewer);
  const toggleFavorite = useLibrary((s) => s.toggleFavorite);
  const [focusRequest, setFocusRequest] = useState<{ index: number; seq: number } | null>(null);
  const usage = useAlbums((s) => s.usage);
  const pickFor = useNav((s) => s.pickFor);
  const pickAlbum = useAlbums((s) => s.albums.find((a) => a.id === pickFor));
  const go = useNav((s) => s.go);
  const show = useToast((s) => s.show);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [choosingAlbum, setChoosingAlbum] = useState(false);
  // Choosing photos for an album ("Ajouter des photos") is a selection too
  const selecting = selectMode || !!pickAlbum;

  // Leaving the selection by another way (side navigation) forgets the chosen photos
  useEffect(() => {
    if (!selecting) setSelected(new Set());
  }, [selecting]);

  // Photos hidden meanwhile (de-duplication ticked, folder removed) leave the selection, so the
  // count on the button is always what will be added
  useEffect(() => {
    setSelected((current) => {
      if (current.size === 0) return current;
      const shown = new Set(photos.map((p) => p.id));
      const kept = [...current].filter((id) => shown.has(id));
      return kept.length === current.size ? current : new Set(kept);
    });
  }, [photos]);

  // `usage` is a dependency: "Jamais utilisées" changes when albums change
  const visible = useMemo(
    () => filterPhotos(photos, filter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [photos, filter, usage],
  );
  const viewerIndex = viewerId ? visible.findIndex((p) => p.id === viewerId) : -1;
  const supported = photos.filter((p) => p.status === 'ok').length;
  const unsupported = photos.length - supported;

  const onOpen = useCallback(
    (index: number) => {
      const photo = visible[index];
      if (!photo) return;
      if (!selecting) {
        openViewer(photo.id);
        return;
      }
      if (photo.status !== 'ok') return;
      setSelected((current) => {
        const next = new Set(current);
        if (next.has(photo.id)) next.delete(photo.id);
        else next.add(photo.id);
        return next;
      });
    },
    [visible, openViewer, selecting],
  );

  const endSelection = () => {
    setSelected(new Set());
    setSelectMode(false);
    setChoosingAlbum(false);
  };

  const report = (result: AddResult) => {
    if (result.added > 0) show('toast.saved');
    else if (result.duplicates > 0) show('albums.toast.already');
  };

  const addTo = async (albumId: string) => {
    const chosen = photos.filter((p) => selected.has(p.id));
    const result = await useAlbums.getState().addPhotos(albumId, chosen);
    report(result);
    return result;
  };

  const finishPicking = async () => {
    if (!pickAlbum) return;
    await addTo(pickAlbum.id);
    endSelection();
    go({ name: 'album', id: pickAlbum.id });
  };

  const cancelPicking = () => {
    const id = pickAlbum?.id;
    endSelection();
    if (id) go({ name: 'album', id });
  };
  const onToggleFavorite = useCallback((id: string) => void toggleFavorite(id), [toggleFavorite]);

  const close = () => {
    closeViewer();
    if (viewerIndex >= 0) setFocusRequest((r) => ({ index: viewerIndex, seq: (r?.seq ?? 0) + 1 }));
  };

  return (
    <main className="library">
      <div className="library__header">
        <div>
          <h1 tabIndex={-1} data-focus-fallback>
            {t('library.title')}
          </h1>
          <p className="library__summary" data-testid="library-summary">
            {t('library.count', { count: supported })}
            {unsupported > 0 && ` · ${t('library.unsupportedCount', { count: unsupported })}`}
            {hiddenCopies > 0 && ` · ${t('library.hiddenCopies', { count: hiddenCopies })}`}
          </p>
        </div>
        <div className="library__sources">
          <div className="library__source-buttons">
            {sources.length > 0 && (
              <button
                ref={manageRef}
                type="button"
                className="button button--quiet"
                onClick={() => setManagingFolders(true)}
              >
                {t('folders.manage')}
              </button>
            )}
            <button
              type="button"
              // A single primary (amber) button per screen: it becomes secondary once photos are in
              className={photos.length === 0 ? 'button' : 'button button--secondary'}
              onClick={() => void pickFolder()}
            >
              {t('library.pickFolder')}
            </button>
          </div>
          <DedupeOption compact />
        </div>
      </div>

      <IndexingPanel />
      {pickAlbum && (
        <div
          className="selection-bar selection-bar--pick"
          role="region"
          aria-label={t('library.pickBanner', { title: pickAlbum.title })}
        >
          <p className="selection-bar__text">
            <strong>{t('library.pickBanner', { title: pickAlbum.title })}</strong>
          </p>
          <div className="selection-bar__actions">
            <button type="button" className="button button--secondary" onClick={cancelPicking}>
              {t('library.cancel')}
            </button>
            <button
              type="button"
              className="button"
              disabled={selected.size === 0}
              onClick={() => void finishPicking()}
            >
              {t('library.pickAdd', { count: selected.size })}
            </button>
          </div>
        </div>
      )}

      {photos.length === 0 ? (
        <div className="library__empty">
          <AmbreaSymbol size={96} />
          <h2>{t('library.empty.title')}</h2>
          <p>{t('library.empty.text')}</p>
        </div>
      ) : (
        <>
          {selectMode && !pickAlbum && (
            <div className="selection-bar" role="region" aria-label={t('library.select')}>
              <p className="selection-bar__text" aria-live="polite">
                <strong data-testid="selected-count">
                  {t('library.selectedCount', { count: selected.size })}
                </strong>
              </p>
              <div className="selection-bar__actions">
                <button type="button" className="button button--secondary" onClick={endSelection}>
                  {t('library.cancel')}
                </button>
                <button
                  type="button"
                  className="button"
                  disabled={selected.size === 0}
                  onClick={() => setChoosingAlbum(true)}
                >
                  {t('library.addToAlbum')}
                </button>
              </div>
            </div>
          )}
          <div className="library__toolbar">
            <div className="segmented" role="radiogroup" aria-label={t('library.filters.label')}>
              {FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={filter === value}
                  className={filter === value ? 'segmented__option is-active' : 'segmented__option'}
                  onClick={() => setFilter(value)}
                >
                  {t(`library.filters.${value}`)}
                </button>
              ))}
            </div>
            <p id="gallery-keyboard-hint" className="library__hint">
              {t(selecting ? 'library.selectHint' : 'gallery.keyboardHint')}
            </p>
            {!pickAlbum && (
              <button
                type="button"
                className="button button--secondary"
                aria-pressed={selectMode}
                onClick={() => (selectMode ? endSelection() : setSelectMode(true))}
              >
                {t(selectMode ? 'library.selectDone' : 'library.select')}
              </button>
            )}
          </div>
          {visible.length === 0 ? (
            <p className="library__empty">
              {t(
                filter === 'favorites' ? 'library.filters.noFavorites' : 'library.filters.noUnused',
              )}
            </p>
          ) : (
            <Gallery
              photos={visible}
              onOpen={onOpen}
              onToggleFavorite={onToggleFavorite}
              focusRequest={focusRequest}
              selecting={selecting}
              selectedIds={selected}
            />
          )}
        </>
      )}

      {managingFolders && (
        <FoldersDialog onClose={() => setManagingFolders(false)} returnFocusTo={manageRef} />
      )}

      {choosingAlbum && (
        <AddToAlbumDialog
          count={selected.size}
          onClose={() => setChoosingAlbum(false)}
          onChoose={async (albumId) => {
            await addTo(albumId);
            endSelection();
          }}
        />
      )}

      {viewerIndex >= 0 && !selecting && (
        <PhotoViewer
          photos={visible}
          index={viewerIndex}
          sources={sources}
          onNavigate={(index) => {
            const photo = visible[index];
            if (photo) openViewer(photo.id);
          }}
          onClose={close}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </main>
  );
}
