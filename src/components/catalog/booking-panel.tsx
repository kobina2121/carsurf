"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, HandCoins, Loader2, LogIn, WifiOff } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { bookCar } from "@/lib/actions/bookings";
import { parseDateRange } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";
import { DateRangeFields } from "./date-range-fields";

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
const useOnline = () =>
  useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );

/**
 * Price, dates and the Book button on the car page. Shows the live total
 * (price per day × days); the server recomputes it and checks availability again.
 */
export function BookingPanel({
  carId,
  pricePerDayCents,
  bookedRanges,
  defaultPickup,
  defaultReturn,
  available,
  loggedIn,
}: {
  carId: string;
  pricePerDayCents: number;
  bookedRanges: { pickup: string; return: string }[];
  defaultPickup?: string;
  defaultReturn?: string;
  available: boolean;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const online = useOnline();
  const [dates, setDates] = useState({ pickup: defaultPickup ?? "", ret: defaultReturn ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const range = parseDateRange(dates.pickup, dates.ret);
  const clash = range && bookedRanges.some((r) => dates.pickup < r.return && dates.ret > r.pickup);

  // Come back to this car with the same dates after logging in.
  const here = `/cars/${carId}${range ? `?pickup=${dates.pickup}&return=${dates.ret}` : ""}`;
  const loginHref = `/login?next=${encodeURIComponent(here)}`;

  function book() {
    if (!range || clash) return;
    setError(null);
    startTransition(async () => {
      const result = await bookCar({ carId, pickup: dates.pickup, return: dates.ret });
      if (result.ok) {
        router.push(`/bookings/${result.id}?new=1`);
        return;
      }
      if (result.needsLogin) {
        router.push(loginHref);
        return;
      }
      setError(result.error);
      if (result.code === "DATES_TAKEN") router.refresh(); // reload the calendar
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p>
        <span className="text-2xl font-semibold">{formatMoney(pricePerDayCents)}</span>
        <span className="text-muted-foreground"> / day</span>
      </p>

      {available ? (
        <>
          <DateRangeFields
            defaultPickup={defaultPickup}
            defaultReturn={defaultReturn}
            onChange={(pickup, ret) => {
              setDates({ pickup, ret });
              setError(null);
            }}
          />

          {range ? (
            <dl className="border-border flex flex-col gap-1.5 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  {formatMoney(pricePerDayCents)} × {range.days} day{range.days === 1 ? "" : "s"}
                </dt>
                <dd>{formatMoney(pricePerDayCents * range.days)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatMoney(pricePerDayCents * range.days)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-muted-foreground text-sm">Pick your dates to see the total.</p>
          )}

          {clash ? (
            <p role="alert" className="bg-danger-soft text-danger rounded-xl px-3 py-2 text-sm">
              The car is already booked for part of these dates. Check the calendar and pick other
              dates.
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="bg-danger-soft text-danger rounded-xl px-3 py-2 text-sm">
              {error}
            </p>
          ) : null}

          {!online ? (
            <Button size="lg" disabled>
              <WifiOff className="size-4" aria-hidden />
              You&apos;re offline
            </Button>
          ) : loggedIn ? (
            <Button size="lg" onClick={book} disabled={!range || !!clash || pending}>
              {pending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <CalendarCheck className="size-4" aria-hidden />
              )}
              {pending
                ? "Booking…"
                : range
                  ? `Book for ${formatMoney(pricePerDayCents * range.days)}`
                  : "Book this car"}
            </Button>
          ) : (
            <ButtonLink href={loginHref} size="lg">
              <LogIn className="size-4" aria-hidden />
              Log in to book
            </ButtonLink>
          )}

          <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
            <HandCoins className="size-3.5" aria-hidden />
            Pay at pickup. No card needed to book.
          </p>
        </>
      ) : (
        <p className="bg-warning-soft text-warning rounded-xl px-3 py-2 text-sm">
          This car isn&apos;t taking bookings right now.
        </p>
      )}
    </div>
  );
}
