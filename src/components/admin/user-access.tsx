"use client";

import { useActionState, useState } from "react";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError, Input } from "@/components/ui/form";
import { setUserDisabled } from "@/lib/actions/users";

export function UserAccess({ userId, banned }: { userId: string; banned: boolean }) {
  const [state, action, pending] = useActionState(setUserDisabled.bind(null, userId, !banned), {});
  const [confirming, setConfirming] = useState(false);

  if (banned) {
    return (
      <form action={action} className="flex flex-col gap-2">
        <FormError message={state.error} />
        <Button type="submit" variant="outline" disabled={pending} className="w-fit">
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <ShieldCheck className="size-4" aria-hidden />
          )}
          Re-enable account
        </Button>
      </form>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-2">
      <FormError message={state.error} />
      {confirming ? (
        <>
          <Input
            name="reason"
            placeholder="Reason (shown when they try to log in)"
            maxLength={200}
            autoFocus
          />
          <div className="flex gap-2">
            <Button type="submit" variant="danger" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              Disable account
            </Button>
            <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
              Back
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            They&apos;re signed out on all devices and can&apos;t log in. Existing bookings stay;
            cancel them separately if needed.
          </p>
        </>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="text-danger w-fit"
          onClick={() => setConfirming(true)}
        >
          <ShieldOff className="size-4" aria-hidden />
          Disable account
        </Button>
      )}
    </form>
  );
}
