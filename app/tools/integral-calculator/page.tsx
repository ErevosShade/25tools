"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

const EXAMPLES = [
  { label: "Polynomial", expr: "3x^2 - 4x + 5", a: "0", b: "2" },
  { label: "Trig", expr: "sin(x) + cos(x)", a: "0", b: "3.14159" },
  { label: "Exponential", expr: "e^x + 1/x", a: "1", b: "3" },
];

function integrateTerm(term: string): { antideriv: string; rule: string } {
  const t = term.replace(/\s+/g, "");
  if (!t) return { antideriv: "", rule: "" };

  if (/^[+-]?\d+(\.\d+)?$/.test(t)) {
    const c = parseFloat(t);
    const res = c === 1 ? "x" : c === -1 ? "-x" : `${c}x`;
    return { antideriv: res, rule: `∫ ${t} dx = ${res}` };
  }

  const polyMatch = t.match(/^([+-]?\d*(?:\.\d+)?)x(?:\^([+-]?\d+(?:\.\d+)?))?$/);
  if (polyMatch) {
    const rawC = polyMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const n = polyMatch[2] !== undefined ? parseFloat(polyMatch[2]) : 1;
    if (n === -1) {
      return { antideriv: `${c}ln|x|`, rule: `∫ ${t} dx = ${c}ln|x|` };
    }
    const newN = +(n + 1).toFixed(4);
    const newC = +(c / newN).toFixed(4);
    const coeffStr = newC === 1 ? "" : newC === -1 ? "-" : `${newC}`;
    const res = `${coeffStr}x^${newN}`;
    return { antideriv: res, rule: `∫ ${t} dx = ${res} (Power rule)` };
  }

  const invMatch = t.match(/^([+-]?\d*(?:\.\d+)?)\/x$/);
  if (invMatch) {
    const rawC = invMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const res = c === 1 ? "ln|x|" : c === -1 ? "-ln|x|" : `${c}ln|x|`;
    return { antideriv: res, rule: `∫ ${t} dx = ${res}` };
  }

  const fnMatch = t.match(/^([+-]?\d*(?:\.\d+)?)(sin\(x\)|cos\(x\)|e\^x)$/);
  if (fnMatch) {
    const rawC = fnMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const fn = fnMatch[2];
    const fmt = (val: number, body: string) =>
      val === 1 ? body : val === -1 ? `-${body}` : `${val}${body}`;

    if (fn === "sin(x)") return { antideriv: fmt(-c, "cos(x)"), rule: `∫ ${t} dx = ${fmt(-c, "cos(x)")}` };
    if (fn === "cos(x)") return { antideriv: fmt(c, "sin(x)"), rule: `∫ ${t} dx = ${fmt(c, "sin(x)")}` };
    if (fn === "e^x") return { antideriv: fmt(c, "e^x"), rule: `∫ ${t} dx = ${fmt(c, "e^x")}` };
  }

  return { antideriv: `∫(${t})dx`, rule: `Symbolic integral of ${t}` };
}

function simpsonIntegral(expr: string, a: number, b: number, n = 200): number | null {
  try {
    const js = expr
      .replace(/\s+/g, "")
      .replace(/(\d)([a-zA-Z(])/g, "$1*$2")
      .replace(/\^/g, "**")
      .replace(/sin\(/g, "Math.sin(")
      .replace(/cos\(/g, "Math.cos(")
      .replace(/tan\(/g, "Math.tan(")
      .replace(/ln\(/g, "Math.log(")
      .replace(/e\*\*x/g, "Math.exp(x)");
    const f = new Function("x", `return (${js});`) as (x: number) => number;
    const h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
    }
    const res = (h / 3) * sum;
    return Number.isFinite(res) ? res : null;
  } catch {
    return null;
  }
}

const guide = {
  slug: "integral-calculator",
  steps: [
    "Choose an example or type a supported expression such as 3x^2 - 4x + 5.",
    "Review the antiderivative and the rule used for each term.",
    "For a definite integral, enter lower and upper bounds and check the numerical result.",
  ],
  benefit: "Compare an antiderivative with a numerical result over a chosen interval. Worked terms help you trace where each part of the formula comes from.",
  questions: [
    ["How do I enter a polynomial?", "Use x and a caret for powers, as in 3x^2 - 4x + 5."],
    ["What is the difference between the two results?", "An indefinite integral gives a family of functions. A definite integral gives a number for an interval."],
    ["What does the constant C mean?", "Any constant can be added to an antiderivative without changing its derivative."],
    ["What is the integral of x from 0 to 2?", "The definite integral equals 2."],
    ["Why should I check the interval?", "A function can be undefined inside it. Check the domain before relying on a numerical result."],
  ],
  related: ["derivative-calculator", "percentage-calculator", "number-base-converter", "unit-converter", "aspect-ratio-calculator", "roman-numeral-converter"],
} satisfies ToolGuide;

export default function IntegralCalculatorPage() {
  const [expr, setExpr] = useState("3x^2 - 4x + 5");
  const [lower, setLower] = useState("0");
  const [upper, setUpper] = useState("2");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const clean = expr.replace(/\s+/g, "");
    if (!clean) return { formula: "", steps: [] as string[], definite: null as number | null };
    const terms = clean.match(/[+-]?[^+-]+/g) || [];
    const parts: string[] = [];
    const steps: string[] = [];

    for (const term of terms) {
      const { antideriv, rule } = integrateTerm(term);
      if (rule) steps.push(rule);
      if (antideriv) {
        parts.push(antideriv.startsWith("-") || parts.length === 0 ? antideriv : `+ ${antideriv}`);
      }
    }

    const formula = parts.length ? `${parts.join(" ").replace(/\+\s-/g, "- ")} + C` : "C";
    const a = parseFloat(lower);
    const b = parseFloat(upper);
    const definite = !Number.isNaN(a) && !Number.isNaN(b) ? simpsonIntegral(clean, a, b) : null;
    return { formula, steps, definite };
  }, [expr, lower, upper]);

  const copy = () => {
    navigator.clipboard.writeText(result.formula);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Integral Calculator"
      description="Compute indefinite antiderivatives and definite integrals — 100% client-side"
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-[#6B6B6B]">Examples:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                setExpr(ex.expr);
                setLower(ex.a);
                setUpper(ex.b);
              }}
              className="px-2.5 py-1 text-[12px] rounded-full border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#0A0A0A] text-[#0A0A0A] transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="int-expr" className="text-[12px] font-[500] text-[#6B6B6B]">
              Integrand f(x)
            </label>
            <input
              id="int-expr"
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="e.g. 3x^2 - 4x + 5"
              className="h-10 px-3 font-mono text-[14px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="int-a" className="text-[12px] font-[500] text-[#6B6B6B]">
              Lower bound (a)
            </label>
            <input
              id="int-a"
              type="number"
              value={lower}
              onChange={(e) => setLower(e.target.value)}
              className="h-10 px-3 font-mono text-[14px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="int-b" className="text-[12px] font-[500] text-[#6B6B6B]">
              Upper bound (b)
            </label>
            <input
              id="int-b"
              type="number"
              value={upper}
              onChange={(e) => setUpper(e.target.value)}
              className="h-10 px-3 font-mono text-[14px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-[500] uppercase tracking-wider text-[#6B6B6B]">
              Indefinite Integral ∫ f(x) dx
            </span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] rounded-[6px] bg-[#0A0A0A] text-white hover:bg-[#262626]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="font-mono text-[18px] font-[500] text-[#0A0A0A] m-0 break-all">
            {result.formula}
          </p>
          {result.definite !== null && (
            <p className="text-[13px] text-[#6B6B6B] m-0">
              Definite integral from <code className="font-mono text-[#0A0A0A]">{lower}</code> to{" "}
              <code className="font-mono text-[#0A0A0A]">{upper}</code>:{" "}
              <strong className="font-mono text-[#0A0A0A]">{+result.definite.toFixed(6)}</strong>
            </p>
          )}
        </div>

        {result.steps.length > 0 && (
          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-white flex flex-col gap-2">
            <span className="text-[12px] font-[500] uppercase tracking-wider text-[#6B6B6B]">
              Step-by-Step Rules
            </span>
            <ul className="m-0 pl-4 flex flex-col gap-1 text-[13px] font-mono text-[#0A0A0A]">
              {result.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
