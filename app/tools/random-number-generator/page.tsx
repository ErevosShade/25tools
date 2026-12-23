"use client";

import { useState, useRef, useEffect } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { Shuffle, Copy, Check } from "lucide-react";

export default function RandomNumberGeneratorPage() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [displayNum, setDisplayNum] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const generate = () => {
    if (isRolling) return;
    const low = Math.min(min, max);
    const high = Math.max(min, max);
    setIsRolling(true);

    const start = Date.now();
    const duration = 2000;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const rand = Math.floor(Math.random() * (high - low + 1)) + low;
      setDisplayNum(rand);

      if (elapsed >= duration) {
        if (timerRef.current) clearInterval(timerRef.current);
        const finalNum = Math.floor(Math.random() * (high - low + 1)) + low;
        setDisplayNum(finalNum);
        setHistory((prev) => [finalNum, ...prev].slice(0, 10));
        setIsRolling(false);
      }
    }, 50);
  };

  const handleCopy = async () => {
    if (displayNum === null) return;
    await navigator.clipboard.writeText(String(displayNum));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Random Number Generator"
      description="Generate a random number between any minimum and maximum limit with a 2-second live roll."
      category="Math & Numbers"
      isFree={true}
      howItWorks={[
        "Set your Minimum and Maximum limits.",
        "Click Generate Number to start the 2-second randomizer roll.",
        "Copy the result or view your recent roll history.",
      ]}
      relatedTools={[
        { name: "Coin Flip", slug: "coin-flip", desc: "Flip a virtual 3D coin" },
        { name: "Dice Roller", slug: "dice-roller", desc: "Roll D4, D6, D8, D10, D12, D20" },
        { name: "List Randomizer", slug: "list-randomizer", desc: "Pick a winner or shuffle a list" },
      ]}
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rng-min" className="text-[12px] font-medium text-[#737373]">
              Minimum
            </label>
            <input
              id="rng-min"
              type="number"
              value={min}
              onChange={(e) => setMin(Number(e.target.value))}
              className="px-3 py-2 text-[14px] font-mono bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rng-max" className="text-[12px] font-medium text-[#737373]">
              Maximum
            </label>
            <input
              id="rng-max"
              type="number"
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
              className="px-3 py-2 text-[14px] font-mono bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]"
            />
          </div>
        </div>

        <div className="p-8 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[12px] flex flex-col items-center justify-center gap-4">
          <div
            className={`font-mono text-[56px] font-bold tracking-tight transition-transform ${
              isRolling ? "scale-105 text-[#059669]" : "text-[#0A0A0A] dark:text-white"
            }`}
          >
            {displayNum !== null ? displayNum : "—"}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={generate}
              disabled={isRolling}
              className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] rounded-[8px] hover:opacity-90 disabled:opacity-60"
            >
              <Shuffle className={`w-4 h-4 ${isRolling ? "animate-spin" : ""}`} />
              {isRolling ? "Picking..." : "Generate Number"}
            </button>

            {displayNum !== null && !isRolling && (
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]"
              >
                {copied ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-[#737373]">Recent:</span>
            {history.map((n, i) => (
              <span
                key={`${n}-${i}`}
                className="px-2.5 py-1 text-[12px] font-mono bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[6px]"
              >
                {n}
              </span>
            ))}
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
