"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useSerwist } from "@serwist/turbopack/react";
import { Button } from "@/components/ui/button";

/**
 * When a new version is deployed, the new service worker waits instead of taking over
 * mid-session. This shows "New version available" and switches over on Reload.
 */
export function UpdatePrompt() {
  const { serwist } = useSerwist();
  const [waiting, setWaiting] = useState(false);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (!serwist || !("serviceWorker" in navigator)) return;
    const onWaiting = () => setWaiting(true);
    serwist.addEventListener("waiting", onWaiting);
    // A new version may already be waiting from an earlier visit.
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg?.waiting && navigator.serviceWorker.controller) setWaiting(true);
    });
    // Check for a new version when the app comes back to the foreground.
    const check = () => {
      if (document.visibilityState === "visible") serwist.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", check);
    return () => {
      serwist.removeEventListener("waiting", onWaiting);
      document.removeEventListener("visibilitychange", check);
    };
  }, [serwist]);

  function reload() {
    if (!serwist) return;
    setReloading(true);
    serwist.addEventListener("controlling", () => window.location.reload());
    serwist.messageSkipWaiting();
    // Fallback if the controlling event doesn't arrive (e.g. old worker already gone).
    window.setTimeout(() => window.location.reload(), 3000);
  }

  if (!waiting) return null;

  return (
    <div
      role="status"
      className="bg-navy text-navy-foreground fixed inset-x-3 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[90] mx-auto flex max-w-md flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl p-3 pl-4 shadow-2xl"
    >
      <RefreshCw className="size-5 shrink-0" aria-hidden />
      <p className="min-w-40 flex-1 text-sm">
        <span className="font-semibold">New version available.</span> Reload to update.
      </p>
      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={() => setWaiting(false)}
          className="text-sm text-white/70 hover:text-white"
        >
          Later
        </button>
        <Button size="sm" onClick={reload} disabled={reloading}>
          {reloading ? "Updating…" : "Reload"}
        </Button>
      </div>
    </div>
  );
}
