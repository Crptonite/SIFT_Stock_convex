import { Card } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="grid gap-6 md:grid-cols-3">
        {[
          ["Free", "$0", "Search, market snapshots, basic portfolio, watchlists"],
          ["Pro", "$29", "AI summaries, alerts, sentiment workflows, premium research"],
          ["Admin", "Internal", "Operations, subscriptions, risk, analytics, and audit tools"]
        ].map(([name, price, desc]) => (
          <Card key={name}>
            <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">{name}</p>
            <h1 className="mt-4 text-4xl font-semibold text-white">{price}</h1>
            <p className="mt-4 text-sm leading-6 text-zinc-400">{desc}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
