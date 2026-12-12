/** Bytes hashed at each end of the file. */
export const FINGERPRINT_SAMPLE = 64 * 1024;

/**
 * UT-04: content fingerprint, independent of the file name and path.
 * SHA-256 of (size + first 64 KB + last 64 KB): fast even on 20 GB of photos, and enough to
 * recognise a file again (photos differ in their first bytes: EXIF, quantisation tables, pixels).
 */
export async function fingerprint(file: Blob): Promise<string> {
  const size = new Uint8Array(8);
  new DataView(size.buffer).setBigUint64(0, BigInt(file.size));
  const head = file.slice(0, FINGERPRINT_SAMPLE);
  const tail =
    file.size > FINGERPRINT_SAMPLE * 2 ? file.slice(file.size - FINGERPRINT_SAMPLE) : new Blob();
  const data = await new Blob([size, head, tail]).arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
