

import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";

import type { ReactNode } from "react";
import { ClerkProvider, Show, UserButton } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <ConvexClientProvider>
            <header className="flex justify-end items-center p-4 gap-4 h-16">
              <Show when="signed-in">
                <UserButton />
              </Show>
            </header>
            <SiteHeader />

            {children}
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
