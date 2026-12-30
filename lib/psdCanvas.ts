import type { ParsedPsdDocument, ParsedPsdLayer } from "@/lib/psdOps";

export type OutputFormat = "image/png" | "image/jpeg" | "image/webp";

export const OUTPUT_FORMATS: Record<
  OutputFormat,
  { ext: "png" | "jpg" | "webp"; label: string; supportsTransparency: boolean }
> = {
  "image/png": { ext: "png", label: "PNG (.png)", supportsTransparency: true },
  "image/jpeg": { ext: "jpg", label: "JPG (.jpg)", supportsTransparency: false },
  "image/webp": { ext: "webp", label: "WebP (.webp)", supportsTransparency: true },
};

const CANVAS_BLEND_MODES: Record<string, GlobalCompositeOperation> = {
  normal: "source-over",
  multiply: "multiply",
  screen: "screen",
  overlay: "overlay",
  darken: "darken",
  lighten: "lighten",
  "color dodge": "color-dodge",
  "color burn": "color-burn",
  "hard light": "hard-light",
  "soft light": "soft-light",
  difference: "difference",
  exclusion: "exclusion",
  hue: "hue",
  saturation: "saturation",
  color: "color",
  luminosity: "luminosity",
};

export function getScaledDimensions(
  width: number,
  height: number,
  maxDimension?: number
): { width: number; height: number; scale: number } {
  if (!maxDimension || maxDimension <= 0 || Math.max(width, height) <= maxDimension) {
    return { width, height, scale: 1 };
  }
  const scale = maxDimension / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
}

export function rgbaToCanvas(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }
  const imageData = ctx.createImageData(width, height);
  imageData.data.set(rgba);
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Downscales RGBA buffers using createImageBitmap when possible so mobile
 * browsers do not have to allocate a full-resolution GPU canvas first.
 */
export async function rgbaToScaledCanvas(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  maxDimension?: number
): Promise<HTMLCanvasElement> {
  const target = getScaledDimensions(width, height, maxDimension);
  if (target.scale === 1) {
    return rgbaToCanvas(rgba, width, height);
  }

  if (typeof createImageBitmap === "function" && typeof ImageData === "function") {
    try {
      const clamped = new Uint8ClampedArray(rgba);
      const imgData = new ImageData(clamped, width, height);
      const bitmap = await createImageBitmap(imgData, {
        resizeWidth: target.width,
        resizeHeight: target.height,
        resizeQuality: "high",
      });
      const canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();
        return canvas;
      }
      bitmap.close();
    } catch {
      // Fall back to standard canvas resizing if resize options are unsupported.
    }
  }

  const full = rgbaToCanvas(rgba, width, height);
  const scaled = document.createElement("canvas");
  scaled.width = target.width;
  scaled.height = target.height;
  const ctx = scaled.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(full, 0, 0, target.width, target.height);
  full.width = 0;
  full.height = 0;
  return scaled;
}

export async function renderLayerCanvasAsync(
  layer: ParsedPsdLayer,
  docWidth: number,
  docHeight: number,
  fullCanvas: boolean,
  maxDimension?: number
): Promise<HTMLCanvasElement | null> {
  if (!layer.rgba || layer.width <= 0 || layer.height <= 0) {
    return null;
  }

  if (!fullCanvas) {
    return rgbaToScaledCanvas(layer.rgba, layer.width, layer.height, maxDimension);
  }

  const target = getScaledDimensions(docWidth, docHeight, maxDimension);
  const layerMaxDim = Math.max(
    1,
    Math.round(Math.max(layer.width, layer.height) * target.scale)
  );
  const layerCanvas = await rgbaToScaledCanvas(
    layer.rgba,
    layer.width,
    layer.height,
    target.scale < 1 ? layerMaxDim : undefined
  );

  const framed = document.createElement("canvas");
  framed.width = target.width;
  framed.height = target.height;
  const ctx = framed.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    layerCanvas,
    Math.round(layer.left * target.scale),
    Math.round(layer.top * target.scale),
    Math.max(1, Math.round(layer.width * target.scale)),
    Math.max(1, Math.round(layer.height * target.scale))
  );
  layerCanvas.width = 0;
  layerCanvas.height = 0;
  return framed;
}

export async function renderCompositeCanvasAsync(
  doc: ParsedPsdDocument,
  visibilityOverrides: Record<string, boolean>,
  forceLayerStack: boolean,
  maxDimension?: number
): Promise<HTMLCanvasElement> {
  if (!forceLayerStack && doc.compositeRgba) {
    return rgbaToScaledCanvas(doc.compositeRgba, doc.width, doc.height, maxDimension);
  }

  const target = getScaledDimensions(doc.width, doc.height, maxDimension);
  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  const ordered = doc.layers
    .filter((layer) => !layer.isGroup && layer.rgba && layer.width > 0 && layer.height > 0)
    .slice()
    .sort((a, b) => a.drawOrder - b.drawOrder);

  for (const layer of ordered) {
    const isHidden =
      layer.id in visibilityOverrides ? visibilityOverrides[layer.id] : layer.effectiveHidden;
    if (isHidden || !layer.rgba) continue;

    const layerMaxDim = Math.max(
      1,
      Math.round(Math.max(layer.width, layer.height) * target.scale)
    );
    const layerCanvas = await rgbaToScaledCanvas(
      layer.rgba,
      layer.width,
      layer.height,
      target.scale < 1 ? layerMaxDim : undefined
    );
    ctx.save();
    ctx.globalAlpha = layer.effectiveOpacity;
    ctx.globalCompositeOperation = CANVAS_BLEND_MODES[layer.blendMode] ?? "source-over";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      layerCanvas,
      Math.round(layer.left * target.scale),
      Math.round(layer.top * target.scale),
      Math.max(1, Math.round(layer.width * target.scale)),
      Math.max(1, Math.round(layer.height * target.scale))
    );
    ctx.restore();
    layerCanvas.width = 0;
    layerCanvas.height = 0;
  }

  return canvas;
}

export function canvasToBlob(
  source: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
  backgroundColor: string
): Promise<Blob> {
  let target = source;
  let createdTemp = false;
  if (format === "image/jpeg") {
    target = document.createElement("canvas");
    target.width = source.width;
    target.height = source.height;
    const ctx = target.getContext("2d");
    if (!ctx) {
      return Promise.reject(new Error("Could not initialize 2D canvas context."));
    }
    ctx.fillStyle = backgroundColor || "#FFFFFF";
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.drawImage(source, 0, 0);
    createdTemp = true;
  }

  return new Promise((resolve, reject) => {
    target.toBlob(
      (blob) => {
        if (createdTemp) {
          target.width = 0;
          target.height = 0;
        }
        if (blob) {
          resolve(blob);
        } else {
          reject(
            new Error(
              "Failed to encode image. On mobile devices, try choosing a smaller Max Export Size (e.g. 2048px)."
            )
          );
        }
      },
      format,
      format === "image/png" ? undefined : quality / 100
    );
  });
}

export async function createThumbnailUrl(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  maxDim = 88
): Promise<string | null> {
  if (width <= 0 || height <= 0) return null;
  const thumb = await rgbaToScaledCanvas(rgba, width, height, maxDim);
  try {
    const blob = await canvasToBlob(thumb, "image/png", 92, "#FFFFFF");
    return URL.createObjectURL(blob);
  } finally {
    thumb.width = 0;
    thumb.height = 0;
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
