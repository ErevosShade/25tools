"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

type UnitId = "B" | "KB" | "MB" | "GB" | "TB" | "KiB" | "MiB" | "GiB" | "TiB";

const UNITS: { id: UnitId; label: string; bytes: number; group: "Decimal (SI)" | "Binary (IEC)" }[] = [
  { id: "B", label: "Bytes (B)", bytes: 1, group: "Decimal (SI)" },
  { id: "KB", label: "Kilobytes (KB)", bytes: 1e3, group: "Decimal (SI)" },
  { id: "MB", label: "Megabytes (MB)", bytes: 1e6, group: "Decimal (SI)" },
  { id: "GB", label: "Gigabytes (GB)", bytes: 1e9, group: "Decimal (SI)" },
  { id: "TB", label: "Terabytes (TB)", bytes: 1e12, group: "Decimal (SI)" },
  { id: "KiB", label: "Kibibytes (KiB)", bytes: 1024, group: "Binary (IEC)" },
  { id: "MiB", label: "Mebibytes (MiB)", bytes: 1024 ** 2, group: "Binary (IEC)" },
  { id: "GiB", label: "Gibibytes (GiB)", bytes: 1024 ** 3, group: "Binary (IEC)" },
  { id: "TiB", label: "Tebibytes (TiB)", bytes: 1024 ** 4, group: "Binary (IEC)" },
];

function formatNumber(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val === 0) return "0";
  if (val >= 0.0001 && val < 1e9) {
    return Number(val.toPrecision(8)).toString();
  }
  return val.toExponential(4);
}

const guide = {
  slug: "data-size-converter",
  steps: [
    "Enter a numeric value and select the source unit.",
    "View instant conversions across both Decimal (base-1000) and Binary (base-1024) units.",
    "Click any row's Copy button to copy the converted value.",
  ],
  benefit: "Compare decimal and binary storage units in one view. This helps explain why the same file size can look different in two applications.",
  questions: [
    ["How many bytes are in a KB?", "The decimal KB uses 1,000 bytes."],
    ["How is KiB different?", "One KiB contains 1,024 bytes."],
    ["Is MB the same as MiB?", "One MB is 1,000,000 bytes. One MiB is 1,048,576 bytes."],
    ["Does B mean bits or bytes?", "Uppercase B represents bytes. There are eight bits in a byte."],
    ["Can I copy just one conversion?", "Use the Copy control beside the unit you need."],
  ],
  related: ["unit-converter", "number-base-converter", "image-compressor", "pdf-compressor", "percentage-calculator", "text-to-binary"],
} satisfies ToolGuide;

export default function DataSizeConverterPage() {
  const [value, setValue] = useState("1");
  const [fromUnit, setFromUnit] = useState<UnitId>("GB");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const results = useMemo(() => {
    const num = parseFloat(value);
    if (Number.isNaN(num) || num < 0) return null;
    const source = UNITS.find((u) => u.id === fromUnit)!;
    const totalBytes = num * source.bytes;
    return UNITS.map((u) => ({
      ...u,
      converted: formatNumber(totalBytes / u.bytes),
    }));
  }, [value, fromUnit]);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Data Size Converter"
      description="Convert between Bytes, KB, MB, GB, TB (decimal SI) and KiB, MiB, GiB, TiB (binary IEC) instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="data-size-value" className="text-[13px] font-[500] text-[#0A0A0A]">Value</label>
            <input
              id="data-size-value"
              type="number"
              min={0}
              step="any"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter size..."
              className="h-10 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="data-size-unit" className="text-[13px] font-[500] text-[#0A0A0A]">From Unit</label>
            <select
              id="data-size-unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value as UnitId)}
              className="h-10 px-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {results ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA]"
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="text-[11px] font-[500] text-[#737373]">{item.label}</span>
                  <span className="text-[15px] font-[600] font-mono text-[#0A0A0A] truncate">
                    {item.converted}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.converted)}
                  className="h-7 px-2.5 shrink-0 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
                >
                  {copiedId === item.id ? "Copied!" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] text-[13px] text-[#737373]">
            Enter a valid non-negative number to see conversions.
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
