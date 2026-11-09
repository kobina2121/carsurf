"use client";

import { useSyncExternalStore } from "react";
import { CACHE_NAMES } from "./cache-names";

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** true while the browser reports a connection (true during server render). */
export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

/**
 * Removes everything private this device saved for offline use (bookings), plus the
 * page caches that may hold signed-in views. Call on log in and log out.
 */
export async function clearPrivateCaches() {
  if (typeof caches === "undefined") return;
  try {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter(
          (n) =>
            n === CACHE_NAMES.private ||
            n === CACHE_NAMES.pages ||
            n.startsWith("pages") ||
            n === "others",
        )
        .map((n) => caches.delete(n)),
    );
  } catch {
    // Storage blocked (private mode): nothing was saved anyway.
  }
}

/** True when running as an installed app (home screen / standalone window). */
export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
