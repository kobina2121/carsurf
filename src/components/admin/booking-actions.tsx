"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Flag, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { adminUpdateBooking } from "@/lib/actions/booking-status";
import type { BookingAction } from "@/lib/bookings/status";
import { cn } from "@/lib/utils";

/**
 * Confirm / complete / cancel buttons for admins. Only the actions allowed for the
 * booking's current status are passed in. Cancel asks for a reason first.
 */
export function AdminBookingActions({
  bookingId,
  actions,
  compact = false,
}: {
  bookingId: string;
  actions: BookingAction[];
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<BookingAction | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!actions.length) return null;

  function run(action: BookingAction) {
    setError(null);
    setBusy(action);
    startTransition(async () => {
      const result = await adminUpdateBooking(bookingId, action, reason);
      setBusy(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCancelling(false);
      setReason("");
      router.refresh();
    });
  }

  const size = compact ? "sm" : "md";
  const spinner = (a: BookingAction) =>
    pending && busy === a ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null;

  if (cancelling) {
    return (
      <div className="flex flex-col gap-2">
        <Input
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (shown to the renter)"
          maxLength={300}
          aria-label="Cancellation reason"
          className={cn(compact && "h-9 text-sm")}
        />
        <div className="flex gap-2">
          <Button variant="danger" size={size} onClick={() => run("cancel")} disabled={pending}>
            {spinner("cancel")}
            Cancel booking
          </Button>
          <Button
            variant="ghost"
            size={size}
            onClick={() => setCancelling(false)}
            disabled={pending}
          >
            Back
          </Button>
        </div>
        {error ? <p className="text-danger text-xs">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {actions.includes("confirm") ? (
          <Button size={size} onClick={() => run("confirm")} disabled={pending}>
            {spinner("confirm") ?? <Check className="size-4" aria-hidden />}
            Confirm
          </Button>
        ) : null}
        {actions.includes("complete") ? (
          <Button size={size} variant="outline" onClick={() => run("complete")} disabled={pending}>
            {spinner("complete") ?? <Flag className="size-4" aria-hidden />}
            Mark completed
          </Button>
        ) : null}
        {actions.includes("cancel") ? (
          <Button
            size={size}
            variant="ghost"
            className="text-danger"
            onClick={() => setCancelling(true)}
            disabled={pending}
          >
            <X className="size-4" aria-hidden />
            Cancel
          </Button>
        ) : null}
      </div>
      {error ? <p className="text-danger text-xs">{error}</p> : null}
    </div>
  );
}
