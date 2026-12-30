import type { Layer } from "ag-psd";
import {
  decodeRawPsdLayer,
  parsePsdSession,
  type DecodedLayerPayload,
  type ParsedPsdDocument,
  type PsdParseMode,
} from "@/lib/psdOps";
import type { PsdWorkerRequest, PsdWorkerResponse } from "@/workers/psd.worker";

type PendingTask = {
  resolve: (res: PsdWorkerResponse) => void;
  reject: (err: Error) => void;
  onProgress?: (percent: number, stage: string) => void;
};

let sharedWorker: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingTask>();
let fallbackRawLayers = new Map<string, Layer>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return null;
  }
  if (sharedWorker) return sharedWorker;

  try {
    const worker = new Worker(new URL("../workers/psd.worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<PsdWorkerResponse>) => {
      const data = event.data;
      const entry = pending.get(data.id);
      if (!entry) return;

      if (data.ok && data.type === "progress") {
        entry.onProgress?.(data.percent, data.stage);
        return;
      }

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
        entry.reject(new Error("PSD Web Worker encountered an unexpected error."));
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

export function cancelPsdWorker(): void {
  for (const [id, entry] of pending.entries()) {
    pending.delete(id);
    entry.reject(new Error("PSD decoding cancelled."));
  }
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  fallbackRawLayers.clear();
}

export async function parsePsdInWorker(
  source: File | ArrayBuffer,
  mode: PsdParseMode = "standard",
  onProgress?: (percent: number, stage: string) => void
): Promise<ParsedPsdDocument> {
  const worker = getWorker();
  if (!worker) {
    onProgress?.(25, "Reading PSD file...");
    const buffer = source instanceof File ? await source.arrayBuffer() : source;
    onProgress?.(60, "Decoding PSD pixels...");
    const { document, rawLayers } = parsePsdSession(buffer, { mode });
    fallbackRawLayers = rawLayers;
    onProgress?.(90, "Preparing preview...");
    return document;
  }

  try {
    const id = nextRequestId++;
    const res = await new Promise<PsdWorkerResponse>((resolve, reject) => {
      pending.set(id, { resolve, reject, onProgress });
      if (source instanceof File) {
        const req: PsdWorkerRequest = { id, type: "parse", mode, file: source };
        worker.postMessage(req);
      } else {
        const copy = source.slice(0);
        const req: PsdWorkerRequest = { id, type: "parse", mode, buffer: copy };
        worker.postMessage(req, [copy]);
      }
    });
    if (res.ok && res.type === "parsed") {
      return res.document;
    }
    throw new Error("Unexpected response from PSD worker.");
  } catch (err) {
    if (err instanceof Error && err.message.includes("Web Worker")) {
      const buffer = source instanceof File ? await source.arrayBuffer() : source;
      const { document, rawLayers } = parsePsdSession(buffer, { mode });
      fallbackRawLayers = rawLayers;
      return document;
    }
    throw err;
  }
}

export async function decodePsdLayerInWorker(layerId: string): Promise<DecodedLayerPayload> {
  const worker = getWorker();
  if (!worker) {
    return decodeRawPsdLayer(fallbackRawLayers, layerId);
  }

  try {
    const id = nextRequestId++;
    const res = await new Promise<PsdWorkerResponse>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      const req: PsdWorkerRequest = { id, type: "decodeLayer", layerId };
      worker.postMessage(req);
    });
    if (res.ok && res.type === "decodedLayer") {
      return res.layer;
    }
    throw new Error("Unexpected layer decode response from PSD worker.");
  } catch (err) {
    if (err instanceof Error && err.message.includes("Web Worker") && fallbackRawLayers.size > 0) {
      return decodeRawPsdLayer(fallbackRawLayers, layerId);
    }
    throw err;
  }
}
