"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "Every minute", expr: "* * * * *" },
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Every hour", expr: "0 * * * *" },
  { label: "Daily at midnight", expr: "0 0 * * *" },
  { label: "Weekdays at 9 AM", expr: "0 9 * * 1-5" },
  { label: "Monthly on 1st", expr: "0 0 1 * *" },
];

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DOW_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function parseField(field: string, min: number, max: number, names?: string[]): Set<number> | null {
  const result = new Set<number>();
  const parts = field.split(",");

  for (const part of parts) {
    let normalized = part.trim().toUpperCase();
    if (names) {
      names.forEach((name, idx) => {
        normalized = normalized.replace(new RegExp(`\\b${name}\\b`, "g"), String(min + idx));
      });
    }

    const [rangePart, stepPart] = normalized.split("/");
    const step = stepPart !== undefined ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step < 1) return null;

    if (rangePart === "*") {
      for (let i = min; i <= max; i += step) result.add(i);
    } else if (rangePart.includes("-")) {
      const [startStr, endStr] = rangePart.split("-");
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < min || end > max || start > end) {
        return null;
      }
      for (let i = start; i <= end; i += step) result.add(i);
    } else {
      const val = Number(rangePart);
      if (!Number.isInteger(val) || val < min || val > max) return null;
      if (stepPart !== undefined) {
        for (let i = val; i <= max; i += step) result.add(i);
      } else {
        result.add(val);
      }
    }
  }

  return result.size > 0 ? result : null;
}

function describeCron(fields: string[]): string {
  const [min, hour, dom, mon, dow] = fields;
  const parts: string[] = [];

  if (min === "*" && hour === "*") parts.push("Every minute");
  else if (min.startsWith("*/") && hour === "*") parts.push(`Every ${min.slice(2)} minutes`);
  else if (hour === "*") parts.push(`At minute ${min} of every hour`);
  else parts.push(`At ${hour.padStart(2, "0")}:${min.padStart(2, "0")}`);

  if (dom !== "*") parts.push(`on day ${dom} of the month`);
  if (mon !== "*") parts.push(`in month ${mon}`);
  if (dow !== "*") parts.push(`on weekday ${dow}`);

  return parts.join(", ");
}

function getNextRuns(
  mins: Set<number>,
  hours: Set<number>,
  doms: Set<number>,
  mons: Set<number>,
  dows: Set<number>,
  count = 5
): Date[] {
  const runs: Date[] = [];
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  let iterations = 0;
  const maxIterations = 60 * 24 * 366; // up to 1 year

  while (runs.length < count && iterations < maxIterations) {
    iterations++;
    const m = cursor.getMinutes();
    const h = cursor.getHours();
    const d = cursor.getDate();
    const mo = cursor.getMonth() + 1;
    const dw = cursor.getDay();

    if (mins.has(m) && hours.has(h) && doms.has(d) && mons.has(mo) && dows.has(dw)) {
      runs.push(new Date(cursor));
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return runs;
}

const guide = {
  slug: "cron-parser",
  steps: [
    "Enter a five-field cron expression or choose a preset.",
    "Compare the schedule description with the minute, hour and day you intended.",
    "Check the next five run times against the timezone on your scheduler.",
  ],
  benefit: "Check the next few runs before you save a recurring task. A list of actual dates is easier to verify than a row of asterisks.",
  questions: [
    ["How many fields should I enter?", "Use minute, hour, day of month, month and weekday in that order."],
    ["What does */5 in the first field mean?", "It selects every fifth minute, starting at minute zero."],
    ["Can I preview a weekday schedule?", "Try 0 9 * * 1-5 and inspect the upcoming dates."],
    ["Why do the times differ from my server?", "The preview uses browser time. Check which timezone your scheduler uses."],
    ["Does this schedule anything?", "It only interprets the expression. Save the schedule in the system that will run it."],
  ],
  related: ["timestamp-converter", "timezone-converter", "date-calculator", "pomodoro-timer", "stopwatch", "http-status-codes"],
} satisfies ToolGuide;

export default function CronParserPage() {
  const [expr, setExpr] = useState("*/5 * * * *");

  const parsed = useMemo(() => {
    const fields = expr.trim().split(/\s+/);
    if (fields.length !== 5) {
      return { valid: false as const, error: "Cron expression must have exactly 5 fields: minute hour day month weekday." };
    }

    const mins = parseField(fields[0], 0, 59);
    const hours = parseField(fields[1], 0, 23);
    const doms = parseField(fields[2], 1, 31);
    const mons = parseField(fields[3], 1, 12, MONTH_NAMES);
    const dows = parseField(fields[4], 0, 6, DOW_NAMES);

    if (!mins) return { valid: false as const, error: `Invalid minute field: "${fields[0]}"` };
    if (!hours) return { valid: false as const, error: `Invalid hour field: "${fields[1]}"` };
    if (!doms) return { valid: false as const, error: `Invalid day-of-month field: "${fields[2]}"` };
    if (!mons) return { valid: false as const, error: `Invalid month field: "${fields[3]}"` };
    if (!dows) return { valid: false as const, error: `Invalid day-of-week field: "${fields[4]}"` };

    const description = describeCron(fields);
    const nextRuns = getNextRuns(mins, hours, doms, mons, dows, 5);

    return { valid: true as const, fields, description, nextRuns };
  }, [expr]);

  return (
    <ToolPageWrapper
      toolName="Cron Expression Parser"
      description="Parse and validate 5-field cron expressions, read human-friendly schedules, and preview upcoming execution times."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="cron-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
            Cron Expression (5 fields)
          </label>
          <input
            id="cron-input"
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="*/5 * * * *"
            spellCheck={false}
            className={cn(
              "w-full px-4 py-3 rounded-[8px] border bg-[#F5F5F5] font-mono text-[16px] tracking-wider text-[#0A0A0A] outline-none transition-colors focus:bg-white",
              !parsed.valid ? "border-red-300 focus:border-red-400" : "border-[#E5E5E5] focus:border-[#0A0A0A]"
            )}
          />
          <div className="flex flex-wrap gap-1.5 mt-1">
            {PRESETS.map((p) => (
              <button
                key={p.expr}
                type="button"
                onClick={() => setExpr(p.expr)}
                className={cn(
                  "px-2.5 py-1 rounded-[6px] text-[12px] font-[500] transition-colors cursor-pointer",
                  expr.trim() === p.expr
                    ? "bg-[#0A0A0A] text-white"
                    : "bg-[#F5F5F5] text-[#525252] hover:bg-[#EBEBEB]"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {!parsed.valid ? (
          <div className="p-4 rounded-[8px] border border-red-200 bg-red-50 text-red-700 text-[13px] font-mono">
            {parsed.error}
          </div>
        ) : (
          <>
            <div className="p-4 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-1">
              <span className="text-[11px] font-[500] text-[#737373] uppercase tracking-wider">
                Human-Readable Schedule
              </span>
              <span className="text-[15px] font-[500] text-[#0A0A0A]">
                {parsed.description}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {["Minute", "Hour", "Day (Mo)", "Month", "Weekday"].map((label, idx) => (
                <div key={label} className="p-3 rounded-[8px] border border-[#E5E5E5] bg-white text-center">
                  <div className="text-[11px] text-[#737373] mb-1">{label}</div>
                  <div className="font-mono text-[14px] font-[600] text-[#0A0A0A]">
                    {parsed.fields[idx]}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-[500] text-[#0A0A0A]">
                Next 5 Scheduled Runs (Local Time)
              </span>
              <div className="rounded-[8px] border border-[#E5E5E5] bg-white divide-y divide-[#F0F0F0]">
                {parsed.nextRuns.length === 0 ? (
                  <div className="p-4 text-[13px] text-[#737373]">
                    No matching runs found within the next year.
                  </div>
                ) : (
                  parsed.nextRuns.map((date, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-[13px] font-mono">
                      <span className="text-[#737373]">#{idx + 1}</span>
                      <span className="text-[#0A0A0A]">{date.toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
