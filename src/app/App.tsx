import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AlbumView } from '../albums/AlbumView';
import { AlbumsView } from '../albums/AlbumsView';
import { useAlbums } from '../albums/store';
import { EditorView } from '../editor/EditorView';
import { useAutoHideChrome } from './useAutoHideChrome';
import { NestedFolderDialog } from '../library/FolderDialogs';
import { FolderInput } from '../library/FolderInput';
import { LibraryView } from '../library/LibraryView';
import { pickFolder } from '../library/folderPicker';
import { useLibrary } from '../library/store';
import { AmbreaSymbol, AmbreaWordmark } from '../ui/brand/Logo';
import { Toast } from '../ui/Toast';
import { LanguageSwitch } from './LanguageSwitch';
import { startHistory, useNav, type View } from './nav';
import { Sidebar } from './Sidebar';

const STEPS = ['library', 'albums', 'editor', 'export'] as const;
const APP_VERSION = '0.6.1';

export function App() {
  const { t } = useTranslation();
  const ready = useLibrary((s) => s.ready);
  const hasLibrary = useLibrary((s) => s.photos.length > 0 || s.sources.length > 0);
  const load = useLibrary((s) => s.load);
  const loadAlbums = useAlbums((s) => s.load);
  const chosenView = useNav((s) => s.view);
  const go = useNav((s) => s.go);
  // Opens on the library as soon as there is one; the welcome screen otherwise
  const view: View = chosenView ?? (ready && hasLibrary ? { name: 'library' } : { name: 'home' });
  // An album that no longer exists (deleted in another tab) falls back to the list
  const albumExists = useAlbums(
    (s) =>
      (view.name !== 'album' && view.name !== 'editor') ||
      !s.ready ||
      s.albums.some((a) => a.id === view.id),
  );

  // The phone's back button goes back one screen (A-RM-01)
  useEffect(() => startHistory(), []);

  useEffect(() => {
    void load();
    void loadAlbums();
  }, [load, loadAlbums]);

  useEffect(() => {
    if (!albumExists) go({ name: 'albums' });
  }, [albumExists, go]);

  // The tab title follows the interface language (A-04)
  const appName = t('app.name');
  useEffect(() => {
    document.title = appName;
  }, [appName]);

  const chromeHidden = useAutoHideChrome(
    view.name === 'album' || view.name === 'editor' ? `${view.name}:${view.id}` : view.name,
  );

  const choose = async () => {
    if (await pickFolder()) go({ name: 'library' });
  };

  return (
    <div
      className={[
        'shell',
        view.name === 'library' ? 'shell--app' : '',
        chromeHidden ? 'shell--chrome-hidden' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <header className="appbar">
        <div className="appbar__brand">
          <AmbreaWordmark size={24} title={t('app.name')} />
        </div>
        <LanguageSwitch />
      </header>

      <div className="layout">
        <Sidebar view={view} />
        <div className="layout__main">
          {view.name === 'library' && <LibraryView />}
          {view.name === 'albums' && <AlbumsView />}
          {view.name === 'album' && <AlbumView id={view.id} />}
          {view.name === 'editor' && <EditorView id={view.id} />}
          {view.name === 'home' && (
            <main className="home">
              <div className="home__hero">
                <AmbreaSymbol size={96} />
                <p className="home__tagline">{t('brand.tagline')}</p>
                <h1>{t('home.empty.title')}</h1>
                <p className="home__lead">{t('home.empty.body')}</p>
              </div>
              <div className="home__start">
                <button
                  type="button"
                  className="button button--large"
                  onClick={() => void choose()}
                >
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
          <footer className="footer">{t('footer.version', { version: APP_VERSION })}</footer>
        </div>
      </div>

      <FolderInput />
      <NestedFolderDialog />
      <Toast />
    </div>
  );
}
