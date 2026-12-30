"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface CleanOptions {
  trimLines: boolean;
  collapseSpaces: boolean;
  removeEmptyLines: boolean;
  removeAllLineBreaks: boolean;
}

const guide = {
  slug: "whitespace-cleaner",
  steps: [
    "Paste your messy text into the input area.",
    "Toggle the cleaning rules you want (trim lines, collapse spaces, remove blank lines, or flatten line breaks).",
    "Copy the cleaned output with one click.",
  ],
  benefit: "Tidy text copied from a PDF or webpage one rule at a time. Keep paragraph breaks when editing prose or flatten them for a single-line field.",
  questions: [
    ["What does trimming change?", "It removes extra space around the edges of lines."],
    ["Can I remove repeated spaces?", "Enable the option to collapse consecutive spaces."],
    ["How do I keep paragraphs?", "Leave line flattening off and retain the blank lines that separate paragraphs."],
    ["Can I turn several lines into one?", "Enable single-line mode and check the spaces between joined words."],
    ["Should I use this on code?", "Be careful with indentation-sensitive code and aligned columns. Compare the output with the original first."],
  ],
  related: ["case-converter", "remove-duplicate-lines", "sort-lines", "find-and-replace", "text-reverser", "slug-generator", "word-counter"],
} satisfies ToolGuide;

export default function WhitespaceCleanerPage() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [options, setOptions] = useState<CleanOptions>({
    trimLines: true,
    collapseSpaces: true,
    removeEmptyLines: true,
    removeAllLineBreaks: false,
  });

  const cleaned = useMemo(() => {
    if (!text) return "";
    let result = text.replace(/\r\n/g, "\n");
    if (options.trimLines) {
      result = result
        .split("\n")
        .map((line) => line.trim())
        .join("\n");
    }
    if (options.collapseSpaces) {
      result = result.replace(/[^\S\n]+/g, " ");
    }
    if (options.removeEmptyLines) {
      result = result
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .join("\n");
    }
    if (options.removeAllLineBreaks) {
      result = result.replace(/\n+/g, " ").replace(/\s+/g, " ").trim();
    }
    return result;
  }, [text, options]);

  const toggleOption = (key: keyof CleanOptions) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopy = async () => {
    if (!cleaned) return;
    await navigator.clipboard.writeText(cleaned);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const removedChars = Math.max(0, text.length - cleaned.length);

  return (
    <ToolPageWrapper
      toolName="Whitespace & Line Break Cleaner"
      description="Remove extra spaces, tabs, trailing whitespace, and blank lines from text instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "trimLines", label: "Trim line edges" },
              { key: "collapseSpaces", label: "Collapse multiple spaces" },
              { key: "removeEmptyLines", label: "Remove blank lines" },
              { key: "removeAllLineBreaks", label: "Remove all line breaks" },
            ] as const
          ).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleOption(key)}
              className={cn(
                "h-8 px-3.5 rounded-[8px] border text-[13px] font-[500] leading-none transition-colors",
                options[key]
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">Input</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setText(
                    "  Hello   world!   \n\n\n   This   has   extra   spaces   \n   and   blank lines.  "
                  )
                }
                className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
              >
                Sample
              </button>
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste text with extra spaces, tabs, or blank lines..."
            rows={6}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] text-[14px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] focus:bg-white transition-colors resize-y"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
                Cleaned Output
              </label>
              {text && (
                <span className="text-[12px] text-[#737373]">
                  Removed {removedChars} {removedChars === 1 ? "character" : "characters"}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!cleaned}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <textarea
            readOnly
            value={cleaned}
            placeholder="Cleaned text will appear here..."
            rows={6}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] text-[14px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none resize-y"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
