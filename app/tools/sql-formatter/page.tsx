"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const MAJOR_CLAUSES = [
  "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET",
  "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN", "JOIN",
  "ON", "UNION ALL", "UNION", "INSERT INTO", "VALUES", "UPDATE", "SET",
  "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE", "WITH",
];

const KEYWORDS = new Set([
  ...MAJOR_CLAUSES.flatMap((c) => c.split(" ")),
  "AS", "AND", "OR", "NOT", "IN", "IS", "NULL", "TRUE", "FALSE", "LIKE", "ILIKE",
  "BETWEEN", "CASE", "WHEN", "THEN", "ELSE", "END", "DISTINCT", "ASC", "DESC",
  "EXISTS", "COUNT", "SUM", "AVG", "MIN", "MAX", "COALESCE", "CAST", "PRIMARY",
  "KEY", "FOREIGN", "REFERENCES", "DEFAULT", "UNIQUE", "INDEX", "IF",
]);

function formatSql(raw: string, uppercaseKeywords: boolean, indentSize: number): string {
  const indent = " ".repeat(indentSize);
  // Protect string literals
  const strings: string[] = [];
  let protectedSql = raw.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"/g, (m) => {
    strings.push(m);
    return `__STR_${strings.length - 1}__`;
  });

  // Normalize whitespace
  protectedSql = protectedSql.replace(/\s+/g, " ").trim();

  // Uppercase keywords if enabled
  if (uppercaseKeywords) {
    protectedSql = protectedSql.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g, (word) => {
      return KEYWORDS.has(word.toUpperCase()) ? word.toUpperCase() : word;
    });
  }

  // Add newlines before major clauses
  const sortedClauses = [...MAJOR_CLAUSES].sort((a, b) => b.length - a.length);
  for (const clause of sortedClauses) {
    const regex = new RegExp(`\\b${clause.replace(/ /g, "\\s+")}\\b`, "gi");
    protectedSql = protectedSql.replace(regex, (m) => `\n${uppercaseKeywords ? m.toUpperCase() : m}`);
  }

  // Newline + indent for AND / OR
  protectedSql = protectedSql.replace(/\b(AND|OR)\b/gi, (m) => `\n${indent}${uppercaseKeywords ? m.toUpperCase() : m}`);

  // Format commas in SELECT / lists
  protectedSql = protectedSql.replace(/,\s*/g, `,\n${indent}`);

  // Clean up leading/multiple newlines
  const lines = protectedSql
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  let result = lines.join("\n");

  // Restore string literals
  result = result.replace(/__STR_(\d+)__/g, (_, idx) => strings[Number(idx)]);

  return result;
}

const guide = {
  slug: "sql-formatter",
  steps: [
    "Paste your raw or single-line SQL query into the input area.",
    "Choose keyword casing and indentation preferences.",
    "Click Format SQL to beautify or Minify SQL to compress.",
  ],
  benefit: "Make a long query easier to review by putting clauses on separate lines and matching the keyword style used by your team.",
  questions: [
    ["Does formatting run the query?", "No database connection is made. The panel rewrites the text you enter."],
    ["Can I change keyword case?", "Choose the casing option before formatting."],
    ["Will this check my table names?", "Only your database knows its schema. Verify references separately."],
    ["When should I use Minify SQL?", "Use it when a field expects compact SQL. Keep the formatted query for review."],
    ["Does it handle every dialect?", "Check vendor-specific operators, quoted identifiers and comments in the result."],
  ],
  related: ["sql-to-json", "csv-to-json", "json-to-csv", "json-formatter", "text-diff", "json-to-typescript"],
} satisfies ToolGuide;

export default function SqlFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [uppercase, setUppercase] = useState(true);
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [copied, setCopied] = useState(false);

  const handleFormat = useCallback(() => {
    if (!input.trim()) return;
    setOutput(formatSql(input, uppercase, indentSize));
  }, [input, uppercase, indentSize]);

  const handleMinify = useCallback(() => {
    if (!input.trim()) return;
    setOutput(input.replace(/\s+/g, " ").trim());
  }, [input]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setCopied(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setInput(
      "select u.id, u.name, u.email, count(o.id) as order_count from users u left join orders o on o.user_id = u.id where u.active = 1 and u.created_at >= '2025-01-01' group by u.id, u.name, u.email order by order_count desc limit 10;"
    );
    setOutput("");
  }, []);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = output;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [output]);

  return (
    <ToolPageWrapper
      toolName="SQL Formatter"
      description="Format, indent, and beautify SQL queries instantly in your browser. Supports SELECT, JOIN, INSERT, UPDATE, and more."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="sql-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Input SQL
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-[12px] text-[#525252] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="accent-[#0A0A0A] rounded"
                />
                Uppercase keywords
              </label>
              <div className="flex items-center gap-1">
                <span className="text-[12px] text-[#737373]">Indent:</span>
                {([2, 4] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setIndentSize(size)}
                    className={cn(
                      "px-2 py-1 rounded-[6px] text-[12px] font-[500] transition-colors cursor-pointer",
                      indentSize === size
                        ? "bg-[#0A0A0A] text-white"
                        : "bg-[#F5F5F5] text-[#525252] hover:bg-[#EBEBEB]"
                    )}
                  >
                    {size} Spaces
                  </button>
                ))}
              </div>
            </div>
          </div>
          <textarea
            id="sql-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="select id, name, email from users where active = 1 and role = 'admin' order by created_at desc;"
            spellCheck={false}
            className="w-full h-48 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none transition-colors duration-100 focus:bg-white focus:border-[#0A0A0A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleFormat}
            disabled={!input.trim()}
            className="px-4 py-2 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Format SQL
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#6B6B6B] text-[13px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={handleMinify}
            disabled={!input.trim()}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#0A0A0A] text-[13px] font-[500] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Minify SQL
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#737373] text-[13px] font-[500] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer ml-auto"
          >
            Clear
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="sql-output" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Formatted SQL
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="px-3 py-1.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {copied ? "Copied!" : "Copy Output"}
            </button>
          </div>
          <textarea
            id="sql-output"
            value={output}
            readOnly
            placeholder="Formatted SQL will appear here..."
            className="w-full h-56 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
