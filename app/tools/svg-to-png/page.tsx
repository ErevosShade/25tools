"use client";

import { useState, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

const guide = {
  slug: "svg-to-png",
  steps: [
    "Paste SVG code or choose an .svg file.",
    "Choose a resolution scale (1x, 2x, 3x, or 4x).",
    "Click Convert to PNG and download the rasterized image.",
  ],
  benefit: "Create a fixed-size copy of a vector graphic for software that only accepts raster images. Set the scale before exporting to avoid enlarging a small PNG later.",
  questions: [
    ["Can I paste the SVG source?", "Yes. Paste the markup or select an SVG file."],
    ["How do I make a double-resolution icon?", "Choose 2x. A 32-pixel-wide source becomes 64 pixels wide."],
    ["Can I still edit the paths in the PNG?", "The PNG contains pixels. Keep the original SVG for vector edits."],
    ["Why is the result missing a font or image?", "The SVG may depend on assets outside the file. Try a self-contained version."],
    ["Which scale should I use?", "Pick the smallest scale that gives enough pixels for the final display size."],
  ],
  related: ["svg-optimizer", "favicon-generator", "image-to-base64", "image-converter", "image-resizer", "image-compressor", "base64-encoder"],
} satisfies ToolGuide;

export default function SvgToPngPage() {
  const [svgCode, setSvgCode] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">\n  <rect width="256" height="256" rx="48" fill="#0A0A0A"/>\n  <circle cx="128" cy="128" r="64" fill="#FFFFFF"/>\n</svg>`
  );
  const [scale, setScale] = useState(2);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setSvgCode(reader.result);
    };
    reader.readAsText(file);
  };

  const handleConvert = () => {
    setError("");
    if (!svgCode.trim().includes("<svg")) {
      setError("Please provide valid SVG markup.");
      return;
    }
    const blob = new Blob([svgCode], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new window.Image();
    img.onload = () => {
      const w = (img.naturalWidth || 512) * scale;
      const h = (img.naturalHeight || 512) * scale;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(URL.createObjectURL(pngBlob));
        setDims({ w, h });
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Could not render SVG. Check that your SVG has valid syntax.");
    };
    img.src = url;
  };

  return (
    <ToolPageWrapper
      toolName="SVG to PNG Converter"
      description="Convert SVG vector graphics or markup to crisp high-resolution PNG images in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="h-9 px-4 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
          >
            Upload .svg file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".svg,image/svg+xml"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          <div className="flex items-center gap-2">
            <span className="text-[12px] font-[500] text-[#6B6B6B]">Scale:</span>
            {[1, 2, 3, 4].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={`h-8 px-3 rounded-[6px] border text-[12px] font-[500] ${
                  scale === s
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E5E5E5]"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="svg-markup" className="text-[12px] font-[500] text-[#6B6B6B]">
              SVG Markup
            </label>
            <textarea
              id="svg-markup"
              value={svgCode}
              onChange={(e) => setSvgCode(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] font-mono text-[12px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
              placeholder="Paste your <svg>...</svg> code here"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-[500] text-[#6B6B6B]">Live SVG Preview</span>
            <div className="flex-1 min-h-[200px] p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex items-center justify-center overflow-hidden">
              {svgCode.trim().includes("<svg") ? (
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(svgCode)}`}
                  alt="Live SVG preview"
                  className="max-w-full max-h-[200px] object-contain"
                />
              ) : (
                <span className="text-[12px] text-[#6B6B6B]">Enter valid SVG markup to preview</span>
              )}
            </div>
          </div>
        </div>

        {error && <p className="text-[13px] text-red-600 m-0">{error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleConvert}
            className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#222222] transition-colors"
          >
            Convert to PNG
          </button>
          {resultUrl && dims && (
            <a
              href={resultUrl}
              download={`converted-${dims.w}x${dims.h}.png`}
              className="h-10 px-5 rounded-[8px] border border-[#0A0A0A] text-[#0A0A0A] text-[13px] font-[500] inline-flex items-center hover:bg-[#F5F5F5] transition-colors"
            >
              Download PNG ({dims.w} × {dims.h})
            </a>
          )}
        </div>

        {resultUrl && (
          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex justify-center">
            <img src={resultUrl} alt="PNG preview" className="max-w-full max-h-[320px] object-contain" />
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
