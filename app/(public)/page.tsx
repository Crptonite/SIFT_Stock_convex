import Link from "next/link";
import { BarChart3, BrainCircuit, Newspaper, Shield, Wallet } from "lucide-react";

import { TerminalHero } from "@/components/marketing/terminal-hero";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";

const sections = [
  {
    icon: BarChart3,
    title: "Trade-style dashboard",
    description: "Clean portfolio posture, cash operations, watchlists, and AI-assisted screening inside one terminal."
  },
  {
    icon: BrainCircuit,
    title: "Dual-model AI layer",
    description: "OpenAI and Gemini through OpenRouter for summaries, risk framing, and earnings digestion."
  },
  {
    icon: Newspaper,
    title: "Finnhub market context",
    description: "News, quotes, earnings, and market snapshots stay behind protected backend routes."
  },
  {
    icon: Wallet,
    title: "Portfolio and cash visibility",
    description: "Cash deposit and withdrawal records are first-class parts of the investing workflow."
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 lg:py-10">
      <TerminalHero />

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <Pill active>Positioning</Pill>
          <h2 className="mt-4 text-3xl font-semibold text-white">Built as an AI investment intelligence terminal.</h2>
          <p className="mt-4 text-sm leading-7 text-zinc-400">
            SIFT avoids brokerage complexity in the MVP and focuses on the highest-retention loop: discover, understand, monitor, and revisit high-quality investment ideas.
          </p>
          <div className="mt-6 rounded-[24px] border border-emerald-300/20 bg-emerald-400/10 p-5 text-sm leading-7 text-emerald-50">
            Core MVP: auth, search, stock detail, portfolio, watchlists, alerts, and AI summaries.
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.title} className="p-6">
                <Icon className="h-6 w-6 text-emerald-300" />
                <h3 className="mt-4 text-xl font-semibold text-white">{section.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{section.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Pill>Feature priority</Pill>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Phase 1</p>
              <p className="mt-3 text-lg font-semibold text-white">Launch MVP</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">Search, stock detail, screener, portfolio, alerts, watchlist, and cash management ledger.</p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Phase 2</p>
              <p className="mt-3 text-lg font-semibold text-white">AI expansion</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">Earnings summaries, sentiment engine, subscriptions, and admin analytics.</p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Phase 3</p>
              <p className="mt-3 text-lg font-semibold text-white">Simulation tools</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">DCA automation simulation, backtesting, and advanced asset classes.</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-emerald-300" />
            <div>
              <p className="text-sm font-medium text-white">Security-first stack</p>
              <p className="text-xs text-zinc-500">Protected data flow and role-aware architecture</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-zinc-400">
            <li>Clerk for auth and identity</li>
            <li>Convex for app data and roles</li>
            <li>Finnhub keys never exposed on the client</li>
            <li>OpenRouter used behind server routes</li>
          </ul>
          <Link href="/about" className="mt-6 inline-flex text-sm text-emerald-300 transition hover:text-emerald-200">
            Learn more about the architecture
          </Link>
        </Card>
      </section>
    </main>
  );
}
