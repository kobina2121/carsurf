import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "You're offline" };

/** Shown by the service worker when a page isn't available offline. */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="bg-primary-soft text-primary grid size-16 place-items-center rounded-2xl">
        <WifiOff className="size-8" aria-hidden />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">You&apos;re offline</h1>
      <p className="text-muted-foreground">
        This page isn&apos;t available without a connection. Pages you&apos;ve opened before still
        work. Booking needs a connection.
      </p>
      <ButtonLink href="/">Try again</ButtonLink>
    </main>
  );
}
