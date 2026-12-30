"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type ReverseMode = "characters" | "words" | "lines";

const guide = {
  slug: "text-reverser",
  steps: [
    "Paste or type your text into the input box.",
    "Choose whether to reverse characters, words, or lines.",
    "Copy the reversed output.",
  ],
  benefit: "Reverse the order of a list while leaving each line readable, or swap word order for a writing exercise. The mode determines what stays together.",
  questions: [
    ["How do I reverse a list?", "Put each item on its own line and choose Lines."],
    ["Can I keep the letters of each word intact?", "Choose Words instead of Characters."],
    ["Why does punctuation move with the word?", "Word mode uses whitespace boundaries, so attached punctuation travels with the word."],
    ["Will every emoji stay together?", "Joined emoji and combining marks can split in character mode. Check the result."],
    ["Does the tool sort the lines alphabetically?", "It reverses their existing order. Use Sort Lines for alphabetical order."],
  ],
  related: ["case-converter", "remove-duplicate-lines", "sort-lines", "whitespace-cleaner", "find-and-replace", "slug-generator", "word-counter"],
} satisfies ToolGuide;

export default function TextReverserPage() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ReverseMode>("characters");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return "";
    if (mode === "characters") {
      return Array.from(input).reverse().join("");
    }
    if (mode === "words") {
      return input
        .split(/\r?\n/)
        .map((line) => line.split(/(\s+)/).reverse().join(""))
        .join("\n");
    }
    return input.split(/\r?\n/).reverse().join("\n");
  }, [input, mode]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Text Reverser"
      description="Reverse text by characters, words, or lines instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "characters", label: "Reverse Characters" },
              { id: "words", label: "Reverse Words" },
              { id: "lines", label: "Reverse Lines" },
            ] as { id: ReverseMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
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
              <label htmlFor="text-reverser-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Input
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setInput("Hello world from GriffinKit")}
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
              id="text-reverser-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste text to reverse..."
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
              <label className="text-[13px] font-[500] text-[#0A0A0A]">Reversed output</label>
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
              placeholder="Reversed text will appear here..."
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
