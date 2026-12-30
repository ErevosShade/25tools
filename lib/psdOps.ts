import {
  getCompositeImageData,
  getLayerImageData,
  initializeCanvas,
  readPsd,
  type ColorMode,
  type Layer,
  type PixelData,
} from "ag-psd";

export type PsdParseMode = "standard" | "heavy";

export interface ParsePsdOptions {
  mode?: PsdParseMode;
}

export interface ParsedPsdLayer {
  id: string;
  name: string;
  depth: number;
  drawOrder: number;
  isGroup: boolean;
  hidden: boolean;
  effectiveHidden: boolean;
  opacity: number;
  effectiveOpacity: number;
  blendMode: string;
  left: number;
  top: number;
  width: number;
  height: number;
  hasPixelData: boolean;
  rgba: Uint8ClampedArray | null;
}

export interface ParsedPsdDocument {
  mode: PsdParseMode;
  width: number;
  height: number;
  bitsPerChannel: number;
  colorMode: string;
  hasComposite: boolean;
  compositeRgba: Uint8ClampedArray | null;
  layers: ParsedPsdLayer[];
}

export interface DecodedLayerPayload {
  layerId: string;
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
}

const COLOR_MODE_LABELS: Record<number, string> = {
  0: "Bitmap",
  1: "Grayscale",
  2: "Indexed",
  3: "RGB",
  4: "CMYK",
  7: "Multichannel",
  8: "Duotone",
  9: "Lab",
};

let canvasEnvInitialized = false;

/**
 * Configures ag-psd's image-data allocator so decoding works cleanly inside
 * Web Workers and Node/Vitest without requiring a DOM document.
 */
export function ensurePsdCanvasEnvironment(): void {
  if (canvasEnvInitialized || typeof document !== "undefined") return;
  initializeCanvas(
    (width, height) => {
      if (typeof OffscreenCanvas !== "undefined") {
        return new OffscreenCanvas(width, height) as unknown as HTMLCanvasElement;
      }
      throw new Error("OffscreenCanvas is unavailable in this environment.");
    },
    (width, height) =>
      ({
        width,
        height,
        data: new Uint8ClampedArray(width * height * 4),
      }) as unknown as ImageData
  );
  canvasEnvInitialized = true;
}

export function colorModeLabel(mode?: ColorMode): string {
  if (mode === undefined) return "Unknown";
  return COLOR_MODE_LABELS[mode] ?? `Mode ${mode}`;
}

function clampByte(value: number): number {
  if (value <= 0) return 0;
  if (value >= 255) return 255;
  return Math.round(value);
}

/**
 * Normalizes ag-psd PixelData (8-bit, 16-bit, or 32-bit float) to 8-bit RGBA.
 */
export function pixelDataToRgba8(pixelData: PixelData): Uint8ClampedArray {
  const { data } = pixelData;
  if (data instanceof Uint8ClampedArray) {
    return data;
  }
  const out = new Uint8ClampedArray(data.length);
  if (data instanceof Float32Array) {
    for (let i = 0; i < data.length; i += 4) {
      out[i] = clampByte(Math.pow(Math.max(0, data[i]), 1 / 2.2) * 255);
      out[i + 1] = clampByte(Math.pow(Math.max(0, data[i + 1]), 1 / 2.2) * 255);
      out[i + 2] = clampByte(Math.pow(Math.max(0, data[i + 2]), 1 / 2.2) * 255);
      out[i + 3] = clampByte(Math.max(0, data[i + 3]) * 255);
    }
    return out;
  }
  const shift = data instanceof Uint16Array ? 8 : 0;
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] >>> shift;
  }
  return out;
}

export function sanitizeLayerFilename(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return cleaned || fallback;
}

function collectLayers(
  children: Layer[] | undefined,
  depth: number,
  parentHidden: boolean,
  parentOpacity: number,
  drawCounter: { value: number },
  uiList: ParsedPsdLayer[],
  rawLayerMap?: Map<string, Layer>
): void {
  if (!children?.length) return;

  // Assign drawOrder bottom-to-top first so compositing matches Photoshop's painter order.
  const entries: { layer: Layer; drawOrder: number; subtree: ParsedPsdLayer[] }[] = [];
  for (const layer of children) {
    const isGroup = Array.isArray(layer.children);
    const hidden = Boolean(layer.hidden);
    const effectiveHidden = hidden || parentHidden;
    const opacity = typeof layer.opacity === "number" ? Math.min(1, Math.max(0, layer.opacity)) : 1;
    const effectiveOpacity = parentOpacity * opacity;
    const drawOrder = drawCounter.value++;
    const id = `layer-${drawOrder}`;

    const subtree: ParsedPsdLayer[] = [];
    if (isGroup) {
      collectLayers(
        layer.children,
        depth + 1,
        effectiveHidden,
        effectiveOpacity,
        drawCounter,
        subtree,
        rawLayerMap
      );
    }

    const imageData =
      !isGroup && layer.imageData && layer.imageData.width > 0 && layer.imageData.height > 0
        ? layer.imageData
        : null;
    const boundsWidth = Math.max(0, (layer.right ?? 0) - (layer.left ?? 0));
    const boundsHeight = Math.max(0, (layer.bottom ?? 0) - (layer.top ?? 0));
    const hasRawChannels = Boolean(
      !isGroup &&
        boundsWidth > 0 &&
        boundsHeight > 0 &&
        layer.rawData?.channels.some((ch) => ch.data && ch.data.byteLength > 0)
    );

    if (hasRawChannels && rawLayerMap) {
      rawLayerMap.set(id, layer);
    }

    entries.push({
      layer,
      drawOrder,
      subtree: [
        {
          id,
          name: layer.name?.trim() || (isGroup ? `Group ${drawOrder + 1}` : `Layer ${drawOrder + 1}`),
          depth,
          drawOrder,
          isGroup,
          hidden,
          effectiveHidden,
          opacity,
          effectiveOpacity,
          blendMode: layer.blendMode ?? "normal",
          left: layer.left ?? 0,
          top: layer.top ?? 0,
          width: imageData ? imageData.width : boundsWidth,
          height: imageData ? imageData.height : boundsHeight,
          hasPixelData: Boolean(imageData || hasRawChannels),
          rgba: imageData ? pixelDataToRgba8(imageData) : null,
        },
        ...subtree,
      ],
    });
  }

  // Reverse sibling order for UI display so top-most layers appear first (Photoshop panel order).
  for (let i = entries.length - 1; i >= 0; i--) {
    uiList.push(...entries[i].subtree);
  }
}

export function parsePsdSession(
  buffer: ArrayBuffer,
  options?: ParsePsdOptions
): { document: ParsedPsdDocument; rawLayers: Map<string, Layer> } {
  if (buffer.byteLength < 26) {
    throw new Error("File is too small to be a valid PSD or PSB document.");
  }

  const mode: PsdParseMode = options?.mode ?? "standard";
  const isHeavy = mode === "heavy";

  ensurePsdCanvasEnvironment();

  const psd = readPsd(buffer, {
    useImageData: true,
    useRawData: isHeavy,
    skipThumbnail: true,
    skipLinkedFilesData: true,
    ...(isHeavy ? { imageResourcesWhitelist: [] } : {}),
  });

  if (!psd.width || !psd.height) {
    throw new Error("PSD document has invalid dimensions.");
  }

  const compositeData = isHeavy ? getCompositeImageData(psd) : psd.imageData;
  if (isHeavy) {
    delete psd.rawCompositeData;
  }

  const compositeRgba =
    compositeData && compositeData.width > 0 && compositeData.height > 0
      ? pixelDataToRgba8(compositeData)
      : null;

  const layers: ParsedPsdLayer[] = [];
  const rawLayers = new Map<string, Layer>();
  collectLayers(
    psd.children,
    0,
    false,
    1,
    { value: 0 },
    layers,
    isHeavy ? rawLayers : undefined
  );

  return {
    document: {
      mode,
      width: psd.width,
      height: psd.height,
      bitsPerChannel: psd.bitsPerChannel ?? 8,
      colorMode: colorModeLabel(psd.colorMode),
      hasComposite: Boolean(compositeRgba),
      compositeRgba,
      layers,
    },
    rawLayers,
  };
}

export function parsePsdBuffer(
  buffer: ArrayBuffer,
  options?: ParsePsdOptions
): ParsedPsdDocument {
  return parsePsdSession(buffer, options).document;
}

export function decodeRawPsdLayer(
  rawLayers: Map<string, Layer>,
  layerId: string
): DecodedLayerPayload {
  const layer = rawLayers.get(layerId);
  if (!layer) {
    throw new Error("Layer raw pixel data is no longer loaded. Please re-open the PSD.");
  }
  ensurePsdCanvasEnvironment();
  const imageData = getLayerImageData(layer);
  if (!imageData || imageData.width <= 0 || imageData.height <= 0) {
    throw new Error("This layer has no raster pixel data to decode.");
  }
  return {
    layerId,
    width: imageData.width,
    height: imageData.height,
    rgba: pixelDataToRgba8(imageData),
  };
}
