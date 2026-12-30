"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum", "curabitur", "pretium",
  "tincidunt", "lacus", "nulla", "gravida", "orci", "a", "odio", "nullam",
  "varius", "turpis", "et", "commodo", "pharetra", "est", "eros", "bibendum",
  "elit", "nec", "luctus", "magna", "felis", "sollicitudin", "mauris", "integer",
  "in", "mauris", "eu", "nibh", "euismod", "gravida", "duis", "ac", "tellus",
  "et", "risus", "vulputate", "vehicula", "donec", "lobortis", "risus", "a",
  "elit", "etiam", "tempor", "ultricies", "nibh", "donec", "nec", "justo",
];

function seededWord(index: number): string {
  return WORDS[index % WORDS.length];
}

function generateSentence(seed: number, wordCount: number, startWithLorem: boolean): string {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    if (startWithLorem && i < 5) {
      words.push(WORDS[i]);
    } else {
      words.push(seededWord(seed + i * 7 + (i % 3)));
    }
  }
  const first = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return [first, ...words.slice(1)].join(" ") + ".";
}

function generateParagraph(seed: number, sentenceCount: number, startWithLorem: boolean): string {
  const sentences: string[] = [];
  for (let i = 0; i < sentenceCount; i++) {
    const len = 10 + ((seed + i * 5) % 9);
    sentences.push(generateSentence(seed + i * 19, len, startWithLorem && i === 0));
  }
  return sentences.join(" ");
}

type Unit = "paragraphs" | "sentences" | "words";

const guide = {
  slug: "lorem-ipsum",
  steps: [
    "Choose whether to generate paragraphs, sentences, or words.",
    "Set the desired count and toggle whether to start with 'Lorem ipsum dolor sit amet'.",
    "Copy the generated placeholder text with one click.",
  ],
  benefit: "Fill a draft layout with a predictable amount of copy. Switching from words to paragraphs lets you test a button and an article with the same tool.",
  questions: [
    ["Can I generate a short label?", "Select Words and set a small count."],
    ["How do I test a long layout?", "Choose Paragraphs and increase the count until the page scrolls."],
    ["Can I change the opening words?", "Toggle the option that starts the text with the traditional Lorem ipsum opening."],
    ["Is the generated copy meaningful?", "It is placeholder material for layout and typography testing."],
    ["How do I use the result in a mockup?", "Copy the text into the component, then replace it with real copy before publishing."],
  ],
  related: ["word-counter", "word-frequency-counter", "readability-checker", "text-to-speech", "whitespace-cleaner", "case-converter", "find-and-replace"],
} satisfies ToolGuide;

export default function LoremIpsumPage() {
  const [unit, setUnit] = useState<Unit>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(100, count || 1));
    if (unit === "words") {
      const words: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        words.push(startWithLorem && i < 5 ? WORDS[i] : seededWord(i * 11 + 3));
      }
      return words.join(" ");
    }
    if (unit === "sentences") {
      const sentences: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        const len = 10 + ((i * 7) % 8);
        sentences.push(generateSentence(i * 23, len, startWithLorem && i === 0));
      }
      return sentences.join(" ");
    }
    const paragraphs: string[] = [];
    for (let i = 0; i < safeCount; i++) {
      const sCount = 4 + (i % 3);
      paragraphs.push(generateParagraph(i * 41, sCount, startWithLorem && i === 0));
    }
    return paragraphs.join("\n\n");
  }, [unit, count, startWithLorem]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Lorem Ipsum Generator"
      description="Generate placeholder Lorem Ipsum paragraphs, sentences, or words for your designs and mockups."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] p-1">
            {(["paragraphs", "sentences", "words"] as Unit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "px-3 py-1.5 rounded-[6px] text-[13px] font-[500] capitalize transition-colors",
                  unit === u ? "bg-white text-[#0A0A0A] shadow-xs" : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                )}
              >
                {u}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="lorem-count" className="text-[13px] font-[500] text-[#0A0A0A]">
              Count
            </label>
            <input
              id="lorem-count"
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              className="w-20 px-3 py-1.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[13px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A]"
            />
          </div>

          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={startWithLorem}
              onChange={(e) => setStartWithLorem(e.target.checked)}
              className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
            />
            Start with &ldquo;Lorem ipsum...&rdquo;
          </label>
        </div>

        <div className="h-px bg-[#E5E5E5]" />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">Generated text</label>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626] transition-colors"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            className={cn(
              "w-full h-72 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] leading-relaxed",
              "resize-y outline-none"
            )}
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
