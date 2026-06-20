import { ReactNode } from "react";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ConvexClientProvider>
      {/* Your navbar, sidebar, or other layout markup can stay here */}
      <main>
        {children}
      </main>
    </ConvexClientProvider>
  );
}