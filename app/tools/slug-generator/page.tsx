"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function toSlug(text: string, separator: "-" | "_", lowercase: boolean): string {
  let s = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
  if (lowercase) s = s.toLowerCase();
  const escaped = separator === "-" ? "-" : "_";
  return s
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, escaped)
    .replace(new RegExp(`^${escaped}+|${escaped}+$`, "g"), "");
}

export default function SlugGeneratorPage() {
  const [input, setInput] = useState("");
  const [separator, setSeparator] = useState<"-" | "_">("-");
  const [lowercase, setLowercase] = useState(true);
  const [copied, setCopied] = useState(false);

  const slug = useMemo(() => toSlug(input, separator, lowercase), [input, separator, lowercase]);

  const handleCopy = async () => {
    if (!slug) return;
    await navigator.clipboard.writeText(slug);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Slug Generator"
      description="Convert any title or phrase into a clean, URL-friendly slug."
      category="Text"
      isFree={true}
      howItWorks={[
        "Type or paste your article title or text into the input field.",
        "Choose hyphen (-) or underscore (_) as the word separator.",
        "Copy the generated URL slug instantly.",
      ]}
      relatedTools={[
        { name: "Case Converter", slug: "case-converter", desc: "Convert text between cases instantly" },
        { name: "URL Encoder", slug: "url-encoder", desc: "Encode and decode URL components" },
        { name: "Word Counter", slug: "word-counter", desc: "Count words, characters, and reading time" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] p-1">
            <button
              type="button"
              onClick={() => setSeparator("-")}
              className={cn(
                "px-3 py-1.5 rounded-[6px] text-[13px] font-[500] transition-colors",
                separator === "-" ? "bg-white text-[#0A0A0A] shadow-xs" : "text-[#6B6B6B] hover:text-[#0A0A0A]"
              )}
            >
              Hyphen (-)
            </button>
            <button
              type="button"
              onClick={() => setSeparator("_")}
              className={cn(
                "px-3 py-1.5 rounded-[6px] text-[13px] font-[500] transition-colors",
                separator === "_" ? "bg-white text-[#0A0A0A] shadow-xs" : "text-[#6B6B6B] hover:text-[#0A0A0A]"
              )}
            >
              Underscore (_)
            </button>
          </div>

          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
            />
            Lowercase
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="slug-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Input text
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setInput("10 Tips for Writing Clean TypeScript Code!")}
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100 leading-none"
              >
                Sample
              </button>
              {input && (
                <button
                  type="button"
                  onClick={() => setInput("")}
                  className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100 leading-none"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <input
            id="slug-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 10 Tips for Writing Clean TypeScript Code!"
            className={cn(
              "w-full px-3.5 py-2.5 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] text-[14px] text-[#0A0A0A]",
              "placeholder:text-[#9B9B9B] outline-none",
              "focus:bg-white focus:border-[#0A0A0A] transition-colors"
            )}
          />
        </div>

        <div className="h-px bg-[#E5E5E5]" />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">Generated slug</label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!slug}
              className="px-3 py-1.5 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626] disabled:opacity-40 transition-colors"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[14px] font-mono text-[#0A0A0A] break-all">
            {slug || <span className="text-[#9B9B9B]">your-generated-slug</span>}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
