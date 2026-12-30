"use client";

import { useState, useRef, useCallback } from "react";
import { useHomeFile } from "@/components/tools/useHomeFile";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Format = "image/png" | "image/jpeg" | "image/webp";

const guide = {
  slug: "image-converter",
  steps: [
    "Drop or select any image file.",
    "Pick the target format (PNG, JPG, or WebP) and quality.",
    "Click Convert and download your converted image.",
  ],
  benefit: "Make a compatible copy when a site rejects the format you have. Select a destination format and check the result before replacing any assets.",
  questions: [
    ["Which output formats are available?", "Choose PNG, JPG or WebP."],
    ["How can I keep transparency?", "Choose PNG or WebP. A JPG cannot preserve a transparent background."],
    ["When is JPG useful?", "It works well for photographs when transparency is unnecessary."],
    ["Why is there no quality slider for PNG?", "PNG uses lossless compression. The quality setting applies to the other output formats."],
    ["Can I convert an animated GIF?", "The canvas export makes a still image. It does not retain the animation."],
  ],
  related: ["image-compressor", "image-resizer", "image-cropper", "image-filters", "aspect-ratio-resizer", "aspect-ratio-calculator", "svg-to-png"],
} satisfies ToolGuide;

export default function ImageConverterPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("image");
  const [format, setFormat] = useState<Format>("image/webp");
  const [quality, setQuality] = useState(90);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<number>(0);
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
    setFileName(file.name.replace(/\.[^/.]+$/, ""));
    setSrcUrl(URL.createObjectURL(file));
  }, []);

  useHomeFile(([file]) => loadFile(file));

  const handleConvert = () => {
    if (!srcUrl) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (format === "image/jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (resultUrl) URL.revokeObjectURL(resultUrl);
          setResultUrl(URL.createObjectURL(blob));
          setResultSize(blob.size);
        },
        format,
        quality / 100
      );
    };
    img.src = srcUrl;
  };

  const ext = format === "image/png" ? "png" : format === "image/jpeg" ? "jpg" : "webp";

  return (
    <ToolPageWrapper
      toolName="Image Format Converter"
      description="Convert images between PNG, JPG, and WebP formats instantly in your browser."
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
          <p className="text-[12px] text-[#6B6B6B] m-0">PNG, JPG, WebP, GIF, BMP supported</p>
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
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Target Format</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as Format)}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] text-[14px] text-[#0A0A0A] bg-white"
                >
                  <option value="image/webp">WebP (.webp)</option>
                  <option value="image/png">PNG (.png)</option>
                  <option value="image/jpeg">JPG (.jpg)</option>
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
                onClick={handleConvert}
                className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#222222] transition-colors"
              >
                Convert to {ext.toUpperCase()}
              </button>
              {resultUrl && (
                <a
                  href={resultUrl}
                  download={`${fileName}.${ext}`}
                  onClick={() => {
                    setDownloaded(true);
                    setTimeout(() => setDownloaded(false), 1800);
                  }}
                  className="h-10 px-5 rounded-[8px] border border-[#0A0A0A] text-[#0A0A0A] text-[13px] font-[500] inline-flex items-center hover:bg-[#F5F5F5] transition-colors"
                >
                  {downloaded ? "Downloaded!" : `Download .${ext} (${(resultSize / 1024).toFixed(1)} KB)`}
                </a>
              )}
            </div>

            {resultUrl && (
              <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex flex-col gap-2">
                <span className="text-[12px] font-[500] text-[#6B6B6B]">Converted Preview</span>
                <img src={resultUrl} alt="Converted preview" className="max-w-full max-h-[360px] object-contain rounded-[6px]" />
              </div>
            )}
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
