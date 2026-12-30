"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

type CompoundFrequency = "monthly" | "quarterly" | "semiannually" | "annually" | "daily";

const FREQUENCY_MAP: Record<CompoundFrequency, { label: string; n: number }> = {
  daily: { label: "Daily (365/yr)", n: 365 },
  monthly: { label: "Monthly (12/yr)", n: 12 },
  quarterly: { label: "Quarterly (4/yr)", n: 4 },
  semiannually: { label: "Semi-annually (2/yr)", n: 2 },
  annually: { label: "Annually (1/yr)", n: 1 },
};

interface YearRow {
  year: number;
  contributions: number;
  interest: number;
  balance: number;
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(val);
}

const guide = {
  slug: "compound-interest-calculator",
  steps: [
    "Enter your initial principal, monthly contribution, expected annual return, and time horizon.",
    "Choose how often interest compounds (daily, monthly, quarterly, semi-annually, or annually).",
    "Review your projected final balance, total contributions, interest earned, and year-by-year growth.",
  ],
  benefit: "Compare a starting balance with the amount added over time. Separate totals help you see how much of the example comes from contributions and how much from modeled growth.",
  questions: [
    ["What is the initial principal?", "It is the amount in the example before regular contributions begin."],
    ["Can I model a single deposit?", "Set monthly contributions to zero."],
    ["What does compounding frequency control?", "It sets how often the model adds calculated interest to the balance."],
    ["Can I compare individual years?", "Review the year-by-year breakdown after entering the time horizon."],
    ["Is the projected balance guaranteed?", "No. The calculation assumes the rate and contribution pattern you entered throughout the example."],
  ],
  related: ["percentage-calculator", "discount-calculator", "loan-emi-calculator", "date-calculator", "unit-converter", "data-size-converter"],
} satisfies ToolGuide;

export default function CompoundInterestCalculatorPage() {
  const [principal, setPrincipal] = useState("10000");
  const [monthlyContribution, setMonthlyContribution] = useState("250");
  const [annualRate, setAnnualRate] = useState("8");
  const [years, setYears] = useState("15");
  const [frequency, setFrequency] = useState<CompoundFrequency>("monthly");

  const result = useMemo(() => {
    const p = parseFloat(principal);
    const pmt = parseFloat(monthlyContribution) || 0;
    const r = parseFloat(annualRate) / 100;
    const t = parseInt(years, 10);

    if (isNaN(p) || p < 0 || isNaN(r) || r < 0 || isNaN(t) || t <= 0 || t > 100) {
      return null;
    }

    const n = FREQUENCY_MAP[frequency].n;
    const totalMonths = t * 12;
    const rows: YearRow[] = [];

    let balance = p;
    let totalContributed = p;

    for (let m = 1; m <= totalMonths; m++) {
      balance += pmt;
      totalContributed += pmt;

      if (frequency === "daily") {
        // Approximate ~30.4167 days per month
        balance *= Math.pow(1 + r / 365, 365 / 12);
      } else {
        const monthsPerCompound = 12 / n;
        if (m % monthsPerCompound === 0) {
          balance *= 1 + r / n;
        }
      }

      if (m % 12 === 0) {
        rows.push({
          year: m / 12,
          contributions: totalContributed,
          interest: balance - totalContributed,
          balance,
        });
      }
    }

    const totalInterest = balance - totalContributed;
    const contribPct = balance > 0 ? (totalContributed / balance) * 100 : 100;
    const interestPct = balance > 0 ? (totalInterest / balance) * 100 : 0;

    return {
      finalBalance: balance,
      totalContributed,
      totalInterest,
      contribPct,
      interestPct,
      rows,
    };
  }, [principal, monthlyContribution, annualRate, years, frequency]);

  return (
    <ToolPageWrapper
      toolName="Compound Interest & Investment Calculator"
      description="Project your investment growth over time with regular monthly contributions and flexible compounding frequencies."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Retirement (30y, 8%)", p: "10000", m: "500", r: "8", y: "30" },
              { label: "Medium-Term (15y, 8%)", p: "10000", m: "250", r: "8", y: "15" },
              { label: "Short-Term (5y, 5%)", p: "5000", m: "200", r: "5", y: "5" },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPrincipal(preset.p);
                  setMonthlyContribution(preset.m);
                  setAnnualRate(preset.r);
                  setYears(preset.y);
                }}
                className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setPrincipal("10000");
              setMonthlyContribution("250");
              setAnnualRate("8");
              setYears("15");
              setFrequency("monthly");
            }}
            className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label htmlFor="ci-principal" className="text-[12px] font-[500] text-[#525252]">Initial Principal ($)</label>
            <input
              id="ci-principal"
              type="number"
              min="0"
              step="any"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Monthly Contribution ($)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Annual Rate (%)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Time Period (Years)</label>
            <input
              type="number"
              min="1"
              max="100"
              step="1"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Compounding</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as CompoundFrequency)}
              className="h-9 px-2.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
            >
              {(Object.keys(FREQUENCY_MAP) as CompoundFrequency[]).map((key) => (
                <option key={key} value={key}>
                  {FREQUENCY_MAP[key].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0A0A0A] text-white rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#A3A3A3] uppercase tracking-[0.04em]">Future Value</span>
                <span className="text-[24px] font-[600] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.finalBalance)}
                </span>
                <span className="text-[11px] text-[#A3A3A3]">
                  after {years} {parseInt(years, 10) === 1 ? "year" : "years"}
                </span>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">Total Contributions</span>
                <span className="text-[22px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.totalContributed)}
                </span>
                <span className="text-[11px] text-[#737373] tabular-nums">
                  {result.contribPct.toFixed(1)}% of final balance
                </span>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">Total Interest Earned</span>
                <span className="text-[22px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.totalInterest)}
                </span>
                <span className="text-[11px] text-[#737373] tabular-nums">
                  {result.interestPct.toFixed(1)}% of final balance
                </span>
              </div>
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[12px] text-[#525252]">
                <span>Contributions ({result.contribPct.toFixed(1)}%)</span>
                <span>Interest ({result.interestPct.toFixed(1)}%)</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden bg-[#E5E5E5] flex">
                <div className="bg-[#0A0A0A] h-full" style={{ width: `${result.contribPct}%` }} />
                <div className="bg-[#A3A3A3] h-full" style={{ width: `${result.interestPct}%` }} />
              </div>
            </div>

            <div className="border border-[#E5E5E5] rounded-[10px] overflow-hidden bg-white">
              <div className="max-h-[300px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5] sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3 font-[500] text-[#525252]">Year</th>
                      <th className="py-2.5 px-3 font-[500] text-[#525252]">Total Contributed</th>
                      <th className="py-2.5 px-3 font-[500] text-[#525252]">Interest Earned</th>
                      <th className="py-2.5 px-3 font-[500] text-[#525252]">Ending Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F5F5] tabular-nums">
                    {result.rows.map((row) => (
                      <tr key={row.year} className="hover:bg-[#FAFAFA]">
                        <td className="py-2 px-3 text-[#525252]">Year {row.year}</td>
                        <td className="py-2 px-3 text-[#0A0A0A]">{formatCurrency(row.contributions)}</td>
                        <td className="py-2 px-3 text-[#737373]">{formatCurrency(row.interest)}</td>
                        <td className="py-2 px-3 font-[500] text-[#0A0A0A]">{formatCurrency(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-6 text-center text-[13px] text-[#737373]">
            Enter valid investment parameters (1–100 years) to view your compound growth projection.
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
