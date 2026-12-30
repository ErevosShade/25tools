"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function formatCrackTime(entropyBits: number): string {
  // Assume 10^10 guesses/sec (fast offline GPU rig)
  const guessesPerSec = 1e10;
  const totalGuesses = Math.pow(2, entropyBits) / 2;
  const seconds = totalGuesses / guessesPerSec;

  if (seconds < 1) return "Instant";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} years`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}K years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)}B years`;
  return "Centuries+";
}

function analyzePassword(pwd: string) {
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd);

  let pool = 0;
  if (hasUpper) pool += 26;
  if (hasLower) pool += 26;
  if (hasNumber) pool += 10;
  if (hasSymbol) pool += 32;

  const entropy = pwd.length > 0 && pool > 0 ? Math.round(pwd.length * Math.log2(pool)) : 0;

  let level = { label: "Very Weak", score: 1, barColor: "bg-red-500", textColor: "text-red-600" };
  if (entropy >= 80) {
    level = { label: "Very Strong", score: 5, barColor: "bg-green-500", textColor: "text-green-600" };
  } else if (entropy >= 60) {
    level = { label: "Strong", score: 4, barColor: "bg-blue-500", textColor: "text-blue-600" };
  } else if (entropy >= 45) {
    level = { label: "Fair", score: 3, barColor: "bg-yellow-400", textColor: "text-yellow-600" };
  } else if (entropy >= 28) {
    level = { label: "Weak", score: 2, barColor: "bg-orange-400", textColor: "text-orange-600" };
  }

  return {
    entropy,
    pool,
    crackTime: pwd ? formatCrackTime(entropy) : "—",
    level,
    checks: [
      { label: "At least 12 characters", pass: pwd.length >= 12 },
      { label: "Uppercase letters (A-Z)", pass: hasUpper },
      { label: "Lowercase letters (a-z)", pass: hasLower },
      { label: "Numbers (0-9)", pass: hasNumber },
      { label: "Special characters (!@#$...)", pass: hasSymbol },
      { label: "No repeated 3+ chars (e.g. aaa)", pass: pwd.length > 0 && !/(.)\1{2,}/.test(pwd) },
    ],
  };
}

const guide = {
  slug: "password-strength",
  steps: [
    "Enter a fictional example that matches the length and character types you want to compare.",
    "Review the estimated strength and the factors listed below the field.",
    "Change one feature at a time and compare the estimates. Clear the example when finished.",
  ],
  benefit: "Use made-up examples to see how length and character variety change the estimate. This gives you immediate feedback while comparing patterns.",
  questions: [
    ["What does the score measure?", "It estimates a search space from length and character types."],
    ["Does a high score guarantee a safe password?", "No. A simple estimate can miss predictable words and reused patterns."],
    ["Does it check breach records?", "It does not query a breach database."],
    ["Do I need to enter an actual password?", "Use a fictional example with similar length and character types instead."],
    ["Can I hide the input?", "Use the visibility control before showing the screen to someone else."],
  ],
  related: ["password-generator", "passphrase-generator", "token-generator", "uuid-generator", "hash-generator", "aes-encryptor", "wifi-qr-generator"],
} satisfies ToolGuide;

export default function PasswordStrengthPage() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  return (
    <ToolPageWrapper
      toolName="Password Strength Checker"
      description="Analyze password entropy, character pool diversity, and estimated brute-force crack time locally in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="pwd-input" className="text-[13px] font-[500] text-[#0A0A0A]">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="pwd-input"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a password to test..."
              className="w-full h-11 pl-3.5 pr-16 rounded-[10px] border border-[#E5E5E5] bg-white text-[15px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] font-mono"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-2.5 px-2 py-1 rounded-[5px] text-[11px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] bg-[#F5F5F5] border border-[#E5E5E5]"
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Strength bar */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={cn(
                  "flex-1 h-2 rounded-full transition-colors duration-200",
                  password && s <= analysis.level.score ? analysis.level.barColor : "bg-[#E5E5E5]"
                )}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <span className={cn("font-[600]", password ? analysis.level.textColor : "text-[#9B9B9B]")}>
              {password ? analysis.level.label : "Enter a password"}
            </span>
            <span className="text-[#6B6B6B] tabular-nums">
              {password.length} characters
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[11px] text-[#6B6B6B] font-[500]">Entropy</div>
            <div className="text-[18px] font-[600] text-[#0A0A0A] tabular-nums mt-0.5">
              {analysis.entropy} bits
            </div>
          </div>
          <div className="p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[11px] text-[#6B6B6B] font-[500]">Char Pool</div>
            <div className="text-[18px] font-[600] text-[#0A0A0A] tabular-nums mt-0.5">
              {analysis.pool}
            </div>
          </div>
          <div className="p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="text-[11px] text-[#6B6B6B] font-[500]">Est. Crack Time</div>
            <div className="text-[16px] font-[600] text-[#0A0A0A] tabular-nums mt-0.5 truncate">
              {analysis.crackTime}
            </div>
          </div>
        </div>

        {/* Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {analysis.checks.map((c) => (
            <div
              key={c.label}
              className="flex items-center gap-2 text-[13px]"
            >
              <span
                className={cn(
                  "w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                  c.pass
                    ? "bg-green-100 text-green-700"
                    : "bg-[#F5F5F5] text-[#9B9B9B] border border-[#E5E5E5]"
                )}
              >
                {c.pass ? "✓" : "·"}
              </span>
              <span className={c.pass ? "text-[#0A0A0A]" : "text-[#6B6B6B]"}>
                {c.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
