import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FolderInput } from '../library/FolderInput';
import { LibraryView } from '../library/LibraryView';
import { pickFolder } from '../library/folderPicker';
import { useLibrary } from '../library/store';
import { LanguageSwitch } from './LanguageSwitch';

const STEPS = ['library', 'albums', 'editor', 'export'] as const;
const APP_VERSION = '0.2.1';

type View = 'home' | 'library';

export function App() {
  const { t } = useTranslation();
  const ready = useLibrary((s) => s.ready);
  const hasLibrary = useLibrary((s) => s.photos.length > 0 || s.sources.length > 0);
  const load = useLibrary((s) => s.load);
  const [chosenView, setChosenView] = useState<View | null>(null);
  // Opens on the library as soon as there is one; the welcome screen otherwise
  const view: View = chosenView ?? (ready && hasLibrary ? 'library' : 'home');

  useEffect(() => {
    void load();
  }, [load]);

  // The tab title follows the interface language (A-04)
  const appName = t('app.name');
  useEffect(() => {
    document.title = appName;
  }, [appName]);

  const choose = async () => {
    if (await pickFolder()) setChosenView('library');
  };

  return (
    <div className={view === 'library' ? 'shell shell--app' : 'shell'}>
      <header className="appbar">
        <div className="appbar__brand">
          <span className="appbar__logo" aria-hidden="true" />
          <span className="appbar__name">{t('app.name')}</span>
        </div>
        <nav className="appbar__nav" aria-label={t('nav.label')}>
          {(['home', 'library'] as const).map((target) => (
            <button
              key={target}
              type="button"
              className="appbar__link"
              aria-current={view === target ? 'page' : undefined}
              onClick={() => setChosenView(target)}
            >
              {t(`nav.${target}`)}
            </button>
          ))}
        </nav>
        <LanguageSwitch />
      </header>

      {view === 'library' ? (
        <LibraryView />
      ) : (
        <main className="home">
          <h1>{t('home.title')}</h1>
          <p className="home__tagline">{t('app.tagline')}</p>
          <div className="home__start">
            <button type="button" className="button button--large" onClick={() => void choose()}>
              {t('home.pickFolder')}
            </button>
            <p className="home__hint">{t('home.pickFolderHint')}</p>
          </div>
          <p>{t('home.intro')}</p>
          <ol className="home__steps">
            {STEPS.map((step) => (
              <li key={step}>{t(`home.steps.${step}`)}</li>
            ))}
          </ol>
          <p className="home__privacy">{t('home.privacy')}</p>
        </main>
      )}

      <FolderInput />
      <footer className="footer">{t('footer.version', { version: APP_VERSION })}</footer>
    </div>
  );
}
