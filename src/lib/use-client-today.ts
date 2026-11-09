"use client";

import { useSyncExternalStore } from "react";
import { localTodayISO } from "@/lib/dates";

const noopSubscribe = () => () => {};

/** The viewer's local "today" (YYYY-MM-DD); undefined during server render and hydration. */
export function useClientToday(): string | undefined {
  return useSyncExternalStore(noopSubscribe, localTodayISO, () => undefined);
}
