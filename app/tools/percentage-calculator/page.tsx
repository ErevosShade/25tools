"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function formatNum(n: number): string {
  if (!isFinite(n) || isNaN(n)) return "—";
  return Number.isInteger(n) ? n.toLocaleString() : Number(n.toFixed(4)).toString();
}

function CopyResult({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  if (value === "—") return null;
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className={cn(
        "h-7 px-2.5 rounded-[6px] border text-[11px] font-[500] transition-colors shrink-0",
        copied
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
      )}
    >
      {copied ? "✓" : "Copy"}
    </button>
  );
}

const guide = {
  slug: "percentage-calculator",
  steps: [
    "Enter numbers in any of the four percentage calculators.",
    "Results update automatically as you type.",
    "Click Copy next to any result to copy it to your clipboard.",
  ],
  benefit: "Choose the question that matches your numbers, then see the answer without rearranging a formula. Separate panels help keep a percentage of a total distinct from a percentage change.",
  questions: [
    ["How do I find 15% of 200?", "Enter 15 as the percentage and 200 as the total. The result is 30."],
    ["What percentage is 45 of 180?", "Use the part and total panel. The answer is 25%."],
    ["Which number comes first for a change?", "Put the original value first and the new value second."],
    ["Why is change from zero undefined?", "The original value is the divisor, and division by zero is undefined."],
    ["How do I increase 80 by 10%?", "Use the increase option with 80 and 10. The new value is 88."],
  ],
  related: ["discount-calculator", "loan-emi-calculator", "compound-interest-calculator", "date-calculator", "unit-converter", "data-size-converter"],
} satisfies ToolGuide;

export default function PercentageCalculatorPage() {
  // Mode 1: What is X% of Y?
  const [p1, setP1] = useState("15");
  const [v1, setV1] = useState("200");

  // Mode 2: X is what % of Y?
  const [x2, setX2] = useState("45");
  const [y2, setY2] = useState("180");

  // Mode 3: % change from X to Y
  const [from3, setFrom3] = useState("100");
  const [to3, setTo3] = useState("125");

  // Mode 4: Increase/Decrease X by Y%
  const [base4, setBase4] = useState("500");
  const [pct4, setPct4] = useState("20");

  const res1 = formatNum((parseFloat(p1) / 100) * parseFloat(v1));
  const res2 = parseFloat(y2) !== 0 ? formatNum((parseFloat(x2) / parseFloat(y2)) * 100) + "%" : "—";
  const diff3 =
    parseFloat(from3) !== 0
      ? ((parseFloat(to3) - parseFloat(from3)) / Math.abs(parseFloat(from3))) * 100
      : NaN;
  const res3 =
    isFinite(diff3) && !isNaN(diff3)
      ? `${diff3 > 0 ? "+" : ""}${formatNum(diff3)}%`
      : "—";

  const inc4 = formatNum(parseFloat(base4) * (1 + parseFloat(pct4) / 100));
  const dec4 = formatNum(parseFloat(base4) * (1 - parseFloat(pct4) / 100));

  const inputCls =
    "h-9 w-24 px-2.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-mono text-[#0A0A0A] outline-none focus:border-[#0A0A0A]";

  const handleReset = () => {
    setP1("15");
    setV1("200");
    setX2("45");
    setY2("180");
    setFrom3("100");
    setTo3("125");
    setBase4("500");
    setPct4("20");
  };

  return (
    <ToolPageWrapper
      toolName="Percentage Calculator"
      description="Calculate percentages, percentage increase or decrease, and percent change between two numbers instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
          >
            Reset All
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1 */}
        <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col justify-between gap-4">
          <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
            Percentage of a Number
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#0A0A0A]">
            <span>What is</span>
            <input type="number" aria-label="Percentage" value={p1} onChange={(e) => setP1(e.target.value)} className={inputCls} />
            <span>% of</span>
            <input type="number" aria-label="Total value" value={v1} onChange={(e) => setV1(e.target.value)} className={inputCls} />
            <span>?</span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#F5F5F5]">
            <span className="text-[22px] font-[600] font-mono text-[#0A0A0A]">{res1}</span>
            <CopyResult value={res1} />
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col justify-between gap-4">
          <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
            Find Percentage
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#0A0A0A]">
            <input type="number" aria-label="Part value" value={x2} onChange={(e) => setX2(e.target.value)} className={inputCls} />
            <span>is what % of</span>
            <input type="number" aria-label="Whole value" value={y2} onChange={(e) => setY2(e.target.value)} className={inputCls} />
            <span>?</span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#F5F5F5]">
            <span className="text-[22px] font-[600] font-mono text-[#0A0A0A]">{res2}</span>
            <CopyResult value={res2} />
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col justify-between gap-4">
          <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
            Percentage Change
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#0A0A0A]">
            <span>From</span>
            <input type="number" aria-label="Initial value" value={from3} onChange={(e) => setFrom3(e.target.value)} className={inputCls} />
            <span>to</span>
            <input type="number" aria-label="New value" value={to3} onChange={(e) => setTo3(e.target.value)} className={inputCls} />
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#F5F5F5]">
            <span
              className={cn(
                "text-[22px] font-[600] font-mono",
                diff3 > 0 ? "text-green-600" : diff3 < 0 ? "text-red-600" : "text-[#0A0A0A]"
              )}
            >
              {res3}
            </span>
            <CopyResult value={res3} />
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col justify-between gap-4">
          <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
            Increase / Decrease by %
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#0A0A0A]">
            <input type="number" aria-label="Base value" value={base4} onChange={(e) => setBase4(e.target.value)} className={inputCls} />
            <span>by</span>
            <input type="number" aria-label="Percentage change" value={pct4} onChange={(e) => setPct4(e.target.value)} className={inputCls} />
            <span>%</span>
          </div>
          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#F5F5F5]">
            <div className="flex items-center gap-2">
              <div>
                <span className="text-[11px] text-[#6B6B6B] block">+{pct4 || 0}%</span>
                <span className="text-[18px] font-[600] font-mono text-[#0A0A0A]">{inc4}</span>
              </div>
              <CopyResult value={inc4} />
            </div>
            <div className="flex items-center gap-2">
              <div>
                <span className="text-[11px] text-[#6B6B6B] block">-{pct4 || 0}%</span>
                <span className="text-[18px] font-[600] font-mono text-[#0A0A0A]">{dec4}</span>
              </div>
              <CopyResult value={dec4} />
            </div>
          </div>
        </div>
      </div>
      </div>
    </ToolPageWrapper>
  );
}
