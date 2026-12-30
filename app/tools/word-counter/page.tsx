"use client";

import { useMemo } from "react";
import { useState } from "react";
import { useHomeFile } from "@/components/tools/useHomeFile";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface Stats {
  words:       number;
  charsWithSp: number;
  charsNoSp:   number;
  sentences:   number;
  paragraphs:  number;
  readingTime: number;
}

function getStats(text: string): Stats {
  if (!text.trim()) return { words: 0, charsWithSp: 0, charsNoSp: 0, sentences: 0, paragraphs: 0, readingTime: 0 };
  const words       = text.trim().split(/\s+/).filter(Boolean).length;
  const charsWithSp = text.length;
  const charsNoSp   = text.replace(/\s/g, "").length;
  const sentences   = (text.match(/[^.!?]*[.!?]+/g) ?? []).length;
  const paragraphs  = text.split(/\n{2,}/).filter((p) => p.trim()).length || (text.trim() ? 1 : 0);
  const readingTime = Math.ceil(words / 200);
  return { words, charsWithSp, charsNoSp, sentences, paragraphs, readingTime };
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-1.5 p-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5]">
      <span className="text-[22px] font-[500] text-[#0A0A0A] leading-none tabular-nums">
        {value}
      </span>
      <span className="text-[11px] font-[400] text-[#6B6B6B] leading-none uppercase tracking-[0.05em]">
        {label}
      </span>
    </div>
  );
}

const guide = {
  slug: "word-counter",
  steps: [
    "Paste or type your text into the input area.",
    "All statistics update live with every keystroke.",
    "Use the reading time estimate to gauge content length for articles or emails.",
  ],
  benefit: "Check a title’s character limit and an article’s reading time in the same view. Counts update as you edit the draft.",
  questions: [
    ["How are words counted?", "Runs of whitespace separate words, so a hyphenated expression without spaces counts as one."],
    ["Can I exclude spaces?", "The panel reports character counts both with and without spaces."],
    ["How is reading time estimated?", "The tool divides the word count by 200 and rounds up to a whole minute."],
    ["What counts as a new paragraph?", "Leave a blank line between blocks of text."],
    ["Why does another editor show a different count?", "Editors can split punctuation, hyphens and languages without spaces differently."],
  ],
  related: ["word-frequency-counter", "readability-checker", "text-to-speech", "lorem-ipsum", "whitespace-cleaner", "case-converter", "find-and-replace"],
} satisfies ToolGuide;

export default function WordCounterPage() {
  const [text, setText] = useState("");
  useHomeFile((_, text) => setText(text));

  const stats = useMemo(() => getStats(text), [text]);

  return (
    <ToolPageWrapper
      toolName="Word & Character Counter"
      description="Type or paste text to count words, characters, sentences and paragraphs. See estimated reading time as you edit."
      guide={guide}
    >
      <div className="flex flex-col gap-5">

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <StatCard label="Words"       value={stats.words.toLocaleString()}       />
          <StatCard label="Chars (w/ spaces)"  value={stats.charsWithSp.toLocaleString()} />
          <StatCard label="Chars (no spaces)"  value={stats.charsNoSp.toLocaleString()}   />
          <StatCard label="Sentences"   value={stats.sentences.toLocaleString()}   />
          <StatCard label="Paragraphs"  value={stats.paragraphs.toLocaleString()}  />
          <StatCard label="Read time"   value={`${stats.readingTime} min`}         />
        </div>

        {/* Divider */}
        <div className="h-px bg-[#E5E5E5]" />

        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="word-counter-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Your text
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setText(
                    "Writing clear, concise copy helps readers understand your message faster. Good tools stay out of the way and give you instant feedback as you type.\n\nTry editing this sample paragraph or paste your own text to see live word, character, sentence, and reading-time counts."
                  )
                }
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100 leading-none"
              >
                Sample
              </button>
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100 leading-none"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="word-counter-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your text here..."
            className={cn(
              "w-full h-64 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] leading-relaxed",
              "placeholder:text-[#9B9B9B] resize-y outline-none",
              "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
            )}
          />
        </div>

      </div>
    </ToolPageWrapper>
  );
}
