import { useTranslation } from 'react-i18next';
import { LanguageSwitch } from './LanguageSwitch';

const STEPS = ['library', 'albums', 'editor', 'export'] as const;
const APP_VERSION = '0.1.0';

export function App() {
  const { t } = useTranslation();

  return (
    <div className="shell">
      <header className="appbar">
        <div className="appbar__brand">
          <span className="appbar__logo" aria-hidden="true" />
          <span className="appbar__name">{t('app.name')}</span>
        </div>
        <LanguageSwitch />
      </header>

      <main className="home">
        <h1>{t('home.title')}</h1>
        <p className="home__tagline">{t('app.tagline')}</p>
        <p>{t('home.intro')}</p>
        <ol className="home__steps">
          {STEPS.map((step) => (
            <li key={step}>{t(`home.steps.${step}`)}</li>
          ))}
        </ol>
        <p className="home__privacy">{t('home.privacy')}</p>
      </main>

      <footer className="footer">{t('footer.version', { version: APP_VERSION })}</footer>
    </div>
  );
}
