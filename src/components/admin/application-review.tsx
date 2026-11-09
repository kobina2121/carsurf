"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError, Textarea } from "@/components/ui/form";
import { approveApplication, rejectApplication } from "@/lib/actions/applications";

export function ApplicationReview({ id }: { id: string }) {
  const [approveState, approve, approving] = useActionState(approveApplication.bind(null, id), {});
  const [rejectState, reject, rejecting] = useActionState(rejectApplication.bind(null, id), {});
  const [rejectOpen, setRejectOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <FormError message={approveState.error ?? rejectState.error} />
      {rejectOpen ? (
        <form action={reject} className="flex flex-col gap-2">
          <Textarea
            name="note"
            autoFocus
            placeholder="Internal note: why it was rejected (not sent to the applicant)"
            maxLength={500}
            className="min-h-20"
          />
          <div className="flex gap-2">
            <Button type="submit" variant="danger" disabled={rejecting}>
              {rejecting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              Reject application
            </Button>
            <Button type="button" variant="ghost" onClick={() => setRejectOpen(false)}>
              Back
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <form action={approve}>
            <Button type="submit" disabled={approving}>
              {approving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Check className="size-4" aria-hidden />
              )}
              Approve &amp; create company
            </Button>
          </form>
          <Button variant="outline" className="text-danger" onClick={() => setRejectOpen(true)}>
            <X className="size-4" aria-hidden />
            Reject
          </Button>
        </div>
      )}
      <p className="text-muted-foreground text-xs">
        Approving creates the company as <strong>inactive</strong>, filled in from this application.
        Add a logo and cars, then set it to active to show it to renters.
      </p>
    </div>
  );
}
