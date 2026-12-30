"use client";

import { useState, useEffect, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Download } from "lucide-react";

const guide = {
  slug: "placeholder-image-generator",
  steps: [
    "Set the width and height in pixels for the space you need to fill.",
    "Choose the background and text colors. Enter a label or leave it blank to show dimensions.",
    "Review the preview and choose Download PNG.",
  ],
  benefit: "Create an exact-size stand-in for an unfinished asset. A labeled PNG makes it clear which image belongs in each slot of a mockup.",
  questions: [
    ["What dimensions can I enter?", "Set width and height between 10 and 4000 pixels each."],
    ["How do I show the dimensions on the image?", "Leave the custom text empty to use the default size label."],
    ["Can I choose both colors?", "Set a background color and a separate text color."],
    ["What format is the download?", "The generator exports a PNG image."],
    ["Does it give me a hosted URL?", "It creates a local file. Add it to your project to reference it from a page."],
  ],
  related: ["aspect-ratio-calculator", "aspect-ratio-resizer", "image-resizer", "image-cropper", "px-to-rem-converter", "image-compressor"],
} satisfies ToolGuide;

export default function PlaceholderImageGeneratorPage() {
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(450);
  const [bgColor, setBgColor] = useState("#E2E8F0");
  const [textColor, setTextColor] = useState("#475569");
  const [customText, setCustomText] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const label = customText.trim() || `${width} × ${height}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const safeW = Math.max(10, Math.min(4000, width));
    const safeH = Math.max(10, Math.min(4000, height));
    canvas.width = safeW;
    canvas.height = safeH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, safeW, safeH);

    const fontSize = Math.max(12, Math.min(safeW, safeH) * 0.12);
    ctx.fillStyle = textColor;
    ctx.font = `600 ${Math.round(fontSize)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, safeW / 2, safeH / 2, safeW * 0.9);
  }, [width, height, bgColor, textColor, label]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `placeholder-${width}x${height}.png`;
    a.click();
  };

  return (
    <ToolPageWrapper
      toolName="Custom Placeholder Image Generator"
      description="Generate custom-sized placeholder PNG images with custom colors and text using HTML5 Canvas."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 rounded-xl border bg-card">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Width (px)</span>
            <input
              type="number"
              min={10}
              max={4000}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value) || 100)}
              className="w-full rounded-lg border bg-background px-3 py-1.5 font-mono text-sm"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Height (px)</span>
            <input
              type="number"
              min={10}
              max={4000}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value) || 100)}
              className="w-full rounded-lg border bg-background px-3 py-1.5 font-mono text-sm"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Background</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-9 h-8 rounded border cursor-pointer bg-transparent"
              />
              <span className="font-mono text-xs">{bgColor}</span>
            </div>
          </label>

          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Text Color</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-9 h-8 rounded border cursor-pointer bg-transparent"
              />
              <span className="font-mono text-xs">{textColor}</span>
            </div>
          </label>

          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Custom Text</span>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={`${width} × ${height}`}
              className="w-full rounded-lg border bg-background px-3 py-1.5 text-sm"
            />
          </label>
        </div>

        {/* Preview & Download */}
        <div className="rounded-xl border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Preview ({width} × {height} px)
            </span>
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
          </div>
          <div className="flex justify-center overflow-auto max-h-[460px] rounded-lg border bg-muted/20 p-4">
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto rounded shadow-sm"
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
