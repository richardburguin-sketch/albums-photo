import { FileInputSource } from '../sources/FileInputSource';
import { LocalFolderSource, supportsDirectoryPicker } from '../sources/LocalFolderSource';
import { findNesting } from '../sources/nesting';
import { deviceSource, localFolderSourceFor } from '../sources/registry';
import { useToast } from '../ui/toast';
import { useFolderPrompt } from './folderPrompt';
import { useLibrary } from './store';

let fallbackInput: HTMLInputElement | null = null;
let photosInput: HTMLInputElement | null = null;

/** The hidden `<input type="file" multiple accept="image/*">` rendered once by <PhotosInput />. */
export function registerPhotosInput(input: HTMLInputElement | null): void {
  photosInput = input;
}

/**
 * « Choisir des photos » (EV-23): opens the phone's own photo picker, so a few photos can be
 * chosen without taking a whole folder. They are copied in Ambrea (D-21), then analysed.
 */
export function pickPhotos(): void {
  photosInput?.click();
}

export function indexChosenPhotos(files: FileList | null): void {
  if (!files || files.length === 0) return;
  const source = deviceSource();
  const { added, unsupported } = source.addFiles(Array.from(files));
  if (unsupported > 0)
    useToast.getState().show('photos.unsupportedSkipped', { count: unsupported });
  if (added === 0) return;
  // Another analysis is running: these photos follow it, and the user knows they were taken
  const { status } = useLibrary.getState().indexing;
  if (status === 'scanning' || status === 'indexing') {
    useToast.getState().show('photos.queued', { count: added });
  }
  void useLibrary.getState().indexFolder(source);
}

/** The hidden `<input webkitdirectory>` rendered once by <FolderInput />. */
export function registerFolderInput(input: HTMLInputElement | null): void {
  fallbackInput = input;
}

/**
 * Lets the user choose a photo folder, read-only: the native folder picker when the browser has
 * one (Chrome, Edge), otherwise the `<input webkitdirectory>` fallback. Starts the indexing.
 * Returns false if nothing was chosen.
 */
export async function pickFolder(): Promise<boolean> {
  if (supportsDirectoryPicker()) {
    try {
      const handle = await LocalFolderSource.pick();
      if (!handle) return false;
      const source = await localFolderSourceFor(handle);
      const { sources } = useLibrary.getState();
      // A new folder that contains, or sits in, a folder already added: warn first (EV-14)
      if (!sources.some((s) => s.id === source.id)) {
        const nesting = await findNesting(handle, sources);
        if (nesting && !(await useFolderPrompt.getState().ask(source.label, nesting))) return false;
      }
      void useLibrary.getState().indexFolder(source);
      return true;
    } catch {
      // Picker refused (e.g. embedded page): use the fallback below
    }
  }
  fallbackInput?.click();
  return true;
}

export function indexPickedFiles(files: FileList | null): void {
  if (!files || files.length === 0) return;
  const source = new FileInputSource(Array.from(files));
  void useLibrary.getState().indexFolder(source);
}
