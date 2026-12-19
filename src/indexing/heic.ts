/**
 * HEIC / HEIF photos (iPhone), J4.5 (D-20, EV-04, D-48 provisional).
 *
 * Safari decodes them by itself; elsewhere (Chrome, Firefox) a WebAssembly build of libheif,
 * hosted in the app (CLAUDE.md rule 3), is loaded the first time a HEIC is met, never before.
 * libheif applies the rotation and mirroring stored in the file (`irot`, `imir`): the decoded
 * picture is already the right way up, so the EXIF orientation is not applied a second time.
 */

/** Brands of an `ftyp` box that announce a still HEIF picture (HEVC or not) */
const HEIF_BRANDS = new Set(['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1']);
/** AVIF files carry `mif1` too: the browser shows them by itself, they are not HEIF here */
const AVIF_BRANDS = new Set(['avif', 'avis']);

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));

/** Magic bytes: `ftyp` box with a HEIF brand (a renamed HEIC is still recognised) */
export function isHeif(bytes: Uint8Array): boolean {
  if (bytes.length < 16 || ascii(bytes, 4, 8) !== 'ftyp') return false;
  const size = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  const end = Math.min(bytes.length, Math.max(16, size));
  if (AVIF_BRANDS.has(ascii(bytes, 8, 12))) return false;
  if (HEIF_BRANDS.has(ascii(bytes, 8, 12))) return true;
  // Compatible brands, after the minor version
  for (let i = 16; i + 4 <= end; i += 4) if (HEIF_BRANDS.has(ascii(bytes, i, i + 4))) return true;
  return false;
}

/**
 * Displayed size of a HEIF picture from its header: the largest `ispe` (image spatial extent; the
 * small ones are thumbnails or tiles), turned by a quarter if an `irot` box says so.
 */
export function readHeifSize(bytes: Uint8Array): { width: number; height: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let best: { width: number; height: number } | null = null;
  let quarterTurn = false;
  for (let i = 4; i + 4 <= bytes.length; i++) {
    // 'ispe' = 69 73 70 65, 'irot' = 69 72 6f 74
    if (bytes[i] !== 0x69) continue;
    const type = ascii(bytes, i, i + 4);
    // A real ispe box is 20 bytes long: random bytes of the picture data never pass for one
    if (type === 'ispe' && i + 16 <= bytes.length && i >= 4 && view.getUint32(i - 4) === 20) {
      const width = view.getUint32(i + 8);
      const height = view.getUint32(i + 12);
      if (width > 0 && height > 0 && (!best || width * height > best.width * best.height))
        best = { width, height };
    } else if (type === 'irot' && i + 5 <= bytes.length) {
      // Box size just before the type: a real irot box is 9 bytes long
      if (i >= 4 && view.getUint32(i - 4) === 9) quarterTurn = (bytes[i + 4]! & 0x03) % 2 === 1;
    }
  }
  if (!best) return null;
  return quarterTurn ? { width: best.height, height: best.width } : best;
}

export interface DecodedPicture {
  data: Uint8ClampedArray<ArrayBuffer>;
  width: number;
  height: number;
}

interface LibheifImage {
  is_primary(): boolean;
  get_width(): number;
  get_height(): number;
  display(
    target: { data: Uint8ClampedArray<ArrayBuffer>; width: number; height: number },
    done: (result: unknown) => void,
  ): void;
  free?(): void;
}
interface Libheif {
  HeifDecoder: new () => { decoder: number | null; decode(data: Uint8Array): LibheifImage[] };
  heif_context_free(context: number): void;
}

let library: Promise<Libheif> | null = null;

/** Loaded once, on demand: a separate file of the app (no other site, CLAUDE.md rule 3) */
function loadLibheif(): Promise<Libheif> {
  library ??= import('libheif-js/libheif-wasm/libheif-bundle.mjs')
    .then(async (module) => (await module.default()) as Libheif)
    .catch((error: unknown) => {
      // A failed load (network, memory) is tried again with the next HEIC
      library = null;
      throw error;
    });
  return library;
}

/** One decoding at a time: a 24 Mpx iPhone photo takes ~100 MB of pixels (review of PR #37) */
let queue: Promise<unknown> = Promise.resolve();

/** Decodes the primary picture of a HEIF file into RGBA pixels, the right way up */
export function decodeHeif(file: Blob): Promise<DecodedPicture> {
  const run = queue.then(() => decodeHeifNow(file));
  queue = run.catch(() => undefined);
  return run;
}

async function decodeHeifNow(file: Blob): Promise<DecodedPicture> {
  const libheif = await loadLibheif();
  const decoder = new libheif.HeifDecoder();
  let images: LibheifImage[] = [];
  try {
    images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
    // The primary picture (not a thumbnail, a depth map or the HDR gain map)
    const image = images.find((each) => each.is_primary()) ?? images[0];
    if (!image) throw new Error('HEIF: no picture');
    const width = image.get_width();
    const height = image.get_height();
    const target = { data: new Uint8ClampedArray(width * height * 4), width, height };
    await new Promise<void>((resolve, reject) =>
      image.display(target, (result) => (result ? resolve() : reject(new Error('HEIF: decode')))),
    );
    return target;
  } finally {
    for (const each of images) each.free?.();
    // The decoding context keeps a copy of the file in the WebAssembly memory: freed here, not at
    // the next decode() of this decoder (memory leak found in the review of PR #37)
    if (decoder.decoder) libheif.heif_context_free(decoder.decoder);
    decoder.decoder = null;
  }
}

/**
 * A bitmap of any photo the app shows: the browser decodes it when it can (JPEG, PNG, WebP, and
 * HEIC in Safari), libheif otherwise.
 */
export async function decodeToBitmap(
  file: Blob,
  options: ImageBitmapOptions = {},
): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, options);
  } catch (error) {
    const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    if (!isHeif(head)) throw error;
  }
  const picture = await decodeHeif(file);
  const imageData = new ImageData(picture.data, picture.width, picture.height);
  // Already the right way up; an ImageData has no EXIF orientation to apply
  const { resizeWidth, resizeHeight, resizeQuality } = options;
  return createImageBitmap(imageData, { resizeWidth, resizeHeight, resizeQuality });
}

/** True for a .heic / .heif file name */
export const isHeifName = (name: string): boolean => /\.(heic|heif)$/i.test(name);

/**
 * A JPEG copy of a HEIF picture, in memory, for the large view: `<img>` cannot show HEIC outside
 * Safari. The original file is only read (CLAUDE.md rule 1).
 */
export async function heifToJpeg(file: Blob): Promise<Blob> {
  const bitmap = await decodeToBitmap(file, { imageOrientation: 'from-image' });
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2d context unavailable');
    context.drawImage(bitmap, 0, 0);
    return await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
  } finally {
    bitmap.close();
  }
}

/**
 * Where the EXIF data (a TIFF block) starts in a HEIF header, or -1. exifr does not read every
 * HEIF layout (« Malformed EXIF data »), but always reads the TIFF block itself.
 */
export function findExifTiff(bytes: Uint8Array): number {
  const isTiff = (i: number) =>
    (bytes[i] === 0x4d && bytes[i + 1] === 0x4d && bytes[i + 2] === 0 && bytes[i + 3] === 0x2a) ||
    (bytes[i] === 0x49 && bytes[i + 1] === 0x49 && bytes[i + 2] === 0x2a && bytes[i + 3] === 0);
  // « Exif\0\0 » then the TIFF header: the usual EXIF item of a HEIF file
  for (let i = 0; i + 10 <= bytes.length; i++) {
    if (
      bytes[i] === 0x45 &&
      bytes[i + 1] === 0x78 &&
      bytes[i + 2] === 0x69 &&
      bytes[i + 3] === 0x66 &&
      bytes[i + 4] === 0 &&
      bytes[i + 5] === 0 &&
      isTiff(i + 6)
    )
      return i + 6;
  }
  return -1;
}

/** Size of the decoder's WebAssembly memory, for the memory test (UT-HEIC-06) */
export async function heifMemoryBytes(): Promise<number> {
  const libheif = (await loadLibheif()) as Libheif & { HEAPU8?: Uint8Array };
  return libheif.HEAPU8?.length ?? 0;
}
