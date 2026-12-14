import { useTranslation } from 'react-i18next';
import { currentLanguage } from '../i18n';
import { formatDuration, formatNumber } from '../i18n/format';
import { durationParts, estimateSeconds, remainingSeconds } from '../indexing/estimate';
import { deviceSource } from '../sources/registry';
import { pickFolder } from './folderPicker';
import { LocalFolderSource } from '../sources/LocalFolderSource';
import { folderName } from './FolderDialogs';
import { useLibrary } from './store';
import { useToast } from '../ui/toast';

/** Progress of the indexing, its result, and the "resume" banner after an interruption. */
export function IndexingPanel() {
  const { t } = useTranslation();
  const language = currentLanguage();
  const indexing = useLibrary((s) => s.indexing);
  const interrupted = useLibrary((s) => s.interrupted);
  const sources = useLibrary((s) => s.sources);
  const error = useLibrary((s) => s.error);
  const dismissSummary = useLibrary((s) => s.dismissSummary);
  const indexFolder = useLibrary((s) => s.indexFolder);
  const stopIndexing = useLibrary((s) => s.stopIndexing);
  const dismissInterrupted = useLibrary((s) => s.dismissInterrupted);
  const show = useToast((s) => s.show);
  const busy = indexing.status === 'scanning' || indexing.status === 'indexing';
  const folderOf = (sourceId: string) => {
    const record = sources.find((s) => s.id === sourceId);
    return record ? folderName(record, t) : '';
  };
  const duration = (seconds: number) => formatDuration(durationParts(seconds), language);
  // EV-24: how long it will take, before it starts, then how long is left
  const estimate =
    indexing.status === 'scanning' && indexing.chosen
      ? t('indexing.estimate', {
          count: indexing.chosen,
          duration: duration(estimateSeconds(indexing.chosen)),
        })
      : indexing.status === 'indexing' && indexing.todo
        ? t('indexing.remaining', {
            duration: duration(
              remainingSeconds(
                indexing.todo - (indexing.processed ?? 0),
                indexing.processed ?? 0,
                Date.now() - (indexing.startedAt ?? Date.now()),
              ),
            ),
          })
        : null;

  const resume = async (sourceId: string) => {
    const record = sources.find((s) => s.id === sourceId);
    // Photos chosen on the phone: Ambrea has its copies, nothing to ask (D-21)
    if (record?.kind === 'device-copy') return indexFolder(deviceSource());
    const folder = record && LocalFolderSource.fromRecord(record);
    // A folder opened with the native picker only needs the permission again; otherwise the
    // folder must be chosen again (already analysed photos are skipped).
    if (folder && (await folder.requestReadAccess())) await indexFolder(folder);
    else await pickFolder();
  };

  return (
    <div className="indexing" aria-live="polite">
      {busy && (
        <div className="indexing__card">
          <p className="indexing__title">
            {indexing.status === 'scanning'
              ? indexing.sourceKind === 'device-copy'
                ? t('indexing.copying')
                : t('indexing.scanning', {
                    folder: folderName({ label: indexing.sourceLabel }, t),
                  })
              : t('indexing.progress', {
                  done: formatNumber(indexing.done, language),
                  total: formatNumber(indexing.total, language),
                })}
          </p>
          {indexing.status === 'scanning' ? (
            <div
              className="progress progress--indeterminate"
              role="progressbar"
              aria-label={t('indexing.label')}
            >
              <span className="progress__bar" />
            </div>
          ) : (
            <div
              className="progress"
              role="progressbar"
              aria-label={t('indexing.label')}
              aria-valuemin={0}
              aria-valuemax={indexing.total}
              aria-valuenow={indexing.done}
            >
              <span
                className="progress__bar"
                style={{
                  width: `${indexing.total ? (100 * indexing.done) / indexing.total : 0}%`,
                }}
              />
            </div>
          )}
          {estimate && (
            <p className="indexing__estimate" data-testid="indexing-estimate">
              {estimate}
            </p>
          )}
          <p className="indexing__hint">{t('indexing.keepOpen')}</p>
          <button
            type="button"
            className="button button--secondary"
            onClick={stopIndexing}
            disabled={indexing.stopping}
          >
            {t(indexing.stopping ? 'indexing.stopping' : 'indexing.stop')}
          </button>
        </div>
      )}

      {indexing.status === 'done' && indexing.summary && (
        <div className="indexing__card indexing__card--done" role="status">
          <p>
            {indexing.summary.added > 0
              ? t('indexing.done', { count: indexing.summary.added })
              : t('indexing.upToDate')}
          </p>
          {(indexing.summary.skippedFolders ?? 0) > 0 && (
            <p className="indexing__hint" data-testid="skipped-folders">
              {t('indexing.skippedFolders', { count: indexing.summary.skippedFolders })}
            </p>
          )}
          <button type="button" className="button button--quiet" onClick={dismissSummary}>
            {t('indexing.ok')}
          </button>
        </div>
      )}

      {!busy &&
        interrupted.map((state) => (
          // One short line that folds away with the top of the page when scrolling (A-J35-02)
          <div
            key={state.sourceId}
            className="indexing__card indexing__card--warning indexing__card--compact"
            data-testid="interrupted-banner"
          >
            {/* Short enough for one line on a phone; the folder is named only when several
                analyses wait, and always for screen readers and on hover (A-J35-02) */}
            <p
              title={t('indexing.interruptedShort', {
                folder: folderOf(state.sourceId),
                done: formatNumber(state.done, language),
                total: formatNumber(state.total, language),
              })}
            >
              {t(
                interrupted.length > 1 ? 'indexing.interruptedNamed' : 'indexing.interruptedBrief',
                {
                  folder: folderOf(state.sourceId),
                  done: formatNumber(state.done, language),
                  total: formatNumber(state.total, language),
                },
              )}
              {interrupted.length === 1 && (
                <span className="visually-hidden"> {folderOf(state.sourceId)}</span>
              )}
            </p>
            <div className="indexing__compact-actions">
              <button
                type="button"
                className="button button--small"
                onClick={() => void resume(state.sourceId)}
              >
                {t('indexing.resume')}
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={t('indexing.dismiss')}
                title={t('indexing.dismiss')}
                onClick={() => {
                  void dismissInterrupted(state.sourceId);
                  show('indexing.dismissed');
                }}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
          </div>
        ))}

      {error && (
        <p className="indexing__card indexing__card--warning" role="alert">
          {t(error === 'copy-failed' ? 'indexing.copyError' : 'indexing.error')}
        </p>
      )}
    </div>
  );
}
