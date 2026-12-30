"use client";

import { useState, useMemo, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
  '"': ".-..-.", "$": "...-..-", "@": ".--.-.",
};

const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
);

function textToMorse(text: string): string {
  return text
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .split("")
        .map((ch) => MORSE_MAP[ch] ?? "")
        .filter(Boolean)
        .join(" ")
    )
    .join(" / ");
}

function morseToText(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE[code] ?? "")
        .join("")
    )
    .join(" ");
}

const guide = {
  slug: "morse-code-translator",
  steps: [
    "Choose Text → Morse or Morse → Text.",
    "Type or paste your message in the input box.",
    "Click Play Audio to hear the Morse code beeps, or Copy to copy the result.",
  ],
  benefit: "See a message as dots and dashes, then listen to the timing. Switching direction lets you check a transcription against the original.",
  questions: [
    ["How do I separate letters?", "Put a space between each group of dots and dashes."],
    ["How do I separate words?", "Use a slash between words."],
    ["What does SOS look like?", "Enter SOS to see ... --- ... with a space between letters."],
    ["Does capitalization matter?", "Letters share the same Morse pattern in either case."],
    ["Why is playback silent?", "Start playback with the audio button and check the device volume and browser sound settings."],
  ],
  related: ["base64-encoder", "text-to-binary", "html-entity-encoder", "url-encoder", "rot13-caesar-cipher", "number-base-converter", "image-to-base64"],
} satisfies ToolGuide;

export default function MorseCodeTranslatorPage() {
  const [mode, setMode] = useState<"text-to-morse" | "morse-to-text">("text-to-morse");
  const [input, setInput] = useState("SOS HELLO");
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const stopRef = useRef(false);

  const output = useMemo(() => {
    if (!input.trim()) return "";
    return mode === "text-to-morse" ? textToMorse(input) : morseToText(input);
  }, [input, mode]);

  const morseForAudio = mode === "text-to-morse" ? output : input;

  const playMorse = async () => {
    if (!morseForAudio.trim() || isPlaying) return;
    setIsPlaying(true);
    stopRef.current = false;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const dotMs = 70;

    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const beep = async (durationMs: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 600;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      await sleep(durationMs);
      osc.stop();
    };

    for (const ch of morseForAudio) {
      if (stopRef.current) break;
      if (ch === ".") {
        await beep(dotMs);
        await sleep(dotMs);
      } else if (ch === "-") {
        await beep(dotMs * 3);
        await sleep(dotMs);
      } else if (ch === " ") {
        await sleep(dotMs * 2);
      } else if (ch === "/") {
        await sleep(dotMs * 4);
      }
    }

    await ctx.close();
    setIsPlaying(false);
  };

  const stopMorse = () => {
    stopRef.current = true;
    setIsPlaying(false);
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Morse Code Translator"
      description="Translate text to Morse code and back, with live Web Audio API beep playback."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(["text-to-morse", "morse-to-text"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  if (output) setInput(output);
                }}
                className={cn(
                  "h-8 px-4 rounded-[8px] border text-[13px] font-[500] transition-colors duration-100",
                  mode === m
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                {m === "text-to-morse" ? "Text → Morse" : "Morse → Text"}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            {!isPlaying ? (
              <button
                type="button"
                onClick={playMorse}
                disabled={!morseForAudio.trim()}
                className="h-8 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] disabled:opacity-40 hover:bg-[#262626] transition-colors"
              >
                Play Audio
              </button>
            ) : (
              <button
                type="button"
                onClick={stopMorse}
                className="h-8 px-4 rounded-[8px] bg-red-600 text-white text-[13px] font-[500] hover:bg-red-700 transition-colors"
              >
                Stop Audio
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="morse-input" className="text-[13px] font-[500] text-[#0A0A0A]">
              {mode === "text-to-morse" ? "Text Input" : "Morse Code Input"}
            </label>
            <textarea
              id="morse-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "text-to-morse" ? "Enter text..." : "... --- ..."}
              rows={7}
              className="w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[14px] bg-[#F5F5F5] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y focus:bg-white focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="morse-output" className="text-[13px] font-[500] text-[#0A0A0A]">
                {mode === "text-to-morse" ? "Morse Code Output" : "Text Output"}
              </label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] disabled:opacity-40 hover:border-[#0A0A0A] transition-colors"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Translation will appear here..."
              rows={7}
              className="w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[14px] bg-[#FAFAFA] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y"
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
