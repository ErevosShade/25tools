"use client";

import { useState, useMemo, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type DiffLine = {
  type: "equal" | "added" | "removed";
  line: string;
  leftLineNo: number | null;
  rightLineNo: number | null;
};

function computeLineDiff(leftText: string, rightText: string): DiffLine[] {
  const a = leftText.split("\n");
  const b = rightText.split("\n");
  const m = a.length;
  const n = b.length;

  // LCS DP table
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let leftNo = 1;
  let rightNo = 1;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: "equal", line: a[i], leftLineNo: leftNo++, rightLineNo: rightNo++ });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "removed", line: a[i], leftLineNo: leftNo++, rightLineNo: null });
      i++;
    } else {
      result.push({ type: "added", line: b[j], leftLineNo: null, rightLineNo: rightNo++ });
      j++;
    }
  }

  while (i < m) {
    result.push({ type: "removed", line: a[i++], leftLineNo: leftNo++, rightLineNo: null });
  }
  while (j < n) {
    result.push({ type: "added", line: b[j++], leftLineNo: null, rightLineNo: rightNo++ });
  }

  return result;
}

const guide = {
  slug: "text-diff",
  steps: [
    "Paste the original text or JSON on the left and the modified version on the right.",
    "Optionally click Format Both as JSON to normalize indentation before comparing.",
    "Review highlighted additions (green) and deletions (red) below.",
  ],
  benefit: "Compare a pair of pasted revisions without creating files or a repository. Normalizing JSON first can make a small value change much easier to find.",
  questions: [
    ["Which side gets the old text?", "Put the original on the left and the revision on the right."],
    ["What do the colors mean?", "Red indicates removed lines and green indicates added lines."],
    ["Can I compare two JSON responses?", "Use Format Both as JSON to align indentation before comparing."],
    ["Why does a moved line appear twice?", "A line removed from one position and added elsewhere can appear as two changes."],
    ["How do I reduce whitespace noise?", "Enable the whitespace option to ignore leading and trailing spaces on each line."],
  ],
  related: ["json-formatter", "whitespace-cleaner", "find-and-replace", "sort-lines", "remove-duplicate-lines", "regex-tester", "case-converter"],
} satisfies ToolGuide;

export default function TextDiffPage() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [jsonError, setJsonError] = useState("");

  const diff = useMemo(() => {
    if (!left && !right) return [];
    const l = ignoreWhitespace
      ? left.split("\n").map((s) => s.trim()).join("\n")
      : left;
    const r = ignoreWhitespace
      ? right.split("\n").map((s) => s.trim()).join("\n")
      : right;
    return computeLineDiff(l, r);
  }, [left, right, ignoreWhitespace]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const d of diff) {
      if (d.type === "added") added++;
      if (d.type === "removed") removed++;
    }
    return { added, removed };
  }, [diff]);

  const handleFormatJson = useCallback(() => {
    setJsonError("");
    try {
      if (left.trim()) setLeft(JSON.stringify(JSON.parse(left), null, 2));
      if (right.trim()) setRight(JSON.stringify(JSON.parse(right), null, 2));
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : "Invalid JSON in one of the inputs");
    }
  }, [left, right]);

  const handleClear = useCallback(() => {
    setLeft("");
    setRight("");
    setJsonError("");
  }, []);

  const handleLoadSample = useCallback(() => {
    setLeft(
      JSON.stringify(
        {
          name: "GriffinKit",
          version: "1.0.0",
          features: ["fast", "private"],
          active: true,
        },
        null,
        2
      )
    );
    setRight(
      JSON.stringify(
        {
          name: "GriffinKit",
          version: "1.1.0",
          features: ["fast", "private", "client-side"],
          active: true,
        },
        null,
        2
      )
    );
    setJsonError("");
  }, []);

  return (
    <ToolPageWrapper
      toolName="JSON / Text Diff Checker"
      description="Compare two text or JSON blocks line by line to spot additions, deletions, and changes instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="diff-left" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Original (Left)
            </label>
            <textarea
              id="diff-left"
              value={left}
              onChange={(e) => setLeft(e.target.value)}
              placeholder="Paste original text or JSON..."
              spellCheck={false}
              className="w-full h-48 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none transition-colors duration-100 focus:bg-white focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="diff-right" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Modified (Right)
            </label>
            <textarea
              id="diff-right"
              value={right}
              onChange={(e) => setRight(e.target.value)}
              placeholder="Paste modified text or JSON..."
              spellCheck={false}
              className="w-full h-48 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none transition-colors duration-100 focus:bg-white focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleFormatJson}
            disabled={!left.trim() && !right.trim()}
            className="px-3.5 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#0A0A0A] text-[13px] font-[500] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Format Both as JSON
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3.5 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#6B6B6B] text-[13px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            Load Sample
          </button>
          <label className="inline-flex items-center gap-1.5 text-[12px] text-[#525252] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="accent-[#0A0A0A] rounded"
            />
            Ignore leading/trailing whitespace
          </label>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#737373] text-[13px] font-[500] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer ml-auto"
          >
            Clear
          </button>
        </div>

        {jsonError && (
          <p className="text-[12px] text-red-500 font-mono m-0">{jsonError}</p>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Diff Output
            </span>
            {(left || right) && (
              <div className="flex items-center gap-3 text-[12px] font-mono">
                <span className="text-green-700">+{stats.added} added</span>
                <span className="text-red-600">-{stats.removed} removed</span>
              </div>
            )}
          </div>

          <div className="rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] overflow-x-auto max-h-96 overflow-y-auto font-mono text-[12.5px] leading-relaxed">
            {diff.length === 0 ? (
              <div className="p-4 text-[#9B9B9B]">Enter text in both panels to see the diff...</div>
            ) : (
              diff.map((d, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex items-start px-3 py-0.5 border-b border-[#F0F0F0] last:border-b-0",
                    d.type === "added" && "bg-green-50 text-green-900",
                    d.type === "removed" && "bg-red-50 text-red-900",
                    d.type === "equal" && "text-[#262626]"
                  )}
                >
                  <span className="w-8 shrink-0 text-[#9B9B9B] select-none text-right pr-2">
                    {d.leftLineNo ?? ""}
                  </span>
                  <span className="w-8 shrink-0 text-[#9B9B9B] select-none text-right pr-2">
                    {d.rightLineNo ?? ""}
                  </span>
                  <span className="w-4 shrink-0 select-none font-bold">
                    {d.type === "added" ? "+" : d.type === "removed" ? "-" : " "}
                  </span>
                  <span className="whitespace-pre-wrap break-all">{d.line || " "}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
