import { useTranslation } from 'react-i18next';
import { currentLanguage } from '../i18n';
import { formatNumber } from '../i18n/format';
import { pickFolder } from './folderPicker';
import { LocalFolderSource } from '../sources/LocalFolderSource';
import { folderName } from './FolderDialogs';
import { useLibrary } from './store';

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
  const busy = indexing.status === 'scanning' || indexing.status === 'indexing';

  const resume = async (sourceId: string) => {
    const record = sources.find((s) => s.id === sourceId);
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
              ? t('indexing.scanning', { folder: folderName({ label: indexing.sourceLabel }, t) })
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
          <div key={state.sourceId} className="indexing__card indexing__card--warning">
            <p>
              {t('indexing.interrupted', {
                folder: (() => {
                  const record = sources.find((s) => s.id === state.sourceId);
                  return record ? folderName(record, t) : '';
                })(),
                done: formatNumber(state.done, language),
                total: formatNumber(state.total, language),
              })}
            </p>
            <button type="button" className="button" onClick={() => void resume(state.sourceId)}>
              {t('indexing.resume')}
            </button>
          </div>
        ))}

      {error && (
        <p className="indexing__card indexing__card--warning" role="alert">
          {t('indexing.error')}
        </p>
      )}
    </div>
  );
}
