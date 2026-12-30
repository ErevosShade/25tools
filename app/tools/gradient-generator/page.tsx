"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type GradientType = "linear" | "radial" | "conic";

const guide = {
  slug: "gradient-generator",
  steps: [
    "Choose linear, radial, or conic gradient type.",
    "Pick two colors, adjust their stop percentages, and set the angle.",
    "Copy the generated CSS rule directly into your stylesheet.",
  ],
  benefit: "Compare gradient directions and color stops visually. Copy the CSS once the transition sits where you want it.",
  questions: [
    ["Which gradients are available?", "Choose linear, radial or conic."],
    ["What does a stop percentage control?", "It tells the browser where a color is reached along the gradient."],
    ["How do I make a sharper transition?", "Move the two stop positions closer together."],
    ["Why does changing the angle have no effect on a radial gradient?", "A radial gradient spreads outward from a center instead of following a line."],
    ["Can I use the result without an image file?", "Yes. Copy the generated CSS into a rule for the element you want to style."],
  ],
  related: ["color-picker", "color-palette-generator", "contrast-checker", "hex-to-rgb", "box-shadow-generator", "px-to-rem-converter", "css-minifier"],
} satisfies ToolGuide;

export default function GradientGeneratorPage() {
  const [type, setType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(135);
  const [color1, setColor1] = useState("#0A0A0A");
  const [stop1, setStop1] = useState(0);
  const [color2, setColor2] = useState("#6B6B6B");
  const [stop2, setStop2] = useState(100);
  const [copied, setCopied] = useState(false);

  const cssValue =
    type === "linear"
      ? `linear-gradient(${angle}deg, ${color1} ${stop1}%, ${color2} ${stop2}%)`
      : type === "radial"
      ? `radial-gradient(circle, ${color1} ${stop1}%, ${color2} ${stop2}%)`
      : `conic-gradient(from ${angle}deg, ${color1} ${stop1}%, ${color2} ${stop2}%)`;

  const fullCss = `background: ${cssValue};`;

  const copyCss = async () => {
    await navigator.clipboard.writeText(fullCss);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="CSS Gradient Generator"
      description="Create linear, radial, and conic CSS gradients with live preview and one-click CSS copy."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div
          className="w-full h-48 rounded-[12px] border border-[#E5E5E5]"
          style={{ background: cssValue }}
        />

        <div className="flex flex-wrap gap-2">
          {(["linear", "radial", "conic"] as GradientType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "h-9 px-4 rounded-[8px] border text-[13px] font-[500] capitalize transition-colors",
                type === t
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {type !== "radial" && (
          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[12px] font-[500] text-[#6B6B6B]">
              <span>Angle</span>
              <span className="font-mono text-[#0A0A0A]">{angle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="accent-[#0A0A0A]"
            />
          </label>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-[500] text-[#6B6B6B]">Start Color</span>
              <input
                type="color"
                value={color1}
                onChange={(e) => setColor1(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#6B6B6B]">Stop ({stop1}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={stop1}
                onChange={(e) => setStop1(Number(e.target.value))}
                className="accent-[#0A0A0A]"
              />
            </label>
          </div>

          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-[500] text-[#6B6B6B]">End Color</span>
              <input
                type="color"
                value={color2}
                onChange={(e) => setColor2(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#6B6B6B]">Stop ({stop2}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={stop2}
                onChange={(e) => setStop2(Number(e.target.value))}
                className="accent-[#0A0A0A]"
              />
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
