"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type UnitSystem = "metric" | "imperial";

function getBmiCategory(bmi: number) {
  if (bmi < 18.5) {
    return { label: "Underweight", range: "< 18.5", badgeClass: "bg-[#F5F5F5] text-[#525252] border-[#E5E5E5]" };
  }
  if (bmi < 25) {
    return { label: "Normal weight", range: "18.5 – 24.9", badgeClass: "bg-[#0A0A0A] text-white border-[#0A0A0A]" };
  }
  if (bmi < 30) {
    return { label: "Overweight", range: "25.0 – 29.9", badgeClass: "bg-[#F5F5F5] text-[#0A0A0A] border-[#D4D4D4]" };
  }
  return { label: "Obese", range: "≥ 30.0", badgeClass: "bg-[#F5F5F5] text-[#0A0A0A] border-[#A3A3A3]" };
}

const guide = {
  slug: "bmi-calculator",
  steps: [
    "Choose metric or imperial units for an adult example.",
    "Enter the height and weight in the units shown beside the fields.",
    "Read the calculated value as a screening estimate. Adult categories do not apply to children or teens.",
  ],
  benefit: "See which units go into the adult BMI formula and how the calculation works. The number alone cannot describe an individual’s health.",
  questions: [
    ["Which unit systems are available?", "Metric uses centimeters and kilograms. Imperial uses feet, inches and pounds."],
    ["How is the number calculated?", "The metric formula divides weight in kilograms by height in meters squared."],
    ["Can I use the adult categories for children or teens?", "No. Ages 2 through 19 require age- and sex-specific interpretation by a qualified professional."],
    ["Does BMI directly measure body fat?", "No. It cannot distinguish fat, muscle and bone mass."],
    ["Can this result diagnose a condition?", "No. BMI is a screening measure. A clinician can interpret it with other health information."],
  ],
  related: ["unit-converter", "date-calculator", "percentage-calculator", "aspect-ratio-calculator", "speed-converter", "stopwatch"],
} satisfies ToolGuide;

export default function BmiCalculatorPage() {
  const [unit, setUnit] = useState<UnitSystem>("metric");
  const [heightCm, setHeightCm] = useState("175");
  const [weightKg, setWeightKg] = useState("70");
  const [heightFt, setHeightFt] = useState("5");
  const [heightIn, setHeightIn] = useState("9");
  const [weightLbs, setWeightLbs] = useState("154");

  const result = useMemo(() => {
    let heightMeters = 0;
    let weightInKg = 0;

    if (unit === "metric") {
      const h = parseFloat(heightCm);
      const w = parseFloat(weightKg);
      if (isNaN(h) || h <= 0 || isNaN(w) || w <= 0) return null;
      heightMeters = h / 100;
      weightInKg = w;
    } else {
      const ft = parseFloat(heightFt) || 0;
      const inches = parseFloat(heightIn) || 0;
      const totalInches = ft * 12 + inches;
      const lbs = parseFloat(weightLbs);
      if (totalInches <= 0 || isNaN(lbs) || lbs <= 0) return null;
      heightMeters = totalInches * 0.0254;
      weightInKg = lbs * 0.45359237;
    }

    const bmi = weightInKg / (heightMeters * heightMeters);
    const category = getBmiCategory(bmi);

    // Healthy BMI range: 18.5 to 24.9
    const minHealthyKg = 18.5 * heightMeters * heightMeters;
    const maxHealthyKg = 24.9 * heightMeters * heightMeters;

    const minHealthyDisplay =
      unit === "metric"
        ? `${minHealthyKg.toFixed(1)} kg`
        : `${(minHealthyKg / 0.45359237).toFixed(1)} lbs`;
    const maxHealthyDisplay =
      unit === "metric"
        ? `${maxHealthyKg.toFixed(1)} kg`
        : `${(maxHealthyKg / 0.45359237).toFixed(1)} lbs`;

    // Position on 15..40 scale
    const scalePct = Math.min(100, Math.max(0, ((bmi - 15) / (40 - 15)) * 100));

    return {
      bmi,
      category,
      minHealthyDisplay,
      maxHealthyDisplay,
      scalePct,
    };
  }, [unit, heightCm, weightKg, heightFt, heightIn, weightLbs]);

  return (
    <ToolPageWrapper
      toolName="BMI & Ideal Weight Calculator"
      description="Calculate BMI from adult measurements in metric or imperial units. Adult ranges do not apply to children or teens."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(["metric", "imperial"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "h-8 px-4 rounded-[8px] text-[12px] font-[500] capitalize transition-colors",
                  unit === u
                    ? "bg-[#0A0A0A] text-white"
                    : "bg-[#FAFAFA] border border-[#E5E5E5] text-[#525252] hover:bg-[#F5F5F5]"
                )}
              >
                {u === "metric" ? "Metric (cm / kg)" : "Imperial (ft, in / lbs)"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setHeightCm("175");
              setWeightKg("70");
              setHeightFt("5");
              setHeightIn("9");
              setWeightLbs("154");
            }}
            className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
          >
            Reset
          </button>
        </div>

        {unit === "metric" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <label htmlFor="bmi-height-cm" className="text-[12px] font-[500] text-[#525252]">Height (cm)</label>
              <input
                id="bmi-height-cm"
                type="number"
                min="1"
                step="any"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <label className="text-[12px] font-[500] text-[#525252]">Weight (kg)</label>
              <input
                type="number"
                min="1"
                step="any"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <label className="text-[12px] font-[500] text-[#525252]">Height (feet)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={heightFt}
                onChange={(e) => setHeightFt(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <label className="text-[12px] font-[500] text-[#525252]">Height (inches)</label>
              <input
                type="number"
                min="0"
                max="11"
                step="any"
                value={heightIn}
                onChange={(e) => setHeightIn(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <label className="text-[12px] font-[500] text-[#525252]">Weight (lbs)</label>
              <input
                type="number"
                min="1"
                step="any"
                value={weightLbs}
                onChange={(e) => setWeightLbs(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
          </div>
        )}

        {result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#0A0A0A] text-white rounded-[10px] p-4 flex flex-col gap-2">
                <span className="text-[11px] text-[#A3A3A3] uppercase tracking-[0.04em]">Your BMI</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-[28px] font-[600] tracking-[-0.02em] tabular-nums">
                    {result.bmi.toFixed(1)}
                  </span>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-[11px] font-[500] border",
                      result.category.badgeClass
                    )}
                  >
                    {result.category.label}
                  </span>
                </div>
                <span className="text-[11px] text-[#A3A3A3]">
                  Category range: {result.category.range}
                </span>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2 justify-center">
                <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">
                  Healthy Weight Range (BMI 18.5 – 24.9)
                </span>
                <span className="text-[20px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                  {result.minHealthyDisplay} – {result.maxHealthyDisplay}
                </span>
                <span className="text-[11px] text-[#737373]">
                  Based on WHO adult BMI guidelines
                </span>
              </div>
            </div>

            {/* BMI Scale Bar */}
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] text-[#737373] tabular-nums">
                <span>15 (Underweight)</span>
                <span>18.5 (Normal)</span>
                <span>25 (Overweight)</span>
                <span>30+ (Obese)</span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-[#E5E5E5] overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 w-2 bg-[#0A0A0A] rounded-full -translate-x-1/2"
                  style={{ left: `${result.scalePct}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-6 text-center text-[13px] text-[#737373]">
            Enter a valid height and weight to calculate your BMI.
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
