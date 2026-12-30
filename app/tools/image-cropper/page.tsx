"use client";

import { useState, useRef, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const RATIOS = [
  { label: "Free", value: null },
  { label: "1:1", value: 1 },
  { label: "16:9", value: 16 / 9 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:2", value: 3 / 2 },
  { label: "9:16", value: 9 / 16 },
];

const guide = {
  slug: "image-cropper",
  steps: [
    "Choose any JPG, PNG, or WebP image.",
    "Choose a preset aspect ratio or set custom X, Y, Width, and Height values.",
    "Click Crop Image and download the cropped PNG.",
  ],
  benefit: "Set an exact crop in pixels when a freehand selection would be hard to repeat. Presets help frame a profile photo or banner.",
  questions: [
    ["What do X and Y mean?", "They locate the crop’s upper-left corner relative to the source image."],
    ["How do I make a square crop?", "Choose the square ratio or enter equal width and height."],
    ["Why is part of the subject missing?", "Adjust the starting coordinates and size so the desired area fits inside the image."],
    ["What format is the result?", "The cropped image downloads as a PNG."],
    ["How is cropping different from resizing?", "Cropping keeps a chosen region. Resizing scales an image to different dimensions."],
  ],
  related: ["image-compressor", "image-resizer", "image-converter", "image-filters", "aspect-ratio-resizer", "aspect-ratio-calculator", "svg-to-png"],
} satisfies ToolGuide;

export default function ImageCropperPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("image.png");
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [ratio, setRatio] = useState<number | null>(null);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(0);
  const [cropH, setCropH] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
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
      setCropX(0);
      setCropY(0);
      setCropW(img.naturalWidth);
      setCropH(img.naturalHeight);
      setRatio(null);
      setSrcUrl(url);
    };
    img.onerror = () => setError("Could not read image.");
    img.src = url;
  }, []);

  const applyRatio = (r: number | null) => {
    setRatio(r);
    if (!r || origW === 0 || origH === 0) return;
    let w = origW;
    let h = Math.round(w / r);
    if (h > origH) {
      h = origH;
      w = Math.round(h * r);
    }
    setCropW(w);
    setCropH(h);
    setCropX(Math.round((origW - w) / 2));
    setCropY(Math.round((origH - h) / 2));
  };

  const handleCrop = () => {
    if (!srcUrl || cropW <= 0 || cropH <= 0) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = cropW;
      canvas.height = cropH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      canvas.toBlob((blob) => {
        if (!blob) return;
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(URL.createObjectURL(blob));
      }, "image/png");
    };
    img.src = srcUrl;
  };

  const baseName = fileName.replace(/\.[^/.]+$/, "");

  return (
    <ToolPageWrapper
      toolName="Image Cropper"
      description="Crop images to exact coordinates or preset aspect ratios (1:1, 16:9, 4:3, 9:16) in your browser."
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
              {RATIOS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => applyRatio(r.value)}
                  className={cn(
                    "h-8 px-3 rounded-[6px] border text-[12px] font-[500] transition-colors",
                    ratio === r.value
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">X (px)</span>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, origW - 1)}
                  value={cropX}
                  onChange={(e) => setCropX(Math.max(0, Math.min(origW - 1, Number(e.target.value) || 0)))}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Y (px)</span>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, origH - 1)}
                  value={cropY}
                  onChange={(e) => setCropY(Math.max(0, Math.min(origH - 1, Number(e.target.value) || 0)))}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Width (px)</span>
                <input
                  type="number"
                  min={1}
                  max={origW - cropX}
                  value={cropW}
                  onChange={(e) => {
                    const w = Math.max(1, Math.min(origW - cropX, Number(e.target.value) || 1));
                    setCropW(w);
                    if (ratio) setCropH(Math.max(1, Math.min(origH - cropY, Math.round(w / ratio))));
                  }}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Height (px)</span>
                <input
                  type="number"
                  min={1}
                  max={origH - cropY}
                  value={cropH}
                  onChange={(e) => {
                    const h = Math.max(1, Math.min(origH - cropY, Number(e.target.value) || 1));
                    setCropH(h);
                    if (ratio) setCropW(Math.max(1, Math.min(origW - cropX, Math.round(h * ratio))));
                  }}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCrop}
                className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#222222] transition-colors"
              >
                Crop Image
              </button>
              {resultUrl && (
                <a
                  href={resultUrl}
                  download={`${baseName}-cropped-${cropW}x${cropH}.png`}
                  onClick={() => {
                    setDownloaded(true);
                    setTimeout(() => setDownloaded(false), 1800);
                  }}
                  className="h-10 px-5 rounded-[8px] border border-[#0A0A0A] text-[#0A0A0A] text-[13px] font-[500] inline-flex items-center hover:bg-[#F5F5F5] transition-colors"
                >
                  {downloaded ? "Downloaded!" : `Download Cropped (${cropW} × ${cropH})`}
                </a>
              )}
            </div>

            {resultUrl && (
              <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex flex-col gap-2">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Cropped Preview</span>
                <img src={resultUrl} alt="Cropped preview" className="max-w-full max-h-[360px] object-contain rounded-[6px]" />
              </div>
            )}
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
