import { PDFDocument } from 'pdf-lib';

const PT_PER_MM = 72 / 25.4;

export interface PdfPage {
  /** JPEG of the whole page, bleed included */
  jpeg: Uint8Array;
  /** Page size with bleed, in millimetres */
  widthMm: number;
  heightMm: number;
  /** Trimmed area in millimetres from the top-left corner (print PDFs only) */
  trim?: { x: number; y: number; w: number; h: number };
}

/**
 * PDF with one full-page image per page, built page after page so a big album never holds
 * every page twice in memory (review of PR #12). Pages are drawn by Ambrea at the print
 * resolution, so fonts are part of the images and nothing depends on the printer's fonts.
 * No metadata from the photos reaches the file: images are re-encoded from a canvas, which
 * drops EXIF and GPS data (TF-J4-12).
 */
export class PdfBuilder {
  private constructor(private readonly doc: PDFDocument) {}

  static async create(info: { title: string; producer: string }): Promise<PdfBuilder> {
    const doc = await PDFDocument.create();
    doc.setTitle(info.title);
    doc.setProducer(info.producer);
    doc.setCreator(info.producer);
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    return new PdfBuilder(doc);
  }

  async addPage(p: PdfPage): Promise<void> {
    const width = p.widthMm * PT_PER_MM;
    const height = p.heightMm * PT_PER_MM;
    const page = this.doc.addPage([width, height]);
    const image = await this.doc.embedJpg(p.jpeg);
    page.drawImage(image, { x: 0, y: 0, width, height });
    if (p.trim) {
      // PDF boxes start at the bottom-left corner
      page.setBleedBox(0, 0, width, height);
      page.setTrimBox(
        p.trim.x * PT_PER_MM,
        (p.heightMm - p.trim.y - p.trim.h) * PT_PER_MM,
        p.trim.w * PT_PER_MM,
        p.trim.h * PT_PER_MM,
      );
    }
  }

  save(): Promise<Uint8Array> {
    return this.doc.save();
  }
}

/** Whole PDF from a list of pages (small documents, tests) */
export async function buildPdf(
  pages: PdfPage[],
  info: { title: string; producer: string },
): Promise<Uint8Array> {
  const builder = await PdfBuilder.create(info);
  for (const page of pages) await builder.addPage(page);
  return builder.save();
}
