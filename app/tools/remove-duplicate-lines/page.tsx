"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const guide = {
  slug: "remove-duplicate-lines",
  steps: [
    "Paste your list or text into the input area.",
    "Configure case sensitivity, trimming, and empty-line removal.",
    "Copy the deduplicated output.",
  ],
  benefit: "Clean a pasted list without sorting it first. You decide whether capitalization or stray spaces make two rows different.",
  questions: [
    ["Which copy of a repeated line stays?", "The first occurrence is kept."],
    ["How do I treat Apple and apple as the same?", "Disable case-sensitive comparison."],
    ["Can I ignore spaces at the ends?", "Enable trimming before comparing the lines."],
    ["Can I discard blank rows?", "Turn on empty-line removal."],
    ["Can I deduplicate one column of a spreadsheet?", "Paste only that column. The tool compares complete lines."],
  ],
  related: ["case-converter", "sort-lines", "whitespace-cleaner", "find-and-replace", "text-reverser", "slug-generator", "word-counter"],
} satisfies ToolGuide;

export default function RemoveDuplicateLinesPage() {
  const [input, setInput] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const [copied, setCopied] = useState(false);

  const { output, totalLines, uniqueLines, removedCount } = useMemo(() => {
    if (!input) return { output: "", totalLines: 0, uniqueLines: 0, removedCount: 0 };
    const lines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const result: string[] = [];

    for (const raw of lines) {
      const line = trimLines ? raw.trim() : raw;
      if (removeEmpty && line === "") continue;
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(line);
      }
    }

    return {
      output: result.join("\n"),
      totalLines: lines.length,
      uniqueLines: result.length,
      removedCount: lines.length - result.length,
    };
  }, [input, caseSensitive, trimLines, removeEmpty]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Remove Duplicate Lines"
      description="Remove duplicate lines from any text list with case-sensitivity and whitespace options."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
            />
            Case sensitive
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
              className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
            />
            Trim whitespace
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
              className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
            />
            Remove empty lines
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[20px] font-[500] text-[#0A0A0A] tabular-nums">{totalLines}</div>
            <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.05em]">Total lines</div>
          </div>
          <div className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[20px] font-[500] text-[#0A0A0A] tabular-nums">{uniqueLines}</div>
            <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.05em]">Unique lines</div>
          </div>
          <div className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[20px] font-[500] text-[#0A0A0A] tabular-nums">{removedCount}</div>
            <div className="text-[11px] text-[#6B6B6B] uppercase tracking-[0.05em]">Removed</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dedup-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Input
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setInput("apple\nbanana\napple\norange\nbanana\npear")
                  }
                  className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
                >
                  Sample
                </button>
                {input && (
                  <button
                    type="button"
                    onClick={() => setInput("")}
                    className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <textarea
              id="dedup-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste lines here..."
              className={cn(
                "w-full h-64 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] leading-relaxed",
                "placeholder:text-[#9B9B9B] resize-y outline-none",
                "focus:bg-white focus:border-[#0A0A0A]"
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-[500] text-[#0A0A0A]">Deduplicated output</label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="px-3 py-1 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626] disabled:opacity-40"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="Unique lines will appear here..."
              className={cn(
                "w-full h-64 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] leading-relaxed",
                "placeholder:text-[#9B9B9B] resize-y outline-none"
              )}
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
