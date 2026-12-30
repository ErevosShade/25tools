"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Category = "length" | "weight" | "temperature" | "area" | "volume" | "data";

interface UnitDef {
  id: string;
  label: string;
  factor?: number; // relative to base unit
}

const CATEGORIES: { id: Category; label: string; units: UnitDef[] }[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "m", label: "Meters (m)", factor: 1 },
      { id: "km", label: "Kilometers (km)", factor: 1000 },
      { id: "cm", label: "Centimeters (cm)", factor: 0.01 },
      { id: "mm", label: "Millimeters (mm)", factor: 0.001 },
      { id: "mi", label: "Miles (mi)", factor: 1609.344 },
      { id: "yd", label: "Yards (yd)", factor: 0.9144 },
      { id: "ft", label: "Feet (ft)", factor: 0.3048 },
      { id: "in", label: "Inches (in)", factor: 0.0254 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    units: [
      { id: "kg", label: "Kilograms (kg)", factor: 1 },
      { id: "g", label: "Grams (g)", factor: 0.001 },
      { id: "mg", label: "Milligrams (mg)", factor: 0.000001 },
      { id: "lb", label: "Pounds (lb)", factor: 0.45359237 },
      { id: "oz", label: "Ounces (oz)", factor: 0.028349523125 },
      { id: "t", label: "Metric Tons (t)", factor: 1000 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      { id: "c", label: "Celsius (°C)" },
      { id: "f", label: "Fahrenheit (°F)" },
      { id: "k", label: "Kelvin (K)" },
    ],
  },
  {
    id: "area",
    label: "Area",
    units: [
      { id: "sqm", label: "Square Meters (m²)", factor: 1 },
      { id: "sqkm", label: "Square Kilometers (km²)", factor: 1_000_000 },
      { id: "sqft", label: "Square Feet (ft²)", factor: 0.09290304 },
      { id: "acre", label: "Acres", factor: 4046.8564224 },
      { id: "ha", label: "Hectares (ha)", factor: 10000 },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      { id: "l", label: "Liters (L)", factor: 1 },
      { id: "ml", label: "Milliliters (mL)", factor: 0.001 },
      { id: "gal", label: "US Gallons (gal)", factor: 3.785411784 },
      { id: "cup", label: "US Cups", factor: 0.2365882365 },
      { id: "floz", label: "US Fluid Ounces (fl oz)", factor: 0.0295735296 },
    ],
  },
  {
    id: "data",
    label: "Data Storage",
    units: [
      { id: "b", label: "Bytes (B)", factor: 1 },
      { id: "kb", label: "Kilobytes (KB)", factor: 1024 },
      { id: "mb", label: "Megabytes (MB)", factor: 1024 ** 2 },
      { id: "gb", label: "Gigabytes (GB)", factor: 1024 ** 3 },
      { id: "tb", label: "Terabytes (TB)", factor: 1024 ** 4 },
    ],
  },
];

function convertValue(val: number, fromId: string, toId: string, category: Category): number {
  if (category === "temperature") {
    let celsius = val;
    if (fromId === "f") celsius = (val - 32) * (5 / 9);
    else if (fromId === "k") celsius = val - 273.15;

    if (toId === "c") return celsius;
    if (toId === "f") return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const cat = CATEGORIES.find((c) => c.id === category)!;
  const fromUnit = cat.units.find((u) => u.id === fromId)!;
  const toUnit = cat.units.find((u) => u.id === toId)!;
  const baseVal = val * (fromUnit.factor ?? 1);
  return baseVal / (toUnit.factor ?? 1);
}

const guide = {
  slug: "unit-converter",
  steps: [
    "Select a measurement category (Length, Weight, Temperature, Area, Volume, or Data).",
    "Enter the value and choose your source and target units.",
    "View the converted result instantly.",
  ],
  benefit: "Compare measurements without looking up a separate factor for every pair. Temperature conversions also account for the different zero points of each scale.",
  questions: [
    ["Which categories are included?", "Choose length, weight, temperature, area, volume or data storage."],
    ["Can I convert meters to square meters?", "Length and area need different information. Supply both dimensions to calculate area first."],
    ["What temperature makes a useful check?", "Zero degrees Celsius corresponds to 32 degrees Fahrenheit."],
    ["Why are some results rounded?", "A converted value can have more decimal places than the display shows."],
    ["Where can I compare binary and decimal storage units?", "Open Data Size Converter for both sets of units side by side."],
  ],
  related: ["speed-converter", "data-size-converter", "percentage-calculator", "aspect-ratio-calculator", "number-base-converter", "bmi-calculator"],
} satisfies ToolGuide;

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("length");
  const [fromUnit, setFromUnit] = useState("km");
  const [toUnit, setToUnit] = useState("mi");
  const [amount, setAmount] = useState("1");
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const currentCat = CATEGORIES.find((c) => c.id === category)!;

  const handleCategoryChange = (newCat: Category) => {
    setCategory(newCat);
    const units = CATEGORIES.find((c) => c.id === newCat)!.units;
    setFromUnit(units[0].id);
    setToUnit(units[1]?.id ?? units[0].id);
  };

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (Number.isNaN(num)) return "";
    const res = convertValue(num, fromUnit, toUnit, category);
    return Number.isInteger(res) ? String(res) : Number(res.toPrecision(8)).toString();
  }, [amount, fromUnit, toUnit, category]);

  return (
    <ToolPageWrapper
      toolName="Unit Converter"
      description="Convert between Length, Weight, Temperature, Area, Volume, and Data Storage units accurately."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCategoryChange(c.id)}
              className={cn(
                "h-8 px-3.5 rounded-[8px] border text-[13px] font-[500] transition-colors duration-100",
                category === c.id
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="unit-from-select" className="text-[13px] font-[500] text-[#0A0A0A]">From</label>
            <select
              id="unit-from-select"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
            >
              {currentCat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
            <input
              id="unit-from-input"
              aria-label="From value"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-10 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[15px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="unit-to-select" className="text-[13px] font-[500] text-[#0A0A0A]">To</label>
              <button
                type="button"
                onClick={() => handleCopy(result)}
                disabled={!result}
                className="h-6 px-2 rounded-[5px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 transition-colors"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <select
              id="unit-to-select"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
            >
              {currentCat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
            <input
              id="unit-to-output"
              aria-label="Converted value"
              type="text"
              value={result}
              readOnly
              className="h-10 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[15px] font-[600] text-[#0A0A0A] outline-none"
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
