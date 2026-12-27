import {
  countPdfPages,
  extractPdfPages,
  mergePdfBuffers,
  rotatePdfPages,
  splitAllPdfPages,
  watermarkPdfBuffer,
  type WatermarkOptions,
} from "@/lib/pdfOps";

export type PdfWorkerRequest =
  | { id: number; type: "count"; buffer: ArrayBuffer }
  | { id: number; type: "merge"; buffers: ArrayBuffer[] }
  | { id: number; type: "extract"; buffer: ArrayBuffer; indices: number[] }
  | { id: number; type: "splitAll"; buffer: ArrayBuffer }
  | { id: number; type: "rotate"; buffer: ArrayBuffer; indices: number[]; angle: 90 | 180 | 270 }
  | { id: number; type: "watermark"; buffer: ArrayBuffer; options: WatermarkOptions };

export type PdfWorkerResponse =
  | { id: number; ok: true; count: number }
  | { id: number; ok: true; buffer: ArrayBuffer; pageCount: number }
  | { id: number; ok: true; buffers: ArrayBuffer[] }
  | { id: number; ok: false; error: string };

function toOwnedArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  if (bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength) {
    return bytes.buffer as ArrayBuffer;
  }
  return bytes.slice().buffer;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<PdfWorkerRequest>) => void) | null;
  postMessage(message: PdfWorkerResponse, transfer?: Transferable[]): void;
};

workerScope.onmessage = async (event: MessageEvent<PdfWorkerRequest>) => {
  const req = event.data;
  try {
    switch (req.type) {
      case "count": {
        const count = await countPdfPages(req.buffer);
        const res: PdfWorkerResponse = { id: req.id, ok: true, count };
        workerScope.postMessage(res);
        return;
      }
      case "merge": {
        const { bytes, pageCount } = await mergePdfBuffers(req.buffers);
        const buffer = toOwnedArrayBuffer(bytes);
        const res: PdfWorkerResponse = { id: req.id, ok: true, buffer, pageCount };
        workerScope.postMessage(res, [buffer]);
        return;
      }
      case "extract": {
        const { bytes, pageCount } = await extractPdfPages(req.buffer, req.indices);
        const buffer = toOwnedArrayBuffer(bytes);
        const res: PdfWorkerResponse = { id: req.id, ok: true, buffer, pageCount };
        workerScope.postMessage(res, [buffer]);
        return;
      }
      case "splitAll": {
        const pages = await splitAllPdfPages(req.buffer);
        const buffers = pages.map(toOwnedArrayBuffer);
        const res: PdfWorkerResponse = { id: req.id, ok: true, buffers };
        workerScope.postMessage(res, buffers);
        return;
      }
      case "rotate": {
        const { bytes, pageCount } = await rotatePdfPages(req.buffer, req.indices, req.angle);
        const buffer = toOwnedArrayBuffer(bytes);
        const res: PdfWorkerResponse = { id: req.id, ok: true, buffer, pageCount };
        workerScope.postMessage(res, [buffer]);
        return;
      }
      case "watermark": {
        const { bytes, pageCount } = await watermarkPdfBuffer(req.buffer, req.options);
        const buffer = toOwnedArrayBuffer(bytes);
        const res: PdfWorkerResponse = { id: req.id, ok: true, buffer, pageCount };
        workerScope.postMessage(res, [buffer]);
        return;
      }
    }
  } catch (err) {
    const res: PdfWorkerResponse = {
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : "PDF worker processing failed.",
    };
    workerScope.postMessage(res);
  }
};
