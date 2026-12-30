"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

function hexToRgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const guide = {
  slug: "box-shadow-generator",
  steps: [
    "Adjust X/Y offset, blur, spread, opacity, and shadow color.",
    "Toggle Inset if you need an inner shadow.",
    "Copy the generated box-shadow CSS rule.",
  ],
  benefit: "Tune a shadow against a live preview. Independent controls help you tell whether a heavy edge needs less spread, less opacity or more blur.",
  questions: [
    ["How do I move the shadow down?", "Increase the vertical offset. A negative value moves it upward."],
    ["What does blur do?", "Increasing blur softens the edge of the shadow."],
    ["What is spread?", "It expands or contracts the shadow shape before blurring."],
    ["How do I put a shadow inside a box?", "Enable Inset to draw it inside the element."],
    ["How do I make the shadow subtler?", "Reduce opacity and inspect it against the intended page background."],
  ],
  related: ["color-picker", "color-palette-generator", "contrast-checker", "hex-to-rgb", "gradient-generator", "px-to-rem-converter", "css-minifier"],
} satisfies ToolGuide;

export default function BoxShadowGeneratorPage() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-4);
  const [opacity, setOpacity] = useState(0.18);
  const [color, setColor] = useState("#0A0A0A");
  const [inset, setInset] = useState(false);
  const [copied, setCopied] = useState(false);

  const shadowValue = `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px ${hexToRgba(color, opacity)}`;
  const fullCss = `box-shadow: ${shadowValue};`;

  const copyCss = async () => {
    await navigator.clipboard.writeText(fullCss);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sliders = [
    { label: "Horizontal (X)", val: x, set: setX, min: -60, max: 60, unit: "px" },
    { label: "Vertical (Y)", val: y, set: setY, min: -60, max: 60, unit: "px" },
    { label: "Blur Radius", val: blur, set: setBlur, min: 0, max: 120, unit: "px" },
    { label: "Spread Radius", val: spread, set: setSpread, min: -40, max: 40, unit: "px" },
    { label: "Opacity", val: Math.round(opacity * 100), set: (v: number) => setOpacity(v / 100), min: 0, max: 100, unit: "%" },
  ];

  return (
    <ToolPageWrapper
      toolName="CSS Box Shadow Generator"
      description="Visually design CSS box shadows with live preview and copy-ready CSS output."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div className="w-full h-56 rounded-[12px] border border-[#E5E5E5] bg-[#F5F5F5] flex items-center justify-center p-6">
          <div
            className="w-36 h-36 rounded-[12px] bg-white border border-[#E5E5E5]"
            style={{ boxShadow: shadowValue }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sliders.map((s) => (
            <label key={s.label} className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px] font-[500] text-[#6B6B6B]">
                <span>{s.label}</span>
                <span className="font-mono text-[#0A0A0A]">{s.val}{s.unit}</span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={s.val}
                onChange={(e) => s.set(Number(e.target.value))}
                className="accent-[#0A0A0A]"
              />
            </label>
          ))}

          <div className="flex items-center justify-between gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-[12px] font-[500] text-[#6B6B6B]">Color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inset}
                onChange={(e) => setInset(e.target.checked)}
                className="w-4 h-4 accent-[#0A0A0A]"
              />
              <span className="text-[13px] text-[#0A0A0A]">Inset shadow</span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
          <code className="font-mono text-[12px] text-[#0A0A0A] break-all">{fullCss}</code>
          <button
            type="button"
            onClick={copyCss}
            className="h-8 px-3 rounded-[6px] bg-[#0A0A0A] text-white text-[12px] font-[500] shrink-0"
          >
            {copied ? "Copied!" : "Copy CSS"}
          </button>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
