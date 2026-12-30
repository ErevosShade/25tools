"use client";

import { useState, useCallback, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const WORDS = [
  "acorn", "anchor", "apple", "apron", "atlas", "audio", "badge", "baker",
  "bamboo", "banjo", "barn", "basin", "beacon", "beaver", "berry", "bicycle",
  "birch", "bison", "blade", "blanket", "blossom", "board", "boat", "bolt",
  "bonnet", "book", "boot", "boulder", "branch", "brass", "bread", "breeze",
  "brick", "bridge", "brook", "brush", "bucket", "bugle", "bulb", "bundle",
  "cabin", "cactus", "cage", "cake", "camel", "camera", "camp", "canal",
  "candle", "cannon", "canoe", "canvas", "canyon", "cape", "carbon", "card",
  "cargo", "carpet", "carrot", "cart", "castle", "cedar", "cellar", "chain",
  "chair", "chalk", "charm", "chart", "chase", "cheese", "cherry", "chest",
  "chime", "chimney", "chisel", "chord", "cider", "cinder", "circle", "clam",
  "clamp", "clay", "cliff", "cloak", "clock", "cloth", "cloud", "clover",
  "coach", "coal", "coast", "cobalt", "cobble", "cocoa", "coffee", "coil",
  "coin", "collar", "comet", "compass", "cone", "copper", "coral", "cord",
  "cork", "corner", "corral", "cotton", "couch", "county", "court", "cover",
  "cradle", "craft", "crane", "crate", "creek", "crest", "cricket", "crisp",
  "crown", "crumb", "crust", "crystal", "cube", "cup", "curtain", "cushion",
  "daisy", "dance", "dawn", "deck", "deer", "delta", "denim", "desert",
  "desk", "dial", "diamond", "dice", "diner", "dish", "dock", "dome",
  "donkey", "door", "dove", "dragon", "drain", "drawer", "dream", "drift",
  "drill", "drum", "duck", "dune", "dusk", "dust", "eagle", "earth",
  "easel", "echo", "edge", "elbow", "elder", "elm", "ember", "emerald",
  "engine", "entry", "envy", "epoch", "equal", "eraser", "essay", "estate",
  "fabric", "facet", "falcon", "fable", "faucet", "feather", "fence", "fern",
  "ferry", "fiber", "field", "fig", "film", "filter", "finch", "fire",
  "fjord", "flag", "flame", "flannel", "flask", "fleece", "fleet", "flint",
  "float", "flock", "flood", "floor", "flour", "flower", "flute", "foam",
  "focus", "fog", "foil", "folder", "forest", "forge", "fork", "fort",
  "fossil", "fountain", "fox", "frame", "frost", "fruit", "fuel", "funnel",
  "gadget", "galaxy", "gallery", "galley", "garden", "garlic", "garnet", "gate",
  "gauge", "gazelle", "gear", "gecko", "gem", "geyser", "ghost", "giant",
  "ginger", "giraffe", "glacier", "glade", "glass", "gleam", "glide", "globe",
];

function generatePassphrase(
  wordCount: number,
  separator: string,
  capitalize: boolean,
  addNumber: boolean
): string {
  const arr = new Uint32Array(wordCount + (addNumber ? 1 : 0));
  crypto.getRandomValues(arr);

  const chosen = Array.from(arr.slice(0, wordCount)).map((n) => {
    const w = WORDS[n % WORDS.length];
    return capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });

  if (addNumber && chosen.length > 0) {
    const num = arr[wordCount] % 100;
    chosen[chosen.length - 1] += String(num);
  }

  return chosen.join(separator);
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      aria-label="Copy passphrase"
      className={cn(
        "h-6 px-2 rounded-[5px] border text-[11px] font-[500] leading-none transition-colors duration-100 shrink-0",
        copied
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
      )}
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

const guide = {
  slug: "passphrase-generator",
  steps: [
    "Choose between 3 and 12 words and pick a separator.",
    "Set capitalization and the optional number, then review the generated phrase.",
    "Regenerate if you want another combination. Save the chosen phrase before leaving.",
  ],
  benefit: "Compare several word combinations and separators before choosing a format that fits a form. A sample helps you check length before saving anything.",
  questions: [
    ["How many words can I select?", "Choose between 3 and 12 words."],
    ["Can I change the separator?", "Yes. Choose the separator that fits the destination field."],
    ["Can a word repeat?", "Each choice is independent, so a word can appear more than once."],
    ["Can I include a number?", "Enable the number option to append a value."],
    ["Can I get a previous phrase back?", "There is no saved phrase history. Keep any phrase you need in a password manager."],
  ],
  related: ["password-generator", "password-strength", "token-generator", "uuid-generator", "hash-generator", "aes-encryptor", "wifi-qr-generator"],
} satisfies ToolGuide;

export default function PassphraseGeneratorPage() {
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(false);
  const [addNumber, setAddNumber] = useState(false);
  const [passphrase, setPassphrase] = useState("");

  const generate = useCallback(() => {
    setPassphrase(generatePassphrase(wordCount, separator, capitalize, addNumber));
  }, [wordCount, separator, capitalize, addNumber]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setPassphrase(generatePassphrase(wordCount, separator, capitalize, addNumber));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [wordCount, separator, capitalize, addNumber]);

  const entropyBits = Math.round(wordCount * Math.log2(WORDS.length) + (addNumber ? Math.log2(100) : 0));

  return (
    <ToolPageWrapper
      toolName="Passphrase Generator"
      description="Generate memorable, high-entropy Diceware-style passphrases using crypto.getRandomValues."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3 p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
          <p className="flex-1 font-mono text-[17px] font-[500] text-[#0A0A0A] break-all m-0 leading-snug min-w-0">
            {passphrase || "—"}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            {passphrase && <CopyBtn text={passphrase} />}
            <button
              type="button"
              onClick={generate}
              aria-label="Regenerate passphrase"
              className="w-8 h-8 rounded-[6px] border border-[#E5E5E5] bg-white flex items-center justify-center text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors duration-100"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 8A6 6 0 102 8" />
                <polyline points="14 4 14 8 10 8" />
              </svg>
            </button>
          </div>
        </div>

        <div className="text-[12px] text-[#6B6B6B]">
          Estimated entropy: <span className="font-[600] text-[#0A0A0A]">{entropyBits} bits</span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between leading-none">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">Word Count</label>
            <span className="text-[13px] font-[500] text-[#0A0A0A] tabular-nums">{wordCount}</span>
          </div>
          <input
            type="range"
            min={3}
            max={12}
            step={1}
            value={wordCount}
            onChange={(e) => setWordCount(Number(e.target.value))}
            className="w-full h-1.5 appearance-none rounded-full bg-[#E5E5E5] cursor-pointer accent-[#0A0A0A]"
          />
          <div className="flex justify-between text-[11px] text-[#9B9B9B]">
            <span>3</span>
            <span>12</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-[500] text-[#0A0A0A]">Separator</label>
          <div className="flex gap-1.5 flex-wrap">
            {[
              { label: "Hyphen (-)", value: "-" },
              { label: "Space ( )", value: " " },
              { label: "Underscore (_)", value: "_" },
              { label: "Dot (.)", value: "." },
              { label: "None", value: "" },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSeparator(s.value)}
                className={cn(
                  "px-3 py-1.5 rounded-[6px] border text-[12px] font-[500] transition-colors",
                  separator === s.value
                    ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                    : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#0A0A0A]">
            <input
              type="checkbox"
              checked={capitalize}
              onChange={(e) => setCapitalize(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A] cursor-pointer"
            />
            Capitalize Words
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#0A0A0A]">
            <input
              type="checkbox"
              checked={addNumber}
              onChange={(e) => setAddNumber(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A] cursor-pointer"
            />
            Include Number
          </label>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
