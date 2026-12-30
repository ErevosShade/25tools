import type { Layer } from "ag-psd";
import {
  decodeRawPsdLayer,
  parsePsdSession,
  type DecodedLayerPayload,
  type ParsedPsdDocument,
  type PsdParseMode,
} from "@/lib/psdOps";

export type PsdWorkerRequest =
  | {
      id: number;
      type: "parse";
      mode: PsdParseMode;
      file?: File;
      buffer?: ArrayBuffer;
    }
  | {
      id: number;
      type: "decodeLayer";
      layerId: string;
    };

export type PsdWorkerResponse =
  | { id: number; ok: true; type: "progress"; percent: number; stage: string }
  | { id: number; ok: true; type: "parsed"; document: ParsedPsdDocument }
  | { id: number; ok: true; type: "decodedLayer"; layer: DecodedLayerPayload }
  | { id: number; ok: false; error: string };

let activeRawLayers = new Map<string, Layer>();

function toTransferableBuffer(view: Uint8ClampedArray): ArrayBuffer {
  if (view.byteOffset === 0 && view.byteLength === view.buffer.byteLength) {
    return view.buffer as ArrayBuffer;
  }
  return view.slice().buffer;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<PsdWorkerRequest>) => void) | null;
  postMessage(message: PsdWorkerResponse, transfer?: Transferable[]): void;
};

function emitProgress(id: number, percent: number, stage: string): void {
  workerScope.postMessage({ id, ok: true, type: "progress", percent, stage });
}

workerScope.onmessage = async (event: MessageEvent<PsdWorkerRequest>) => {
  const req = event.data;
  try {
    if (req.type === "decodeLayer") {
      const decoded = decodeRawPsdLayer(activeRawLayers, req.layerId);
      const owned = toTransferableBuffer(decoded.rgba);
      const rgba = owned === decoded.rgba.buffer ? decoded.rgba : new Uint8ClampedArray(owned);
      const res: PsdWorkerResponse = {
        id: req.id,
        ok: true,
        type: "decodedLayer",
        layer: {
          layerId: decoded.layerId,
          width: decoded.width,
          height: decoded.height,
          rgba,
        },
      };
      workerScope.postMessage(res, [owned]);
      return;
    }

    emitProgress(req.id, 15, "Reading PSD file in background worker...");
    const buffer = req.file ? await req.file.arrayBuffer() : req.buffer;
    if (!buffer) {
      throw new Error("No PSD data received by worker.");
    }

    emitProgress(
      req.id,
      45,
      req.mode === "heavy"
        ? "Indexing layers & decoding composite (Heavy / Mobile Mode)..."
        : "Decompressing PSD layers & color channels..."
    );

    activeRawLayers.clear();
    const { document: doc, rawLayers } = parsePsdSession(buffer, { mode: req.mode });
    activeRawLayers = rawLayers;

    emitProgress(req.id, 85, "Preparing decoded image buffers...");

    const transfers: Transferable[] = [];
    const seen = new Set<ArrayBufferLike>();

    const registerBuffer = (view: Uint8ClampedArray | null): Uint8ClampedArray | null => {
      if (!view) return null;
      const owned = toTransferableBuffer(view);
      if (seen.has(owned)) {
        const copy = new Uint8ClampedArray(view).buffer;
        seen.add(copy);
        transfers.push(copy);
        return new Uint8ClampedArray(copy);
      }
      seen.add(owned);
      transfers.push(owned);
      return owned === view.buffer ? view : new Uint8ClampedArray(owned);
    };

    const compositeRgba = registerBuffer(doc.compositeRgba);
    const layers = doc.layers.map((layer) => ({
      ...layer,
      rgba: registerBuffer(layer.rgba),
    }));

    const res: PsdWorkerResponse = {
      id: req.id,
      ok: true,
      type: "parsed",
      document: {
        ...doc,
        compositeRgba,
        layers,
      },
    };
    workerScope.postMessage(res, transfers);
  } catch (err) {
    const res: PsdWorkerResponse = {
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : "Failed to parse PSD file.",
    };
    workerScope.postMessage(res);
  }
};
