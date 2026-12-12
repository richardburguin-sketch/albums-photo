import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { currentLanguage } from '../i18n';
import { formatLongDate } from '../i18n/format';
import type { PhotoRecord } from './types';
import { useThumbnailUrl } from './useObjectUrls';

interface PhotoTileProps {
  photo: PhotoRecord;
  index: number;
  size: number;
  tabbable: boolean;
  onOpen(index: number): void;
  onToggleFavorite(id: string): void;
  onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number): void;
}

export function usePhotoLabel(photo: PhotoRecord): string {
  const { t } = useTranslation();
  const date = formatLongDate(new Date(photo.takenAt), currentLanguage());
  if (photo.status === 'unsupported') return t('gallery.unsupportedLabel', { name: photo.name });
  if (photo.status === 'error') return t('gallery.errorLabel', { name: photo.name });
  return t(photo.dateEstimated ? 'gallery.photoLabelEstimated' : 'gallery.photoLabel', {
    name: photo.name,
    date,
  });
}

/** One square thumbnail: opens the large view, with a ★ favourite toggle. */
export const PhotoTile = memo(function PhotoTile({
  photo,
  index,
  size,
  tabbable,
  onOpen,
  onToggleFavorite,
  onKeyDown,
}: PhotoTileProps) {
  const { t } = useTranslation();
  const url = useThumbnailUrl(photo.status === 'ok' ? photo.id : null);
  // Unsupported files are named by their visible text (axe: label-content-name-mismatch)
  const label = usePhotoLabel(photo);

  return (
    <div className="tile" style={{ width: size, height: size }} data-testid="photo-tile">
      <button
        type="button"
        className="tile__open"
        data-photo-index={index}
        tabIndex={tabbable ? 0 : -1}
        aria-label={photo.status === 'ok' ? label : undefined}
        onClick={() => onOpen(index)}
        onKeyDown={(event) => onKeyDown(event, index)}
      >
        {photo.status === 'ok' ? (
          url ? (
            <img className="tile__img" src={url} alt="" draggable={false} />
          ) : (
            <span className="tile__placeholder" aria-hidden="true" />
          )
        ) : (
          <span className="tile__unsupported" data-testid="unsupported-tile">
            <span className="tile__unsupported-icon" aria-hidden="true">
              ?
            </span>
            <span>
              {t(photo.status === 'unsupported' ? 'gallery.unsupported' : 'gallery.error')}
            </span>
            <span className="tile__name">{photo.name}</span>
          </span>
        )}
      </button>
      <button
        type="button"
        className={photo.favorite ? 'tile__fav is-on' : 'tile__fav'}
        aria-pressed={photo.favorite}
        aria-label={t('gallery.favorite')}
        title={t(photo.favorite ? 'gallery.removeFavorite' : 'gallery.addFavorite')}
        tabIndex={-1}
        onClick={() => onToggleFavorite(photo.id)}
      >
        <span aria-hidden="true">{photo.favorite ? '★' : '☆'}</span>
      </button>
    </div>
  );
});
