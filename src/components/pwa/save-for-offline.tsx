"use client";

import { useEffect } from "react";
import { CloudDownload } from "lucide-react";
import { useOnline } from "@/lib/pwa/client";

/**
 * Downloads the given booking pages in the background so the service worker keeps a
 * copy (cache "carsurf-private"). A renter at the rental desk with no signal can then
 * still open their booking and show the reference.
 */
export function SaveForOffline({ urls }: { urls: string[] }) {
  const online = useOnline();
  const key = urls.join("|");

  useEffect(() => {
    if (!online || !("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
    const list = key ? key.split("|") : [];
    // Fetched one by one, at low priority, after the page has settled.
    const timer = window.setTimeout(async () => {
      for (const url of list) {
        try {
          await fetch(url, { credentials: "same-origin", priority: "low" } as RequestInit);
        } catch {
          return; // went offline mid-way; try again next visit
        }
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [key, online]);

  if (!urls.length) return null;
  return (
    <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
      <CloudDownload className="size-3.5" aria-hidden />
      Your upcoming bookings are saved on this device and open without signal.
    </p>
  );
}
