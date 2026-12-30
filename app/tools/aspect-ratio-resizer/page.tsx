"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, Search } from "lucide-react";

interface SocialPreset {
  platform: string;
  format: string;
  width: number;
  height: number;
  ratio: string;
}

const PRESETS: SocialPreset[] = [
  { platform: "Instagram", format: "Square Post", width: 1080, height: 1080, ratio: "1:1" },
  { platform: "Instagram", format: "Portrait Post", width: 1080, height: 1350, ratio: "4:5" },
  { platform: "Instagram", format: "Story / Reel", width: 1080, height: 1920, ratio: "9:16" },
  { platform: "YouTube", format: "Thumbnail / Video", width: 1280, height: 720, ratio: "16:9" },
  { platform: "YouTube", format: "Channel Banner", width: 2560, height: 1440, ratio: "16:9" },
  { platform: "YouTube", format: "Shorts", width: 1080, height: 1920, ratio: "9:16" },
  { platform: "X / Twitter", format: "In-Stream Image", width: 1600, height: 900, ratio: "16:9" },
  { platform: "X / Twitter", format: "Header Banner", width: 1500, height: 500, ratio: "3:1" },
  { platform: "LinkedIn", format: "Shared Image", width: 1200, height: 627, ratio: "1.91:1" },
  { platform: "LinkedIn", format: "Company Cover", width: 1128, height: 191, ratio: "5.9:1" },
  { platform: "TikTok", format: "Video / Story", width: 1080, height: 1920, ratio: "9:16" },
  { platform: "Facebook", format: "Shared Link / OG", width: 1200, height: 630, ratio: "1.91:1" },
  { platform: "Facebook", format: "Cover Photo", width: 820, height: 312, ratio: "2.63:1" },
  { platform: "Pinterest", format: "Standard Pin", width: 1000, height: 1500, ratio: "2:3" },
];

const guide = {
  slug: "aspect-ratio-resizer",
  steps: [
    "Filter the presets by platform or search for a particular placement.",
    "Choose a preset to load its dimensions into Ratio Scaler, then adjust the multiplier.",
    "Copy the scaled dimensions and apply them in your design editor.",
  ],
  benefit: "Look up a social format and scale both dimensions together before opening your design app. This helps when one layout needs several export sizes.",
  questions: [
    ["How do I find a particular post type?", "Filter by platform and search the listed formats."],
    ["What does the scale control change?", "It multiplies the width and height by the same factor."],
    ["Can I use my own dimensions?", "Enter a target width and height in the ratio scaler."],
    ["Will this resize my photo?", "It supplies dimensions only. Open Image Resizer to change a file."],
    ["Are the presets guaranteed to fit every placement?", "Treat them as starting points. Confirm the current placement requirements before publishing."],
  ],
  related: ["aspect-ratio-calculator", "image-resizer", "image-cropper", "placeholder-image-generator", "px-to-rem-converter", "image-compressor"],
} satisfies ToolGuide;

export default function AspectRatioResizerPage() {
  const [query, setQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [targetW, setTargetW] = useState(1080);
  const [targetH, setTargetH] = useState(1080);
  const [scale, setScale] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);

  const platforms = useMemo(
    () => ["All", ...Array.from(new Set(PRESETS.map((p) => p.platform)))],
    []
  );

  const filtered = useMemo(() => {
    return PRESETS.filter((p) => {
      const matchesPlatform = platformFilter === "All" || p.platform === platformFilter;
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        p.platform.toLowerCase().includes(q) ||
        p.format.toLowerCase().includes(q) ||
        p.ratio.toLowerCase().includes(q);
      return matchesPlatform && matchesQuery;
    });
  }, [query, platformFilter]);

  const scaledW = Math.round(targetW * scale);
  const scaledH = Math.round(targetH * scale);

  const copySize = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Social Media Image Size & Ratio Guide"
      description="Browse up-to-date social media image dimensions and aspect ratios, and scale any preset cleanly."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Interactive Scaler */}
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Ratio Scaler</h2>
              <p className="text-xs text-muted-foreground">
                Click any preset below to load its dimensions, then adjust the scale multiplier.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copySize(`${scaledW}x${scaledH}`, "scaled")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-muted"
            >
              {copied === "scaled" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              Copy {scaledW} × {scaledH}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">Base Width (px)</span>
              <input
                type="number"
                min={1}
                value={targetW}
                onChange={(e) => setTargetW(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">Base Height (px)</span>
              <input
                type="number"
                min={1}
                value={targetH}
                onChange={(e) => setTargetH(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">Scale ({scale}x)</span>
              <input
                type="range"
                min={0.25}
                max={3}
                step={0.25}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full mt-2"
              />
            </label>
          </div>

          <div className="pt-2 border-t flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Live Aspect Ratio Preview</span>
            <div className="h-36 rounded-lg border bg-muted/30 flex items-center justify-center p-4 overflow-hidden">
              <div
                className="rounded border-2 border-primary/50 bg-primary/10 flex items-center justify-center text-xs font-mono text-foreground transition-all"
                style={{
                  aspectRatio: `${targetW} / ${targetH}`,
                  height: targetH >= targetW ? "100%" : "auto",
                  width: targetW > targetH ? "min(100%, 220px)" : "auto",
                  maxHeight: "100%",
                  maxWidth: "100%",
                }}
              >
                {scaledW} × {scaledH}
              </div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {platforms.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  platformFilter === p
                    ? "bg-primary text-primary-foreground border-primary"
                    : "hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search format or ratio..."
              className="w-full rounded-lg border bg-background pl-9 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {/* Presets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((p) => {
            const key = `${p.platform}-${p.format}`;
            return (
              <div
                key={key}
                onClick={() => {
                  setTargetW(p.width);
                  setTargetH(p.height);
                  setScale(1);
                }}
                className="rounded-xl border bg-card p-4 cursor-pointer hover:border-primary/50 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">{p.platform}</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted">
                    {p.ratio}
                  </span>
                </div>
                <p className="text-sm font-medium">{p.format}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-xs text-muted-foreground">
                    {p.width} × {p.height} px
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copySize(`${p.width}x${p.height}`, key);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                  >
                    {copied === key ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
