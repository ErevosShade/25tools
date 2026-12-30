"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

const ROMAN_TABLE: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function toRoman(num: number): string {
  if (num < 1 || num > 3999 || !Number.isInteger(num)) return "";
  let n = num;
  let res = "";
  for (const [val, sym] of ROMAN_TABLE) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res;
}

function fromRoman(str: string): number | null {
  const s = str.toUpperCase().trim();
  if (!/^[MDCLXVI]+$/.test(s)) return null;
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const curr = map[s[i]];
    const next = map[s[i + 1]] ?? 0;
    if (curr < next) total -= curr;
    else total += curr;
  }
  return toRoman(total) === s ? total : null;
}

const guide = {
  slug: "roman-numeral-converter",
  steps: [
    "Enter an integer between 1 and 3999 in the Decimal field.",
    "Or type a Roman numeral (e.g. MMXXV) in the Roman field.",
    "Both fields synchronize and validate in real time.",
  ],
  benefit: "Check an inscription or chapter number from either direction. The paired fields let you compare the standard spelling with its numerical value.",
  questions: [
    ["What range works?", "Enter a whole number from 1 through 3999."],
    ["How is four written?", "IV places one before five to represent four."],
    ["Can I convert a year?", "Yes. For example, MMXXV represents 2025."],
    ["Why is zero rejected?", "There is no zero in the standard numeral system used here."],
    ["Why might a clock face use IIII?", "Some clocks use an alternate form. The converter uses the standard IV spelling."],
  ],
  related: ["unit-converter", "number-base-converter", "data-size-converter", "speed-converter", "percentage-calculator", "text-to-binary"],
} satisfies ToolGuide;

export default function RomanNumeralConverterPage() {
  const [arabic, setArabic] = useState("2025");
  const [roman, setRoman] = useState("MMXXV");
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState<"arabic" | "roman" | null>(null);

  const handleCopy = async (field: "arabic" | "roman", value: string) => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleArabicChange = (val: string) => {
    setArabic(val);
    if (!val.trim()) {
      setRoman("");
      setError("");
      return;
    }
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 3999) {
      setRoman("");
      setError("Enter an integer between 1 and 3999.");
      return;
    }
    setError("");
    setRoman(toRoman(num));
  };

  const handleRomanChange = (val: string) => {
    setRoman(val.toUpperCase());
    if (!val.trim()) {
      setArabic("");
      setError("");
      return;
    }
    const parsed = fromRoman(val);
    if (parsed === null) {
      setArabic("");
      setError("Invalid Roman numeral (valid range: I to MMMCMXCIX).");
      return;
    }
    setError("");
    setArabic(String(parsed));
  };

  return (
    <ToolPageWrapper
      toolName="Roman Numeral Converter"
      description="Convert standard integers (1–3999) to Roman numerals and vice versa with strict validation."
      guide={guide}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="roman-arabic-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Decimal Number (1 – 3999)
              </label>
              <button
                type="button"
                onClick={() => handleCopy("arabic", arabic)}
                disabled={!arabic}
                className="h-6 px-2 rounded-[5px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 transition-colors"
              >
                {copiedField === "arabic" ? "Copied!" : "Copy"}
              </button>
            </div>
            <input
              id="roman-arabic-input"
              type="number"
              min={1}
              max={3999}
              value={arabic}
              onChange={(e) => handleArabicChange(e.target.value)}
              placeholder="2025"
              className="h-11 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[16px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="roman-numeral-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Roman Numeral
              </label>
              <button
                type="button"
                onClick={() => handleCopy("roman", roman)}
                disabled={!roman}
                className="h-6 px-2 rounded-[5px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 transition-colors"
              >
                {copiedField === "roman" ? "Copied!" : "Copy"}
              </button>
            </div>
            <input
              id="roman-numeral-input"
              type="text"
              value={roman}
              onChange={(e) => handleRomanChange(e.target.value)}
              placeholder="MMXXV"
              className="h-11 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[16px] uppercase text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
            />
          </div>
        </div>

        {error && <p className="text-[13px] text-red-500 m-0">{error}</p>}
      </div>
    </ToolPageWrapper>
  );
}
