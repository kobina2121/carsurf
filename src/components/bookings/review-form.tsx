"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Card } from "@/components/ui/misc";
import { submitReview } from "@/lib/actions/reviews";
import { cn } from "@/lib/utils";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm({ bookingId, companyName }: { bookingId: string; companyName: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = hover || rating;

  function submit() {
    if (!rating) {
      setError("Tap the stars to choose a rating.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await submitReview({ bookingId, rating, comment });
      if (!result.ok) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <Card id="review" className="flex scroll-mt-24 flex-col gap-3 p-4 sm:p-5">
      <div>
        <h2 className="font-semibold">How was {companyName}?</h2>
        <p className="text-muted-foreground text-sm">Your review helps other renters choose.</p>
      </div>
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="p-1"
          >
            <Star
              className={cn(
                "size-8 transition-colors",
                n <= shown ? "fill-accent text-accent" : "text-border",
              )}
              aria-hidden
            />
          </button>
        ))}
        <span className="text-muted-foreground ml-2 text-sm">{LABELS[shown]}</span>
      </div>
      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What went well? Anything to improve? (optional)"
        maxLength={1000}
        aria-label="Your review"
      />
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      <Button onClick={submit} disabled={pending} className="w-full sm:w-auto">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {pending ? "Sending…" : "Post review"}
      </Button>
    </Card>
  );
}
