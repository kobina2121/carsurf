"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { cancelMyBooking } from "@/lib/actions/booking-status";
import { useOnline } from "@/lib/pwa/client";

const REASONS = ["My plans changed", "I found another car", "I booked the wrong dates", "Other"];

/** Two-step cancel: tap "Cancel booking", then confirm with an optional reason. */
export function CancelBooking({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]!);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const online = useOnline();

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await cancelMyBooking(bookingId, reason);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  if (!online) {
    return (
      <Button variant="outline" disabled className="w-full">
        Cancelling needs a connection
      </Button>
    );
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)} className="text-danger w-full">
        <XCircle className="size-4" aria-hidden />
        Cancel booking
      </Button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-labelledby="cancel-title"
      className="border-danger/30 bg-danger-soft/40 flex flex-col gap-3 rounded-2xl border p-4"
    >
      <p id="cancel-title" className="font-semibold">
        Cancel this booking?
      </p>
      <p className="text-muted-foreground text-sm">
        The car will be released for other renters. Nothing is charged, since you pay at pickup.
      </p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Reason (optional)
        <Select value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </Select>
      </label>
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
          Keep booking
        </Button>
        <Button variant="danger" onClick={confirm} disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {pending ? "Cancelling…" : "Yes, cancel"}
        </Button>
      </div>
    </div>
  );
}
