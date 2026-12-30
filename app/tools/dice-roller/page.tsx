"use client";

import { useState, useRef, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Dices } from "lucide-react";

const DICE_TYPES = [4, 6, 8, 10, 12, 20];

const guide = {
  slug: "dice-roller",
  steps: [
    "Choose a die type from D4 through D20.",
    "Select how many dice to use for your activity, then press Roll.",
    "Read the individual values and their sum after the animation finishes.",
  ],
  benefit: "Use virtual dice for a board game or a classroom activity. The individual values and sum are displayed together, so you can check the addition.",
  questions: [
    ["What does D6 mean?", "It is a six-sided die with faces numbered 1 through 6."],
    ["Which shapes are available?", "The choices are D4, D6, D8, D10, D12 and D20."],
    ["Can I roll several dice together?", "Choose the count after selecting the number of sides."],
    ["What does 2D6 mean?", "It represents two six-sided dice rolled together."],
    ["Where is the total?", "After the animation finishes, read the combined value alongside the individual results."],
  ],
  related: ["random-picker", "coin-flip", "list-randomizer", "random-number-generator", "sort-lines", "remove-duplicate-lines"],
} satisfies ToolGuide;

export default function DiceRollerPage() {
  const [sides, setSides] = useState(6);
  const [count, setCount] = useState(1);
  const [rolls, setRolls] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    const start = Date.now();
    const duration = 2000;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      setRolls(
        Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
      );

      if (elapsed >= duration) {
        if (timerRef.current) clearInterval(timerRef.current);
        setRolls(
          Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
        );
        setIsRolling(false);
      }
    }, 60);
  };

  const total = rolls.reduce((a, b) => a + b, 0);

  return (
    <ToolPageWrapper
      toolName="Dice Roller"
      description="Roll virtual D4, D6, D8, D10, D12, and D20 dice online with a 2-second roll animation."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {DICE_TYPES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSides(d)}
                className={`px-3 py-1.5 text-[12px] font-mono font-semibold rounded-[6px] border transition-colors ${
                  sides === d
                    ? "bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white"
                    : "bg-white dark:bg-[#171717] text-[#0A0A0A] dark:text-white border-[#E5E5E5] dark:border-[#262626]"
                }`}
              >
                D{d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="dice-count" className="text-[12px] text-[#737373]">
              Dice:
            </label>
            <select
              id="dice-count"
              value={count}
              onChange={(e) => {
                setCount(Number(e.target.value));
                setRolls([]);
              }}
              className="px-2.5 py-1.5 text-[13px] font-mono bg-white dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[6px]"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-8 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[12px] flex flex-col items-center gap-5">
          <div className="flex flex-wrap justify-center gap-3">
            {Array.from({ length: count }, (_, idx) => {
              const val = rolls[idx];
              return (
                <div
                  key={idx}
                  className={`w-16 h-16 rounded-[12px] flex items-center justify-center font-mono text-[26px] font-bold border-2 transition-transform ${
                    isRolling
                      ? "scale-105 border-[#059669] text-[#059669] bg-white dark:bg-[#0A0A0A]"
                      : val !== undefined
                        ? "border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white bg-white dark:bg-[#0A0A0A]"
                        : "border-[#E5E5E5] dark:border-[#262626] text-[#A3A3A3] bg-white dark:bg-[#0A0A0A]"
                  }`}
                >
                  {val !== undefined ? val : "?"}
                </div>
              );
            })}
          </div>

          {rolls.length > 1 && !isRolling && (
            <div className="font-mono text-[14px] text-[#737373]">
              Total: <span className="font-bold text-[#0A0A0A] dark:text-white">{total}</span>
            </div>
          )}

          <button
            type="button"
            onClick={rollDice}
            disabled={isRolling}
            className="flex items-center gap-2 px-6 py-2.5 text-[13px] font-medium bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] rounded-[8px] hover:opacity-90 disabled:opacity-60"
          >
            <Dices className={`w-4 h-4 ${isRolling ? "animate-bounce" : ""}`} />
            {isRolling ? "Rolling..." : `Roll ${count}D${sides}`}
          </button>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
