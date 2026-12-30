"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

function caesarShift(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + s) % 26) + base);
  });
}

const guide = {
  slug: "rot13-caesar-cipher",
  steps: [
    "Enter your text in the input box.",
    "Use ROT13 (shift 13) or choose any custom shift from 1 to 25.",
    "Copy the encoded or decoded output with one click.",
  ],
  benefit: "Experiment with letter rotations in a word puzzle. Change the shift and watch how the same rule affects an entire sentence.",
  questions: [
    ["What does ROT13 mean?", "Each letter moves thirteen places around the English alphabet."],
    ["What happens after Z?", "The alphabet wraps back to A."],
    ["Does it preserve capitals?", "Uppercase and lowercase letters stay in their own alphabets."],
    ["Do punctuation and numbers move?", "They remain in place while letters change."],
    ["Can I use this for private messages?", "Use it for puzzles and demonstrations only. Letter rotation does not protect sensitive text."],
  ],
  related: ["base64-encoder", "text-to-binary", "html-entity-encoder", "url-encoder", "morse-code-translator", "number-base-converter", "image-to-base64"],
} satisfies ToolGuide;

export default function Rot13CaesarCipherPage() {
  const [input, setInput] = useState("Hello, World!");
  const [shift, setShift] = useState(13);
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return "";
    const effectiveShift = mode === "encode" ? shift : -shift;
    return caesarShift(input, effectiveShift);
  }, [input, shift, mode]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="ROT13 & Caesar Cipher"
      description="Encode or decode text with ROT13 or a custom Caesar cipher shift."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-[#F5F5F5] rounded-[8px]">
          <div className="flex gap-1 p-1 bg-white rounded-[6px] border border-[#E5E5E5]">
            <button
              onClick={() => setMode("encode")}
              className={`px-3 py-1 text-[12px] font-medium rounded-[4px] ${
                mode === "encode" ? "bg-[#0A0A0A] text-white" : "text-[#525252]"
              }`}
            >
              Encode
            </button>
            <button
              onClick={() => setMode("decode")}
              className={`px-3 py-1 text-[12px] font-medium rounded-[4px] ${
                mode === "decode" ? "bg-[#0A0A0A] text-white" : "text-[#525252]"
              }`}
            >
              Decode
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="caesar-shift" className="text-[13px] font-medium text-[#0A0A0A]">
              Shift: <span className="font-mono font-bold">{shift}</span>
            </label>
            <input
              id="caesar-shift"
              type="range"
              min={1}
              max={25}
              value={shift}
              onChange={(e) => setShift(Number(e.target.value))}
              className="accent-[#0A0A0A]"
            />
            <button
              onClick={() => setShift(13)}
              className="px-2.5 py-1 text-[12px] font-medium bg-white border border-[#E5E5E5] rounded-[6px] hover:bg-[#FAFAFA]"
            >
              ROT13
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="caesar-input" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Input
            </label>
            <textarea
              id="caesar-input"
              rows={8}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter text..."
              className="p-3.5 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="caesar-output" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                Output
              </label>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] disabled:opacity-40"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <textarea
              id="caesar-output"
              readOnly
              rows={8}
              value={output}
              placeholder="Result..."
              className="p-3.5 font-mono text-[13px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:outline-none"
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
