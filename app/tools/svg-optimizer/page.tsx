"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, Download } from "lucide-react";

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Vector Editor -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <metadata>Sample icon metadata</metadata>
  <circle cx="60.0000" cy="60.0000" r="48.5000" fill="#3b82f6" />
  <path d="M 40.000 60.000 L 55.000 75.000 L 82.000 45.000" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
</svg>`;

const guide = {
  slug: "svg-optimizer",
  steps: [
    "Replace the example with your SVG markup.",
    "Choose whether to strip comments and metadata or round decimal coordinates.",
    "Compare the byte counts and appearance, then copy or download the optimized SVG.",
  ],
  benefit: "Remove unnecessary markup from a small SVG and compare the byte counts. Individual switches let you keep comments or precision that matter to your artwork.",
  questions: [
    ["What do I paste into the editor?", "Provide SVG source markup, including the outer SVG element."],
    ["Can I keep the metadata?", "Turn off metadata removal before copying the result."],
    ["What can rounding decimals change?", "Small coordinate changes can affect fine lines and curves. Compare the rendered image before using it."],
    ["Will the result still be a vector?", "Yes. The output is SVG markup, so paths remain editable."],
    ["Can I use this as a security filter?", "No. Optimization reduces markup. Only render content from a source you trust."],
  ],
  related: ["svg-to-png", "favicon-generator", "image-to-base64", "image-converter", "image-resizer", "image-compressor", "base64-encoder"],
} satisfies ToolGuide;

export default function SvgOptimizerPage() {
  const [input, setInput] = useState(SAMPLE_SVG);
  const [removeComments, setRemoveComments] = useState(true);
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [roundDecimals, setRoundDecimals] = useState(true);
  const [copied, setCopied] = useState(false);

  const optimized = useMemo(() => {
    let out = input.trim();
    if (!out) return "";

    out = out.replace(/<\?xml[\s\S]*?\?>/gi, "");
    if (removeComments) {
      out = out.replace(/<!--[\s\S]*?-->/g, "");
    }
    if (removeMetadata) {
      out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
      out = out.replace(/\s+(?:xmlns:)?(?:inkscape|sodipodi|sketch):[a-zA-Z0-9_-]+="[^"]*"/g, "");
    }
    if (roundDecimals) {
      out = out.replace(/(\d+\.\d{3,})/g, (m) => parseFloat(m).toFixed(2).replace(/\.?0+$/, ""));
    }
    out = out.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
    return out;
  }, [input, removeComments, removeMetadata, roundDecimals]);

  const origBytes = new Blob([input]).size;
  const optBytes = new Blob([optimized]).size;
  const savedPct = origBytes > 0 ? Math.max(0, Math.round(((origBytes - optBytes) / origBytes) * 100)) : 0;

  const copyOutput = () => {
    navigator.clipboard.writeText(optimized);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadSvg = () => {
    const blob = new Blob([optimized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageWrapper
      toolName="SVG Cleaner & Minifier"
      description="Clean, minify, and optimize SVG markup in your browser by stripping metadata, comments, and redundant whitespace."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Options & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-card">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={removeComments}
                onChange={(e) => setRemoveComments(e.target.checked)}
              />
              Remove comments & XML header
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={removeMetadata}
                onChange={(e) => setRemoveMetadata(e.target.checked)}
              />
              Remove metadata & editor tags
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={roundDecimals}
                onChange={(e) => setRoundDecimals(e.target.checked)}
              />
              Round decimals (2 places)
            </label>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-muted-foreground">
              {origBytes} B → <strong className="text-foreground">{optBytes} B</strong>{" "}
              <span className="text-green-600 font-semibold">(-{savedPct}%)</span>
            </span>
          </div>
        </div>

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Original SVG</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              className="w-full rounded-xl border bg-background p-4 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Paste your SVG code here..."
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Minified SVG</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyOutput}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={downloadSvg}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={optimized}
              rows={12}
              className="w-full rounded-xl border bg-muted/30 p-4 font-mono text-xs leading-relaxed focus:outline-none"
            />
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Live Optimized Preview</span>
          <div className="min-h-[160px] rounded-xl border bg-card p-6 flex items-center justify-center">
            {optimized.includes("<svg") ? (
              <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(optimized)}`}
                alt="Optimized SVG preview"
                className="max-w-full max-h-[180px] object-contain"
              />
            ) : (
              <span className="text-xs text-muted-foreground">Enter valid SVG markup to preview</span>
            )}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
