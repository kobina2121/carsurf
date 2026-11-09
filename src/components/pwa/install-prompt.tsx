"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { INSTALL_DISMISSED_KEY } from "@/lib/pwa/cache-names";
import { isStandalone } from "@/lib/pwa/client";
import { cn } from "@/lib/utils";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
declare global {
  interface Window {
    __carsurfInstall?: InstallEvent | null;
  }
}

const DISMISS_DAYS = 14;
const HIDDEN_ON = /^\/(login|signup|welcome|~offline)/;

function isIosSafari() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
  return ios && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(INSTALL_DISMISSED_KEY) ?? 0);
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

/** Opens the install card from anywhere (e.g. the Account page). */
export function openInstallPrompt() {
  window.dispatchEvent(new Event("carsurf:show-install"));
}

/**
 * "Install CarSurf" card. Android / desktop Chrome: one-tap install via the browser's
 * prompt. iPhone Safari: short Add to Home Screen instructions. Hidden once installed,
 * for 14 days after "Not now", and during the intro.
 */
export function InstallPrompt() {
  const pathname = usePathname();
  const [mode, setMode] = useState<"native" | "ios" | null>(null);
  const [open, setOpen] = useState(false);

  const detect = useCallback(() => {
    if (isStandalone()) return null;
    if (window.__carsurfInstall) return "native" as const;
    if (isIosSafari()) return "ios" as const;
    return null;
  }, []);

  useEffect(() => {
    const update = () => setMode(detect());
    update();
    // Ask on its own after a short delay, unless dismissed recently or mid-intro.
    const timer = window.setTimeout(() => {
      if (detect() && !recentlyDismissed() && !document.documentElement.dataset.intro) {
        setOpen(true);
      }
    }, 5000);
    const show = () => {
      setMode(detect());
      setOpen(true);
    };
    const installed = () => {
      setMode(null);
      setOpen(false);
    };
    window.addEventListener("carsurf:installable", update);
    window.addEventListener("carsurf:show-install", show);
    window.addEventListener("carsurf:installed", installed);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("carsurf:installable", update);
      window.removeEventListener("carsurf:show-install", show);
      window.removeEventListener("carsurf:installed", installed);
    };
  }, [detect]);

  function dismiss() {
    setOpen(false);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {}
  }

  async function install() {
    const event = window.__carsurfInstall;
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    window.__carsurfInstall = null;
    if (outcome === "accepted") setMode(null);
    setOpen(false);
  }

  if (!open || !mode || HIDDEN_ON.test(pathname)) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="install-title"
      className={cn(
        "bg-surface border-border fixed z-40 rounded-3xl border p-4 shadow-[0_12px_40px_rgb(11_28_61/0.18)]",
        "inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] mx-auto max-w-md",
        "lg:inset-x-auto lg:right-6 lg:bottom-6 lg:w-96",
        "animate-[intro-in_300ms_ease-out]",
      )}
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Not now"
        className="text-muted-foreground hover:bg-surface-muted absolute top-3 right-3 grid size-8 place-items-center rounded-full"
      >
        <X className="size-4" />
      </button>
      <div className="flex gap-3 pr-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="size-12 shrink-0 rounded-xl shadow-sm" />
        <div>
          <p id="install-title" className="font-semibold">
            Install CarSurf
          </p>
          <p className="text-muted-foreground text-sm">
            Open it from your home screen, and see your bookings even without signal.
          </p>
        </div>
      </div>

      {mode === "native" ? (
        <div className="mt-3 flex gap-2">
          <Button onClick={install} className="flex-1">
            <Download className="size-4" aria-hidden />
            Install
          </Button>
          <Button variant="ghost" onClick={dismiss}>
            Not now
          </Button>
        </div>
      ) : (
        <ol className="bg-surface-muted mt-3 flex flex-col gap-2 rounded-2xl p-3 text-sm">
          <li className="flex items-center gap-2">
            <span className="bg-surface grid size-7 shrink-0 place-items-center rounded-lg">
              <Share className="text-primary size-4" aria-hidden />
            </span>
            Tap <strong>Share</strong> (or <strong>⋯</strong> then Share) in Safari
          </li>
          <li className="flex items-center gap-2">
            <span className="bg-surface grid size-7 shrink-0 place-items-center rounded-lg">
              <SquarePlus className="text-primary size-4" aria-hidden />
            </span>
            Choose <strong>Add to Home Screen</strong>
          </li>
        </ol>
      )}
    </div>
  );
}

/** Account page menu row: only shown when the app can be installed. */
export function InstallMenuItem() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const check = () =>
      setAvailable(!isStandalone() && (!!window.__carsurfInstall || isIosSafari()));
    check();
    window.addEventListener("carsurf:installable", check);
    window.addEventListener("carsurf:installed", check);
    return () => {
      window.removeEventListener("carsurf:installable", check);
      window.removeEventListener("carsurf:installed", check);
    };
  }, []);
  if (!available) return null;
  return (
    <li>
      <button
        type="button"
        onClick={openInstallPrompt}
        className="hover:bg-surface-muted flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors"
      >
        <span className="bg-primary-soft text-primary grid size-9 place-items-center rounded-xl">
          <Download className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-medium">Install the app</span>
          <span className="text-muted-foreground block text-xs">
            Add CarSurf to your home screen
          </span>
        </span>
      </button>
    </li>
  );
}
