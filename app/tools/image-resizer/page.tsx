"use client";

import { useState, useRef, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { useHomeFile } from "@/components/tools/useHomeFile";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "50%", scale: 0.5 },
  { label: "75%", scale: 0.75 },
  { label: "100 KB", targetKb: 100 },
  { label: "200 KB", targetKb: 200 },
  { label: "500 KB", targetKb: 500 },
  { label: "Square 1000", w: 1000, h: 1000 },
];

const guide = {
  slug: "image-resizer",
  steps: [
    "Drop or select any JPG, PNG, or WebP image.",
    "Enter target width and height (with aspect ratio lock) or pick a preset.",
    "Click Resize Image and download the result.",
  ],
  benefit: "Prepare an image for a form with exact pixel dimensions. The aspect lock calculates the other side so a photo keeps its proportions.",
  questions: [
    ["How do I avoid stretching?", "Keep the aspect ratio locked and edit one dimension at a time."],
    ["Can I resize by half?", "Choose the 50% preset to halve both dimensions."],
    ["Which file types work?", "Start with a PNG, JPG or WebP image."],
    ["Will enlarging recover missing detail?", "The image gains pixels but cannot recover detail missing from the original."],
    ["What if the required shape is different?", "Crop to the target ratio first, then resize the cropped image to the final dimensions."],
  ],
  related: ["image-compressor", "image-cropper", "image-converter", "image-filters", "aspect-ratio-resizer", "aspect-ratio-calculator", "svg-to-png"],
} satisfies ToolGuide;

export default function ImageResizerPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("image.png");
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [quality, setQuality] = useState(92);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }
    setError("");
    setResultUrl(null);
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setSrcUrl(url);
    };
    img.onerror = () => setError("Could not read image.");
    img.src = url;
  }, []);

  useHomeFile(([file]) => loadFile(file));

  const handleWidthChange = (val: number) => {
    const w = Math.max(1, val || 1);
    setWidth(w);
    if (lockAspect && origW > 0) {
      setHeight(Math.max(1, Math.round((w / origW) * origH)));
    }
  };

  const handleHeightChange = (val: number) => {
    const h = Math.max(1, val || 1);
    setHeight(h);
    if (lockAspect && origH > 0) {
      setWidth(Math.max(1, Math.round((h / origH) * origW)));
    }
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setActivePreset(p.label);
    if ("targetKb" in p && p.targetKb) {
      const targetFormat = format === "image/png" ? "image/jpeg" : format;
      if (format === "image/png") setFormat("image/jpeg");
      handleResizeToSize(p.targetKb, targetFormat);
      return;
    }
    if ("scale" in p && p.scale) {
      setWidth(Math.max(1, Math.round(origW * p.scale)));
      setHeight(Math.max(1, Math.round(origH * p.scale)));
    } else if ("w" in p && p.w && p.h) {
      setWidth(p.w);
      setHeight(p.h);
    }
  };

  const handleResizeToSize = (targetKb: number, outFormat: "image/jpeg" | "image/webp" | "image/png") => {
    if (!srcUrl || width <= 0 || height <= 0) return;
    setIsProcessing(true);
    const img = new window.Image();
    img.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setIsProcessing(false); return; }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      const targetBytes = targetKb * 1024;
      let low = 0.1;
      let high = 0.95;
      let bestBlob: Blob | null = null;

      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, outFormat, mid)
        );
        if (!blob) break;
        if (blob.size <= targetBytes) {
          bestBlob = blob;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (!bestBlob) {
        bestBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, outFormat, 0.1)
        );
      }
      setIsProcessing(false);
      if (!bestBlob) return;
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(bestBlob));
    };
    img.src = srcUrl;
  };

  const handleResize = () => {
    if (!srcUrl || width <= 0 || height <= 0) return;
    setIsProcessing(true);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setIsProcessing(false); return; }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          setIsProcessing(false);
          if (!blob) return;
          if (resultUrl) URL.revokeObjectURL(resultUrl);
          setResultUrl(URL.createObjectURL(blob));
        },
        format,
        quality / 100
      );
    };
    img.src = srcUrl;
  };

  const ext = format === "image/png" ? "png" : format === "image/jpeg" ? "jpg" : "webp";
  const baseName = fileName.replace(/\.[^/.]+$/, "");

  return (
    <ToolPageWrapper
      toolName="Image Resizer"
      description="Resize images to exact pixel dimensions with optional aspect ratio lock — 100% in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-8 rounded-[10px] border-2 border-dashed cursor-pointer transition-colors",
            isDragging ? "border-[#0A0A0A] bg-[#F5F5F5]" : "border-[#E5E5E5] hover:border-[#0A0A0A]"
          )}
        >
          <p className="text-[14px] font-[500] text-[#0A0A0A] m-0">
            {srcUrl ? `Loaded: ${fileName} (${origW} × ${origH})` : "Drop an image here or click to browse"}
          </p>
          <p className="text-[12px] text-[#6B6B6B] m-0">PNG, JPG, WebP supported</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
          />
        </div>

        {error && <p className="text-[13px] text-red-600 m-0">{error}</p>}

        {srcUrl && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={cn(
                    "h-8 px-3 rounded-[6px] border text-[12px] font-[500] transition-all inline-flex items-center gap-1.5",
                    activePreset === p.label
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "border-[#E5E5E5] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]"
                  )}
                >
                  {isProcessing && activePreset === p.label && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Width (px)</span>
                <input
                  type="number"
                  min={1}
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Height (px)</span>
                <input
                  type="number"
                  min={1}
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </label>

              <label className="flex items-center gap-2 h-10 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="w-4 h-4 accent-[#0A0A0A]"
                />
                <span className="text-[13px] text-[#0A0A0A]">Lock aspect ratio</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Output Format</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as typeof format)}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A] bg-white focus:outline-none focus:border-[#0A0A0A]"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </label>

              {format !== "image/png" && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-[500] text-[#6B6B6B]">Quality ({quality}%)</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="h-10 accent-[#0A0A0A]"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleResize}
                className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#222222] transition-colors"
              >
                Resize Image
              </button>

              {resultUrl && (
                <a
                  href={resultUrl}
                  download={`${baseName}-${width}x${height}.${ext}`}
                  onClick={() => {
                    setDownloaded(true);
                    setTimeout(() => setDownloaded(false), 1800);
                  }}
                  className="h-10 px-5 rounded-[8px] border border-[#0A0A0A] text-[#0A0A0A] text-[13px] font-[500] inline-flex items-center hover:bg-[#F5F5F5] transition-colors"
                >
                  {downloaded ? "Downloaded!" : `Download (${width} × ${height})`}
                </a>
              )}
            </div>

            {resultUrl && (
              <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex flex-col gap-2">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Preview</span>
                <img src={resultUrl} alt="Resized preview" className="max-w-full max-h-[360px] object-contain rounded-[6px]" />
              </div>
            )}
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
