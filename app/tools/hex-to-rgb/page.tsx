"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hexToRgb(hex: string): RGB | null {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

const guide = {
  slug: "hex-to-rgb",
  steps: [
    "Enter a HEX code, adjust RGB channels, or edit HSL values.",
    "All other color formats update live in real time.",
    "Click Copy next to any format to copy the CSS-ready string.",
  ],
  benefit: "Translate a color from a design handoff to a CSS value without manually calculating channels. Each representation follows the same selected color.",
  questions: [
    ["Can I paste a three-digit HEX value?", "Yes. For example, #fff expands to #ffffff."],
    ["What is the RGB channel range?", "Red, green and blue each run from 0 through 255."],
    ["What does HSL describe?", "Hue identifies the color family, saturation its intensity and lightness its relative brightness."],
    ["Why did a converted value change slightly?", "Rounding between representations can move a channel by a small amount."],
    ["Can I copy a CSS-ready color?", "Use Copy next to the format your stylesheet needs."],
  ],
  related: ["color-picker", "color-palette-generator", "contrast-checker", "gradient-generator", "box-shadow-generator", "px-to-rem-converter", "css-minifier"],
} satisfies ToolGuide;

export default function HexToRgbPage() {
  const [rgb, setRgb] = useState<RGB>({ r: 37, g: 99, b: 235 });
  const [hexInput, setHexInput] = useState("#2563EB");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hsl = rgbToHsl(rgb);
  const hexString = rgbToHex(rgb);
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const parsed = hexToRgb(val);
    if (parsed) setRgb(parsed);
  };

  const handleRgbChange = (channel: keyof RGB, val: string) => {
    const num = clamp(parseInt(val, 10) || 0, 0, 255);
    const next = { ...rgb, [channel]: num };
    setRgb(next);
    setHexInput(rgbToHex(next));
  };

  const handleHslChange = (channel: keyof HSL, val: string) => {
    const max = channel === "h" ? 360 : 100;
    const num = clamp(parseInt(val, 10) || 0, 0, max);
    const nextHsl = { ...hsl, [channel]: num };
    const nextRgb = hslToRgb(nextHsl);
    setRgb(nextRgb);
    setHexInput(rgbToHex(nextRgb));
  };

  const copyValue = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="HEX ↔ RGB ↔ HSL Converter"
      description="Convert colors seamlessly between HEX, RGB, and HSL formats with a live color preview."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Color Preview */}
        <div className="flex items-center gap-4 p-4 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA]">
          <input
            type="color"
            value={hexString}
            onChange={(e) => handleHexChange(e.target.value)}
            aria-label="Color picker"
            className="w-14 h-14 rounded-[8px] border border-[#E5E5E5] cursor-pointer bg-transparent p-0"
          />
          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-[600] text-[#0A0A0A] font-mono">{hexString}</span>
            <span className="text-[12px] text-[#737373] font-mono">{rgbString}</span>
            <span className="text-[12px] text-[#737373] font-mono">{hslString}</span>
          </div>
        </div>

        {/* HEX */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">HEX</label>
            <button
              type="button"
              onClick={() => copyValue("hex", hexString)}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              {copiedKey === "hex" ? "Copied!" : "Copy"}
            </button>
          </div>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            placeholder="#2563EB"
            className="h-10 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
          />
        </div>

        {/* RGB */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">RGB (0–255)</label>
            <button
              type="button"
              onClick={() => copyValue("rgb", rgbString)}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              {copiedKey === "rgb" ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["r", "g", "b"] as const).map((ch) => (
              <div key={ch} className="flex flex-col gap-1">
                <span className="text-[11px] font-[500] text-[#737373] uppercase">{ch}</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[ch]}
                  onChange={(e) => handleRgbChange(ch, e.target.value)}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* HSL */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">HSL</label>
            <button
              type="button"
              onClick={() => copyValue("hsl", hslString)}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              {copiedKey === "hsl" ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { ch: "h", label: "H (0–360)", max: 360 },
                { ch: "s", label: "S (0–100%)", max: 100 },
                { ch: "l", label: "L (0–100%)", max: 100 },
              ] as const
            ).map(({ ch, label, max }) => (
              <div key={ch} className="flex flex-col gap-1">
                <span className="text-[11px] font-[500] text-[#737373]">{label}</span>
                <input
                  type="number"
                  min={0}
                  max={max}
                  value={hsl[ch]}
                  onChange={(e) => handleHslChange(ch, e.target.value)}
                  className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
