"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, RefreshCw } from "lucide-react";

type HarmonyType =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split-complementary"
  | "tetradic"
  | "monochromatic";

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function isLightColor(hex: string): boolean {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

const guide = {
  slug: "color-palette-generator",
  steps: [
    "Enter your base HEX color or choose a starting swatch.",
    "Select a harmony and compare the five resulting colors.",
    "Copy a single color or select Copy CSS to get the full set of variables.",
  ],
  benefit: "Build a five-color starting palette from one brand color and copy the whole set as CSS variables. Change harmony to compare different directions.",
  questions: [
    ["How do I start from an existing color?", "Enter its HEX value in the base color field."],
    ["What is an analogous palette?", "It uses nearby hues on the color wheel."],
    ["Can I copy a single swatch?", "Use that color’s copy control to take its HEX value."],
    ["How do I use the entire palette in CSS?", "Select Copy CSS and paste the custom properties into your stylesheet."],
    ["Are all five colors suitable for text?", "Check the exact foreground and background pair in Contrast Checker first."],
  ],
  related: ["color-picker", "contrast-checker", "hex-to-rgb", "gradient-generator", "box-shadow-generator", "px-to-rem-converter", "css-minifier"],
} satisfies ToolGuide;

export default function ColorPaletteGeneratorPage() {
  const [baseHex, setBaseHex] = useState("#3B82F6");
  const [harmony, setHarmony] = useState<HarmonyType>("analogous");
  const [copied, setCopied] = useState<string | null>(null);

  const palette = useMemo(() => {
    const { h, s, l } = hexToHsl(baseHex);
    let colors: string[] = [];

    switch (harmony) {
      case "complementary":
        colors = [
          hslToHex(h, s, Math.min(90, l + 15)),
          baseHex.toUpperCase(),
          hslToHex(h, s, Math.max(15, l - 15)),
          hslToHex(h + 180, s, l),
          hslToHex(h + 180, s, Math.max(15, l - 15)),
        ];
        break;
      case "analogous":
        colors = [
          hslToHex(h - 60, s, l),
          hslToHex(h - 30, s, l),
          baseHex.toUpperCase(),
          hslToHex(h + 30, s, l),
          hslToHex(h + 60, s, l),
        ];
        break;
      case "triadic":
        colors = [
          baseHex.toUpperCase(),
          hslToHex(h + 120, s, l),
          hslToHex(h + 240, s, l),
          hslToHex(h + 120, s, Math.min(90, l + 15)),
          hslToHex(h + 240, s, Math.max(15, l - 15)),
        ];
        break;
      case "split-complementary":
        colors = [
          baseHex.toUpperCase(),
          hslToHex(h + 150, s, l),
          hslToHex(h + 210, s, l),
          hslToHex(h + 150, s, Math.min(90, l + 15)),
          hslToHex(h + 210, s, Math.max(15, l - 15)),
        ];
        break;
      case "tetradic":
        colors = [
          baseHex.toUpperCase(),
          hslToHex(h + 90, s, l),
          hslToHex(h + 180, s, l),
          hslToHex(h + 270, s, l),
          hslToHex(h, Math.max(10, s - 25), Math.min(92, l + 20)),
        ];
        break;
      case "monochromatic":
        colors = [
          hslToHex(h, s, Math.min(92, l + 30)),
          hslToHex(h, s, Math.min(82, l + 15)),
          baseHex.toUpperCase(),
          hslToHex(h, s, Math.max(20, l - 15)),
          hslToHex(h, s, Math.max(10, l - 30)),
        ];
        break;
    }
    return colors;
  }, [baseHex, harmony]);

  const randomize = () => {
    const rand = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
      .toUpperCase();
    setBaseHex(`#${rand}`);
  };

  const copyValue = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  const cssVars = palette
    .map((c, i) => `  --color-${i + 1}: ${c};`)
    .join("\n");

  return (
    <ToolPageWrapper
      toolName="Color Palette & Harmony Generator"
      description="Generate harmonious 5-color palettes using color theory rules and export CSS variables."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-card">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <span className="text-xs font-medium text-muted-foreground">Base Color</span>
              <input
                type="color"
                value={baseHex}
                onChange={(e) => setBaseHex(e.target.value.toUpperCase())}
                className="w-9 h-9 rounded-lg border cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={baseHex}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setBaseHex(v.toUpperCase());
                }}
                className="w-24 rounded-lg border bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>

            <label className="flex items-center gap-2 text-sm">
              <span className="text-xs font-medium text-muted-foreground">Harmony</span>
              <select
                value={harmony}
                onChange={(e) => setHarmony(e.target.value as HarmonyType)}
                className="rounded-lg border bg-background px-3 py-1.5 text-xs"
              >
                <option value="analogous">Analogous</option>
                <option value="complementary">Complementary</option>
                <option value="triadic">Triadic</option>
                <option value="split-complementary">Split-Complementary</option>
                <option value="tetradic">Tetradic</option>
                <option value="monochromatic">Monochromatic</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={randomize}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Randomize
          </button>
        </div>

        {/* Swatches */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {palette.map((hex, idx) => {
            const light = isLightColor(hex);
            const hsl = hexToHsl(hex);
            return (
              <div
                key={`${hex}-${idx}`}
                className="rounded-xl border overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => copyValue(hex, `swatch-${idx}`)}
                  style={{ backgroundColor: hex }}
                  className="h-36 w-full flex items-end justify-between p-3 text-left transition-transform active:scale-[0.99]"
                >
                  <span
                    className={`font-mono text-xs font-semibold ${
                      light ? "text-zinc-900" : "text-white"
                    }`}
                  >
                    {hex}
                  </span>
                  <span className={light ? "text-zinc-900" : "text-white"}>
                    {copied === `swatch-${idx}` ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4 opacity-75" />
                    )}
                  </span>
                </button>
                <div className="p-2.5 bg-card text-xs text-muted-foreground font-mono">
                  hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
                </div>
              </div>
            );
          })}
        </div>

        {/* CSS Variables Export */}
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">CSS Custom Properties</span>
            <button
              type="button"
              onClick={() => copyValue(`:root {\n${cssVars}\n}`, "css")}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              {copied === "css" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === "css" ? "Copied" : "Copy CSS"}
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-muted/50 font-mono text-xs overflow-x-auto">
            {`:root {\n${cssVars}\n}`}
          </pre>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
