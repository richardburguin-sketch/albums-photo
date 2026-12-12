import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, currentLanguage, type Language } from '../i18n';

/** Segmented "FR | EN" control (CT-01, CT-02). Switches instantly, no page reload. */
export function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  const active = currentLanguage();

  const select = (lng: Language) => {
    if (lng !== active) void i18n.changeLanguage(lng);
  };

  return (
    <div className="lang-switch" role="radiogroup" aria-label={t('language.label')}>
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          role="radio"
          aria-checked={active === lng}
          aria-label={t(lng === 'fr' ? 'language.frFull' : 'language.enFull')}
          className={active === lng ? 'lang-switch__option is-active' : 'lang-switch__option'}
          onClick={() => select(lng)}
        >
          {t(`language.${lng}`)}
        </button>
      ))}
    </div>
  );
}
