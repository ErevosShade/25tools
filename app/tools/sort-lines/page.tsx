"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type SortMode = "az" | "za" | "numeric" | "length" | "shuffle";

const guide = {
  slug: "sort-lines",
  steps: [
    "Paste one entry per line.",
    "Pick A–Z, Z–A, Numeric, By Length or Shuffle according to the order you need.",
    "Check the first and last few entries and copy the reordered list.",
  ],
  benefit: "Reorder a list without opening a spreadsheet. Numeric and length modes handle cases where ordinary alphabetical order gives an awkward result.",
  questions: [
    ["Why does 10 appear before 2?", "Alphabetical order compares characters. Choose Numeric for a list of numbers."],
    ["Can I reverse alphabetical order?", "Choose Z–A."],
    ["What does sorting by length do?", "It groups lines by the number of characters they contain."],
    ["Can I reorder the list randomly?", "Choose Shuffle to mix the lines."],
    ["Does sorting remove duplicates?", "Repeated entries remain. Use Remove Duplicate Lines if each should appear once."],
  ],
  related: ["case-converter", "remove-duplicate-lines", "whitespace-cleaner", "find-and-replace", "text-reverser", "slug-generator", "word-counter"],
} satisfies ToolGuide;

export default function SortLinesPage() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<SortMode>("az");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return "";
    const lines = input.split(/\r?\n/);
    const copy = [...lines];

    switch (mode) {
      case "az":
        copy.sort((a, b) => a.localeCompare(b));
        break;
      case "za":
        copy.sort((a, b) => b.localeCompare(a));
        break;
      case "numeric":
        copy.sort((a, b) => {
          const na = parseFloat(a);
          const nb = parseFloat(b);
          if (Number.isNaN(na) && Number.isNaN(nb)) return a.localeCompare(b);
          if (Number.isNaN(na)) return 1;
          if (Number.isNaN(nb)) return -1;
          return na - nb;
        });
        break;
      case "length":
        copy.sort((a, b) => a.length - b.length || a.localeCompare(b));
        break;
      case "shuffle": {
        let s = shuffleSeed + 1;
        for (let i = copy.length - 1; i > 0; i--) {
          s = (s * 1664525 + 1013904223) >>> 0;
          const j = s % (i + 1);
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        break;
      }
    }
    return copy.join("\n");
  }, [input, mode, shuffleSeed]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const modes: { id: SortMode; label: string }[] = [
    { id: "az", label: "A → Z" },
    { id: "za", label: "Z → A" },
    { id: "numeric", label: "Numeric" },
    { id: "length", label: "By Length" },
    { id: "shuffle", label: "Shuffle" },
  ];

  return (
    <ToolPageWrapper
      toolName="Sort Lines"
      description="Sort lines of text alphabetically, numerically, by character length, or shuffle them randomly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === "shuffle") setShuffleSeed((s) => s + 1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-[8px] border text-[13px] font-[500] transition-colors",
                mode === m.id
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-[#F5F5F5] text-[#0A0A0A] border-[#E5E5E5] hover:bg-white"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sort-lines-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Input lines
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setInput("banana\napple\ncherry\ndate\nelderberry")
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
              id="sort-lines-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste lines to sort..."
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
              <label className="text-[13px] font-[500] text-[#0A0A0A]">Sorted output</label>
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
              placeholder="Sorted lines will appear here..."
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
