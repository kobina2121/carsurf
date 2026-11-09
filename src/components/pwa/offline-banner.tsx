"use client";

import { WifiOff } from "lucide-react";
import { useOnline } from "@/lib/pwa/client";

/** Slim bar under the header while the device is offline. */
export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="bg-navy text-navy-foreground sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 flex items-center justify-center gap-2 px-4 py-2 text-sm"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      You&apos;re offline. Showing saved pages; booking needs a connection.
    </div>
  );
}
