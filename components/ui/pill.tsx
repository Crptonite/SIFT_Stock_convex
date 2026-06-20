import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-4 py-2 text-xs uppercase tracking-[0.24em]",
        active ? "border-emerald-300/40 bg-emerald-400/12 text-emerald-200" : "border-white/10 bg-white/5 text-zinc-300"
      )}
    >
      {children}
    </span>
  );
}
