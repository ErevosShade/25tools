"use client";

import { useState, useRef, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const SIZES = [
  { size: 16, label: "favicon-16x16.png", desc: "Browser tab" },
  { size: 32, label: "favicon-32x32.png", desc: "Taskbar / retina tab" },
  { size: 180, label: "apple-touch-icon.png", desc: "iOS home screen" },
  { size: 512, label: "android-chrome-512x512.png", desc: "PWA / Android" },
];

interface GeneratedIcon {
  size: number;
  label: string;
  desc: string;
  url: string;
}

const guide = {
  slug: "favicon-generator",
  steps: [
    "Choose a square logo or icon (PNG, SVG, JPG, or WebP).",
    "All 4 standard favicon sizes are generated automatically via Canvas.",
    "Download each size individually for your website or PWA.",
  ],
  benefit: "Make tab and home-screen icons from the same artwork. The small previews help you spot details that disappear when the logo is reduced.",
  questions: [
    ["What shape works best?", "Use a square source with a clear silhouette and some space around its edges."],
    ["Which sizes are generated?", "The outputs are 16, 32, 180 and 512 pixels square."],
    ["What should I use for a browser tab?", "Start with the 16 and 32 pixel PNG files."],
    ["Does it create an ICO file?", "The downloads are individual PNG images."],
    ["Why does the small version look blurry?", "Start with a larger source and simplify very thin lines or small lettering."],
  ],
  related: ["svg-to-png", "svg-optimizer", "image-to-base64", "image-converter", "image-resizer", "image-compressor", "base64-encoder"],
} satisfies ToolGuide;

export default function FaviconGeneratorPage() {
  const [icons, setIcons] = useState<GeneratedIcon[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const generate = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (PNG, JPG, SVG, or WebP).");
      return;
    }
    setError("");
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = async () => {
      const results: GeneratedIcon[] = [];
      for (const item of SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = item.size;
        canvas.height = item.size;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, item.size, item.size);
        const blobUrl = await new Promise<string>((res) =>
          canvas.toBlob((b) => res(b ? URL.createObjectURL(b) : ""), "image/png")
        );
        if (blobUrl) results.push({ ...item, url: blobUrl });
      }
      URL.revokeObjectURL(url);
      setIcons(results);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Could not load image.");
    };
    img.src = url;
  }, []);

  return (
    <ToolPageWrapper
      toolName="Favicon Generator"
      description="Generate 16x16, 32x32, 180x180, and 512x512 PNG favicons from any image or logo."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files[0]) generate(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-8 rounded-[10px] border-2 border-dashed cursor-pointer transition-colors",
            isDragging ? "border-[#0A0A0A] bg-[#F5F5F5]" : "border-[#E5E5E5] hover:border-[#0A0A0A]"
          )}
        >
          <p className="text-[14px] font-[500] text-[#0A0A0A] m-0">
            Drop your logo or icon here, or click to browse
          </p>
          <p className="text-[12px] text-[#6B6B6B] m-0">Recommended: 512×512 or larger square PNG/SVG</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && generate(e.target.files[0])}
          />
        </div>

        {error && <p className="text-[13px] text-red-600 m-0">{error}</p>}

        {icons.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {icons.map((ic) => (
              <div
                key={ic.size}
                className="flex items-center justify-between gap-4 p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[8px] border border-[#E5E5E5] bg-white flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={ic.url}
                      alt={ic.label}
                      style={{ width: Math.min(40, ic.size), height: Math.min(40, ic.size) }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-[500] text-[#0A0A0A]">{ic.size} × {ic.size}</span>
                    <span className="text-[11px] text-[#6B6B6B]">{ic.desc}</span>
                  </div>
                </div>
                <a
                  href={ic.url}
                  download={ic.label}
                  className="h-8 px-3 rounded-[6px] bg-[#0A0A0A] text-white text-[12px] font-[500] inline-flex items-center hover:bg-[#222222] transition-colors"
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
