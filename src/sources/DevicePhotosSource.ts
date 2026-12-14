import { classifyFileName } from '../indexing/formats';
import { copyStore, type CopyStore } from './copyStore';
import type { PhotoSource, SourceEntry } from './PhotoSource';

/** The single source of the photos chosen one by one with « Choisir des photos ». */
export const DEVICE_SOURCE_ID = 'device:photos';

/**
 * Path of a copy: « <lastModified>-<size>/<name> ». Picking the same photo again gives the same
 * path, so it is neither copied nor analysed twice; the copy keeps the photo's own name.
 */
export function copyPath(file: Pick<File, 'name' | 'size' | 'lastModified'>): string {
  const name = file.name.replace(/[/\\]/g, '_') || 'photo';
  return `${file.lastModified}-${file.size}/${name}`;
}

/** Original date of a copy, kept in its path (a written file is dated by the copy itself). */
function originalLastModified(path: string): number | null {
  const stamp = Number(path.split('-', 1)[0]);
  return Number.isFinite(stamp) && stamp > 0 ? stamp : null;
}

/**
 * Photos chosen on the phone (D-21): the phone's browser cannot read them again after a reload,
 * so Ambrea keeps its own copy in the browser's private storage. The originals are only read,
 * once, to copy them; the copies are never changed and are deleted with the source.
 */
export class DevicePhotosSource implements PhotoSource {
  readonly kind = 'device-copy' as const;
  readonly id = DEVICE_SOURCE_ID;
  readonly label = '';
  private pending: File[] = [];

  constructor(private readonly store: CopyStore = copyStore()) {}

  /**
   * Photos just chosen: copied at the start of the next analysis. Only displayable formats are
   * copied, so no space is spent on a file Ambrea cannot show yet (HEIC comes with v0.8).
   * Returns how many will be copied and how many were left aside.
   */
  addFiles(files: Iterable<File>): { added: number; unsupported: number } {
    let added = 0;
    let unsupported = 0;
    for (const file of files) {
      const kind = classifyFileName(file.name);
      if (kind === 'supported') {
        this.pending.push(file);
        added++;
      } else if (kind === 'unsupported') unsupported++;
    }
    return { added, unsupported };
  }

  get pendingCount(): number {
    return this.pending.length;
  }

  async *listFiles(signal?: AbortSignal): AsyncIterable<SourceEntry> {
    // 1. Copy the photos just chosen (a photo chosen again is not copied twice)
    const chosen = this.pending;
    this.pending = [];
    for (const file of chosen) {
      if (signal?.aborted) return;
      const path = copyPath(file);
      if (!(await this.store.has(this.id, path))) await this.store.put(this.id, path, file);
    }
    // 2. List every copy: the analysis skips those already done
    for await (const { path, file } of this.store.list(this.id)) {
      if (signal?.aborted) return;
      yield { path, file: this.withOriginalDate(path, file) };
    }
  }

  async getFile(path: string): Promise<File | null> {
    const file = await this.store.get(this.id, path);
    return file ? this.withOriginalDate(path, file) : null;
  }

  async hasReadAccess(): Promise<boolean> {
    return true;
  }

  async requestReadAccess(): Promise<boolean> {
    return true;
  }

  /** Frees the space: deletes every copy. The photos on the phone are not touched. */
  async removeCopies(): Promise<void> {
    this.pending = [];
    await this.store.removeAll(this.id);
  }

  /** Same bytes, with the photo's own name and date (no copy of the data in memory). */
  private withOriginalDate(path: string, file: File): File {
    const lastModified = originalLastModified(path) ?? file.lastModified;
    const name = path.split('/').pop() ?? file.name;
    if (file.lastModified === lastModified && file.name === name) return file;
    return new File([file], name, { type: file.type, lastModified });
  }
}
