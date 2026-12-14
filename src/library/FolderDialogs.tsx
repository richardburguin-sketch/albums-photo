import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Dialog } from '../ui/Dialog';
import { useToast } from '../ui/toast';
import { useFolderPrompt } from './folderPrompt';
import { useLibrary } from './store';
import type { SourceRecord } from './types';
import { DEVICE_SOURCE_ID } from '../sources/DevicePhotosSource';
import { currentLanguage } from '../i18n';
import { formatBytes } from '../i18n/format';

/**
 * Readable name of a source: the root of a drive has no name of its own, and the photos chosen
 * one by one are « Photos du téléphone » (D-21).
 */
export function folderName(
  record: Pick<SourceRecord, 'label'> & { kind?: SourceRecord['kind'] },
  t: TFunction,
): string {
  if (record.kind === 'device-copy') return t('folders.devicePhotos');
  return !record.label || record.label === '\\' || record.label === '/'
    ? t('folders.driveRoot')
    : record.label;
}

/** "Mes dossiers de photos": the folders read by Ambrea, each removable (EV-13). */
export function FoldersDialog({
  onClose,
  returnFocusTo,
}: {
  onClose(): void;
  /** "Gérer mes dossiers": focus goes back there when the dialog closes */
  returnFocusTo?: React.RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation();
  const sources = useLibrary((s) => s.sources);
  const photos = useLibrary((s) => s.photos);
  const indexing = useLibrary((s) => s.indexing);
  const removeSource = useLibrary((s) => s.removeSource);
  const show = useToast((s) => s.show);
  const [confirming, setConfirming] = useState<SourceRecord | null>(null);
  // After "Annuler", focus returns to the row of the folder that was chosen
  const [lastChosen, setLastChosen] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  // Read when the list opens again, once its buttons exist
  const lastChosenRef = useMemo(
    () => ({
      get current() {
        return lastChosen ? (rowRefs.current.get(lastChosen) ?? null) : null;
      },
    }),
    [lastChosen],
  );
  const cancelRef = useRef<HTMLButtonElement>(null);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of photos)
      if (p.status === 'ok') map.set(p.sourceId, (map.get(p.sourceId) ?? 0) + 1);
    return map;
  }, [photos]);
  // Space taken by Ambrea's own copies of the photos chosen on the phone (D-21)
  const copiedBytes = useMemo(
    () => photos.reduce((sum, p) => (p.sourceId === DEVICE_SOURCE_ID ? sum + p.size : sum), 0),
    [photos],
  );
  const language = currentLanguage();
  const busy = indexing.status === 'scanning' || indexing.status === 'indexing';

  if (confirming) {
    return (
      <Dialog
        key="confirm"
        title={t(
          confirming.kind === 'device-copy' ? 'folders.confirmDeviceTitle' : 'folders.confirmTitle',
          { name: folderName(confirming, t) },
        )}
        onClose={() => setConfirming(null)}
        initialFocus={cancelRef}
        testId="remove-folder-dialog"
        actions={
          <>
            <button
              ref={cancelRef}
              type="button"
              className="button button--secondary"
              onClick={() => setConfirming(null)}
            >
              {t('folders.cancel')}
            </button>
            <button
              type="button"
              className="button button--danger"
              onClick={() => {
                const id = confirming.id;
                setConfirming(null);
                const device = confirming.kind === 'device-copy';
                removeSource(id)
                  .then(
                    (removed) =>
                      removed && show(device ? 'folders.deviceRemoved' : 'folders.removed'),
                  )
                  .catch((error: unknown) => {
                    console.error(error);
                    show('folders.removeError');
                  });
              }}
            >
              {t('folders.confirm')}
            </button>
          </>
        }
      >
        <p>
          {t(
            confirming.kind === 'device-copy' ? 'folders.confirmDeviceText' : 'folders.confirmText',
          )}
        </p>
      </Dialog>
    );
  }

  return (
    <Dialog
      key="list"
      title={t('folders.title')}
      onClose={onClose}
      initialFocus={lastChosen ? lastChosenRef : undefined}
      returnFocusTo={returnFocusTo}
      testId="folders-dialog"
      actions={
        <button type="button" className="button button--secondary" onClick={onClose}>
          {t('folders.close')}
        </button>
      }
    >
      <p>{t('folders.intro')}</p>
      {busy && <p className="folders__busy">{t('folders.busy')}</p>}
      <ul className="choice-list">
        {sources.map((source) => (
          <li key={source.id} className="choice-list__row">
            <span className="choice-list__title">{folderName(source, t)}</span>
            <span className="choice-list__meta" data-testid="folder-meta">
              {t('folders.count', { count: counts.get(source.id) ?? 0 })}
              {source.kind === 'device-copy' &&
                ` · ${t('folders.space', { size: formatBytes(copiedBytes, language) })}`}
            </span>
            <button
              type="button"
              className="button button--quiet"
              disabled={busy}
              aria-label={t('folders.removeLabel', { name: folderName(source, t) })}
              data-kind={source.kind}
              ref={(el) => {
                if (el) rowRefs.current.set(source.id, el);
                else rowRefs.current.delete(source.id);
              }}
              onClick={() => {
                setLastChosen(source.id);
                setConfirming(source);
              }}
            >
              {t('folders.remove')}
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

/** Warning before adding a folder that contains, or sits in, a folder already added (EV-14). */
export function NestedFolderDialog() {
  const { t } = useTranslation();
  const pending = useFolderPrompt((s) => s.pending);
  const answer = useFolderPrompt((s) => s.answer);
  const cancelRef = useRef<HTMLButtonElement>(null);
  if (!pending) return null;
  const { nesting, pickedLabel } = pending;
  const values = {
    picked: folderName({ label: pickedLabel }, t),
    existing: folderName(nesting.existing, t),
  };
  return (
    <Dialog
      title={t('folders.nested.title')}
      onClose={() => answer(false)}
      initialFocus={cancelRef}
      testId="nested-folder-dialog"
      actions={
        <>
          <button
            ref={cancelRef}
            type="button"
            className="button button--secondary"
            onClick={() => answer(false)}
          >
            {t('folders.nested.cancel')}
          </button>
          <button type="button" className="button" onClick={() => answer(true)}>
            {t('folders.nested.continue')}
          </button>
        </>
      }
    >
      <p>
        {t(
          nesting.kind === 'contains' ? 'folders.nested.contains' : 'folders.nested.inside',
          values,
        )}
      </p>
      <p>{t('folders.nested.dedupe')}</p>
    </Dialog>
  );
}
