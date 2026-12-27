import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export interface PdfBytesResult {
  bytes: Uint8Array;
  pageCount: number;
}

export interface WatermarkOptions {
  text: string;
  fontSize: number;
  opacity: number;
  rotation: number;
  color: [number, number, number];
}

export async function countPdfPages(buffer: ArrayBuffer): Promise<number> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function mergePdfBuffers(buffers: ArrayBuffer[]): Promise<PdfBytesResult> {
  const merged = await PDFDocument.create();
  for (const arrayBuffer of buffers) {
    const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const indices = doc.getPageIndices();
    const pages = await merged.copyPages(doc, indices);
    pages.forEach((page) => merged.addPage(page));
  }
  const bytes = await merged.save();
  return { bytes, pageCount: merged.getPageCount() };
}

export async function extractPdfPages(
  buffer: ArrayBuffer,
  pageIndicesZeroBased: number[]
): Promise<PdfBytesResult> {
  const srcDoc = await PDFDocument.load(buffer);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, pageIndicesZeroBased);
  copied.forEach((p) => outDoc.addPage(p));
  const bytes = await outDoc.save();
  return { bytes, pageCount: outDoc.getPageCount() };
}

export async function splitAllPdfPages(buffer: ArrayBuffer): Promise<Uint8Array[]> {
  const srcDoc = await PDFDocument.load(buffer);
  const total = srcDoc.getPageCount();
  const outputs: Uint8Array[] = [];
  for (let i = 0; i < total; i++) {
    const outDoc = await PDFDocument.create();
    const [copied] = await outDoc.copyPages(srcDoc, [i]);
    outDoc.addPage(copied);
    outputs.push(await outDoc.save());
  }
  return outputs;
}

export async function rotatePdfPages(
  buffer: ArrayBuffer,
  targetIndicesZeroBased: number[],
  angle: 90 | 180 | 270
): Promise<PdfBytesResult> {
  const doc = await PDFDocument.load(buffer);
  const pages = doc.getPages();
  for (const idx of targetIndicesZeroBased) {
    const page = pages[idx];
    if (!page) continue;
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }
  const bytes = await doc.save();
  return { bytes, pageCount: pages.length };
}

export async function watermarkPdfBuffer(
  buffer: ArrayBuffer,
  options: WatermarkOptions
): Promise<PdfBytesResult> {
  const doc = await PDFDocument.load(buffer);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();
  const [r, g, b] = options.color;
  const color = rgb(r, g, b);

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);
    page.drawText(options.text, {
      x: width / 2 - textWidth / 2,
      y: height / 2 - options.fontSize / 2,
      size: options.fontSize,
      font,
      color,
      opacity: options.opacity,
      rotate: degrees(options.rotation),
    });
  }

  const bytes = await doc.save();
  return { bytes, pageCount: pages.length };
}
