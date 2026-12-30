"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Mode = "focus" | "short" | "long";

const DEFAULTS: Record<Mode, { label: string; minutes: number }> = {
  focus: { label: "Focus", minutes: 25 },
  short: { label: "Short Break", minutes: 5 },
  long: { label: "Long Break", minutes: 15 },
};

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.14);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.6);
    });
  } catch {
    // Ignore if AudioContext is blocked
  }
}

const guide = {
  slug: "pomodoro-timer",
  steps: [
    "Select Focus (25 min), Short Break (5 min), or Long Break (15 min).",
    "Click Start to begin the countdown. A gentle chime plays when the timer finishes.",
    "Track completed focus sessions automatically during your work block.",
  ],
  benefit: "Separate a study session into focus and rest periods without setting a new alarm each time. The session count helps you track the blocks you finish.",
  questions: [
    ["How long is a focus block?", "The default focus period is 25 minutes."],
    ["Which breaks can I choose?", "Short Break lasts five minutes and Long Break lasts fifteen."],
    ["Can I pause the countdown?", "Use Pause and resume when you are ready."],
    ["What signals the end?", "The timer plays a short chime if your device allows audio."],
    ["Can I close the tab?", "Keep it open. A sleeping device or a suspended tab can delay the alert."],
  ],
  related: ["stopwatch", "timezone-converter", "date-calculator", "timestamp-converter", "cron-parser", "random-picker"],
} satisfies ToolGuide;

export default function PomodoroTimerPage() {
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(DEFAULTS.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const switchMode = useCallback((next: Mode) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(DEFAULTS[next].minutes * 60);
  }, []);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (soundEnabled) playChime();
          if (mode === "focus") setSessions((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, mode, soundEnabled]);

  const totalSeconds = DEFAULTS[mode].minutes * 60;
  const progress = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <ToolPageWrapper
      toolName="Pomodoro & Focus Timer"
      description="Stay focused with customizable 25-minute work intervals, short and long breaks, and a gentle Web Audio chime."
      guide={guide}
    >
      <div className="flex flex-col items-center gap-6 py-4">
        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA]">
          {(Object.keys(DEFAULTS) as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={cn(
                "h-8 px-4 rounded-[7px] text-[12px] font-[500] transition-colors",
                mode === m
                  ? "bg-[#0A0A0A] text-white"
                  : "text-[#6B6B6B] hover:text-[#0A0A0A]"
              )}
            >
              {DEFAULTS[m].label}
            </button>
          ))}
        </div>

        {/* Timer Display */}
        <div className="w-full max-w-md p-8 rounded-[16px] border border-[#E5E5E5] bg-white flex flex-col items-center gap-5">
          <div className="text-[64px] leading-none font-[600] font-mono text-[#0A0A0A] tracking-tight">
            {mins}:{secs}
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-[#F5F5F5] overflow-hidden">
            <div
              className="h-full bg-[#0A0A0A] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
            >
              {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(DEFAULTS[mode].minutes * 60);
              }}
              className="h-10 px-4 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Footer Stats & Sound Toggle */}
        <div className="flex items-center gap-6 text-[12px] text-[#6B6B6B]">
          <div>
            Completed sessions:{" "}
            <span className="font-mono font-[600] text-[#0A0A0A]">{sessions}</span>
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="accent-[#0A0A0A]"
            />
            <span>Chime sound</span>
          </label>
          <button
            type="button"
            onClick={playChime}
            className="text-[11px] underline hover:text-[#0A0A0A]"
          >
            Test chime
          </button>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
