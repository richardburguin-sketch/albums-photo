import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from './settings';

/**
 * "Dédoublonnage automatique" checkbox, shown where photo folders are chosen (D-10).
 * `compact`: one line (library header); the explanation stays available to screen readers and
 * as a tooltip.
 */
export function DedupeOption({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const id = useId();
  const dedupe = useSettings((s) => s.dedupe);
  const setDedupe = useSettings((s) => s.setDedupe);
  return (
    <div
      className={compact ? 'option option--compact' : 'option'}
      title={compact ? t('library.dedupe.hint') : undefined}
    >
      <input
        id={id}
        type="checkbox"
        className="option__box"
        checked={dedupe}
        aria-describedby={`${id}-hint`}
        onChange={(event) => setDedupe(event.target.checked)}
      />
      <label htmlFor={id} className="option__label">
        {t('library.dedupe.label')}
      </label>
      <p id={`${id}-hint`} className={compact ? 'visually-hidden' : 'option__hint'}>
        {t('library.dedupe.hint')}
      </p>
    </div>
  );
}
