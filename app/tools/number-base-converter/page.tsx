"use client";

import { useState } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type BaseKey = "bin" | "oct" | "dec" | "hex";

const BASES: { key: BaseKey; label: string; radix: number; prefix: string; pattern: RegExp; placeholder: string }[] = [
  { key: "dec", label: "Decimal (Base 10)", radix: 10, prefix: "", pattern: /^-?[0-9]+$/, placeholder: "255" },
  { key: "bin", label: "Binary (Base 2)", radix: 2, prefix: "0b", pattern: /^-?[01]+$/, placeholder: "11111111" },
  { key: "oct", label: "Octal (Base 8)", radix: 8, prefix: "0o", pattern: /^-?[0-7]+$/, placeholder: "377" },
  { key: "hex", label: "Hexadecimal (Base 16)", radix: 16, prefix: "0x", pattern: /^-?[0-9a-fA-F]+$/, placeholder: "FF" },
];

export default function NumberBaseConverterPage() {
  const [values, setValues] = useState<Record<BaseKey, string>>({
    dec: "255",
    bin: "11111111",
    oct: "377",
    hex: "FF",
  });
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<BaseKey | null>(null);

  const handleChange = (key: BaseKey, raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) {
      setValues({ dec: "", bin: "", oct: "", hex: "" });
      setError("");
      return;
    }

    const baseInfo = BASES.find((b) => b.key === key)!;
    if (!baseInfo.pattern.test(cleaned)) {
      setValues((prev) => ({ ...prev, [key]: raw }));
      setError(`Invalid ${baseInfo.label} character`);
      return;
    }

    try {
      const parsed = parseInt(cleaned, baseInfo.radix);
      if (Number.isNaN(parsed)) {
        setError("Number out of range");
        return;
      }
      setError("");
      setValues({
        dec: parsed.toString(10),
        bin: parsed.toString(2),
        oct: parsed.toString(8),
        hex: parsed.toString(16).toUpperCase(),
      });
    } catch {
      setError("Failed to convert number");
    }
  };

  const handleCopy = (key: BaseKey) => {
    if (!values[key]) return;
    navigator.clipboard.writeText(values[key]);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Number Base Converter"
      description="Convert numbers instantaneously between Binary (Base 2), Octal (Base 8), Decimal (Base 10), and Hexadecimal (Base 16)."
      category="Converter"
      isFree={true}
      howItWorks={[
        "Type a number into any of the four base fields (Decimal, Binary, Octal, or Hex).",
        "All other bases update live as you type.",
        "Click Copy next to any field to copy the converted value.",
      ]}
      relatedTools={[
        { name: "Roman Numerals", slug: "roman-numeral-converter", desc: "Convert integers to Roman numerals" },
        { name: "Unit Converter", slug: "unit-converter", desc: "Convert length, weight, temp & data" },
        { name: "Morse Code", slug: "morse-code-translator", desc: "Translate text to Morse code" },
      ]}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BASES.map((b) => (
            <div key={b.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`base-${b.key}`} className="text-[13px] font-[500] text-[#0A0A0A]">
                  {b.label}
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy(b.key)}
                  disabled={!values[b.key]}
                  className="h-6 px-2 rounded-[5px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 transition-colors"
                >
                  {copiedKey === b.key ? "Copied!" : "Copy"}
                </button>
              </div>
              <div className="relative flex items-center">
                {b.prefix && (
                  <span className="absolute left-3 text-[13px] font-mono text-[#9B9B9B] select-none">
                    {b.prefix}
                  </span>
                )}
                <input
                  id={`base-${b.key}`}
                  type="text"
                  value={values[b.key]}
                  onChange={(e) => handleChange(b.key, e.target.value)}
                  placeholder={b.placeholder}
                  className={cn(
                    "w-full h-10 rounded-[8px] border border-[#E5E5E5] font-mono text-[14px]",
                    "bg-[#F5F5F5] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none",
                    "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100",
                    b.prefix ? "pl-9 pr-3.5" : "px-3.5"
                  )}
                />
              </div>
            </div>
          ))}
        </div>

        {error && <p className="text-[13px] text-red-500 m-0">{error}</p>}
      </div>
    </ToolPageWrapper>
  );
}
