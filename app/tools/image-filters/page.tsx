"use client";

import { useState, useRef, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const guide = {
  slug: "image-filters",
  steps: [
    "Choose any PNG, JPG, or WebP image.",
    "Adjust the filter sliders to preview changes live.",
    "Click Download Filtered PNG to export the edited image.",
  ],
  benefit: "Preview several adjustments together before committing to an export. This helps you judge brightness and contrast in the same view.",
  questions: [
    ["How do I see the effect of a change?", "Move a slider and watch the live preview."],
    ["Can I combine filters?", "Yes. The current slider values are applied together."],
    ["What if the result looks washed out?", "Return the brightness and contrast controls toward their starting values, then change one at a time."],
    ["What format do I get?", "Download Filtered PNG saves a PNG copy."],
    ["Will this overwrite my photo?", "The download is separate from the source image."],
  ],
  related: ["image-compressor", "image-resizer", "image-cropper", "image-converter", "aspect-ratio-resizer", "aspect-ratio-calculator", "svg-to-png"],
} satisfies ToolGuide;

export default function ImageFiltersPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("image");
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filterCss = `grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px) brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }
    setError("");
    setFileName(file.name.replace(/\.[^/.]+$/, ""));
    setSrcUrl(URL.createObjectURL(file));
  }, []);

  const resetFilters = () => {
    setGrayscale(0);
    setSepia(0);
    setBlur(0);
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
  };

  const handleDownload = () => {
    if (!srcUrl) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}-filtered.png`;
        a.click();
        URL.revokeObjectURL(url);
        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 1800);
      }, "image/png");
    };
    img.src = srcUrl;
  };

  const sliders = [
    { label: "Grayscale", val: grayscale, set: setGrayscale, min: 0, max: 100, unit: "%" },
    { label: "Sepia", val: sepia, set: setSepia, min: 0, max: 100, unit: "%" },
    { label: "Blur", val: blur, set: setBlur, min: 0, max: 20, unit: "px" },
    { label: "Brightness", val: brightness, set: setBrightness, min: 0, max: 200, unit: "%" },
    { label: "Contrast", val: contrast, set: setContrast, min: 0, max: 200, unit: "%" },
    { label: "Saturation", val: saturate, set: setSaturate, min: 0, max: 200, unit: "%" },
  ];

  return (
    <ToolPageWrapper
      toolName="Image Filters"
      description="Apply grayscale, sepia, blur, brightness, contrast, and saturation filters to any image in real time."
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
            {srcUrl ? `Loaded: ${fileName}` : "Drop an image here or click to browse"}
          </p>
          <p className="text-[12px] text-[#6B6B6B] m-0">100% client-side via HTML5 Canvas</p>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sliders.map((s) => (
                <label key={s.label} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[12px] font-[500] text-[#6B6B6B]">
                    <span>{s.label}</span>
                    <span className="font-mono text-[#0A0A0A]">{s.val}{s.unit}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="accent-[#0A0A0A]"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#222222] transition-colors"
              >
                {downloaded ? "Downloaded!" : "Download Filtered PNG"}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 px-4 rounded-[8px] border border-[#E5E5E5] text-[#0A0A0A] text-[13px] font-[500] hover:border-[#0A0A0A] transition-colors"
              >
                Reset Filters
              </button>
            </div>

            <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex justify-center">
              <img
                src={srcUrl}
                alt="Filtered preview"
                style={{ filter: filterCss }}
                className="max-w-full max-h-[380px] object-contain rounded-[6px]"
              />
            </div>
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
