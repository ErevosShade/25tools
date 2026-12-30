"use client";

import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const POPULAR_TIMEZONES = [
  { id: "UTC", label: "UTC (Coordinated Universal Time)" },
  { id: "America/New_York", label: "New York (ET)" },
  { id: "America/Chicago", label: "Chicago (CT)" },
  { id: "America/Denver", label: "Denver (MT)" },
  { id: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { id: "Europe/London", label: "London (GMT/BST)" },
  { id: "Europe/Paris", label: "Paris (CET/CEST)" },
  { id: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { id: "Asia/Dubai", label: "Dubai (GST)" },
  { id: "Asia/Kolkata", label: "India (IST)" },
  { id: "Asia/Singapore", label: "Singapore (SGT)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)" },
  { id: "Asia/Shanghai", label: "Shanghai (CST)" },
  { id: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
  { id: "Pacific/Auckland", label: "Auckland (NZST/NZDT)" },
];

function formatInTimezone(date: Date, tz: string) {
  try {
    const timeStr = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);

    const dateStr = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);

    const offsetParts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const offset = offsetParts.find((p) => p.type === "timeZoneName")?.value || "";

    return { timeStr, dateStr, offset };
  } catch {
    return { timeStr: "Invalid", dateStr: "Invalid timezone", offset: "" };
  }
}

const emptySubscribe = () => () => {};

const guide = {
  slug: "timezone-converter",
  steps: [
    "Choose 'Live Clock' to watch global timezones tick in real time, or switch to 'Custom Time' to convert a specific date and time.",
    "Select your source timezone when converting a custom time.",
    "Click any timezone pill below to add or remove it from your comparison board.",
  ],
  benefit: "Compare several cities for a meeting on a particular date. One view makes it easier to notice when an evening call becomes the next morning elsewhere.",
  questions: [
    ["What is Live Clock for?", "It displays the current time in the selected zones."],
    ["Can I plan a future call?", "Choose Custom Time, set the date and time, then confirm the source zone."],
    ["How do I remove a city?", "Select its timezone pill again to remove it from the board."],
    ["Why did the time difference change?", "Some regions observe daylight saving time on different dates. Check the actual meeting date."],
    ["Can two cities show different days?", "Yes. Check the date as well as the clock time before sending an invitation."],
  ],
  related: ["timestamp-converter", "date-calculator", "cron-parser", "stopwatch", "pomodoro-timer", "unit-converter"],
} satisfies ToolGuide;

export default function TimezoneConverterPage() {
  const localTz = useSyncExternalStore(
    emptySubscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC"
  );
  const [sourceTzOverride, setSourceTzOverride] = useState<string | null>(null);
  const sourceTz = sourceTzOverride ?? localTz;
  const [dateInput, setDateInput] = useState("");
  const [timeInput, setTimeInput] = useState("");
  const [useLiveNow, setUseLiveNow] = useState(true);
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedZones, setSelectedZones] = useState<string[]>([
    "UTC",
    "America/New_York",
    "Europe/London",
    "Asia/Kolkata",
    "Asia/Tokyo",
  ]);
  const [copiedTz, setCopiedTz] = useState<string | null>(null);

  useEffect(() => {
    if (!useLiveNow) return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [useLiveNow]);

  const targetDate = useMemo(() => {
    if (useLiveNow) return now;
    if (!dateInput) return now;
    const iso = `${dateInput}T${timeInput || "00:00"}:00`;
    const parsed = new Date(iso);
    if (isNaN(parsed.getTime())) return now;
    // Adjust for sourceTz offset relative to local browser
    try {
      const localStr = parsed.toLocaleString("en-US", { timeZone: localTz });
      const sourceStr = parsed.toLocaleString("en-US", { timeZone: sourceTz });
      const diff = new Date(localStr).getTime() - new Date(sourceStr).getTime();
      return new Date(parsed.getTime() + diff);
    } catch {
      return parsed;
    }
  }, [useLiveNow, now, dateInput, timeInput, localTz, sourceTz]);

  const toggleZone = (tz: string) => {
    setSelectedZones((prev) =>
      prev.includes(tz) ? prev.filter((z) => z !== tz) : [...prev, tz]
    );
  };

  const copyTime = async (tz: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedTz(tz);
    setTimeout(() => setCopiedTz(null), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="World Timezone Converter"
      description="Convert dates and times across global timezones simultaneously. Compare UTC, EST, PST, GMT, IST, JST, and more."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Mode & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-[12px] border border-[#E5E5E5] bg-[#FAFAFA]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseLiveNow(true)}
              className={cn(
                "h-8 px-3.5 rounded-[8px] text-[12px] font-[500] transition-colors",
                useLiveNow
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              Live Clock
            </button>
            <button
              type="button"
              onClick={() => {
                if (!dateInput) {
                  const d = new Date();
                  const yyyy = d.getFullYear();
                  const mm = String(d.getMonth() + 1).padStart(2, "0");
                  const dd = String(d.getDate()).padStart(2, "0");
                  setDateInput(`${yyyy}-${mm}-${dd}`);
                  setTimeInput(d.toTimeString().slice(0, 5));
                }
                setUseLiveNow(false);
              }}
              className={cn(
                "h-8 px-3.5 rounded-[8px] text-[12px] font-[500] transition-colors",
                !useLiveNow
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              Custom Time
            </button>
          </div>

          {!useLiveNow && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sourceTz}
                onChange={(e) => setSourceTzOverride(e.target.value)}
                className="h-8 px-2.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
              >
                {!POPULAR_TIMEZONES.some((t) => t.id === localTz) && (
                  <option value={localTz}>{localTz} (Local)</option>
                )}
                {POPULAR_TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id}>
                    {tz.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="h-8 px-2.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
              />
              <input
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="h-8 px-2.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
              />
            </div>
          )}

          <div className="text-[11px] text-[#6B6B6B]">
            Your local: <span className="font-mono text-[#0A0A0A]">{localTz}</span>
          </div>
        </div>

        {/* Timezone Selector Pills */}
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
            Toggle Timezones ({selectedZones.length} active)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_TIMEZONES.map((tz) => {
              const active = selectedZones.includes(tz.id);
              return (
                <button
                  key={tz.id}
                  type="button"
                  onClick={() => toggleZone(tz.id)}
                  className={cn(
                    "h-7 px-2.5 rounded-[6px] text-[11px] font-[500] border transition-colors",
                    active
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  {tz.label.split(" (")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {selectedZones.map((tz) => {
            const info = formatInTimezone(targetDate, tz);
            const labelObj = POPULAR_TIMEZONES.find((t) => t.id === tz);
            const displayTitle = labelObj ? labelObj.label : tz;
            const fullCopy = `${info.dateStr}, ${info.timeStr} (${info.offset})`;
            const isCopied = copiedTz === tz;

            return (
              <div
                key={tz}
                className="flex flex-col justify-between p-4 rounded-[12px] border border-[#E5E5E5] bg-white hover:border-[#D4D4D4] transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="text-[13px] font-[600] text-[#0A0A0A] leading-tight">
                      {displayTitle.split(" (")[0]}
                    </div>
                    <div className="text-[11px] text-[#6B6B6B] font-mono mt-0.5">
                      {tz} · {info.offset}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyTime(tz, fullCopy)}
                    className={cn(
                      "h-6 px-2 rounded-[5px] border text-[11px] font-[500] transition-colors shrink-0",
                      isCopied
                        ? "bg-green-50 border-green-200 text-green-700"
                        : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                    )}
                  >
                    {isCopied ? "✓" : "Copy"}
                  </button>
                </div>
                <div>
                  <div className="text-[22px] font-[600] font-mono text-[#0A0A0A] tracking-tight">
                    {info.timeStr}
                  </div>
                  <div className="text-[12px] text-[#6B6B6B] mt-0.5">{info.dateStr}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
