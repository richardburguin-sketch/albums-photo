import { classifyFileName } from '../indexing/formats';
import type { SourceRecord } from '../library/types';
import type { PhotoSource, SourceEntry } from './PhotoSource';

/*
 * Minimal structural types for the File System Access API. Only the read-only members are
 * declared on purpose: createWritable, remove, removeEntry and move are not reachable from here
 * (CLAUDE.md rule 1, checked by UT-06).
 */
type ReadPermission = { mode: 'read' };
export interface ReadOnlyFileHandle {
  readonly kind: 'file';
  readonly name: string;
  getFile(): Promise<File>;
}
export interface ReadOnlyDirectoryHandle {
  readonly kind: 'directory';
  readonly name: string;
  values(): AsyncIterable<ReadOnlyFileHandle | ReadOnlyDirectoryHandle>;
  getDirectoryHandle(name: string): Promise<ReadOnlyDirectoryHandle>;
  getFileHandle(name: string): Promise<ReadOnlyFileHandle>;
  isSameEntry?(other: ReadOnlyDirectoryHandle): Promise<boolean>;
  queryPermission?(descriptor: ReadPermission): Promise<PermissionState>;
  requestPermission?(descriptor: ReadPermission): Promise<PermissionState>;
}
type DirectoryPicker = (options: {
  mode: 'read';
  id?: string;
  startIn?: string;
}) => Promise<ReadOnlyDirectoryHandle>;

const READ: ReadPermission = { mode: 'read' };

export function supportsDirectoryPicker(win: object = window): boolean {
  return typeof (win as { showDirectoryPicker?: unknown }).showDirectoryPicker === 'function';
}

/** A folder of the computer or an external drive, opened with showDirectoryPicker (Chrome, Edge). */
export class LocalFolderSource implements PhotoSource {
  readonly kind = 'local-folder' as const;
  readonly id: string;
  readonly label: string;
  readonly handle: ReadOnlyDirectoryHandle;

  constructor(id: string, handle: ReadOnlyDirectoryHandle) {
    this.id = id;
    this.handle = handle;
    this.label = handle.name;
  }

  /** Opens the native folder picker in read-only mode. Returns null if the user cancels. */
  static async pick(win: object = window): Promise<ReadOnlyDirectoryHandle | null> {
    const picker = (win as { showDirectoryPicker: DirectoryPicker }).showDirectoryPicker;
    try {
      return await picker({ mode: 'read', id: 'albums-photo-source', startIn: 'pictures' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return null;
      throw error;
    }
  }

  static fromRecord(record: SourceRecord): LocalFolderSource | null {
    if (record.kind !== 'local-folder' || !record.handle) return null;
    return new LocalFolderSource(record.id, record.handle as unknown as ReadOnlyDirectoryHandle);
  }

  toRecord(): SourceRecord {
    return {
      id: this.id,
      kind: this.kind,
      label: this.label,
      handle: this.handle as unknown as FileSystemDirectoryHandle,
      createdAt: Date.now(),
    };
  }

  async hasReadAccess(): Promise<boolean> {
    if (!this.handle.queryPermission) return true;
    return (await this.handle.queryPermission(READ)) === 'granted';
  }

  async requestReadAccess(): Promise<boolean> {
    if (await this.hasReadAccess()) return true;
    if (!this.handle.requestPermission) return false;
    return (await this.handle.requestPermission(READ)) === 'granted';
  }

  async *listFiles(): AsyncIterable<SourceEntry> {
    yield* walk(this.handle, '');
  }

  async getFile(path: string): Promise<File | null> {
    try {
      const parts = path.split('/');
      const fileName = parts.pop() ?? '';
      let dir = this.handle;
      for (const part of parts) dir = await dir.getDirectoryHandle(part);
      return await (await dir.getFileHandle(fileName)).getFile();
    } catch {
      return null;
    }
  }
}

async function* walk(dir: ReadOnlyDirectoryHandle, prefix: string): AsyncIterable<SourceEntry> {
  for await (const entry of dir.values()) {
    if (entry.name.startsWith('.')) continue;
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.kind === 'directory') {
      yield* walk(entry, path);
    } else if (classifyFileName(entry.name) !== 'ignored') {
      try {
        yield { path, file: await entry.getFile() };
      } catch {
        // Unreadable file (locked, removed meanwhile): skip it, keep indexing the rest
      }
    }
  }
}
