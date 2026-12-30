"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function calculateDateDiff(startStr: string, endStr: string) {
  if (!startStr || !endStr) return null;
  const start = new Date(startStr + "T00:00:00");
  const end = new Date(endStr + "T00:00:00");
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;

  const isNegative = end < start;
  const d1 = isNegative ? end : start;
  const d2 = isNegative ? start : end;

  let years = d2.getFullYear() - d1.getFullYear();
  let months = d2.getMonth() - d1.getMonth();
  let days = d2.getDate() - d1.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalMs = d2.getTime() - d1.getTime();
  const totalDays = Math.round(totalMs / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;

  return {
    isNegative,
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remainingDays,
    totalHours,
    totalMinutes,
  };
}

const guide = {
  slug: "date-calculator",
  steps: [
    "Switch between 'Date Difference' and 'Age Calculator' modes.",
    "Pick your start and end dates (or your date of birth).",
    "View the exact breakdown in years, months, days, total weeks, and total hours.",
  ],
  benefit: "Compare a calendar interval with its total days or weeks. Age mode also shows how long remains until the next birthday.",
  questions: [
    ["Which mode compares two dates?", "Choose Date Difference and set the start and end dates."],
    ["Can I use a birth date?", "Switch to Age Calculator to compare a birth date with today."],
    ["Why do months have different day totals?", "Calendar months range from 28 to 31 days."],
    ["Does the result exclude weekends?", "It counts calendar time. Weekends and holidays are included."],
    ["How can I check the counting convention?", "Try two consecutive dates. The elapsed interval between them is one day."],
  ],
  related: ["timestamp-converter", "timezone-converter", "cron-parser", "pomodoro-timer", "stopwatch", "compound-interest-calculator"],
} satisfies ToolGuide;

export default function DateCalculatorPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [mode, setMode] = useState<"diff" | "age">("diff");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState(today);
  const [birthDate, setBirthDate] = useState("1998-06-15");

  const diffResult = useMemo(
    () => calculateDateDiff(startDate, endDate),
    [startDate, endDate]
  );

  const ageResult = useMemo(() => {
    const res = calculateDateDiff(birthDate, today);
    if (!res) return null;
    const b = new Date(birthDate + "T00:00:00");
    const t = new Date(today + "T00:00:00");
    const nextBday = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (nextBday < t) nextBday.setFullYear(t.getFullYear() + 1);
    const daysToNext = Math.round((nextBday.getTime() - t.getTime()) / 86400000);
    return { ...res, daysToNext };
  }, [birthDate, today]);

  return (
    <ToolPageWrapper
      toolName="Date Difference & Age Calculator"
      description="Calculate the exact duration between two dates in years, months, weeks, and days, or find your exact age and next birthday countdown."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Mode Tabs & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("diff")}
              className={cn(
                "h-8 px-4 rounded-[8px] text-[12px] font-[500] transition-colors",
                mode === "diff"
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              Date Difference
            </button>
            <button
              type="button"
              onClick={() => setMode("age")}
              className={cn(
                "h-8 px-4 rounded-[8px] text-[12px] font-[500] transition-colors",
                mode === "age"
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              Age Calculator
            </button>
          </div>
          <div className="flex items-center gap-2">
            {mode === "diff" && (
              <button
                type="button"
                onClick={() => {
                  setStartDate(endDate);
                  setEndDate(startDate);
                }}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                Swap Dates
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (mode === "diff") {
                  setStartDate("2025-01-01");
                  setEndDate(today);
                } else {
                  setBirthDate("1998-06-15");
                }
              }}
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {mode === "diff" ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-[12px] border border-[#E5E5E5] bg-[#FAFAFA]">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="start-date" className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
                    Start Date
                  </label>
                  <button
                    type="button"
                    onClick={() => setStartDate(today)}
                    className="text-[11px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors"
                  >
                    Today
                  </button>
                </div>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="end-date" className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
                    End Date
                  </label>
                  <button
                    type="button"
                    onClick={() => setEndDate(today)}
                    className="text-[11px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors"
                  >
                    Today
                  </button>
                </div>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            {diffResult && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3 p-5 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em] mb-1">
                    Exact Duration {diffResult.isNegative ? "(End is before Start)" : ""}
                  </div>
                  <div className="text-[24px] font-[600] text-[#0A0A0A]">
                    {diffResult.years} {diffResult.years === 1 ? "year" : "years"},{" "}
                    {diffResult.months} {diffResult.months === 1 ? "month" : "months"},{" "}
                    {diffResult.days} {diffResult.days === 1 ? "day" : "days"}
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Total Days</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {diffResult.totalDays.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Total Weeks</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {diffResult.totalWeeks.toLocaleString()}w {diffResult.remainingDays}d
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Total Hours</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {diffResult.totalHours.toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-[#FAFAFA]">
              <label htmlFor="birth-date" className="block text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em] mb-1.5">
                Date of Birth
              </label>
              <input
                id="birth-date"
                type="date"
                value={birthDate}
                max={today}
                onChange={(e) => setBirthDate(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A] w-full sm:w-64"
              />
            </div>

            {ageResult && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3 p-5 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em] mb-1">
                    Your Exact Age
                  </div>
                  <div className="text-[24px] font-[600] text-[#0A0A0A]">
                    {ageResult.years} years, {ageResult.months} months, {ageResult.days} days
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Next Birthday</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {ageResult.daysToNext === 0 ? "Today! 🎉" : `In ${ageResult.daysToNext} days`}
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Days Lived</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {ageResult.totalDays.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 rounded-[12px] border border-[#E5E5E5] bg-white">
                  <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.04em]">Hours Lived</div>
                  <div className="text-[20px] font-[600] font-mono text-[#0A0A0A] mt-1">
                    {ageResult.totalHours.toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
