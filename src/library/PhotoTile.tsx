import { memo, useRef } from 'react';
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
  /** Number of albums using this photo (badge "dans N albums") */
  usage: number;
  /** Selection mode: a click selects instead of opening */
  selecting: boolean;
  selected: boolean;
  onOpen(index: number): void;
  /** Large view while tiles select (D-18): double-click or long press */
  onEnlarge?(index: number): void;
  /** Shows the ★ toggle */
  allowFavorite?: boolean;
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

/**
 * One square thumbnail: opens the large view, with a ★ favourite toggle. In selection mode it is
 * a toggle: amber ring, check in an Ink pill and the accessible label "Sélectionnée".
 */
export const PhotoTile = memo(function PhotoTile({
  photo,
  index,
  size,
  tabbable,
  usage,
  selecting,
  selected,
  onOpen,
  onEnlarge,
  allowFavorite = !selecting,
  onToggleFavorite,
  onKeyDown,
}: PhotoTileProps) {
  const { t } = useTranslation();
  const press = useLongPress(onEnlarge ? () => onEnlarge(index) : null);
  // A-v079-04: on a touch screen, a quick double tap is two touches (select, unselect), not the
  // large view, which opens with a long press only (D-18)
  const lastPointer = useRef<string>('mouse');
  const url = useThumbnailUrl(photo.status === 'ok' ? photo.id : null);
  // Unsupported files are named by their visible text (axe: label-content-name-mismatch)
  const baseLabel = usePhotoLabel(photo);
  const label = selected ? `${baseLabel}, ${t('gallery.selected')}` : baseLabel;
  const selectable = selecting && photo.status === 'ok';

  return (
    <div
      className={selected ? 'tile is-selected' : 'tile'}
      style={{ width: size, height: size }}
      data-testid="photo-tile"
    >
      <button
        type="button"
        className="tile__open"
        data-photo-index={index}
        tabIndex={tabbable ? 0 : -1}
        aria-label={photo.status === 'ok' ? label : undefined}
        aria-pressed={selectable ? selected : undefined}
        aria-disabled={selecting && !selectable ? true : undefined}
        onClick={() => {
          if (press.consumeLongPress()) return;
          onOpen(index);
        }}
        onDoubleClick={
          onEnlarge
            ? () => {
                if (lastPointer.current === 'mouse') onEnlarge(index);
              }
            : undefined
        }
        onContextMenu={onEnlarge ? (event) => event.preventDefault() : undefined}
        {...press.handlers}
        onPointerDownCapture={(event) => {
          lastPointer.current = event.pointerType;
        }}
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
      {selected && (
        <span className="tile__check" aria-hidden="true">
          ✓
        </span>
      )}
      {usage > 0 && photo.status === 'ok' && (
        <span className="tile__badge" data-testid="usage-badge">
          {t('gallery.usage', { count: usage })}
        </span>
      )}
      {allowFavorite && (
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
      )}
    </div>
  );
});

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE = 10;

/** Long press on a touch screen (D-18): opens the large view; scrolling cancels it. */
function useLongPress(onLongPress: (() => void) | null) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const cancel = () => {
    clearTimeout(timer.current);
    start.current = null;
  };
  const handlers = onLongPress
    ? {
        onPointerDown: (event: React.PointerEvent) => {
          // Any new press starts afresh, mouse included (review of PR #13)
          fired.current = false;
          if (event.pointerType === 'mouse') return;
          start.current = { x: event.clientX, y: event.clientY };
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            fired.current = true;
            start.current = null;
            onLongPress();
          }, LONG_PRESS_MS);
        },
        onPointerMove: (event: React.PointerEvent) => {
          const origin = start.current;
          if (!origin) return;
          if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > MOVE_TOLERANCE)
            cancel();
        },
        onPointerUp: cancel,
        onPointerCancel: () => {
          cancel();
          fired.current = false;
        },
        onPointerLeave: cancel,
      }
    : {};
  return {
    handlers,
    /** True once after a long press: the click that follows must not also select */
    consumeLongPress() {
      const was = fired.current;
      fired.current = false;
      return was;
    },
  };
}
