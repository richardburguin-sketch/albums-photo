import { FileInputSource } from '../sources/FileInputSource';
import { LocalFolderSource, supportsDirectoryPicker } from '../sources/LocalFolderSource';
import { findNesting } from '../sources/nesting';
import { localFolderSourceFor } from '../sources/registry';
import { useFolderPrompt } from './folderPrompt';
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
