"use client";

import { useState } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, ArrowLeftRight } from "lucide-react";

const COMMON_PX = [4, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 64, 72, 96];

export default function PxToRemConverterPage() {
  const [baseSize, setBaseSize] = useState<number>(16);
  const [pxValue, setPxValue] = useState<string>("16");
  const [remValue, setRemValue] = useState<string>("1");
  const [copied, setCopied] = useState<string | null>(null);

  const handlePxChange = (val: string) => {
    setPxValue(val);
    const num = parseFloat(val);
    if (!isNaN(num) && baseSize > 0) {
      setRemValue(parseFloat((num / baseSize).toFixed(4)).toString());
    } else {
      setRemValue("");
    }
  };

  const handleRemChange = (val: string) => {
    setRemValue(val);
    const num = parseFloat(val);
    if (!isNaN(num) && baseSize > 0) {
      setPxValue(parseFloat((num * baseSize).toFixed(2)).toString());
    } else {
      setPxValue("");
    }
  };

  const handleBaseChange = (newBase: number) => {
    const safeBase = Math.max(1, newBase);
    setBaseSize(safeBase);
    const num = parseFloat(pxValue);
    if (!isNaN(num)) {
      setRemValue(parseFloat((num / safeBase).toFixed(4)).toString());
    }
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <ToolPageWrapper
      isFree
      toolName="CSS PX ↔ REM / EM Converter"
      description="Convert pixels (px) to rem/em and back with a customizable root font size and quick reference table."
      category="Image"
    >
      <div className="space-y-6">
        {/* Base font size */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-card">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Root Font Size (1rem)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={baseSize}
              onChange={(e) => handleBaseChange(Number(e.target.value) || 16)}
              className="w-20 rounded-lg border bg-background px-3 py-1.5 font-mono text-sm"
            />
            <span className="text-xs text-muted-foreground">px (default: 16px)</span>
          </div>
          <div className="flex gap-1.5">
            {[10, 12, 14, 16, 18, 20].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => handleBaseChange(b)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                  baseSize === b
                    ? "bg-primary text-primary-foreground border-primary"
                    : "hover:bg-muted"
                }`}
              >
                {b}px
              </button>
            ))}
          </div>
        </div>

        {/* Converter inputs */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
          <div className="rounded-xl border bg-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pixels (px)
              </label>
              <button
                type="button"
                onClick={() => copyText(`${pxValue}px`, "px")}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {copied === "px" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>
            <input
              type="number"
              step="any"
              value={pxValue}
              onChange={(e) => handlePxChange(e.target.value)}
              className="w-full rounded-lg border bg-background px-4 py-3 font-mono text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="flex justify-center">
            <div className="p-2.5 rounded-full border bg-muted/40 text-muted-foreground">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                REM / EM
              </label>
              <button
                type="button"
                onClick={() => copyText(`${remValue}rem`, "rem")}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {copied === "rem" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>
            <input
              type="number"
              step="any"
              value={remValue}
              onChange={(e) => handleRemChange(e.target.value)}
              className="w-full rounded-lg border bg-background px-4 py-3 font-mono text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* Live Preview */}
        <div className="rounded-xl border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Live Size Preview
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {pxValue || 0}px / {remValue || 0}rem
            </span>
          </div>
          <div className="min-h-[64px] flex items-center overflow-x-auto py-1">
            <p
              className="font-medium text-foreground m-0 leading-tight"
              style={{ fontSize: `${Math.min(Math.max(parseFloat(pxValue) || 16, 8), 72)}px` }}
            >
              The quick brown fox jumps over the lazy dog
            </p>
          </div>
        </div>

        {/* Reference Table */}
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="px-5 py-3 border-b">
            <h2 className="text-sm font-semibold">Quick Reference (Base {baseSize}px)</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 divide-y sm:divide-y-0 gap-px bg-border">
            {COMMON_PX.map((px) => {
              const rem = parseFloat((px / baseSize).toFixed(4));
              return (
                <button
                  key={px}
                  type="button"
                  onClick={() => copyText(`${rem}rem`, `ref-${px}`)}
                  className="bg-card p-3 flex items-center justify-between hover:bg-muted/40 transition-colors text-left"
                >
                  <span className="font-mono text-xs font-medium">{px}px</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {copied === `ref-${px}` ? "Copied!" : `${rem}rem`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
