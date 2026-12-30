"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function flattenObject(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, newKey));
    } else if (Array.isArray(value)) {
      result[newKey] = JSON.stringify(value);
    } else {
      result[newKey] = value;
    }
  }
  return result;
}

function escapeCsvCell(val: unknown, delimiter: string): string {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(delimiter) || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function convertJsonToCsv(jsonStr: string, delimiter: string, flatten: boolean): { csv: string; error: string } {
  if (!jsonStr.trim()) return { csv: "", error: "" };
  try {
    const parsed = JSON.parse(jsonStr);
    const rows: Record<string, unknown>[] = Array.isArray(parsed)
      ? parsed.map((item) => (typeof item === "object" && item !== null ? item : { value: item }))
      : typeof parsed === "object" && parsed !== null
      ? [parsed]
      : [{ value: parsed }];

    if (rows.length === 0) return { csv: "", error: "" };

    const processedRows = flatten ? rows.map((r) => flattenObject(r)) : rows;
    const headers = Array.from(
      new Set(processedRows.flatMap((row) => Object.keys(row)))
    );

    const headerLine = headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter);
    const dataLines = processedRows.map((row) =>
      headers.map((h) => escapeCsvCell(row[h], delimiter)).join(delimiter)
    );

    return { csv: [headerLine, ...dataLines].join("\n"), error: "" };
  } catch (err) {
    return { csv: "", error: err instanceof Error ? err.message : "Invalid JSON input" };
  }
}

const SAMPLE_JSON = `[
  { "id": 1, "name": "Alice", "role": "Engineer", "meta": { "city": "NYC" } },
  { "id": 2, "name": "Bob", "role": "Designer", "meta": { "city": "SF" } }
]`;

const guide = {
  slug: "json-to-csv",
  steps: [
    "Paste your JSON array or object into the input box.",
    "Choose your preferred delimiter (comma, semicolon, or tab) and whether to flatten nested objects.",
    "Copy the generated CSV or download it directly as a .csv file.",
  ],
  benefit: "Turn a sample API response into a spreadsheet without deciding every column in advance. The converter collects keys across records and can flatten nested objects.",
  questions: [
    ["Does the input have to be an array?", "A single object works too. An array of similar objects usually makes the clearest table."],
    ["What happens to nested fields?", "With flattening enabled, a nested city can become a column named address.city."],
    ["How are arrays inside a row handled?", "Flattening keeps the array together as JSON text in one cell."],
    ["Where do missing values go?", "A missing or null value becomes an empty field."],
    ["Can I use a semicolon?", "Yes. You can also choose a comma or a tab to suit your spreadsheet settings."],
  ],
  related: ["csv-to-json", "json-yaml-converter", "xml-formatter", "markdown-table-generator", "json-formatter", "sql-to-json", "json-to-typescript"],
} satisfies ToolGuide;

export default function JsonToCsvPage() {
  const [input, setInput] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [flatten, setFlatten] = useState(true);
  const [copied, setCopied] = useState(false);

  const { csv, error } = useMemo(() => convertJsonToCsv(input, delimiter, flatten), [input, delimiter, flatten]);

  const handleCopy = () => {
    if (!csv) return;
    navigator.clipboard.writeText(csv);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageWrapper
      toolName="JSON to CSV Converter"
      description="Convert JSON arrays or objects into clean, RFC-4180 compliant CSV files instantly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-[500] text-[#0A0A0A]">Delimiter:</span>
            {[
              { label: "Comma (,)", value: "," },
              { label: "Semicolon (;)", value: ";" },
              { label: "Tab (\\t)", value: "\t" },
            ].map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setDelimiter(d.value)}
                className={cn(
                  "h-8 px-3 rounded-[8px] border text-[13px] font-[500] transition-colors duration-100",
                  delimiter === d.value
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={flatten}
                onChange={(e) => setFlatten(e.target.checked)}
                className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
              />
              Flatten nested objects
            </label>
            <button
              type="button"
              onClick={() => setInput(SAMPLE_JSON)}
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Load Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">JSON Input</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='[{"id": 1, "name": "Alice"}]'
              rows={10}
              className={cn(
                "w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px]",
                "bg-[#F5F5F5] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y",
                "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[13px] font-[500] text-[#0A0A0A]">CSV Output</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!csv}
                  className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] disabled:opacity-40 hover:border-[#0A0A0A] transition-colors"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!csv}
                  className="h-7 px-2.5 rounded-[6px] bg-[#0A0A0A] text-white text-[12px] font-[500] disabled:opacity-40 hover:bg-[#262626] transition-colors"
                >
                  Download .csv
                </button>
              </div>
            </div>
            <textarea
              value={csv}
              readOnly
              placeholder="CSV output will appear here..."
              rows={10}
              className="w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px] bg-[#FAFAFA] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y"
            />
          </div>
        </div>

        {error && <p className="text-[13px] text-red-500 m-0">Error: {error}</p>}
      </div>
    </ToolPageWrapper>
  );
}
