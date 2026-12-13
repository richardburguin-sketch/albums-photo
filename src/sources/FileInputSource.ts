import { classifyFileName } from '../indexing/formats';
import type { PhotoSource, SourceEntry } from './PhotoSource';

/**
 * Fallback for browsers without showDirectoryPicker (Firefox, Safari) and for automated tests:
 * the files picked with `<input type="file" webkitdirectory>`. Read-only by nature.
 * The files are only available until the page is reloaded.
 */
export class FileInputSource implements PhotoSource {
  readonly kind = 'file-input' as const;
  readonly id: string;
  readonly label: string;
  private readonly files = new Map<string, File>();

  constructor(files: Iterable<File>) {
    let root = '';
    for (const file of files) {
      const relative = file.webkitRelativePath || file.name;
      const [first, ...rest] = relative.split('/');
      if (rest.length > 0) root ||= first ?? '';
      const path = rest.length > 0 ? rest.join('/') : relative;
      if (path.split('/').some((part) => part.startsWith('.'))) continue;
      if (classifyFileName(file.name) === 'ignored') continue;
      this.files.set(path, file);
    }
    this.label = root;
    // Same folder picked again => same source id, so already indexed photos are skipped.
    this.id = `input:${root}`;
  }

  get size(): number {
    return this.files.size;
  }

  async *listFiles(signal?: AbortSignal): AsyncIterable<SourceEntry> {
    for (const [path, file] of this.files) {
      if (signal?.aborted) return;
      yield { path, file };
    }
  }

  async getFile(path: string): Promise<File | null> {
    return this.files.get(path) ?? null;
  }

  async hasReadAccess(): Promise<boolean> {
    return this.files.size > 0;
  }

  async requestReadAccess(): Promise<boolean> {
    return this.hasReadAccess();
  }
}
