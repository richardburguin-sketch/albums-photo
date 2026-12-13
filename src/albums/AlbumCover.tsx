import type { PhotoRecord } from '../library/types';
import { useThumbnailUrl } from '../library/useObjectUrls';
import { AmbreaSymbol } from '../ui/brand/Logo';

/** Cover of an album: its first photo, or the Ambrea drop while it is empty. */
export function AlbumCover({ photo }: { photo: PhotoRecord | null }) {
  const url = useThumbnailUrl(photo?.id ?? null);
  return (
    <span className="album-cover" aria-hidden="true">
      {url ? <img src={url} alt="" draggable={false} /> : <AmbreaSymbol size={56} />}
    </span>
  );
}
