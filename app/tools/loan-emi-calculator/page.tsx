"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface ScheduleRow {
  month: number;
  emi: number;
  principal: number;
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
  slug: "loan-emi-calculator",
  steps: [
    "Enter your loan amount, annual interest rate, and loan tenure in years or months.",
    "View your monthly EMI, total interest, and total repayment amount immediately.",
    "Expand the amortization schedule to inspect month-by-month principal and interest.",
  ],
  benefit: "Explore how the term changes a sample monthly payment while keeping the amount and rate fixed. The schedule shows how each payment is divided over time.",
  questions: [
    ["What does EMI stand for?", "Equated monthly installment, a regular monthly payment toward principal and interest."],
    ["Which rate goes in the calculator?", "Enter the annual percentage rate used for your example. The model calculates monthly payments."],
    ["Can I enter a term in months?", "Yes. Switch the term unit between months and years."],
    ["What does the schedule show?", "Each row breaks a modeled payment into interest, principal and the remaining balance."],
    ["Why might a lender’s total differ?", "The model uses the inputs shown. Fees, rate changes and payment dates can alter an actual schedule."],
  ],
  related: ["percentage-calculator", "discount-calculator", "compound-interest-calculator", "date-calculator", "unit-converter", "data-size-converter"],
} satisfies ToolGuide;

export default function LoanEmiCalculatorPage() {
  const [principal, setPrincipal] = useState("250000");
  const [annualRate, setAnnualRate] = useState("6.5");
  const [tenureValue, setTenureValue] = useState("30");
  const [tenureUnit, setTenureUnit] = useState<"years" | "months">("years");
  const [showSchedule, setShowSchedule] = useState(false);

  const result = useMemo(() => {
    const p = parseFloat(principal);
    const rAnnual = parseFloat(annualRate);
    const tVal = parseFloat(tenureValue);

    if (isNaN(p) || p <= 0 || isNaN(rAnnual) || rAnnual < 0 || isNaN(tVal) || tVal <= 0) {
      return null;
    }

    const totalMonths = Math.round(tenureUnit === "years" ? tVal * 12 : tVal);
    if (totalMonths <= 0) return null;

    const monthlyRate = rAnnual / 12 / 100;
    let emi = 0;

    if (monthlyRate === 0) {
      emi = p / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      emi = (p * monthlyRate * factor) / (factor - 1);
    }

    const totalPayment = emi * totalMonths;
    const totalInterest = totalPayment - p;
    const principalPct = (p / totalPayment) * 100;
    const interestPct = (totalInterest / totalPayment) * 100;

    const schedule: ScheduleRow[] = [];
    let balance = p;
    for (let m = 1; m <= totalMonths; m++) {
      const interestForMonth = balance * monthlyRate;
      const principalForMonth = Math.min(balance, emi - interestForMonth);
      balance = Math.max(0, balance - principalForMonth);
      schedule.push({
        month: m,
        emi,
        principal: principalForMonth,
        interest: interestForMonth,
        balance,
      });
    }

    return {
      emi,
      totalPayment,
      totalInterest,
      totalMonths,
      principalPct,
      interestPct,
      schedule,
    };
  }, [principal, annualRate, tenureValue, tenureUnit]);

  return (
    <ToolPageWrapper
      toolName="Loan & Mortgage EMI Calculator"
      description="Calculate your monthly loan or mortgage EMI, total interest payable, and full amortization schedule instantly."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Home ($350k, 6.5%, 30y)", p: "350000", r: "6.5", t: "30", u: "years" as const },
              { label: "Auto ($35k, 5.9%, 5y)", p: "35000", r: "5.9", t: "5", u: "years" as const },
              { label: "Personal ($15k, 9.5%, 3y)", p: "15000", r: "9.5", t: "3", u: "years" as const },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPrincipal(preset.p);
                  setAnnualRate(preset.r);
                  setTenureValue(preset.t);
                  setTenureUnit(preset.u);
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
              setPrincipal("250000");
              setAnnualRate("6.5");
              setTenureValue("30");
              setTenureUnit("years");
            }}
            className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label htmlFor="loan-principal" className="text-[12px] font-[500] text-[#525252]">Loan Amount ($)</label>
            <input
              id="loan-principal"
              type="number"
              min="0"
              step="any"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="250000"
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label htmlFor="loan-rate" className="text-[12px] font-[500] text-[#525252]">Annual Interest Rate (%)</label>
            <input
              id="loan-rate"
              type="number"
              min="0"
              step="0.01"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
              placeholder="6.5"
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-[500] text-[#525252]">Loan Tenure</label>
              <div className="flex items-center gap-1">
                {(["years", "months"] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setTenureUnit(unit)}
                    className={cn(
                      "px-2 py-0.5 rounded-[6px] text-[11px] font-[500] capitalize transition-colors",
                      tenureUnit === unit
                        ? "bg-[#0A0A0A] text-white"
                        : "bg-white border border-[#E5E5E5] text-[#525252] hover:bg-[#F5F5F5]"
                    )}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              min="1"
              step="1"
              value={tenureValue}
              onChange={(e) => setTenureValue(e.target.value)}
              placeholder="30"
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        {result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0A0A0A] text-white rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#A3A3A3] uppercase tracking-[0.04em]">Monthly EMI</span>
                <span className="text-[24px] font-[600] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.emi)}
                </span>
                <span className="text-[11px] text-[#A3A3A3]">
                  for {result.totalMonths} months
                </span>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">Total Interest</span>
                <span className="text-[22px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.totalInterest)}
                </span>
                <span className="text-[11px] text-[#737373] tabular-nums">
                  {result.interestPct.toFixed(1)}% of total payment
                </span>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
                <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">Total Payment</span>
                <span className="text-[22px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                  {formatCurrency(result.totalPayment)}
                </span>
                <span className="text-[11px] text-[#737373] tabular-nums">
                  Principal: {result.principalPct.toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Principal vs Interest Bar */}
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[12px] text-[#525252]">
                <span>Principal ({result.principalPct.toFixed(1)}%)</span>
                <span>Interest ({result.interestPct.toFixed(1)}%)</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden bg-[#E5E5E5] flex">
                <div
                  className="bg-[#0A0A0A] h-full"
                  style={{ width: `${result.principalPct}%` }}
                />
                <div
                  className="bg-[#A3A3A3] h-full"
                  style={{ width: `${result.interestPct}%` }}
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowSchedule((prev) => !prev)}
                className="h-8 px-3.5 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:bg-[#F5F5F5] transition-colors"
              >
                {showSchedule ? "Hide Amortization Schedule" : "Show Amortization Schedule"}
              </button>

              {showSchedule && (
                <div className="mt-3 border border-[#E5E5E5] rounded-[10px] overflow-hidden bg-white">
                  <div className="max-h-[320px] overflow-y-auto">
                    <table className="w-full text-left border-collapse text-[12px]">
                      <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5] sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3 font-[500] text-[#525252]">Month</th>
                          <th className="py-2.5 px-3 font-[500] text-[#525252]">EMI</th>
                          <th className="py-2.5 px-3 font-[500] text-[#525252]">Principal</th>
                          <th className="py-2.5 px-3 font-[500] text-[#525252]">Interest</th>
                          <th className="py-2.5 px-3 font-[500] text-[#525252]">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F5F5] tabular-nums">
                        {result.schedule.map((row) => (
                          <tr key={row.month} className="hover:bg-[#FAFAFA]">
                            <td className="py-2 px-3 text-[#525252]">{row.month}</td>
                            <td className="py-2 px-3 text-[#0A0A0A]">{formatCurrency(row.emi)}</td>
                            <td className="py-2 px-3 text-[#0A0A0A]">{formatCurrency(row.principal)}</td>
                            <td className="py-2 px-3 text-[#737373]">{formatCurrency(row.interest)}</td>
                            <td className="py-2 px-3 text-[#0A0A0A]">{formatCurrency(row.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-6 text-center text-[13px] text-[#737373]">
            Enter a valid loan amount, interest rate, and tenure to calculate your EMI.
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
