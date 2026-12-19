import { TEMPLATES, cropStyle, hasCaption, slotBox, textSize } from '../editor/layout';
import type { Page, PageSize } from '../editor/types';
import { color, font } from '../ui/brand/tokens';

const MM_PER_INCH = 25.4;
/** Pixels drawn beyond a slot, hidden by its clip (A-J3.5-RM-07) */
const OVERDRAW = 1;

/** Picture of a photo ready to draw, with its displayed size */
export interface Picture {
  image: CanvasImageSource;
  width: number;
  height: number;
}

export interface RenderOptions {
  page: Page;
  /** Trimmed page size in millimetres */
  trim: PageSize;
  /** Bleed around the trimmed page, in millimetres */
  bleed: { top: number; bottom: number; left: number; right: number };
  dpi: number;
  /** Text shown on the cover when its title was never written: the album name */
  albumTitle: string;
  /** « Made with Ambrea » at the bottom of this page */
  colophon: string | null;
  picture(fingerprint: string): Picture | null;
}

/** Size of the canvas in pixels for a page */
export function pagePixels(o: Pick<RenderOptions, 'trim' | 'bleed' | 'dpi'>): {
  width: number;
  height: number;
} {
  const px = (mm: number) => Math.round((mm / MM_PER_INCH) * o.dpi);
  return {
    width: px(o.trim.w + o.bleed.left + o.bleed.right),
    height: px(o.trim.h + o.bleed.top + o.bleed.bottom),
  };
}

/** Splits a text into lines that fit `maxWidth` */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Draws one page on a canvas, the same way the editor shows it: templates in % of the page,
 * photos cropped to fill their slot (same `cropStyle` as the screen), texts in Fraunces and
 * Inter. Sizes of texts follow the page width, as in the editor (6.5 % and 3.6 %).
 */
export function drawPage(canvas: HTMLCanvasElement, o: RenderOptions): void {
  const { width, height } = pagePixels(o);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  const scale = o.dpi / MM_PER_INCH; // px per mm
  const originX = o.bleed.left * scale;
  const originY = o.bleed.top * scale;
  const pageW = o.trim.w * scale;
  const pageH = o.trim.h * scale;

  ctx.fillStyle = color.white;
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const template = TEMPLATES[o.page.template];
  const captioned = hasCaption(o.page);
  template.slots.forEach((_, i) => {
    const box = slotBox(o.page.template, i, captioned)!;
    const content = o.page.slots[i];
    if (!content) return;
    const picture = o.picture(content.fingerprint);
    if (!picture) return;
    // A-J3.5-RM-07: the slot is snapped to whole pixels and the photo drawn one pixel beyond it on
    // every side, so no half-covered pixel blends the photo with the white page (a light grey
    // line around some photos in the PDF to share)
    const x = Math.round(originX + (box.x / 100) * pageW);
    const y = Math.round(originY + (box.y / 100) * pageH);
    const w = Math.round(originX + ((box.x + box.w) / 100) * pageW) - x;
    const h = Math.round(originY + ((box.y + box.h) / 100) * pageH) - y;
    const style = cropStyle(picture, { w, h }, content.crop);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(
      picture.image,
      x + (style.left / 100) * w - OVERDRAW,
      y + (style.top / 100) * h - OVERDRAW,
      (style.width / 100) * w + 2 * OVERDRAW,
      (style.height / 100) * h + 2 * OVERDRAW,
    );
    ctx.restore();
  });

  template.texts.forEach((box, i) => {
    const raw = o.page.texts[i] ?? null;
    const text = (box.role === 'title' ? (raw ?? o.albumTitle) : (raw ?? '')).trim();
    if (!text) return;
    const size = (textSize(box.role, text) / 100) * pageW;
    ctx.font = box.role === 'title' ? `700 ${size}px ${font.display}` : `400 ${size}px ${font.ui}`;
    ctx.fillStyle = color.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const x = originX + ((box.x + box.w / 2) / 100) * pageW;
    const lines = wrap(ctx, text, (box.w / 100) * pageW);
    const lineHeight = size * 1.3;
    const top =
      originY + ((box.y + box.h / 2) / 100) * pageH - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, n) => ctx.fillText(line, x, top + n * lineHeight));
  });

  if (o.colophon) {
    // Discreet: about 7 pt, in the secondary text colour, near the bottom edge
    const size = 2.6 * scale;
    ctx.font = `400 ${size}px ${font.ui}`;
    ctx.fillStyle = color.stone;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(o.colophon, originX + pageW / 2, originY + pageH - 0.025 * pageH);
  }
}

/**
 * Writes the resolution in the JPEG header (JFIF density, in dots per inch). The browser writes
 * none, which tools read as 72 dpi: a 30 cm page at 300 dpi then looked 1.25 m wide (A-J4-02).
 */
export function withJpegDpi(jpeg: Uint8Array, dpi: number): Uint8Array {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return jpeg;
  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;
  const isJfif =
    jpeg[2] === 0xff &&
    jpeg[3] === 0xe0 &&
    String.fromCharCode(...jpeg.subarray(6, 11)) === 'JFIF\0';
  if (isJfif) {
    const out = jpeg.slice();
    out.set([1, hi, lo, hi, lo], 13);
    return out;
  }
  // No JFIF segment: add one right after the start of image
  const app0 = [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, hi, lo, hi, lo, 0, 0];
  const out = new Uint8Array(jpeg.length + app0.length);
  out.set(jpeg.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(jpeg.subarray(2), 2 + app0.length);
  return out;
}

/** JPEG bytes of a canvas, with the resolution written in the header when given */
export function canvasJpeg(
  canvas: HTMLCanvasElement,
  quality: number,
  dpi?: number,
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('jpeg'));
        else
          void blob.arrayBuffer().then((buffer) => {
            const bytes = new Uint8Array(buffer);
            resolve(dpi ? withJpegDpi(bytes, dpi) : bytes);
          });
      },
      'image/jpeg',
      quality,
    );
  });
}

/** Waits until the brand fonts can be used on a canvas */
export async function loadFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load(`700 40px ${font.display}`),
    document.fonts.load(`400 40px ${font.ui}`),
  ]).catch(() => undefined);
}
