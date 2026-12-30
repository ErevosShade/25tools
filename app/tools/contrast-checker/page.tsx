"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const guide = {
  slug: "contrast-checker",
  steps: [
    "Pick or enter a foreground (text) color and a background color.",
    "View the live contrast ratio and preview sample text.",
    "Verify pass/fail status for WCAG AA and AAA normal and large text.",
  ],
  benefit: "Check the exact text and background colors before shipping a design. The preview and separate size thresholds explain why a heading can pass while body copy fails.",
  questions: [
    ["Which color goes first?", "Use the text color for foreground and the surface behind it for background."],
    ["What does a ratio of 1 to 1 mean?", "The pair has no luminance contrast."],
    ["What are the AA thresholds?", "The displayed thresholds are 4.5 to 1 for regular text and 3 to 1 for large text."],
    ["Can I test a gradient?", "Check the actual background colors under the text, especially the least contrasting point."],
    ["Does a passing result cover the whole page?", "It applies to the tested pair. Check links, hover states and other surfaces separately."],
  ],
  related: ["color-picker", "color-palette-generator", "hex-to-rgb", "gradient-generator", "box-shadow-generator", "px-to-rem-converter", "css-minifier"],
} satisfies ToolGuide;

export default function ContrastCheckerPage() {
  const [fg, setFg] = useState("#0A0A0A");
  const [bg, setBg] = useState("#FFFFFF");

  const ratio = contrastRatio(fg, bg);
  const checks = [
    { label: "AA Normal Text", req: 4.5, pass: ratio >= 4.5 },
    { label: "AA Large Text", req: 3.0, pass: ratio >= 3.0 },
    { label: "AAA Normal Text", req: 7.0, pass: ratio >= 7.0 },
    { label: "AAA Large Text", req: 4.5, pass: ratio >= 4.5 },
  ];

  const swap = () => {
    setFg(bg);
    setBg(fg);
  };

  return (
    <ToolPageWrapper
      toolName="WCAG Contrast Checker"
      description="Check foreground and background color contrast against WCAG 2.1 AA and AAA accessibility standards."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div
          className="p-6 rounded-[12px] border border-[#E5E5E5] flex flex-col gap-2"
          style={{ backgroundColor: bg, color: fg }}
        >
          <p className="text-[22px] font-[600] m-0">Large Text Preview (22px)</p>
          <p className="text-[14px] m-0">
            Normal body text preview — The quick brown fox jumps over the lazy dog.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="flex flex-col">
              <span className="text-[11px] font-[500] text-[#6B6B6B] uppercase">Foreground</span>
              <span className="font-mono text-[14px] text-[#0A0A0A]">{fg.toUpperCase()}</span>
            </div>
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="flex flex-col">
              <span className="text-[11px] font-[500] text-[#6B6B6B] uppercase">Background</span>
              <span className="font-mono text-[14px] text-[#0A0A0A]">{bg.toUpperCase()}</span>
            </div>
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-[32px] font-[600] text-[#0A0A0A] leading-none">
              {ratio.toFixed(2)}:1
            </span>
            <span className="text-[13px] text-[#6B6B6B]">Contrast Ratio</span>
          </div>
          <button
            type="button"
            onClick={swap}
            className="h-9 px-4 rounded-[8px] border border-[#E5E5E5] text-[13px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
          >
            Swap Colors
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {checks.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between p-3.5 rounded-[10px] border border-[#E5E5E5] bg-white"
            >
              <div className="flex flex-col">
                <span className="text-[13px] font-[500] text-[#0A0A0A]">{c.label}</span>
                <span className="text-[11px] text-[#6B6B6B]">Requires {c.req}:1</span>
              </div>
              <span
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-[500] border",
                  c.pass
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-red-50 text-red-700 border-red-200"
                )}
              >
                {c.pass ? "PASS" : "FAIL"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
