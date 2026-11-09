"use client";

import { useEffect } from "react";
import "./globals.css";

/** Last resort when the root layout itself fails. Renders its own document. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background text-foreground flex min-h-dvh items-center justify-center p-6 font-sans">
        <title>Something went wrong · CarSurf</title>
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={64} height={64} />
          <h1 className="text-2xl font-bold">CarSurf hit a bump</h1>
          <p className="text-muted-foreground">Please try again in a moment.</p>
          <button
            onClick={() => retry()}
            className="bg-primary text-primary-foreground rounded-xl px-5 py-2.5 font-medium"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
