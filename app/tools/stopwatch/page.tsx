"use client";

import { useState, useRef, useEffect } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";

interface Lap {
  id: number;
  lapMs: number;
  totalMs: number;
}

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const centis = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  return `${mins}:${secs}.${centis}`;
}

export default function StopwatchPage() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startTimeRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    startTimeRef.current = performance.now();
    const tick = () => {
      setElapsedMs(accumulatedRef.current + (performance.now() - startTimeRef.current));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const toggle = () => {
    if (running) {
      accumulatedRef.current += performance.now() - startTimeRef.current;
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const reset = () => {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  };

  const recordLap = () => {
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const lapMs = Math.max(0, elapsedMs - prevTotal);
    setLaps((prev) => [{ id: prev.length + 1, lapMs, totalMs: elapsedMs }, ...prev]);
  };

  return (
    <ToolPageWrapper
      toolName="Stopwatch & Lap Timer"
      description="High-precision online stopwatch with millisecond accuracy and instant lap split recording."
      category="Date & Time"
      isFree={true}
      howItWorks={[
        "Click Start to begin the high-precision stopwatch.",
        "Click Lap while running to record split times without stopping the clock.",
        "Click Pause to hold your time or Reset to clear the timer and laps.",
      ]}
      relatedTools={[
        { name: "Pomodoro Timer", slug: "pomodoro-timer", desc: "Focus timer with work and break intervals" },
        { name: "Timezone Converter", slug: "timezone-converter", desc: "Compare times across global timezones" },
        { name: "Random Picker", slug: "random-picker", desc: "Generate random numbers, coin flips, and dice" },
      ]}
    >
      <div className="flex flex-col items-center gap-6 py-4">
        <div className="w-full max-w-md p-8 rounded-[16px] border border-[#E5E5E5] bg-white flex flex-col items-center gap-6">
          <div className="text-[48px] sm:text-[56px] leading-none font-[600] font-mono tabular-nums text-[#0A0A0A] tracking-tight">
            {formatMs(elapsedMs)}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggle}
              className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
            >
              {running ? "Pause" : elapsedMs > 0 ? "Resume" : "Start"}
            </button>
            <button
              type="button"
              onClick={recordLap}
              disabled={!running}
              className="h-10 px-4 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              Lap
            </button>
            <button
              type="button"
              onClick={reset}
              className="h-10 px-4 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {laps.length > 0 && (
          <div className="w-full max-w-md rounded-[12px] border border-[#E5E5E5] bg-white overflow-hidden">
            <div className="grid grid-cols-3 px-4 py-2.5 bg-[#FAFAFA] border-b border-[#E5E5E5] text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
              <span>Lap</span>
              <span>Split</span>
              <span className="text-right">Total</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-[#F5F5F5]">
              {laps.map((lap) => (
                <div
                  key={lap.id}
                  className="grid grid-cols-3 px-4 py-2.5 text-[13px] font-mono text-[#0A0A0A]"
                >
                  <span className="text-[#6B6B6B]">#{lap.id}</span>
                  <span>{formatMs(lap.lapMs)}</span>
                  <span className="text-right">{formatMs(lap.totalMs)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
