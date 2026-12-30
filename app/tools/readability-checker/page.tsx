"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "");
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function getReadingEaseLabel(score: number): { label: string; grade: string; color: string } {
  if (score >= 90) return { label: "Very Easy", grade: "5th grade", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
  if (score >= 80) return { label: "Easy", grade: "6th grade", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
  if (score >= 70) return { label: "Fairly Easy", grade: "7th grade", color: "text-teal-700 bg-teal-50 border-teal-200" };
  if (score >= 60) return { label: "Standard", grade: "8th–9th grade", color: "text-blue-700 bg-blue-50 border-blue-200" };
  if (score >= 50) return { label: "Fairly Difficult", grade: "10th–12th grade", color: "text-amber-700 bg-amber-50 border-amber-200" };
  if (score >= 30) return { label: "Difficult", grade: "College", color: "text-orange-700 bg-orange-50 border-orange-200" };
  return { label: "Very Confusing", grade: "College graduate", color: "text-red-700 bg-red-50 border-red-200" };
}

const guide = {
  slug: "readability-checker",
  steps: [
    "Paste an English passage containing a few complete sentences.",
    "Review the Reading Ease and Grade Level estimates together.",
    "Split a long sentence or simplify a phrase, then compare the new scores.",
  ],
  benefit: "Compare a draft before and after editing. The scores help you identify where shorter sentences or simpler wording might improve readability.",
  questions: [
    ["What does a higher Reading Ease score indicate?", "The formula generally rates shorter sentences and words with fewer syllables as easier to read."],
    ["What does Grade Level mean?", "It estimates the US school grade associated with the text’s sentence and word patterns."],
    ["Why did a small edit move the score so much?", "In a short passage, one sentence can change the averages considerably."],
    ["Will it work for every language?", "The formulas and syllable estimates are designed for English prose."],
    ["Does a good score guarantee clear writing?", "No. The checker cannot judge accuracy, organization or whether the reader knows the subject."],
  ],
  related: ["word-counter", "word-frequency-counter", "text-to-speech", "lorem-ipsum", "whitespace-cleaner", "case-converter", "find-and-replace"],
} satisfies ToolGuide;

export default function ReadabilityCheckerPage() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        sentences: 0,
        syllables: 0,
        avgWordsPerSentence: 0,
        avgSyllablesPerWord: 0,
        readingEase: 0,
        gradeLevel: 0,
        readingTimeSec: 0,
      };
    }

    const wordList = trimmed.match(/[a-zA-Z0-9''-]+/g) ?? [];
    const words = wordList.length;
    const sentenceMatches = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const sentences = Math.max(1, sentenceMatches.length);
    const syllables = wordList.reduce((sum, w) => sum + countSyllables(w), 0);

    const avgWordsPerSentence = words / sentences;
    const avgSyllablesPerWord = words > 0 ? syllables / words : 0;

    const readingEase = Math.max(
      0,
      Math.min(100, 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord)
    );
    const gradeLevel = Math.max(
      0,
      0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59
    );
    const readingTimeSec = Math.ceil((words / 200) * 60);

    return {
      words,
      sentences,
      syllables,
      avgWordsPerSentence,
      avgSyllablesPerWord,
      readingEase,
      gradeLevel,
      readingTimeSec,
    };
  }, [text]);

  const easeInfo = getReadingEaseLabel(stats.readingEase);

  return (
    <ToolPageWrapper
      toolName="Readability Checker"
      description="Analyze your text with Flesch-Kincaid Reading Ease and Grade Level scores instantly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
            Your Text
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setText(
                  "The quick brown fox jumps over the lazy dog. Clear writing helps readers understand complex ideas without effort. Short sentences and familiar words make every message stronger."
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
          placeholder="Paste or type your text here to calculate readability..."
          rows={7}
          className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] text-[14px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] focus:bg-white transition-colors resize-y"
        />

        {/* Primary Scores */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-1.5">
            <span className="text-[12px] font-[500] text-[#737373]">Flesch Reading Ease</span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-[28px] font-[700] tracking-tight text-[#0A0A0A]">
                {stats.words > 0 ? stats.readingEase.toFixed(1) : "—"}
              </span>
              {stats.words > 0 && (
                <span className={`text-[12px] font-[500] px-2 py-0.5 rounded-full border ${easeInfo.color}`}>
                  {easeInfo.label}
                </span>
              )}
            </div>
            <span className="text-[12px] text-[#737373]">
              {stats.words > 0 ? `Target audience: ${easeInfo.grade}` : "Higher is easier to read (0–100)"}
            </span>
          </div>

          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-1.5">
            <span className="text-[12px] font-[500] text-[#737373]">Flesch-Kincaid Grade Level</span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-[28px] font-[700] tracking-tight text-[#0A0A0A]">
                {stats.words > 0 ? stats.gradeLevel.toFixed(1) : "—"}
              </span>
            </div>
            <span className="text-[12px] text-[#737373]">
              {stats.words > 0
                ? `Approx. US Grade ${Math.max(1, Math.round(stats.gradeLevel))}`
                : "US school grade level required"}
            </span>
          </div>
        </div>

        {/* Detailed Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Words", value: stats.words },
            { label: "Sentences", value: stats.sentences },
            { label: "Syllables", value: stats.syllables },
            {
              label: "Reading Time",
              value:
                stats.words === 0
                  ? "0s"
                  : stats.readingTimeSec < 60
                  ? `${stats.readingTimeSec}s`
                  : `${Math.floor(stats.readingTimeSec / 60)}m ${stats.readingTimeSec % 60}s`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-[8px] border border-[#E5E5E5] bg-white flex flex-col gap-0.5"
            >
              <span className="text-[11px] font-[500] text-[#737373] uppercase tracking-wider">
                {item.label}
              </span>
              <span className="text-[18px] font-[600] text-[#0A0A0A]">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
