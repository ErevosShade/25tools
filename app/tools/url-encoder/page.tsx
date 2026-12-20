"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Tab = "encode" | "decode";

export default function UrlEncoderPage() {
  const [tab,    setTab]    = useState<Tab>("encode");
  const [input,  setInput]  = useState("");
  const [copied, setCopied] = useState(false);

  const { outputValue, error } = (() => {
    if (!input.trim()) return { outputValue: "", error: "" };
    try {
      return {
        outputValue: tab === "encode"
          ? encodeURIComponent(input)
          : decodeURIComponent(input),
        error: "",
      };
    } catch {
      return { outputValue: "", error: tab === "decode" ? "Invalid URL-encoded string." : "Encoding failed." };
    }
  })();

  const handleCopy = async () => {
    if (!outputValue) return;
    await navigator.clipboard.writeText(outputValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTabChange = (t: Tab) => {
    setTab(t);
    setInput("");
    setCopied(false);
  };

  const handleLoadSample = () => {
    setInput(
      tab === "encode"
        ? "https://example.com/search?q=hello world&lang=en"
        : "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den"
    );
    setCopied(false);
  };

  const handleClear = () => {
    setInput("");
    setCopied(false);
  };

  return (
    <ToolPageWrapper
      toolName="URL Encoder"
      description="Encode special characters in URLs or decode percent-encoded strings back to plain text, instantly."
      category="Developer"
      isFree={true}
      howItWorks={[
        "Choose Encode or Decode using the tabs.",
        "Paste your URL or encoded string into the input.",
        "The result appears instantly — copy it with one click.",
      ]}
      relatedTools={[
        { name: "Base64 Encoder", slug: "base64-encoder", desc: "Encode and decode Base64 strings"     },
        { name: "JSON Formatter", slug: "json-formatter", desc: "Format and validate JSON instantly"   },
        { name: "Regex Tester",   slug: "regex-tester",   desc: "Test regex patterns with live matching"},
      ]}
    >
      <div className="flex flex-col gap-5">

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[#F5F5F5] rounded-[8px] w-fit">
          {(["encode","decode"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTabChange(t)}
              className={cn(
                "px-4 h-7 rounded-[6px] text-[13px] font-[500] leading-none capitalize transition-colors duration-100",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1",
                tab === t
                  ? "bg-white text-[#0A0A0A] shadow-sm"
                  : "text-[#6B6B6B] hover:text-[#0A0A0A]"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label htmlFor="url-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              {tab === "encode" ? "Raw URL / string" : "Encoded string"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="h-7 px-3 rounded-[6px] bg-white text-[#6B6B6B] border border-[#E5E5E5] text-[12px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors duration-100"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!input}
                className="h-7 px-3 rounded-[6px] bg-white text-[#6B6B6B] border border-[#E5E5E5] text-[12px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:text-[#9B9B9B] disabled:cursor-not-allowed transition-colors duration-100"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="url-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tab === "encode"
              ? "https://example.com/search?q=hello world"
              : "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world"
            }
            spellCheck={false}
            className={cn(
              "w-full h-36 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed",
              "placeholder:text-[#9B9B9B] resize-y outline-none",
              "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
            )}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">Output</label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!outputValue}
              className={cn(
                "h-7 px-3 rounded-[6px] border text-[12px] font-[500] leading-none transition-colors duration-100",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1",
                copied
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-white border-[#E5E5E5] text-[#0A0A0A] hover:border-[#0A0A0A]",
                "disabled:text-[#9B9B9B] disabled:cursor-not-allowed"
              )}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          {error ? (
            <p className="text-[13px] text-red-500 font-mono m-0">{error}</p>
          ) : (
            <textarea
              readOnly
              value={outputValue}
              placeholder="Output will appear here..."
              className={cn(
                "w-full h-36 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed",
                "placeholder:text-[#9B9B9B] resize-y outline-none cursor-default"
              )}
            />
          )}
        </div>

      </div>
    </ToolPageWrapper>
  );
}