"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { signIn } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/**
 * "Continue with Google": signs in, or creates the account on first use.
 * `configured` is false until GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are set; the button
 * still shows, and explains that Google sign-in isn't set up yet.
 */
export function GoogleButton({
  next = "/",
  configured,
  className,
}: {
  next?: string;
  configured: boolean;
  className?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    if (!configured) {
      setError("Google sign-in isn't set up yet. Use your email for now.");
      return;
    }
    setPending(true);
    setError(null);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: next,
      errorCallbackURL: "/login?error=google",
    });
    // On success the browser is redirected to Google, so we only get here on failure.
    if (error) {
      setPending(false);
      setError("Couldn't reach Google. Try again or use your email.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className={cn(
          "border-border bg-surface text-foreground hover:bg-surface-muted flex h-12 w-full items-center justify-center gap-3 rounded-xl border text-sm font-semibold transition-colors disabled:opacity-60",
          className,
        )}
      >
        {pending ? (
          <Loader2 className="size-5 animate-spin" aria-hidden />
        ) : (
          <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
            <path
              fill="#FFC107"
              d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
            />
            <path
              fill="#FF3D00"
              d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
            />
          </svg>
        )}
        Continue with Google
      </button>
      {error ? <p className="text-danger text-center text-xs">{error}</p> : null}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="text-muted-foreground flex items-center gap-3 text-xs">
      <span className="bg-border h-px flex-1" />
      or with email
      <span className="bg-border h-px flex-1" />
    </div>
  );
}
