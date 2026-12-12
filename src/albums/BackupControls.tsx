import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLibrary } from '../library/store';
import { useToast } from '../ui/toast';
import { BackupError, buildBackup, downloadBackup, parseBackup } from './backup';
import { useAlbums } from './store';

/** "Exporter une sauvegarde" / "Importer une sauvegarde" (EV-08, harnais § 3). */
export function BackupControls() {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const show = useToast((s) => s.show);

  const exportBackup = () => {
    const { albums } = useAlbums.getState();
    const favorites = useLibrary
      .getState()
      .photos.filter((p) => p.favorite && p.fingerprint)
      .map((p) => p.fingerprint as string);
    downloadBackup(buildBackup(albums, new Set(favorites)));
  };

  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const backup = parseBackup(await file.text());
      await useAlbums.getState().importAlbums(backup.albums);
      await useLibrary.getState().importFavorites(backup.favorites);
      show('backup.imported', { albums: backup.albums.length, favorites: backup.favorites.length });
    } catch (error) {
      if (!(error instanceof BackupError)) console.error(error);
      show('backup.invalid');
    }
  };

  return (
    <div className="backup">
      <div className="backup__actions">
        <button type="button" className="button button--quiet" onClick={exportBackup}>
          {t('backup.export')}
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => inputRef.current?.click()}
        >
          {t('backup.import')}
        </button>
      </div>
      <p className="backup__hint">{t('backup.hint')}</p>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="backup-input"
        onChange={(event) => {
          void importBackup(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
    </div>
  );
}
