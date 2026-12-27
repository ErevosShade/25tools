import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  countPdfPages,
  extractPdfPages,
  mergePdfBuffers,
  rotatePdfPages,
  splitAllPdfPages,
  watermarkPdfBuffer,
} from "../lib/pdfOps";

async function makePdfBuffer(pages: number): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    doc.addPage([400, 600]);
  }
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("PDF Worker Operations (lib/pdfOps)", () => {
  it("counts pages and merges multiple PDF buffers", async () => {
    const pdfA = await makePdfBuffer(2);
    const pdfB = await makePdfBuffer(3);

    expect(await countPdfPages(pdfA)).toBe(2);

    const merged = await mergePdfBuffers([pdfA, pdfB]);
    expect(merged.pageCount).toBe(5);
    const loaded = await PDFDocument.load(merged.bytes);
    expect(loaded.getPageCount()).toBe(5);
  });

  it("extracts specific pages and splits all pages individually", async () => {
    const pdf = await makePdfBuffer(3);

    const extracted = await extractPdfPages(pdf, [0, 2]);
    expect(extracted.pageCount).toBe(2);

    const split = await splitAllPdfPages(pdf);
    expect(split).toHaveLength(3);
    for (const pageBytes of split) {
      const single = await PDFDocument.load(pageBytes);
      expect(single.getPageCount()).toBe(1);
    }
  });

  it("rotates targeted pages and applies watermarks", async () => {
    const pdf = await makePdfBuffer(2);

    const rotated = await rotatePdfPages(pdf, [0], 90);
    const rotatedDoc = await PDFDocument.load(rotated.bytes);
    expect(rotatedDoc.getPage(0).getRotation().angle).toBe(90);
    expect(rotatedDoc.getPage(1).getRotation().angle).toBe(0);

    const watermarked = await watermarkPdfBuffer(pdf, {
      text: "CONFIDENTIAL",
      fontSize: 36,
      opacity: 0.3,
      rotation: -45,
      color: [0.5, 0.5, 0.5],
    });
    expect(watermarked.pageCount).toBe(2);
    expect(watermarked.bytes.byteLength).toBeGreaterThan(0);
  });
});
