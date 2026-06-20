import { AlertTriangle, CircleHelp, LifeBuoy, MessageSquareWarning } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function HelpGrid() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CircleHelp className="h-5 w-5 text-emerald-300" />
        <h1 className="mt-4 text-3xl font-semibold text-white">Help center</h1>
        <p className="mt-4 text-sm leading-7 text-zinc-400">
          Support flows should be easy for the user and structured for operations. This area covers FAQ, support contact, and issue reporting.
        </p>
        <div className="mt-6 flex gap-3">
          <Button>
            <LifeBuoy className="mr-2 h-4 w-4" />
            Contact Support
          </Button>
          <Button variant="secondary">
            <MessageSquareWarning className="mr-2 h-4 w-4" />
            Report Issue
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-xl font-semibold text-white">FAQ</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">Common answers around watchlists, portfolio sync, alerts, AI usage, and billing.</p>
        </Card>
        <Card>
          <AlertTriangle className="h-5 w-5 text-amber-300" />
          <h2 className="mt-4 text-xl font-semibold text-white">Issue reporting</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">“Report issue” should create a Sentry event and persist a support/error record in Convex.</p>
        </Card>
      </div>
    </div>
  );
}
