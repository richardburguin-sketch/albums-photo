import { FileInputSource } from '../sources/FileInputSource';
import { LocalFolderSource, supportsDirectoryPicker } from '../sources/LocalFolderSource';
import { localFolderSourceFor } from '../sources/registry';
import { useLibrary } from './store';

let fallbackInput: HTMLInputElement | null = null;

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
      void useLibrary.getState().indexFolder(await localFolderSourceFor(handle));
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
