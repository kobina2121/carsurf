"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/errors/error-view";
import { Button, ButtonLink } from "@/components/ui/button";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = (error as { digest?: string } | null)?.digest;

  return (
    <ErrorView
      code="Something went wrong"
      title="We hit a bump in the road"
      actions={
        <>
          <Button onClick={() => retry()}>Try again</Button>
          <ButtonLink href="/" variant="outline">
            Go home
          </ButtonLink>
        </>
      }
    >
      <p>Please try again in a moment. If it keeps happening, let us know.</p>
      {digest ? <p className="mt-2 font-mono text-xs">Error code: {digest}</p> : null}
    </ErrorView>
  );
}
