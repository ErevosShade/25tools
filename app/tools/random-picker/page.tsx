"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Tab = "number" | "coin" | "dice" | "list";

const guide = {
  slug: "random-picker",
  steps: [
    "Choose a number, coin, dice or list from the available modes.",
    "Enter the range or options for your activity. For a list, use one item per line.",
    "Start the selection and read the result when it settles.",
  ],
  benefit: "Pick a classroom activity or decide the order of presentations without moving between several randomizers. Choose the input that matches the decision.",
  questions: [
    ["Can I choose from a list?", "Select the list mode and enter one option per line."],
    ["How can I pick a page from a book?", "Use number mode and enter the first and last page numbers."],
    ["Which mode suits two options?", "Assign one activity to each side and use the coin tab."],
    ["Can a result repeat?", "Yes. A new pick can return an earlier value."],
    ["How can I arrange the entire list?", "Use List Randomizer when you need a complete shuffled order."],
  ],
  related: ["coin-flip", "dice-roller", "list-randomizer", "random-number-generator", "sort-lines", "remove-duplicate-lines"],
} satisfies ToolGuide;

export default function RandomPickerPage() {
  const [tab, setTab] = useState<Tab>("number");

  // Number state
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [numResult, setNumResult] = useState<number | null>(null);

  // Coin state
  const [coinResult, setCoinResult] = useState<"Heads" | "Tails" | null>(null);
  const [coinStats, setCoinStats] = useState({ heads: 0, tails: 0 });

  // Dice state
  const [diceSides, setDiceSides] = useState(6);
  const [diceCount, setDiceCount] = useState(2);
  const [diceResults, setDiceResults] = useState<number[]>([]);

  // List state
  const [listInput, setListInput] = useState("Alice\nBob\nCharlie\nDiana\nEvan");
  const [pickedItem, setPickedItem] = useState<string | null>(null);

  const rollNumber = () => {
    const lo = Math.ceil(Number(min) || 0);
    const hi = Math.floor(Number(max) || 0);
    const low = Math.min(lo, hi);
    const high = Math.max(lo, hi);
    setNumResult(Math.floor(Math.random() * (high - low + 1)) + low);
  };

  const flipCoin = () => {
    const res = Math.random() < 0.5 ? "Heads" : "Tails";
    setCoinResult(res);
    setCoinStats((s) => ({
      heads: s.heads + (res === "Heads" ? 1 : 0),
      tails: s.tails + (res === "Tails" ? 1 : 0),
    }));
  };

  const rollDice = () => {
    const rolls = Array.from({ length: diceCount }, () => Math.floor(Math.random() * diceSides) + 1);
    setDiceResults(rolls);
  };

  const pickFromList = () => {
    const items = listInput
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      setPickedItem(null);
      return;
    }
    setPickedItem(items[Math.floor(Math.random() * items.length)]);
  };

  return (
    <ToolPageWrapper
      toolName="Random Number, Coin, Dice & List Picker"
      description="Generate random numbers, flip a coin, roll polyhedral dice, or pick a random winner from any list."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "number", label: "Random Number" },
              { id: "coin", label: "Coin Flip" },
              { id: "dice", label: "Dice Roller" },
              { id: "list", label: "List Picker" },
            ] as { id: Tab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "h-8 px-4 rounded-[8px] text-[12px] font-[500] transition-colors",
                tab === t.id
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Number */}
        {tab === "number" && (
          <div className="p-6 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col items-center gap-5">
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="rand-min" className="text-[11px] text-[#6B6B6B]">Min</label>
                <input
                  id="rand-min"
                  type="number"
                  value={min}
                  onChange={(e) => setMin(e.target.value)}
                  className="h-9 w-28 px-3 rounded-[8px] border border-[#E5E5E5] text-[13px] font-mono outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[#6B6B6B]">Max</label>
                <input
                  type="number"
                  value={max}
                  onChange={(e) => setMax(e.target.value)}
                  className="h-9 w-28 px-3 rounded-[8px] border border-[#E5E5E5] text-[13px] font-mono outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>
            <div className="text-[48px] font-[600] font-mono text-[#0A0A0A] min-h-[64px] flex items-center">
              {numResult !== null ? numResult : "—"}
            </div>
            <button
              type="button"
              onClick={rollNumber}
              className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
            >
              Generate Number
            </button>
          </div>
        )}

        {/* Coin */}
        {tab === "coin" && (
          <div className="p-6 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col items-center gap-5">
            <div className="w-24 h-24 rounded-full border-2 border-[#0A0A0A] bg-[#FAFAFA] flex items-center justify-center text-[18px] font-[600] text-[#0A0A0A]">
              {coinResult ?? "?"}
            </div>
            <button
              type="button"
              onClick={flipCoin}
              className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
            >
              Flip Coin
            </button>
            <div className="text-[12px] text-[#6B6B6B] font-mono">
              Heads: {coinStats.heads} · Tails: {coinStats.tails}
            </div>
          </div>
        )}

        {/* Dice */}
        {tab === "dice" && (
          <div className="p-6 rounded-[12px] border border-[#E5E5E5] bg-white flex flex-col items-center gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[#6B6B6B]">Dice Count</label>
                <select
                  value={diceCount}
                  onChange={(e) => setDiceCount(Number(e.target.value))}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] outline-none focus:border-[#0A0A0A]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "die" : "dice"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[#6B6B6B]">Sides</label>
                <select
                  value={diceSides}
                  onChange={(e) => setDiceSides(Number(e.target.value))}
                  className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] outline-none focus:border-[#0A0A0A]"
                >
                  {[4, 6, 8, 10, 12, 20, 100].map((s) => (
                    <option key={s} value={s}>
                      D{s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {diceResults.length > 0 && (
              <div className="flex flex-col items-center gap-2">
                <div className="flex flex-wrap justify-center gap-2">
                  {diceResults.map((r, i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center text-[18px] font-[600] font-mono text-[#0A0A0A]"
                    >
                      {r}
                    </div>
                  ))}
                </div>
                <div className="text-[12px] text-[#6B6B6B] font-mono">
                  Total: {diceResults.reduce((a, b) => a + b, 0)}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={rollDice}
              className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
            >
              Roll Dice
            </button>
          </div>
        )}

        {/* List Picker */}
        {tab === "list" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
                Items (one per line)
              </label>
              <textarea
                rows={7}
                value={listInput}
                onChange={(e) => setListInput(e.target.value)}
                placeholder="Enter one item per line..."
                className="p-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A] resize-y"
              />
            </div>
            <div className="p-6 rounded-[12px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col items-center justify-center gap-4">
              <div className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.04em]">
                Selected Winner
              </div>
              <div className="text-[24px] font-[600] text-[#0A0A0A] text-center break-all min-h-[36px]">
                {pickedItem ?? "—"}
              </div>
              <button
                type="button"
                onClick={pickFromList}
                className="h-10 px-6 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
              >
                Pick Random Item
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
