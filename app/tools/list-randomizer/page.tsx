"use client";

import { useState, useRef, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Shuffle, Trophy, Copy, Check } from "lucide-react";

type OutputFormat = "newline" | "numbered" | "comma";

const guide = {
  slug: "list-randomizer",
  steps: [
    "Paste one item per line and decide whether to trim spaces or remove duplicates.",
    "Choose a single item or select Shuffle All for a complete ordering.",
    "Check the output format and copy the result.",
  ],
  benefit: "Make a presentation order from a roster or select a single activity. Trimming and duplicate controls help clean pasted lists before the selection.",
  questions: [
    ["How should I enter items?", "Put one item on each line. Spaces inside a name can stay."],
    ["Can I remove repeated names?", "Enable duplicate removal before choosing or shuffling."],
    ["Why do two names look identical?", "Check for spaces at the ends of lines and enable trimming."],
    ["How do I give everyone a turn?", "Shuffle the whole list and use the resulting order once."],
    ["Can I copy a numbered list?", "Choose numbered output. Plain lines and comma-separated output are also available."],
  ],
  related: ["random-picker", "coin-flip", "dice-roller", "random-number-generator", "sort-lines", "remove-duplicate-lines"],
} satisfies ToolGuide;

export default function ListRandomizerPage() {
  const [rawList, setRawList] = useState("Alice\nBob\nCharlie\nDiana\nEthan");
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("numbered");
  const [winner, setWinner] = useState<string | null>(null);
  const [shuffled, setShuffled] = useState<string[]>([]);
  const [isPicking, setIsPicking] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const rawLines = rawList.split("\n").map((s) => (trimLines ? s.trim() : s));
  const nonEmpty = trimLines ? rawLines.filter(Boolean) : rawLines.filter((s) => s.length > 0);
  const items = removeDuplicates ? Array.from(new Set(nonEmpty)) : nonEmpty;

  const formattedShuffled =
    outputFormat === "numbered"
      ? shuffled.map((item, i) => `${i + 1}. ${item}`).join("\n")
      : outputFormat === "comma"
        ? shuffled.join(", ")
        : shuffled.join("\n");

  const pickWinner = () => {
    if (isPicking || items.length === 0) return;
    setIsPicking(true);
    setShuffled([]);
    const start = Date.now();
    const duration = 2000;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      setWinner(items[Math.floor(Math.random() * items.length)]);

      if (elapsed >= duration) {
        if (timerRef.current) clearInterval(timerRef.current);
        setWinner(items[Math.floor(Math.random() * items.length)]);
        setIsPicking(false);
      }
    }, 60);
  };

  const shuffleList = () => {
    if (isPicking || items.length === 0) return;
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffled(copy);
    setWinner(null);
  };

  const handleCopy = async () => {
    const text = shuffled.length > 0 ? formattedShuffled : winner || "";
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="List Randomizer & Picker"
      description="Pick a random winner from any list with a 2-second live draw, or shuffle the entire list."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="list-input" className="text-[13px] font-medium text-[#0A0A0A] dark:text-white">
              Items ({items.length})
            </label>
          </div>
          <textarea
            id="list-input"
            rows={6}
            value={rawList}
            onChange={(e) => setRawList(e.target.value)}
            placeholder="Enter one item per line..."
            className="w-full p-3 text-[13px] font-mono bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-[12px] text-[#525252] dark:text-[#A3A3A3] cursor-pointer">
              <input
                type="checkbox"
                checked={trimLines}
                onChange={(e) => setTrimLines(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0A0A0A]"
              />
              <span>Trim empty lines</span>
            </label>
            <label className="flex items-center gap-2 text-[12px] text-[#525252] dark:text-[#A3A3A3] cursor-pointer">
              <input
                type="checkbox"
                checked={removeDuplicates}
                onChange={(e) => setRemoveDuplicates(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0A0A0A]"
              />
              <span>Remove duplicates</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="list-format" className="text-[12px] text-[#737373]">
              Output:
            </label>
            <select
              id="list-format"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
              className="px-2.5 py-1 text-[12px] bg-white dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[6px]"
            >
              <option value="numbered">Numbered</option>
              <option value="newline">Newline</option>
              <option value="comma">Comma-separated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={pickWinner}
            disabled={isPicking || items.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] rounded-[8px] hover:opacity-90 disabled:opacity-60"
          >
            <Trophy className="w-4 h-4" />
            {isPicking ? "Picking..." : "Pick Random Winner"}
          </button>

          <button
            type="button"
            onClick={shuffleList}
            disabled={isPicking || items.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium bg-white dark:bg-[#171717] text-[#0A0A0A] dark:text-white border border-[#E5E5E5] dark:border-[#262626] rounded-[8px] hover:bg-[#F5F5F5] dark:hover:bg-[#262626]"
          >
            <Shuffle className="w-4 h-4" />
            Shuffle All
          </button>
        </div>

        {winner && (
          <div className="p-6 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[12px] flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                {isPicking ? "Drawing..." : "Winner"}
              </div>
              <div
                className={`mt-1 text-[26px] font-bold ${
                  isPicking ? "text-[#059669]" : "text-[#0A0A0A] dark:text-white"
                }`}
              >
                {winner}
              </div>
            </div>
            {!isPicking && (
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#262626] rounded-[6px]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
        )}

        {shuffled.length > 0 && (
          <div className="p-4 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[12px] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                Shuffled List
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#262626] rounded-[6px]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="font-mono text-[13px] whitespace-pre-wrap break-words text-[#0A0A0A] dark:text-white">
              {formattedShuffled}
            </pre>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
