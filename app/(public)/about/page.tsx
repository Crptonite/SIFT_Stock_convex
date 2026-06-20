import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Card>
        <h1 className="text-4xl font-semibold text-white">About SIFT</h1>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-zinc-400">
          SIFT is designed as a premium research terminal for modern investors. The product architecture is intentionally modular so AI-assisted development can safely expand data pipelines, auth controls, and product surfaces without collapsing into one giant page.
        </p>
      </Card>
    </main>
  );
}
