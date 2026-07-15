"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/layout/dashboard-shell";

type YearRow = { year: number; totalInvested: number; projectedValue: number; gain: number };

export default function DcaPage() {
  const [symbol, setSymbol] = useState("SPY");
  const [monthly, setMonthly] = useState(500);
  const [years, setYears] = useState(20);
  const [annualReturn, setAnnualReturn] = useState(10);
  const [rows, setRows] = useState<YearRow[]>([]);
  const [summary, setSummary] = useState<{ totalInvested: number; finalValue: number; totalGain: number; cagr: number } | null>(null);

  function calculate() {
    const r = annualReturn / 100 / 12;
    const n = years * 12;
    const newRows: YearRow[] = [];
    for (let y = 1; y <= years; y++) {
      const months = y * 12;
      const pv = monthly * ((Math.pow(1 + r, months) - 1) / r);
      const invested = monthly * months;
      newRows.push({ year: new Date().getFullYear() + y - 1, totalInvested: Math.round(invested), projectedValue: Math.round(pv), gain: Math.round(pv - invested) });
    }
    setRows(newRows);
    const finalPV = monthly * ((Math.pow(1 + r, n) - 1) / r);
    const totalInvested = monthly * n;
    setSummary({ totalInvested: Math.round(totalInvested), finalValue: Math.round(finalPV), totalGain: Math.round(finalPV - totalInvested), cagr: Math.round(annualReturn * 10) / 10 });
  }

  return (
    <DashboardShell title="DCA Planner" subtitle="Project your wealth with recurring monthly investments.">
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-zinc-200">Investment Parameters</h3>
          {[
            { label: "Symbol / ETF", value: symbol, onChange: (v: string) => setSymbol(v.toUpperCase()), type: "text", placeholder: "SPY" },
            { label: "Monthly ($)", value: monthly, onChange: (v: string) => setMonthly(Number(v)), type: "number", placeholder: "500" },
            { label: "Years", value: years, onChange: (v: string) => setYears(Number(v)), type: "number", placeholder: "20" },
            { label: "Expected Annual Return (%)", value: annualReturn, onChange: (v: string) => setAnnualReturn(Number(v)), type: "number", placeholder: "10" },
          ].map(({ label, value, onChange, type, placeholder }) => (
            <div key={label} className="space-y-1">
              <label className="text-xs text-zinc-500 uppercase tracking-wider">{label}</label>
              <input
                type={type}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
              />
            </div>
          ))}
          <Button onClick={calculate} className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-medium">
            Calculate
          </Button>
        </Card>

        <div className="space-y-6">
          {summary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ["Total Invested", `$${summary.totalInvested.toLocaleString()}`, "neutral"],
                ["Projected Value", `$${summary.finalValue.toLocaleString()}`, "positive"],
                ["Total Gain", `$${summary.totalGain.toLocaleString()}`, "positive"],
                ["Assumed CAGR", `${summary.cagr}%`, "neutral"],
              ].map(([label, value, color]) => (
                <Card key={label as string} className="p-4">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">{label}</p>
                  <p className={`text-lg font-semibold ${color === "positive" ? "text-emerald-400" : "text-white"}`}>{value}</p>
                </Card>
              ))}
            </div>
          )}

          {rows.length > 0 && (
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-white/8">
                <h3 className="text-sm font-medium text-zinc-200">Year-by-Year Projection</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-zinc-500 uppercase border-b border-white/8">
                      <th className="px-5 py-3 text-left">Year</th>
                      <th className="px-5 py-3 text-right">Total Invested</th>
                      <th className="px-5 py-3 text-right">Projected Value</th>
                      <th className="px-5 py-3 text-right">Gain</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(r => (
                      <tr key={r.year} className="border-b border-white/4 hover:bg-white/2">
                        <td className="px-5 py-3 text-zinc-300">{r.year}</td>
                        <td className="px-5 py-3 text-right text-zinc-400">${r.totalInvested.toLocaleString()}</td>
                        <td className="px-5 py-3 text-right text-white font-medium">${r.projectedValue.toLocaleString()}</td>
                        <td className="px-5 py-3 text-right text-emerald-400">+${r.gain.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {rows.length === 0 && (
            <Card className="p-12 text-center">
              <p className="text-zinc-500 text-sm">Enter your parameters and click Calculate to see projections.</p>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
