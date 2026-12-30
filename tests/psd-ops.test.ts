import { describe, expect, it } from "vitest";
import { writePsdUint8Array, type Psd } from "ag-psd";
import {
  decodeRawPsdLayer,
  ensurePsdCanvasEnvironment,
  parsePsdBuffer,
  parsePsdSession,
  pixelDataToRgba8,
  sanitizeLayerFilename,
} from "@/lib/psdOps";

function makeSolidImageData(width: number, height: number, r: number, g: number, b: number, a = 255) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  }
  return { width, height, data };
}

describe("psdOps", () => {
  it("parses a multi-layer PSD binary with groups, visibility, and composite data", () => {
    ensurePsdCanvasEnvironment();

    const psdInput: Psd = {
      width: 4,
      height: 4,
      imageData: makeSolidImageData(4, 4, 200, 100, 50, 255),
      children: [
        {
          name: "Background",
          left: 0,
          top: 0,
          right: 4,
          bottom: 4,
          imageData: makeSolidImageData(4, 4, 255, 255, 255, 255),
        },
        {
          name: "Hidden Group",
          hidden: true,
          opacity: 0.5,
          children: [
            {
              name: "Badge",
              left: 1,
              top: 1,
              right: 3,
              bottom: 3,
              opacity: 0.5,
              imageData: makeSolidImageData(2, 2, 10, 20, 30, 255),
            },
          ],
        },
        {
          name: "Foreground",
          left: 0,
          top: 0,
          right: 2,
          bottom: 2,
          imageData: makeSolidImageData(2, 2, 0, 128, 255, 255),
        },
      ],
    };

    const bytes = writePsdUint8Array(psdInput);
    const buffer = Uint8Array.from(bytes).buffer;
    const parsed = parsePsdBuffer(buffer);

    expect(parsed.width).toBe(4);
    expect(parsed.height).toBe(4);
    expect(parsed.colorMode).toBe("RGB");
    expect(parsed.hasComposite).toBe(true);
    expect(parsed.compositeRgba?.[0]).toBe(200);
    expect(parsed.compositeRgba?.[1]).toBe(100);
    expect(parsed.compositeRgba?.[2]).toBe(50);

    // Top-most layer appears first in UI order while drawOrder increases bottom-to-top.
    expect(parsed.layers.map((l) => l.name)).toEqual([
      "Foreground",
      "Hidden Group",
      "Badge",
      "Background",
    ]);
    expect(parsed.layers[0].drawOrder).toBeGreaterThan(parsed.layers[3].drawOrder);

    const badge = parsed.layers.find((l) => l.name === "Badge")!;
    expect(badge.depth).toBe(1);
    expect(badge.effectiveHidden).toBe(true);
    expect(badge.width).toBe(2);
    expect(badge.height).toBe(2);
    expect(badge.rgba?.[0]).toBe(10);
    expect(badge.rgba?.[1]).toBe(20);
    expect(badge.rgba?.[2]).toBe(30);

    const heavySession = parsePsdSession(buffer, { mode: "heavy" });
    expect(heavySession.document.mode).toBe("heavy");
    expect(heavySession.document.hasComposite).toBe(true);
    expect(heavySession.document.compositeRgba?.[0]).toBe(200);
    expect(heavySession.document.layers).toHaveLength(4);
    expect(heavySession.document.layers.every((l) => l.rgba === null)).toBe(true);

    const heavyBadge = heavySession.document.layers.find((l) => l.name === "Badge")!;
    expect(heavyBadge.hasPixelData).toBe(true);
    const decodedBadge = decodeRawPsdLayer(heavySession.rawLayers, heavyBadge.id);
    expect(decodedBadge.width).toBe(2);
    expect(decodedBadge.height).toBe(2);
    expect(decodedBadge.rgba[0]).toBe(10);
    expect(decodedBadge.rgba[1]).toBe(20);
    expect(decodedBadge.rgba[2]).toBe(30);
  });

  it("normalizes 16-bit and 32-bit float pixel data to 8-bit RGBA", () => {
    const rgba16 = pixelDataToRgba8({
      width: 1,
      height: 1,
      data: new Uint16Array([65535, 32768, 0, 65535]),
    });
    expect(Array.from(rgba16)).toEqual([255, 128, 0, 255]);

    const rgba32 = pixelDataToRgba8({
      width: 1,
      height: 1,
      data: new Float32Array([1, 0, 0.5, 0.5]),
    });
    expect(rgba32[0]).toBe(255);
    expect(rgba32[1]).toBe(0);
    expect(rgba32[2]).toBeGreaterThan(180);
    expect(rgba32[3]).toBe(128);
  });

  it("sanitizes layer filenames and rejects invalid buffers", () => {
    expect(sanitizeLayerFilename("Hero / Banner: v2*", "layer-1")).toBe("Hero-Banner-v2");
    expect(sanitizeLayerFilename("   ", "layer-1")).toBe("layer-1");
    expect(() => parsePsdBuffer(new ArrayBuffer(8))).toThrow(/too small/i);
    expect(() => parsePsdBuffer(new Uint8Array(64).buffer)).toThrow();
  });
});
