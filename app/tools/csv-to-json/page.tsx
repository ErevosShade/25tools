"use client";

import { useState, useMemo } from "react";
import { useHomeFile } from "@/components/tools/useHomeFile";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        currentRow.push(currentField);
        currentField = "";
      } else if (char === "\r" && nextChar === "\n") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function autoCast(val: string): unknown {
  const trimmed = val.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if (trimmed !== "" && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  return val;
}

function convertCsvToJson(csvStr: string, delimiter: string, hasHeader: boolean, inferTypes: boolean): { json: string; error: string } {
  if (!csvStr.trim()) return { json: "", error: "" };
  try {
    const rows = parseCsvRows(csvStr, delimiter);
    if (rows.length === 0) return { json: "[]", error: "" };

    if (!hasHeader) {
      const data = rows.map((r) => r.map((c) => (inferTypes ? autoCast(c) : c)));
      return { json: JSON.stringify(data, null, 2), error: "" };
    }

    const headers = rows[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
    const data = rows.slice(1).map((row) => {
      const obj: Record<string, unknown> = {};
      headers.forEach((header, idx) => {
        const raw = row[idx] ?? "";
        obj[header] = inferTypes ? autoCast(raw) : raw;
      });
      return obj;
    });

    return { json: JSON.stringify(data, null, 2), error: "" };
  } catch (err) {
    return { json: "", error: err instanceof Error ? err.message : "Failed to parse CSV" };
  }
}

const SAMPLE_CSV = `id,name,role,active
1,Alice,Engineer,true
2,Bob,Designer,false`;

const guide = {
  slug: "csv-to-json",
  steps: [
    "Paste your CSV data into the input area.",
    "Configure delimiter, header row, and type inference options.",
    "Copy the formatted JSON output or download it as a .json file.",
  ],
  benefit: "Inspect a few spreadsheet rows as JSON before importing them into an application. Turning type inference off helps preserve codes with leading zeros.",
  questions: [
    ["Why is my whole row in one field?", "Choose the delimiter that the file uses, such as a tab or semicolon."],
    ["Can a field contain commas?", "Yes. Enclose that field in double quotes."],
    ["What if the first row is data?", "Disable the header option to include that row in the output."],
    ["How do I keep 0012 as a string?", "Turn off type inference before exporting."],
    ["Can I save the result?", "Copy the JSON or download the generated .json file."],
  ],
  related: ["json-to-csv", "json-yaml-converter", "xml-formatter", "markdown-table-generator", "json-formatter", "sql-to-json", "json-to-typescript"],
} satisfies ToolGuide;

export default function CsvToJsonPage() {
  const [input, setInput] = useState("");
  useHomeFile((_, text) => setInput(text));

  const [delimiter, setDelimiter] = useState(",");
  const [hasHeader, setHasHeader] = useState(true);
  const [inferTypes, setInferTypes] = useState(true);
  const [copied, setCopied] = useState(false);

  const { json, error } = useMemo(
    () => convertCsvToJson(input, delimiter, hasHeader, inferTypes),
    [input, delimiter, hasHeader, inferTypes]
  );

  const handleCopy = () => {
    if (!json) return;
    navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!json) return;
    const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageWrapper
      toolName="CSV to JSON Converter"
      description="Parse CSV text into structured JSON arrays or objects with automatic type inference."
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
                checked={hasHeader}
                onChange={(e) => setHasHeader(e.target.checked)}
                className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
              />
              First row is header
            </label>
            <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inferTypes}
                onChange={(e) => setInferTypes(e.target.checked)}
                className="rounded border-[#E5E5E5] accent-[#0A0A0A]"
              />
              Infer numbers/booleans
            </label>
            <button
              type="button"
              onClick={() => setInput(SAMPLE_CSV)}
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
            <label className="text-[13px] font-[500] text-[#0A0A0A]">CSV Input</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="id,name,role&#10;1,Alice,Engineer"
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
              <label className="text-[13px] font-[500] text-[#0A0A0A]">JSON Output</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!json}
                  className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] disabled:opacity-40 hover:border-[#0A0A0A] transition-colors"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!json}
                  className="h-7 px-2.5 rounded-[6px] bg-[#0A0A0A] text-white text-[12px] font-[500] disabled:opacity-40 hover:bg-[#262626] transition-colors"
                >
                  Download .json
                </button>
              </div>
            </div>
            <textarea
              value={json}
              readOnly
              placeholder="JSON output will appear here..."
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
