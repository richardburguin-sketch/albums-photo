import { useId, useMemo, useRef, useState } from 'react';
import { dedupePhotos, isHidden, useLibrary } from '../library/store';
import type { PhotoRecord } from '../library/types';
import { useTranslation } from 'react-i18next';
import { Dialog } from '../ui/Dialog';
import { cleanTitle } from './store';
import { ALBUM_FORMATS, ALBUM_NAME_INPUT_MAX, type AlbumFormat } from './types';

/** Months « AAAA-MM », both included */
export interface Period {
  from: string;
  to: string;
}

const monthOf = (takenAt: number) => new Date(takenAt).toISOString().slice(0, 7);

/**
 * « Coups de cœur » of a period (D-19), in the library as shown (no identical copy, nothing
 * hidden), oldest first.
 */
export function favoritesOfPeriod(
  photos: PhotoRecord[],
  visibility: Record<string, boolean>,
  period: Period,
): PhotoRecord[] {
  const [from, to] = period.from <= period.to ? [period.from, period.to] : [period.to, period.from];
  return dedupePhotos(photos).filter((p) => {
    if (!p.favorite || p.status !== 'ok' || p.dateEstimated || isHidden(p, visibility))
      return false;
    const month = monthOf(p.takenAt);
    return month >= from && month <= to;
  });
}

interface NameDialogProps {
  mode: 'create' | 'rename';
  initial?: string;
  /**
   * The format is chosen only when the album is created (EV-05); a period is given when
   * « Ajouter mes coups de cœur de cette période » is ticked (D-19)
   */
  onSubmit(title: string, format: AlbumFormat, period?: Period): void;
  onClose(): void;
  /** Offers « Ajouter mes coups de cœur de cette période » (creation from « Mes albums ») */
  offerFavorites?: boolean;
}

/** "Nouvel album" / "Renommer l'album": one field, Entrée validates, Échap cancels (CT-J2-01). */
export function AlbumNameDialog({
  mode,
  initial = '',
  onSubmit,
  onClose,
  offerFavorites = false,
}: NameDialogProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [format, setFormat] = useState<AlbumFormat>('square-30');
  const valid = cleanTitle(title) !== '';
  const photos = useLibrary((s) => s.photos);
  const visibility = useLibrary((s) => s.visibility);
  // The period starts on the months of the oldest and the newest favourites
  const range = useMemo(() => {
    const months = photos
      .filter((p) => p.favorite && p.status === 'ok' && !p.dateEstimated)
      .map((p) => monthOf(p.takenAt))
      .sort();
    return months.length > 0 ? { from: months[0]!, to: months[months.length - 1]! } : null;
  }, [photos]);
  const [withFavorites, setWithFavorites] = useState(false);
  const [period, setPeriod] = useState<Period | null>(null);
  const chosen = period ?? range;
  const count = useMemo(
    () => (chosen ? favoritesOfPeriod(photos, visibility, chosen).length : 0),
    [photos, visibility, chosen],
  );

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    // A double Entrée or double click creates one album only
    if (!valid || submitted) return;
    setSubmitted(true);
    onSubmit(cleanTitle(title), format, withFavorites && chosen ? chosen : undefined);
  };

  return (
    <Dialog
      title={t(mode === 'create' ? 'albums.dialog.createTitle' : 'albums.dialog.renameTitle')}
      onClose={onClose}
      initialFocus={inputRef}
      testId="album-name-dialog"
      actions={
        <>
          <button type="button" className="button button--secondary" onClick={onClose}>
            {t('albums.dialog.cancel')}
          </button>
          <button
            type="submit"
            form={`${inputId}-form`}
            className="button"
            disabled={!valid || submitted}
          >
            {t(mode === 'create' ? 'albums.dialog.create' : 'albums.dialog.rename')}
          </button>
        </>
      }
    >
      <form id={`${inputId}-form`} onSubmit={submit} className="field">
        <label htmlFor={inputId} className="field__label">
          {t('albums.dialog.nameLabel')}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          className="field__input"
          value={title}
          // A longer name saved before is never cut on renaming (A-v079-02)
          maxLength={Math.max(ALBUM_NAME_INPUT_MAX, title.length)}
          autoComplete="off"
          onChange={(event) => setTitle(event.target.value)}
          onFocus={(event) => event.target.select()}
        />
        {mode === 'create' && (
          <fieldset className="format-choice">
            <legend className="field__label">{t('albums.format.label')}</legend>
            {ALBUM_FORMATS.map((value) => (
              <label key={value} className="format-choice__option">
                <input
                  type="radio"
                  name={`${inputId}-format`}
                  value={value}
                  checked={format === value}
                  onChange={() => setFormat(value)}
                />
                <span
                  className={`format-choice__shape format-choice__shape--${value}`}
                  aria-hidden="true"
                />
                <span>{t(`albums.format.${value}`)}</span>
              </label>
            ))}
            <p className="field__help">{t('albums.format.help')}</p>
          </fieldset>
        )}
        {mode === 'create' && offerFavorites && range && chosen && (
          <fieldset className="period-choice">
            <legend className="visually-hidden">{t('albums.favorites.legend')}</legend>
            <label className="check">
              <input
                type="checkbox"
                checked={withFavorites}
                onChange={(event) => setWithFavorites(event.target.checked)}
              />
              <span>{t('albums.favorites.add')}</span>
            </label>
            {withFavorites && (
              <>
                <div className="period-choice__months">
                  <label className="field">
                    <span className="field__label">{t('albums.favorites.from')}</span>
                    <input
                      type="month"
                      className="field__input"
                      value={chosen.from}
                      required
                      onChange={(event) =>
                        event.target.value && setPeriod({ ...chosen, from: event.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">{t('albums.favorites.to')}</span>
                    <input
                      type="month"
                      className="field__input"
                      value={chosen.to}
                      required
                      onChange={(event) =>
                        event.target.value && setPeriod({ ...chosen, to: event.target.value })
                      }
                    />
                  </label>
                </div>
                <p className="field__help" aria-live="polite" data-testid="favorites-count">
                  {t('albums.favorites.count', { count })}
                </p>
              </>
            )}
          </fieldset>
        )}
      </form>
    </Dialog>
  );
}

interface DeleteDialogProps {
  title: string;
  onConfirm(): void;
  onClose(): void;
}

/** Simple confirmation (decision J2): the photos themselves are never touched. */
export function DeleteAlbumDialog({ title, onConfirm, onClose }: DeleteDialogProps) {
  const { t } = useTranslation();
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      title={t('albums.delete.title', { title })}
      onClose={onClose}
      initialFocus={cancelRef}
      testId="delete-album-dialog"
      actions={
        <>
          <button
            ref={cancelRef}
            type="button"
            className="button button--secondary"
            onClick={onClose}
          >
            {t('albums.dialog.cancel')}
          </button>
          <button type="button" className="button button--danger" onClick={onConfirm}>
            {t('albums.delete.confirm')}
          </button>
        </>
      }
    >
      <p>{t('albums.delete.text')}</p>
    </Dialog>
  );
}
