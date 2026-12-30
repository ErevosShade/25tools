"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const guide = {
  slug: "find-and-replace",
  steps: [
    "Paste your text into the input area.",
    "Enter the search query and replacement text.",
    "Toggle Regex or Case Sensitive as needed, then copy the result.",
  ],
  benefit: "Preview a batch edit on a pasted passage before changing your original. Literal search and pattern matching use the same input and result areas.",
  questions: [
    ["How do I match exact capitalization?", "Turn on Case Sensitive."],
    ["How can I delete a repeated phrase?", "Put it in the search field and leave the replacement empty."],
    ["Why does a period match other characters?", "In Regex mode it has a special meaning. Turn Regex off for a literal phrase."],
    ["Can I match several similar words?", "Enable Regex and test the pattern on a short excerpt first."],
    ["Will it edit the original document?", "Only the pasted copy changes. Review the result before copying it back."],
  ],
  related: ["regex-tester", "text-diff", "whitespace-cleaner", "remove-duplicate-lines", "case-converter", "sort-lines", "word-counter"],
} satisfies ToolGuide;

export default function FindAndReplacePage() {
  const [input, setInput] = useState("");
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [copied, setCopied] = useState(false);

  const { output, matchCount, error } = useMemo(() => {
    if (!input || !findText) {
      return { output: input, matchCount: 0, error: null as string | null };
    }
    try {
      const flags = caseSensitive ? "g" : "gi";
      const pattern = useRegex
        ? new RegExp(findText, flags)
        : new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);

      const matches = input.match(pattern);
      const count = matches ? matches.length : 0;
      const result = input.replace(pattern, replaceText);
      return { output: result, matchCount: count, error: null };
    } catch (e) {
      return {
        output: input,
        matchCount: 0,
        error: e instanceof Error ? e.message : "Invalid regular expression",
      };
    }
  }, [input, findText, replaceText, useRegex, caseSensitive]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Find & Replace"
      description="Find and replace text in bulk with optional regular expressions and case sensitivity."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="find-input" className="text-[13px] font-[500] text-[#0A0A0A]">
              Find
            </label>
            <input
              id="find-input"
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder={useRegex ? "e.g. \\d+" : "Text to find..."}
              className={cn(
                "w-full px-3.5 py-2 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none",
                "focus:bg-white focus:border-[#0A0A0A]"
              )}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="replace-input" className="text-[13px] font-[500] text-[#0A0A0A]">
              Replace with
            </label>
            <input
              id="replace-input"
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replacement text..."
              className={cn(
                "w-full px-3.5 py-2 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none",
                "focus:bg-white focus:border-[#0A0A0A]"
              )}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useRegex}
                onChange={(e) => setUseRegex(e.target.checked)}
                className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
              />
              Use Regex
            </label>
            <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
              />
              Case sensitive
            </label>
          </div>
          <span className="text-[12px] text-[#6B6B6B] tabular-nums">
            {matchCount} {matchCount === 1 ? "match" : "matches"}
          </span>
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-[8px] border border-red-200 bg-red-50 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="find-replace-input" className="text-[13px] font-[500] text-[#0A0A0A]">
                Input
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setInput("The quick brown fox jumps over the lazy dog. The fox is fast.");
                    setFindText("fox");
                    setReplaceText("cat");
                  }}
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
              id="find-replace-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your text here..."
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
              <label className="text-[13px] font-[500] text-[#0A0A0A]">Result</label>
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
              placeholder="Updated text will appear here..."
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
