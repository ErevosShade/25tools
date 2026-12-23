"use client";

import { useState } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { RotateCcw } from "lucide-react";

type Side = "Heads" | "Tails";

export default function CoinFlipPage() {
  const [result, setResult] = useState<Side | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipCount, setFlipCount] = useState(0);
  const [stats, setStats] = useState({ Heads: 0, Tails: 0 });

  const flip = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    setFlipCount((c) => c + 1);

    setTimeout(() => {
      const side: Side = Math.random() < 0.5 ? "Heads" : "Tails";
      setResult(side);
      setStats((prev) => ({ ...prev, [side]: prev[side] + 1 }));
      setIsFlipping(false);
    }, 1200);
  };

  return (
    <ToolPageWrapper
      toolName="Coin Flip"
      description="Flip a virtual 3D coin online for instant Heads or Tails decisions with live stats."
      category="Math & Numbers"
      isFree={true}
      howItWorks={[
        "Click Flip Coin to spin the virtual coin.",
        "Wait for the 3D flip animation to land on Heads or Tails.",
        "Track your session Heads vs. Tails count below.",
      ]}
      relatedTools={[
        { name: "Random Number Generator", slug: "random-number-generator", desc: "Pick a random number in a range" },
        { name: "Dice Roller", slug: "dice-roller", desc: "Roll D4, D6, D8, D10, D12, D20" },
        { name: "List Randomizer", slug: "list-randomizer", desc: "Pick a winner or shuffle a list" },
      ]}
    >
      <div className="p-8 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[12px] flex flex-col items-center gap-6">
        {/* 3D Coin */}
        <div style={{ perspective: "800px" }}>
          <div
            onClick={flip}
            style={{
              transform: isFlipping
                ? `rotateY(${flipCount * 1080}deg) scale(1.08)`
                : "rotateY(0deg) scale(1)",
              transition: "transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`w-32 h-32 rounded-full flex flex-col items-center justify-center cursor-pointer select-none border-4 shadow-md ${
              result === "Heads"
                ? "bg-amber-400/20 border-amber-500 text-amber-600 dark:text-amber-300"
                : result === "Tails"
                ? "bg-sky-400/20 border-sky-500 text-sky-600 dark:text-sky-300"
                : "bg-white dark:bg-[#0A0A0A] border-[#D4D4D4] dark:border-[#404040] text-[#0A0A0A] dark:text-white"
            }`}
          >
            <span className="text-[22px] font-bold tracking-wide">
              {isFlipping ? "..." : result ?? "?"}
            </span>
            {result && !isFlipping && (
              <span className="text-[10px] uppercase tracking-widest opacity-75">
                {result === "Heads" ? "H" : "T"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={flip}
            disabled={isFlipping}
            className="px-6 py-2.5 text-[13px] font-medium bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] rounded-[8px] hover:opacity-90 disabled:opacity-60"
          >
            {isFlipping ? "Flipping..." : "Flip Coin"}
          </button>

          {(stats.Heads > 0 || stats.Tails > 0) && (
            <button
              type="button"
              onClick={() => {
                setStats({ Heads: 0, Tails: 0 });
                setResult(null);
              }}
              className="p-2.5 text-[#737373] hover:text-[#0A0A0A] dark:hover:text-white border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]"
              aria-label="Reset stats"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="font-mono text-[13px] text-[#737373]">
          Heads: <span className="font-bold text-[#0A0A0A] dark:text-white">{stats.Heads}</span> · Tails:{" "}
          <span className="font-bold text-[#0A0A0A] dark:text-white">{stats.Tails}</span>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
