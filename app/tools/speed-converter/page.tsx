"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

type SpeedUnit = "mph" | "kph" | "mps" | "knots" | "fps" | "mach";

const UNITS: { id: SpeedUnit; label: string; toMps: number }[] = [
  { id: "mph", label: "Miles per hour (MPH)", toMps: 0.44704 },
  { id: "kph", label: "Kilometers per hour (KPH)", toMps: 1 / 3.6 },
  { id: "mps", label: "Meters per second (m/s)", toMps: 1 },
  { id: "knots", label: "Knots (kn)", toMps: 0.514444 },
  { id: "fps", label: "Feet per second (ft/s)", toMps: 0.3048 },
  { id: "mach", label: "Mach (at sea level)", toMps: 343 },
];

function formatSpeed(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val === 0) return "0";
  return Number(val.toPrecision(6)).toString();
}

const guide = {
  slug: "speed-converter",
  steps: [
    "Enter a speed value and select its unit.",
    "All other speed units update automatically.",
    "Copy any converted value with one click.",
  ],
  benefit: "Convert one measurement into road, scientific and nautical speed units at the same time. You can compare several results without repeating the arithmetic.",
  questions: [
    ["What is 10 meters per second in kilometers per hour?", "It is 36 kilometers per hour."],
    ["Are KPH and km/h the same unit?", "Both mean kilometers per hour."],
    ["What is a knot?", "One knot is one nautical mile per hour."],
    ["Why is Mach approximate?", "The calculator uses a fixed reference of 343 meters per second. The actual speed of sound varies with conditions."],
    ["Can I convert feet per second?", "Choose feet per second as the source or read that row in the results."],
  ],
  related: ["unit-converter", "stopwatch", "date-calculator", "percentage-calculator", "data-size-converter", "timezone-converter"],
} satisfies ToolGuide;

export default function SpeedConverterPage() {
  const [value, setValue] = useState("60");
  const [fromUnit, setFromUnit] = useState<SpeedUnit>("mph");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const results = useMemo(() => {
    const num = parseFloat(value);
    if (Number.isNaN(num) || num < 0) return null;
    const source = UNITS.find((u) => u.id === fromUnit)!;
    const mps = num * source.toMps;
    return UNITS.map((u) => ({
      ...u,
      converted: formatSpeed(mps / u.toMps),
    }));
  }, [value, fromUnit]);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Speed Converter"
      description="Convert speeds between MPH, KPH, meters per second (m/s), Knots, ft/s, and Mach instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="speed-value" className="text-[13px] font-[500] text-[#0A0A0A]">Speed</label>
            <input
              id="speed-value"
              type="number"
              min={0}
              step="any"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter speed..."
              className="h-10 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] focus:bg-white"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="speed-unit" className="text-[13px] font-[500] text-[#0A0A0A]">From Unit</label>
            <select
              id="speed-unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value as SpeedUnit)}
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
