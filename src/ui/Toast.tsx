import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from './toast';

const DURATION = 3_000;

/**
 * Save notification (design system § 5): Ink pill bottom right, small amber drop fading in,
 * gone after 3 s. Announced politely to screen readers.
 */
export function Toast() {
  const { t } = useTranslation();
  const message = useToast((s) => s.message);
  const hide = useToast((s) => s.hide);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hide, DURATION);
    return () => clearTimeout(timer);
  }, [message, hide]);

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {message && (
        <p key={message.seq} className="toast" data-testid="toast">
          <span className="toast__drop" aria-hidden="true" />
          {t(message.key, message.values ?? {})}
        </p>
      )}
    </div>
  );
}
