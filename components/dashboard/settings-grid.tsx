import { Bell, CircleHelp, CreditCard, KeyRound, UserRound } from "lucide-react";

import { Card } from "@/components/ui/card";

const sections = [
  {
    icon: UserRound,
    title: "Profile",
    description: "Name, username, email identity, and account details synced from Clerk."
  },
  {
    icon: KeyRound,
    title: "Security",
    description: "Change password, session visibility, and recovery posture."
  },
  {
    icon: CreditCard,
    title: "Billing",
    description: "Plan status, invoices, Stripe customer actions, and credit top-ups."
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Alert channels, system notices, and support communication preferences."
  },
  {
    icon: CircleHelp,
    title: "Help",
    description: "FAQ, support contact, and report issue flows tied to Sentry and Convex."
  }
];

export function SettingsGrid() {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {sections.map((section) => {
        const Icon = section.icon;

        return (
          <Card key={section.title}>
            <Icon className="h-5 w-5 text-emerald-300" />
            <h2 className="mt-4 text-xl font-semibold text-white">{section.title}</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{section.description}</p>
          </Card>
        );
      })}
    </div>
  );
}
