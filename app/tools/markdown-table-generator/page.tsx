"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Align = "left" | "center" | "right";

const guide = {
  slug: "markdown-table-generator",
  steps: [
    "Set the number of rows and columns for your table.",
    "Edit cell contents directly in the grid and click alignment buttons per column.",
    "Copy the generated Markdown table.",
  ],
  benefit: "Build a table for a README without counting pipes or alignment markers by hand. Each column has its own alignment setting.",
  questions: [
    ["How do I resize the table?", "Set the number of rows and columns before entering the data."],
    ["Can I right-align prices?", "Set that column’s alignment to Right."],
    ["Why is there a row of dashes?", "Markdown uses it to separate the header and describe column alignment."],
    ["What if the table displays as plain text?", "Check that your Markdown viewer supports tables and that the table is outside a code block."],
    ["Can I edit the output later?", "Copy the Markdown into your editor. It remains ordinary text."],
  ],
  related: ["markdown-to-html", "markdown-to-pdf", "csv-to-json", "json-to-csv", "sort-lines", "remove-duplicate-lines", "whitespace-cleaner"],
} satisfies ToolGuide;

export default function MarkdownTableGeneratorPage() {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [cells, setCells] = useState<string[][]>([
    ["Name", "Role", "Status"],
    ["Alice", "Engineer", "Active"],
    ["Bob", "Designer", "Active"],
  ]);
  const [alignments, setAlignments] = useState<Align[]>(["left", "left", "left"]);
  const [copied, setCopied] = useState(false);

  const resizeTable = (nextRows: number, nextCols: number) => {
    const r = Math.max(2, Math.min(20, nextRows));
    const c = Math.max(1, Math.min(10, nextCols));
    setRows(r);
    setCols(c);

    setCells((prev) => {
      const next: string[][] = [];
      for (let i = 0; i < r; i++) {
        const row: string[] = [];
        for (let j = 0; j < c; j++) {
          row.push(prev[i]?.[j] ?? (i === 0 ? `Header ${j + 1}` : ""));
        }
        next.push(row);
      }
      return next;
    });

    setAlignments((prev) => {
      const next: Align[] = [];
      for (let j = 0; j < c; j++) {
        next.push(prev[j] ?? "left");
      }
      return next;
    });
  };

  const updateCell = (r: number, c: number, value: string) => {
    setCells((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row))
    );
  };

  const cycleAlign = (c: number) => {
    const order: Align[] = ["left", "center", "right"];
    setAlignments((prev) =>
      prev.map((a, ci) => (ci === c ? order[(order.indexOf(a) + 1) % order.length] : a))
    );
  };

  const markdown = useMemo(() => {
    const formatRow = (row: string[]) =>
      `| ${row.map((cell) => (cell || "").replace(/\|/g, "\\|")).join(" | ")} |`;

    const header = formatRow(cells[0] ?? []);
    const separator = `| ${alignments
      .map((a) => (a === "center" ? ":---:" : a === "right" ? "---:" : "---"))
      .join(" | ")} |`;
    const body = cells.slice(1).map(formatRow);

    return [header, separator, ...body].join("\n");
  }, [cells, alignments]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Markdown Table Generator"
      description="Visually build and format Markdown tables with column alignment controls."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="md-table-rows" className="text-[13px] font-[500] text-[#0A0A0A]">
                Rows
              </label>
              <input
                id="md-table-rows"
                type="number"
                min={2}
                max={20}
                value={rows}
                onChange={(e) => resizeTable(Number(e.target.value) || 2, cols)}
                className="w-20 px-3 py-1.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[13px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A]"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="md-table-cols" className="text-[13px] font-[500] text-[#0A0A0A]">
                Columns
              </label>
              <input
                id="md-table-cols"
                type="number"
                min={1}
                max={10}
                value={cols}
                onChange={(e) => resizeTable(rows, Number(e.target.value) || 1)}
                className="w-20 px-3 py-1.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[13px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRows(3);
                setCols(3);
                setCells([
                  ["Name", "Role", "Status"],
                  ["Alice", "Engineer", "Active"],
                  ["Bob", "Designer", "Active"],
                ]);
                setAlignments(["left", "left", "left"]);
              }}
              className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
            >
              Sample
            </button>
            <button
              type="button"
              onClick={() =>
                setCells(Array.from({ length: rows }, () => Array.from({ length: cols }, () => "")))
              }
              className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-[8px] border border-[#E5E5E5]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#F5F5F5] border-b border-[#E5E5E5]">
                {Array.from({ length: cols }).map((_, c) => (
                  <th key={c} className="p-2 border-r last:border-r-0 border-[#E5E5E5]">
                    <button
                      type="button"
                      onClick={() => cycleAlign(c)}
                      className="text-[11px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] uppercase tracking-[0.05em]"
                    >
                      Align: {alignments[c]}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cells.map((row, r) => (
                <tr
                  key={r}
                  className={cn(
                    "border-b last:border-b-0 border-[#E5E5E5]",
                    r === 0 ? "bg-[#FAFAFA] font-[500]" : "bg-white"
                  )}
                >
                  {row.map((cell, c) => (
                    <td key={c} className="p-1.5 border-r last:border-r-0 border-[#E5E5E5]">
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => updateCell(r, c, e.target.value)}
                        placeholder={r === 0 ? `Header ${c + 1}` : "Value"}
                        className="w-full min-w-[90px] px-2 py-1 rounded-[6px] text-[13px] text-[#0A0A0A] bg-transparent outline-none focus:bg-[#F5F5F5]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">Markdown output</label>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626]"
            >
              {copied ? "Copied!" : "Copy Markdown"}
            </button>
          </div>
          <textarea
            readOnly
            value={markdown}
            className="w-full h-44 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[13px] font-mono text-[#0A0A0A] resize-y outline-none"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
