import { FORMAT_MM, type AlbumFormat } from '../albums/types';
import type { PageSize } from '../editor/types';

/**
 * Print profiles (decision D-16). Sources, checked on 13/12/2026 and noted in
 * docs/export-profils.md:
 * - Saal Digital: PDF or JPG upload, 3 mm of bleed on every side, 200 MB per file at most; the
 *   cover is ordered as a separate file. Square books: 30 × 30 (Professional Line) and 19 × 19.
 * - Blurb « PDF to Book »: 0.125 in (3.175 mm) of bleed on the top, bottom and outside edges,
 *   none on the binding edge; Large Square 12 × 12 in, Small Square 7 × 7 in; separate cover.
 * - Generic: the album format as it is, 3 mm of bleed on every side (most European printers).
 * A printer that has no book of the album's shape gets no profile for it: the screen then
 * suggests the generic profile.
 */
export type PrintProfileId = 'saal' | 'blurb' | 'generic';

/**
 * Printers offered in « Exporter l'album ». Blurb is left out of the POC (decision D-25, EV-38):
 * its « PDF to Book » asks for PDF/X-3, CMYK, 20 pages at least and a PDF cover. Its profile
 * stays here for the MVP.
 */
export const PRINT_PROFILES: readonly PrintProfileId[] = ['saal', 'generic'];

/** Bleed in millimetres; `outside` is the edge away from the binding */
export interface Bleed {
  top: number;
  bottom: number;
  outside: number;
  inside: number;
}

export interface PrintSpec {
  /** Trimmed page size in millimetres */
  trim: PageSize;
  bleed: Bleed;
  /** Largest file the printer accepts, in bytes (none when unknown) */
  maxBytes?: number;
  /** The printer's cover is a separate file: the PDF holds the inside pages only */
  separateCover: boolean;
}

const MM_PER_INCH = 25.4;
const SAAL_BLEED = 3;
const BLURB_BLEED = 0.125 * MM_PER_INCH;
const GENERIC_BLEED = 3;

const SAAL_SIZES: Partial<Record<AlbumFormat, PageSize>> = {
  'square-30': { w: 300, h: 300 },
  'square-20': { w: 190, h: 190 },
};

const BLURB_SIZES: Partial<Record<AlbumFormat, PageSize>> = {
  'square-30': { w: 12 * MM_PER_INCH, h: 12 * MM_PER_INCH },
  'square-20': { w: 7 * MM_PER_INCH, h: 7 * MM_PER_INCH },
};

const all = (mm: number): Bleed => ({ top: mm, bottom: mm, outside: mm, inside: mm });

/** Print settings of a profile for an album format, or null when the printer has no such book. */
export function printSpec(profile: PrintProfileId, format: AlbumFormat): PrintSpec | null {
  if (profile === 'saal') {
    const trim = SAAL_SIZES[format];
    return trim
      ? { trim, bleed: all(SAAL_BLEED), maxBytes: 200 * 1024 * 1024, separateCover: true }
      : null;
  }
  if (profile === 'blurb') {
    const trim = BLURB_SIZES[format];
    return trim
      ? {
          trim,
          bleed: { top: BLURB_BLEED, bottom: BLURB_BLEED, outside: BLURB_BLEED, inside: 0 },
          separateCover: true,
        }
      : null;
  }
  return { trim: FORMAT_MM[format], bleed: all(GENERIC_BLEED), separateCover: true };
}

/** Left and right bleed of an inside page; page 1 of the inside is a right-hand page (recto). */
export function sideBleed(bleed: Bleed, insidePage: number): { left: number; right: number } {
  const recto = insidePage % 2 === 1;
  return recto
    ? { left: bleed.inside, right: bleed.outside }
    : { left: bleed.outside, right: bleed.inside };
}
