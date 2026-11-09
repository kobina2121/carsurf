"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useClientToday } from "@/lib/use-client-today";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS_AHEAD = 6;

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/**
 * Month calendar of booked days. A booking [pickup, return) blocks the nights from pickup
 * up to the day before return, so the return day itself shows as free.
 */
export function AvailabilityCalendar({
  bookedRanges,
}: {
  bookedRanges: { pickup: string; return: string }[];
}) {
  const today = useClientToday();
  const [offset, setOffset] = useState(0);

  const isBooked = useMemo(
    () => (day: string) => bookedRanges.some((r) => day >= r.pickup && day < r.return),
    [bookedRanges],
  );

  if (!today) return <div className="bg-surface-muted h-72 animate-pulse rounded-xl" />;

  const [ty, tm] = today.split("-").map(Number) as [number, number];
  const first = new Date(Date.UTC(ty, tm - 1 + offset, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leading = first.getUTCDay();
  const label = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(first);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset((o) => o - 1)}
          disabled={offset === 0}
          aria-label="Previous month"
          className="hover:bg-surface-muted grid size-9 place-items-center rounded-full disabled:opacity-30"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-medium" aria-live="polite">
          {label}
        </p>
        <button
          type="button"
          onClick={() => setOffset((o) => o + 1)}
          disabled={offset >= MONTHS_AHEAD}
          aria-label="Next month"
          className="hover:bg-surface-muted grid size-9 place-items-center rounded-full disabled:opacity-30"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs" role="grid" aria-label={label}>
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-muted-foreground py-1 font-medium" role="columnheader">
            {d}
          </div>
        ))}
        {Array.from({ length: leading }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = iso(year, month, i + 1);
          const past = day < today;
          const booked = !past && isBooked(day);
          return (
            <div
              key={day}
              role="gridcell"
              aria-label={`${day}${past ? "" : booked ? ", booked" : ", available"}`}
              className={cn(
                "grid aspect-square place-items-center rounded-lg text-sm",
                past && "text-muted-foreground/50",
                booked && "bg-surface-muted text-muted-foreground line-through",
                !past && !booked && "bg-primary-soft text-primary font-medium",
                day === today && "ring-primary ring-2",
              )}
            >
              {i + 1}
            </div>
          );
        })}
      </div>

      <div className="text-muted-foreground flex gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-primary-soft size-3 rounded" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-surface-muted size-3 rounded" /> Booked
        </span>
      </div>
    </div>
  );
}
