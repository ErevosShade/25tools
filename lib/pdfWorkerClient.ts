import {
  countPdfPages,
  extractPdfPages,
  mergePdfBuffers,
  rotatePdfPages,
  splitAllPdfPages,
  watermarkPdfBuffer,
  type PdfBytesResult,
  type WatermarkOptions,
} from "@/lib/pdfOps";
import type { PdfWorkerRequest, PdfWorkerResponse } from "@/workers/pdf.worker";

type PendingTask = {
  resolve: (res: PdfWorkerResponse) => void;
  reject: (err: Error) => void;
};

let sharedWorker: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingTask>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return null;
  }
  if (sharedWorker) return sharedWorker;

  try {
    const worker = new Worker(new URL("../workers/pdf.worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<PdfWorkerResponse>) => {
      const data = event.data;
      const entry = pending.get(data.id);
      if (!entry) return;
      pending.delete(data.id);
      if (data.ok) {
        entry.resolve(data);
      } else {
        entry.reject(new Error(data.error));
      }
    };
    worker.onerror = () => {
      for (const [id, entry] of pending.entries()) {
        pending.delete(id);
        entry.reject(new Error("PDF Web Worker encountered an unexpected error."));
      }
      sharedWorker?.terminate();
      sharedWorker = null;
    };
    sharedWorker = worker;
    return sharedWorker;
  } catch {
    return null;
  }
}

function sendToWorker(
  buildRequest: (id: number) => PdfWorkerRequest,
  transfer: Transferable[]
): Promise<PdfWorkerResponse> {
  const worker = getWorker();
  if (!worker) {
    return Promise.reject(new Error("WORKER_UNAVAILABLE"));
  }
  const id = nextRequestId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker.postMessage(buildRequest(id), transfer);
  });
}

export async function countPdfPagesInWorker(buffer: ArrayBuffer): Promise<number> {
  try {
    const copy = buffer.slice(0);
    const res = await sendToWorker((id) => ({ id, type: "count", buffer: copy }), [copy]);
    if ("count" in res) return res.count;
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return countPdfPages(buffer);
}

export async function mergePdfsInWorker(buffers: ArrayBuffer[]): Promise<PdfBytesResult> {
  try {
    const copies = buffers.map((b) => b.slice(0));
    const res = await sendToWorker((id) => ({ id, type: "merge", buffers: copies }), copies);
    if ("buffer" in res) {
      return { bytes: new Uint8Array(res.buffer), pageCount: res.pageCount };
    }
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return mergePdfBuffers(buffers);
}

export async function extractPdfPagesInWorker(
  buffer: ArrayBuffer,
  indices: number[]
): Promise<PdfBytesResult> {
  try {
    const copy = buffer.slice(0);
    const res = await sendToWorker(
      (id) => ({ id, type: "extract", buffer: copy, indices }),
      [copy]
    );
    if ("buffer" in res) {
      return { bytes: new Uint8Array(res.buffer), pageCount: res.pageCount };
    }
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return extractPdfPages(buffer, indices);
}

export async function splitAllPdfPagesInWorker(buffer: ArrayBuffer): Promise<Uint8Array[]> {
  try {
    const copy = buffer.slice(0);
    const res = await sendToWorker((id) => ({ id, type: "splitAll", buffer: copy }), [copy]);
    if ("buffers" in res) {
      return res.buffers.map((b) => new Uint8Array(b));
    }
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return splitAllPdfPages(buffer);
}

export async function rotatePdfPagesInWorker(
  buffer: ArrayBuffer,
  indices: number[],
  angle: 90 | 180 | 270
): Promise<PdfBytesResult> {
  try {
    const copy = buffer.slice(0);
    const res = await sendToWorker(
      (id) => ({ id, type: "rotate", buffer: copy, indices, angle }),
      [copy]
    );
    if ("buffer" in res) {
      return { bytes: new Uint8Array(res.buffer), pageCount: res.pageCount };
    }
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return rotatePdfPages(buffer, indices, angle);
}

export async function watermarkPdfInWorker(
  buffer: ArrayBuffer,
  options: WatermarkOptions
): Promise<PdfBytesResult> {
  try {
    const copy = buffer.slice(0);
    const res = await sendToWorker(
      (id) => ({ id, type: "watermark", buffer: copy, options }),
      [copy]
    );
    if ("buffer" in res) {
      return { bytes: new Uint8Array(res.buffer), pageCount: res.pageCount };
    }
  } catch (err) {
    if (!(err instanceof Error && err.message === "WORKER_UNAVAILABLE")) throw err;
  }
  return watermarkPdfBuffer(buffer, options);
}
