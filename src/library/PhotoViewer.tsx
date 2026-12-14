import { useEffect, useMemo, useRef, useState } from 'react';
import { useBackCloses } from '../app/nav';
import { useTranslation } from 'react-i18next';
import { currentLanguage } from '../i18n';
import { formatLongDate } from '../i18n/format';
import { LocalFolderSource } from '../sources/LocalFolderSource';
import { liveSource, registerSource } from '../sources/registry';
import type { PhotoRecord, SourceRecord } from './types';
import { useOriginalUrl, useThumbnailUrl } from './useObjectUrls';

interface PhotoViewerProps {
  photos: PhotoRecord[];
  index: number;
  sources: SourceRecord[];
  onNavigate(index: number): void;
  onClose(): void;
  onToggleFavorite(id: string): void;
}

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

/**
 * Large view (CT-05): ← / → to browse, Échap to close, F for favourite.
 * Shows the original when its folder is reachable, the cached thumbnail otherwise.
 */
export function PhotoViewer({
  photos,
  index,
  sources,
  onNavigate,
  onClose,
  onToggleFavorite,
}: PhotoViewerProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [accessVersion, setAccessVersion] = useState(0);
  // The phone's back button closes the large view (A-RM-01)
  useBackCloses(onClose);
  const photo = photos[index] ?? null;
  // "3 / 120" counts displayable photos only, not the unsupported files (A-05)
  const position = useMemo(() => viewerPosition(photos, index), [photos, index]);
  const original = useOriginalUrl(photo, accessVersion);
  const thumbnail = useThumbnailUrl(photo?.status === 'ok' ? photo.id : null);
  const sourceRecord = sources.find((s) => s.id === photo?.sourceId);
  const canReconnect =
    !!photo &&
    photo.status === 'ok' &&
    !liveSource(photo.sourceId) &&
    sourceRecord?.kind === 'local-folder';

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  if (!photo) return null;

  const hasPrevious = index > 0;
  const hasNext = index < photos.length - 1;
  const date = formatLongDate(new Date(photo.takenAt), currentLanguage());

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowLeft' && hasPrevious) {
      event.preventDefault();
      onNavigate(index - 1);
    } else if (event.key === 'ArrowRight' && hasNext) {
      event.preventDefault();
      onNavigate(index + 1);
    } else if (
      (event.key === 'f' || event.key === 'F') &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      onToggleFavorite(photo.id);
    } else if (event.key === 'Tab') {
      // Keep the focus inside the dialog
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  const reconnect = async () => {
    if (!sourceRecord) return;
    const source = LocalFolderSource.fromRecord(sourceRecord);
    if (source && (await source.requestReadAccess())) {
      registerSource(source);
      setAccessVersion((v) => v + 1);
    }
  };

  const src = original ?? thumbnail;

  return (
    <div
      ref={dialogRef}
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={t('viewer.label')}
      onKeyDown={onKeyDown}
      data-testid="photo-viewer"
    >
      <div className="viewer__bar">
        <p className="viewer__info">
          <span className="viewer__date">{date}</span>
          {photo.dateEstimated && (
            <span className="viewer__estimated">{t('viewer.dateEstimated')}</span>
          )}
          <span className="viewer__name">{photo.name}</span>
          {position && (
            <span className="viewer__position">
              {t('viewer.position', { index: position.index, total: position.total })}
            </span>
          )}
        </p>
        <div className="viewer__actions">
          <button
            type="button"
            className={photo.favorite ? 'viewer__fav is-on' : 'viewer__fav'}
            aria-pressed={photo.favorite}
            onClick={() => onToggleFavorite(photo.id)}
          >
            <span aria-hidden="true">{photo.favorite ? '♥' : '♡'}</span>{' '}
            <span>{t('gallery.favorite')}</span>
          </button>
          <button ref={closeRef} type="button" className="viewer__close" onClick={onClose}>
            <span aria-hidden="true">✕</span> <span>{t('viewer.close')}</span>
          </button>
        </div>
      </div>

      <div className="viewer__stage">
        <button
          type="button"
          className="viewer__nav viewer__nav--prev"
          onClick={() => onNavigate(index - 1)}
          disabled={!hasPrevious}
          aria-label={t('viewer.previous')}
        >
          <span aria-hidden="true">‹</span>
        </button>
        {photo.status !== 'ok' ? (
          <p className="viewer__message">
            {t(photo.status === 'unsupported' ? 'viewer.unsupported' : 'viewer.error')}
          </p>
        ) : src ? (
          <img
            key={photo.id}
            className="viewer__img"
            src={src}
            alt={t('viewer.imageAlt', { name: photo.name, date })}
            data-quality={original ? 'original' : 'thumbnail'}
          />
        ) : (
          <span className="viewer__loading" aria-hidden="true" />
        )}
        <button
          type="button"
          className="viewer__nav viewer__nav--next"
          onClick={() => onNavigate(index + 1)}
          disabled={!hasNext}
          aria-label={t('viewer.next')}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      {photo.status === 'ok' && !liveSource(photo.sourceId) && (
        <p className="viewer__notice">
          {t('viewer.previewOnly')}{' '}
          {canReconnect && (
            <button type="button" className="link-button" onClick={() => void reconnect()}>
              {t('viewer.reconnect')}
            </button>
          )}
        </p>
      )}
    </div>
  );
}

/** Position of the photo among the displayable ones, or null for an unsupported file. */
export function viewerPosition(
  photos: PhotoRecord[],
  index: number,
): { index: number; total: number } | null {
  if (photos[index]?.status !== 'ok') return null;
  let before = 0;
  let total = 0;
  photos.forEach((p, i) => {
    if (p.status !== 'ok') return;
    total++;
    if (i < index) before++;
  });
  return { index: before + 1, total };
}
