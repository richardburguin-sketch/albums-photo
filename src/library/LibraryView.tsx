import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Gallery } from './Gallery';
import { IndexingPanel } from './IndexingPanel';
import { AmbreaSymbol } from '../ui/brand/Logo';
import { PhotoViewer } from './PhotoViewer';
import { pickFolder } from './folderPicker';
import { filterPhotos, useLibrary, type LibraryFilter } from './store';

const FILTERS: LibraryFilter[] = ['all', 'favorites', 'unused'];

/** "Ma bibliothèque": all indexed photos, by year and month. */
export function LibraryView() {
  const { t } = useTranslation();
  const photos = useLibrary((s) => s.photos);
  const sources = useLibrary((s) => s.sources);
  const filter = useLibrary((s) => s.filter);
  const setFilter = useLibrary((s) => s.setFilter);
  const viewerId = useLibrary((s) => s.viewerId);
  const openViewer = useLibrary((s) => s.openViewer);
  const closeViewer = useLibrary((s) => s.closeViewer);
  const toggleFavorite = useLibrary((s) => s.toggleFavorite);
  const [focusRequest, setFocusRequest] = useState<{ index: number; seq: number } | null>(null);

  const visible = useMemo(() => filterPhotos(photos, filter), [photos, filter]);
  const viewerIndex = viewerId ? visible.findIndex((p) => p.id === viewerId) : -1;
  const supported = photos.filter((p) => p.status === 'ok').length;
  const unsupported = photos.length - supported;

  const onOpen = useCallback(
    (index: number) => {
      const photo = visible[index];
      if (photo) openViewer(photo.id);
    },
    [visible, openViewer],
  );
  const onToggleFavorite = useCallback((id: string) => void toggleFavorite(id), [toggleFavorite]);

  const close = () => {
    closeViewer();
    if (viewerIndex >= 0) setFocusRequest((r) => ({ index: viewerIndex, seq: (r?.seq ?? 0) + 1 }));
  };

  return (
    <main className="library">
      <div className="library__header">
        <div>
          <h1>{t('library.title')}</h1>
          <p className="library__summary" data-testid="library-summary">
            {t('library.count', { count: supported })}
            {unsupported > 0 && ` · ${t('library.unsupportedCount', { count: unsupported })}`}
          </p>
        </div>
        <button
          type="button"
          // A single primary (amber) button per screen: it becomes secondary once photos are in
          className={photos.length === 0 ? 'button' : 'button button--secondary'}
          onClick={() => void pickFolder()}
        >
          {t('library.pickFolder')}
        </button>
      </div>

      <IndexingPanel />

      {photos.length === 0 ? (
        <div className="library__empty">
          <AmbreaSymbol size={96} />
          <h2>{t('library.empty.title')}</h2>
          <p>{t('library.empty.text')}</p>
        </div>
      ) : (
        <>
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
              {t('gallery.keyboardHint')}
            </p>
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
            />
          )}
        </>
      )}

      {viewerIndex >= 0 && (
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
