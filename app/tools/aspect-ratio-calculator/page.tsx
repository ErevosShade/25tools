"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const PRESETS = [
  { label: "16:9 (HD / 4K)", w: 1920, h: 1080 },
  { label: "4:3 (Classic)", w: 1600, h: 1200 },
  { label: "1:1 (Square)", w: 1080, h: 1080 },
  { label: "9:16 (Reels / TikTok)", w: 1080, h: 1920 },
  { label: "21:9 (Ultrawide)", w: 2560, h: 1080 },
  { label: "3:2 (DSLR Photo)", w: 1500, h: 1000 },
];

const guide = {
  slug: "aspect-ratio-calculator",
  steps: [
    "Enter your original width and height, or pick a common preset.",
    "View the simplified aspect ratio (e.g. 16:9) and decimal ratio.",
    "Type a new width or height in the 'Scale Proportionally' section to compute the matching dimension.",
  ],
  benefit: "Check whether a design will fit a target frame before resizing the image. The proportional fields calculate the missing dimension for you.",
  questions: [
    ["What is the ratio of 1920 by 1080?", "Both numbers reduce to 16 by 9."],
    ["Which dimension goes first?", "Enter the width first and the height second."],
    ["How do I scale to a new width?", "Enter that width in Scale Proportionally and read the matching height."],
    ["Can I use a portrait preset?", "Yes. A 9 by 16 frame is taller than it is wide."],
    ["Does it modify the image?", "This calculator returns dimensions. Use Image Resizer to create the file."],
  ],
  related: ["aspect-ratio-resizer", "image-resizer", "image-cropper", "placeholder-image-generator", "px-to-rem-converter", "image-compressor"],
} satisfies ToolGuide;

export default function AspectRatioCalculatorPage() {
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [newWidth, setNewWidth] = useState("1280");
  const [newHeight, setNewHeight] = useState("720");

  const wNum = parseFloat(width) || 0;
  const hNum = parseFloat(height) || 0;

  const ratioInfo = useMemo(() => {
    if (wNum <= 0 || hNum <= 0) return null;
    const divisor = gcd(wNum, hNum);
    const rw = Math.round(wNum / divisor);
    const rh = Math.round(hNum / divisor);
    const decimal = (wNum / hNum).toFixed(3);
    return { rw, rh, decimal };
  }, [wNum, hNum]);

  const handleWidthChange = (val: string) => {
    setWidth(val);
    const w = parseFloat(val);
    if (w > 0 && hNum > 0 && newWidth) {
      const nw = parseFloat(newWidth);
      if (nw > 0) setNewHeight(String(Math.round((nw * hNum) / w)));
    }
  };

  const handleHeightChange = (val: string) => {
    setHeight(val);
    const h = parseFloat(val);
    if (wNum > 0 && h > 0 && newWidth) {
      const nw = parseFloat(newWidth);
      if (nw > 0) setNewHeight(String(Math.round((nw * h) / wNum)));
    }
  };

  const handleNewWidthChange = (val: string) => {
    setNewWidth(val);
    const nw = parseFloat(val);
    if (nw > 0 && wNum > 0 && hNum > 0) {
      setNewHeight(String(Math.round((nw * hNum) / wNum)));
    } else {
      setNewHeight("");
    }
  };

  const handleNewHeightChange = (val: string) => {
    setNewHeight(val);
    const nh = parseFloat(val);
    if (nh > 0 && wNum > 0 && hNum > 0) {
      setNewWidth(String(Math.round((nh * wNum) / hNum)));
    } else {
      setNewWidth("");
    }
  };

  const applyPreset = (pw: number, ph: number) => {
    setWidth(String(pw));
    setHeight(String(ph));
    setNewWidth(String(Math.round(pw / 2)));
    setNewHeight(String(Math.round(ph / 2)));
  };

  return (
    <ToolPageWrapper
      toolName="Aspect Ratio Calculator"
      description="Calculate simplified aspect ratios and scale image or video dimensions proportionally without distortion."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Presets & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.w, p.h)}
                className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setWidth(height);
                setHeight(width);
                setNewWidth(newHeight);
                setNewHeight(newWidth);
              }}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Swap W/H
            </button>
            <button
              type="button"
              onClick={() => applyPreset(1920, 1080)}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Original Dimensions */}
          <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-4">
            <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
              Original Dimensions
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="orig-width" className="text-[11px] text-[#6B6B6B]">Width (px)</label>
                <input
                  id="orig-width"
                  type="number"
                  value={width}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-mono text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="orig-height" className="text-[11px] text-[#6B6B6B]">Height (px)</label>
                <input
                  id="orig-height"
                  type="number"
                  value={height}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-mono text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            {ratioInfo && (
              <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-[#6B6B6B]">Aspect Ratio</div>
                  <div className="text-[22px] font-[600] font-mono text-[#0A0A0A]">
                    {ratioInfo.rw}:{ratioInfo.rh}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#6B6B6B]">Decimal</div>
                  <div className="text-[16px] font-[600] font-mono text-[#0A0A0A]">
                    {ratioInfo.decimal}:1
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scale Proportionally */}
          <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col gap-4">
            <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
              Scale Proportionally
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="new-width" className="text-[11px] text-[#6B6B6B]">New Width (px)</label>
                <input
                  id="new-width"
                  type="number"
                  value={newWidth}
                  onChange={(e) => handleNewWidthChange(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-mono text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="new-height" className="text-[11px] text-[#6B6B6B]">New Height (px)</label>
                <input
                  id="new-height"
                  type="number"
                  value={newHeight}
                  onChange={(e) => handleNewHeightChange(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-mono text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            {/* Visual Preview Box */}
            {ratioInfo && (
              <div className="flex items-center justify-center pt-2">
                <div
                  className={cn(
                    "border border-[#0A0A0A]/20 bg-[#F5F5F5] rounded-[6px] flex items-center justify-center text-[11px] font-mono text-[#6B6B6B]"
                  )}
                  style={{
                    width: wNum >= hNum ? "120px" : `${Math.max(32, Math.round((120 * wNum) / hNum))}px`,
                    height: hNum > wNum ? "100px" : `${Math.max(28, Math.round((120 * hNum) / wNum))}px`,
                  }}
                >
                  {ratioInfo.rw}:{ratioInfo.rh}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
