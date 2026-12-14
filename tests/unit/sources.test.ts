import { FileInputSource } from '../../src/sources/FileInputSource';
import {
  LocalFolderSource,
  MAX_FOLDER_DEPTH,
  type ReadOnlyDirectoryHandle,
} from '../../src/sources/LocalFolderSource';
import { localFolderSourceFor } from '../../src/sources/registry';

type Tree = { [name: string]: Tree | string };

/** Records every member accessed on the fake handles and every permission mode requested. */
function spyTree(tree: Tree, log: { accessed: Set<string>; modes: string[] }) {
  const makeFile = (name: string, content: string) =>
    spy({
      kind: 'file',
      name,
      getFile: async () => new File([content], name, { lastModified: 1 }),
    });
  const makeDir = (name: string, children: Tree): object =>
    spy({
      kind: 'directory',
      name,
      async *values() {
        for (const [child, value] of Object.entries(children)) {
          yield typeof value === 'string' ? makeFile(child, value) : makeDir(child, value);
        }
      },
      async getDirectoryHandle(child: string, options?: { create?: boolean }) {
        if (options?.create) log.accessed.add('getDirectoryHandle:create');
        return makeDir(child, children[child] as Tree);
      },
      async getFileHandle(child: string, options?: { create?: boolean }) {
        if (options?.create) log.accessed.add('getFileHandle:create');
        return makeFile(child, children[child] as string);
      },
      async isSameEntry() {
        return false;
      },
      async queryPermission(descriptor: { mode: string }) {
        log.modes.push(descriptor.mode);
        return 'prompt';
      },
      async requestPermission(descriptor: { mode: string }) {
        log.modes.push(descriptor.mode);
        return 'granted';
      },
    });
  const spy = <T extends object>(target: T): T =>
    new Proxy(target, {
      get(obj, prop, receiver) {
        if (typeof prop === 'string') log.accessed.add(prop);
        return Reflect.get(obj, prop, receiver) as unknown;
      },
    });
  return makeDir('Photos', tree) as unknown as ReadOnlyDirectoryHandle;
}

const FORBIDDEN = [
  'createWritable',
  'createSyncAccessHandle',
  'remove',
  'removeEntry',
  'move',
  'getDirectoryHandle:create',
  'getFileHandle:create',
];

describe('sources', () => {
  // UT-06 / CLAUDE.md rule 1
  it('UT-06 opens a local folder in read mode only, with no write, move or delete call', async () => {
    const log = { accessed: new Set<string>(), modes: [] as string[] };
    const root = spyTree(
      {
        '2024': { 'IMG_1.jpg': 'a', 'IMG_2.HEIC': 'b', 'notes.txt': 'c' },
        '.cache': { 'x.jpg': 'd' },
        'IMG_3.png': 'e',
      },
      log,
    );
    const pickerOptions: unknown[] = [];
    const fakeWindow = {
      showDirectoryPicker: async (options: unknown) => {
        pickerOptions.push(options);
        return root;
      },
    };

    const handle = await LocalFolderSource.pick(fakeWindow);
    expect(pickerOptions).toEqual([expect.objectContaining({ mode: 'read' })]);
    const source = new LocalFolderSource('folder:test', handle!);

    expect(await source.hasReadAccess()).toBe(false);
    expect(await source.requestReadAccess()).toBe(true);
    const paths: string[] = [];
    for await (const entry of source.listFiles()) paths.push(entry.path);
    expect(paths.sort()).toEqual(['2024/IMG_1.jpg', '2024/IMG_2.HEIC', 'IMG_3.png']);
    expect(await (await source.getFile('2024/IMG_1.jpg'))?.text()).toBe('a');
    await localFolderSourceFor(handle!);

    expect(log.modes.length).toBeGreaterThan(0);
    expect(new Set(log.modes)).toEqual(new Set(['read']));
    for (const member of FORBIDDEN) expect(log.accessed, member).not.toContain(member);
  });

  it('returns null when the user cancels the folder picker', async () => {
    const fakeWindow = {
      showDirectoryPicker: async () => {
        throw new DOMException('cancelled', 'AbortError');
      },
    };
    expect(await LocalFolderSource.pick(fakeWindow)).toBeNull();
  });

  it('builds the fallback source from <input webkitdirectory> files', async () => {
    const file = (relative: string) => {
      const f = new File(['x'], relative.split('/').pop() ?? '', { lastModified: 1 });
      Object.defineProperty(f, 'webkitRelativePath', { value: relative });
      return f;
    };
    const source = new FileInputSource([
      file('Vacances/2024/IMG_1.jpg'),
      file('Vacances/IMG_2.jpeg'),
      file('Vacances/manifest.json'),
      file('Vacances/.hidden/IMG_3.jpg'),
    ]);
    expect(source.id).toBe('input:Vacances');
    expect(source.label).toBe('Vacances');
    const paths: string[] = [];
    for await (const entry of source.listFiles()) paths.push(entry.path);
    expect(paths).toEqual(['2024/IMG_1.jpg', 'IMG_2.jpeg']);
    expect(await source.getFile('IMG_2.jpeg')).not.toBeNull();
    expect(await source.getFile('missing.jpg')).toBeNull();
  });
});

// A-02 (functional campaign of 12/12/2026): choosing the root of a drive (D:\) stopped the
// whole analysis on the first unreadable folder
describe('LocalFolderSource with unreadable folders', () => {
  const file = (name: string) => ({
    kind: 'file' as const,
    name,
    getFile: async () => new File(['x'], name, { lastModified: 1 }),
  });
  const dir = (name: string, children: object[] | 'unreadable'): object => ({
    kind: 'directory' as const,
    name,
    async *values() {
      if (children === 'unreadable')
        throw new DOMException('A requested file or directory could not be found', 'NotFoundError');
      yield* children;
    },
    getDirectoryHandle: async () => {
      throw new Error('unused');
    },
    getFileHandle: async () => {
      throw new Error('unused');
    },
  });

  it('skips system and unreadable folders, counts them, and lists the rest', async () => {
    const root = dir('', [
      dir('$RECYCLE.BIN', [file('deleted.jpg')]),
      dir('System Volume Information', 'unreadable'),
      dir('Protected', 'unreadable'),
      dir('Photos', [file('a.jpg'), dir('2024', [file('b.jpg')])]),
      file('c.jpg'),
    ]) as unknown as ReadOnlyDirectoryHandle;
    const source = new LocalFolderSource('d', root);
    const paths: string[] = [];
    for await (const entry of source.listFiles()) paths.push(entry.path);
    expect(paths.sort()).toEqual(['Photos/2024/b.jpg', 'Photos/a.jpg', 'c.jpg']);
    // The system folders are skipped without trying; only "Protected" failed
    expect(source.skippedFolders).toBe(1);
  });

  it('CT-J35-05 skips a folder whose name came back empty instead of looping on it (A-J35-05)', async () => {
    const children: object[] = [file('a.jpg')];
    const root = dir('', children);
    // The undecodable name points back to its parent: an endless loop if followed
    children.push({ ...root, name: '' });
    const source = new LocalFolderSource('d', root as unknown as ReadOnlyDirectoryHandle);
    const paths: string[] = [];
    for await (const entry of source.listFiles()) paths.push(entry.path);
    expect(paths).toEqual(['a.jpg']);
    expect(source.skippedFolders).toBe(1);
  });

  it('CT-J35-06 stops at a maximum depth whatever the loop (A-J35-05, relecture)', async () => {
    const children: object[] = [file('a.jpg')];
    const root = dir('', children);
    // A folder that contains itself under a readable name (mount point, junction)
    children.push({ ...root, name: 'boucle' });
    const source = new LocalFolderSource('d', root as unknown as ReadOnlyDirectoryHandle);
    const paths: string[] = [];
    for await (const entry of source.listFiles()) paths.push(entry.path);
    expect(paths).toHaveLength(MAX_FOLDER_DEPTH + 1); // the root, then one file per level
    expect(source.skippedFolders).toBe(1);
  });

  it('fails with a technical error, not a crash, when the chosen folder itself is unreadable', async () => {
    const source = new LocalFolderSource(
      'd',
      dir('Gone', 'unreadable') as unknown as ReadOnlyDirectoryHandle,
    );
    const consume = async () => {
      for await (const entry of source.listFiles()) void entry;
    };
    await expect(consume()).rejects.toThrow('unreadable-source');
  });
});
