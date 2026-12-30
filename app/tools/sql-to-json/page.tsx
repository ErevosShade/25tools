"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

function parseSqlValue(raw: string): string | number | boolean | null {
  const trimmed = raw.trim();
  if (/^null$/i.test(trimmed)) return null;
  if (/^true$/i.test(trimmed)) return true;
  if (/^false$/i.test(trimmed)) return false;
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    return trimmed.slice(1, -1).replace(/''/g, "'").replace(/\\"/g, '"');
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

function splitTupleValues(tupleStr: string): string[] {
  const values: string[] = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < tupleStr.length; i++) {
    const ch = tupleStr[i];
    const prev = i > 0 ? tupleStr[i - 1] : "";

    if (ch === "'" && !inDouble && prev !== "\\") {
      if (inSingle && tupleStr[i + 1] === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      current += ch;
    } else if (ch === '"' && !inSingle && prev !== "\\") {
      inDouble = !inDouble;
      current += ch;
    } else if (ch === "," && !inSingle && !inDouble) {
      values.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0 || values.length > 0) {
    values.push(current.trim());
  }
  return values;
}

function parseInsertStatements(sql: string): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  const insertRegex =
    /INSERT\s+INTO\s+[`"\[]?[\w.]+[`"\]]?\s*(?:\(([^)]+)\))?\s*VALUES\s*([\s\S]+?);/gi;

  let match: RegExpExecArray | null;
  while ((match = insertRegex.exec(sql)) !== null) {
    const colsRaw = match[1];
    const valuesBlock = match[2].trim();
    const columns = colsRaw
      ? colsRaw.split(",").map((c) => c.trim().replace(/^[`"\[]|[`"\]]$/g, ""))
      : null;

    // Extract each (...) tuple
    let depth = 0;
    let inSingle = false;
    let inDouble = false;
    let start = -1;

    for (let i = 0; i < valuesBlock.length; i++) {
      const ch = valuesBlock[i];
      const prev = i > 0 ? valuesBlock[i - 1] : "";
      if (ch === "'" && !inDouble && prev !== "\\") inSingle = !inSingle;
      else if (ch === '"' && !inSingle && prev !== "\\") inDouble = !inDouble;
      else if (!inSingle && !inDouble) {
        if (ch === "(") {
          if (depth === 0) start = i + 1;
          depth++;
        } else if (ch === ")") {
          depth--;
          if (depth === 0 && start !== -1) {
            const tupleContent = valuesBlock.slice(start, i);
            const vals = splitTupleValues(tupleContent).map(parseSqlValue);
            const obj: Record<string, unknown> = {};
            vals.forEach((v, idx) => {
              const key = columns?.[idx] ?? `col_${idx + 1}`;
              obj[key] = v;
            });
            rows.push(obj);
            start = -1;
          }
        }
      }
    }
  }
  return rows;
}

function parsePipeTable(text: string): Record<string, unknown>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[|+-\s]+$/.test(l));

  if (lines.length < 2) return [];
  const splitRow = (line: string) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const headers = splitRow(lines[0]);
  if (headers.length < 2) return [];

  return lines.slice(1).map((line) => {
    const cells = splitRow(line);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      obj[h] = parseSqlValue(cells[idx] ?? "");
    });
    return obj;
  });
}

const SAMPLE_SQL = `INSERT INTO users (id, name, email, active) VALUES
(1, 'Alice Johnson', 'alice@example.com', true),
(2, 'Bob Smith', 'bob@example.com', false);`;

const guide = {
  slug: "sql-to-json",
  steps: [
    "Paste SQL INSERT INTO ... VALUES (...) statements or a pipe-delimited SQL table.",
    "The converter parses columns, numbers, booleans, NULLs, and strings automatically.",
    "Copy the formatted JSON array output.",
  ],
  benefit: "Turn a small SQL export or copied console table into JSON for a test fixture. You can inspect the parsed rows without connecting a database.",
  questions: [
    ["Which formats can I paste?", "Try an INSERT statement with column names and VALUES, or a pipe-delimited table."],
    ["Can I run a SELECT query?", "The tool parses pasted data. It has no connection to a database."],
    ["How are column names used?", "Each becomes a key in the JSON objects for the rows."],
    ["How does SQL NULL appear?", "An unquoted NULL becomes the JSON value null."],
    ["Why are some rows missing?", "Complex expressions and database-specific export syntax may fall outside the parser. Try a small sample with explicit columns."],
  ],
  related: ["sql-formatter", "csv-to-json", "json-to-csv", "json-formatter", "text-diff", "json-to-typescript"],
} satisfies ToolGuide;

export default function SqlToJsonPage() {
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return { output: "", error: undefined };

    if (/INSERT\s+INTO/i.test(trimmed)) {
      const normalized = trimmed.endsWith(";") ? trimmed : `${trimmed};`;
      const rows = parseInsertStatements(normalized);
      if (rows.length === 0) {
        return { output: "", error: "Could not parse any SQL INSERT rows. Check syntax." };
      }
      return { output: JSON.stringify(rows, null, 2), error: undefined };
    }

    if (trimmed.includes("|")) {
      const rows = parsePipeTable(trimmed);
      if (rows.length === 0) {
        return { output: "", error: "Could not parse SQL table output." };
      }
      return { output: JSON.stringify(rows, null, 2), error: undefined };
    }

    return {
      output: "",
      error: "Paste SQL INSERT INTO statements or a pipe-delimited (|) SQL result table.",
    };
  }, [input]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="SQL to JSON Converter"
      description="Convert SQL INSERT statements or pipe-delimited SQL query result tables into clean JSON."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
            SQL Input (INSERT or Pipe Table)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_SQL)}
              className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste SQL INSERT INTO ... VALUES (...); or | col1 | col2 | table..."
          rows={6}
          className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] focus:bg-white transition-colors resize-y"
        />

        {error && (
          <div className="p-3 rounded-[8px] border border-red-200 bg-red-50 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">JSON Output</label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            placeholder="JSON output will appear here..."
            rows={7}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none resize-y"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
