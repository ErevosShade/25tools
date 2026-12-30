"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const STOP_WORDS = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "is",
  "are", "was", "were", "been", "has", "had", "can", "could", "should",
]);

const guide = {
  slug: "word-frequency-counter",
  steps: [
    "Paste your article, essay, or transcript into the text area.",
    "Optionally filter out common stop words or enable case sensitivity.",
    "Review the ranked frequency table with counts and percentages.",
  ],
  benefit: "Find repeated wording without searching for each word separately. Filter common words to make recurring topics easier to see.",
  questions: [
    ["How many words appear in the ranking?", "The table shows up to 50 of the most frequent entries."],
    ["Can I count Apple and apple separately?", "Enable case sensitivity."],
    ["What does the stop-word filter remove?", "It excludes a built-in list of common English words, such as the and of."],
    ["Why did the percentages change after filtering?", "The denominator uses the words that remain after filtering."],
    ["Why are some non-English words missing?", "The tokenizer focuses on Latin letters A through Z, digits, apostrophes and hyphens."],
  ],
  related: ["word-counter", "readability-checker", "text-to-speech", "lorem-ipsum", "whitespace-cleaner", "case-converter", "find-and-replace"],
} satisfies ToolGuide;

export default function WordFrequencyCounterPage() {
  const [text, setText] = useState("");
  const [ignoreStopWords, setIgnoreStopWords] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);

  const { totalWords, uniqueWords, entries } = useMemo(() => {
    const rawWords = text.match(/[a-zA-Z0-9''-]+/g) ?? [];
    const counts = new Map<string, number>();

    for (const w of rawWords) {
      const normalized = caseSensitive ? w : w.toLowerCase();
      if (ignoreStopWords && STOP_WORDS.has(normalized.toLowerCase())) continue;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    }

    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 50);

    const countedTotal = Array.from(counts.values()).reduce((a, b) => a + b, 0);

    return {
      totalWords: rawWords.length,
      uniqueWords: counts.size,
      entries: sorted.map(([word, count]) => ({
        word,
        count,
        pct: countedTotal > 0 ? (count / countedTotal) * 100 : 0,
      })),
    };
  }, [text, ignoreStopWords, caseSensitive]);

  return (
    <ToolPageWrapper
      toolName="Word & Keyword Frequency Counter"
      description="Count how often each word appears in your text to spot repetition and analyze keyword density."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIgnoreStopWords((v) => !v)}
              className={cn(
                "h-8 px-3.5 rounded-[8px] border text-[13px] font-[500] leading-none transition-colors",
                ignoreStopWords
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
              )}
            >
              Ignore Stop Words
            </button>
            <button
              type="button"
              onClick={() => setCaseSensitive((v) => !v)}
              className={cn(
                "h-8 px-3.5 rounded-[8px] border text-[13px] font-[500] leading-none transition-colors",
                caseSensitive
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
              )}
            >
              Case Sensitive
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setText(
                  "Design is not just what it looks like and feels like. Design is how it works. Good design is as little design as possible."
                )
              }
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              Sample
            </button>
            {text && (
              <button
                type="button"
                onClick={() => setText("")}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
            Your Text
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type text to analyze word frequency..."
            rows={6}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] text-[14px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] focus:bg-white transition-colors resize-y"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA]">
            <div className="text-[11px] font-[500] text-[#737373] uppercase tracking-wider">Total Words</div>
            <div className="text-[20px] font-[600] text-[#0A0A0A]">{totalWords}</div>
          </div>
          <div className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA]">
            <div className="text-[11px] font-[500] text-[#737373] uppercase tracking-wider">Unique Words</div>
            <div className="text-[20px] font-[600] text-[#0A0A0A]">{uniqueWords}</div>
          </div>
        </div>

        {entries.length > 0 && (
          <div className="rounded-[10px] border border-[#E5E5E5] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[12px] font-[500] text-[#737373]">
                  <th className="py-2.5 px-3.5">Word</th>
                  <th className="py-2.5 px-3.5 w-24 text-right">Count</th>
                  <th className="py-2.5 px-3.5 w-24 text-right">Density</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[13px]">
                {entries.map(({ word, count, pct }) => (
                  <tr key={word} className="bg-white hover:bg-[#FAFAFA]">
                    <td className="py-2 px-3.5 font-mono text-[#0A0A0A]">{word}</td>
                    <td className="py-2 px-3.5 text-right font-[500] text-[#0A0A0A]">{count}</td>
                    <td className="py-2 px-3.5 text-right text-[#737373]">{pct.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
