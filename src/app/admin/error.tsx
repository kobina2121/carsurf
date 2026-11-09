"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/errors/error-view";
import { Button, ButtonLink } from "@/components/ui/button";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const e = error as { digest?: string; message?: string } | null;

  return (
    <ErrorView
      code="Admin error"
      title="This admin page failed to load"
      actions={
        <>
          <Button onClick={() => retry()}>Try again</Button>
          <ButtonLink href="/admin" variant="outline">
            Dashboard
          </ButtonLink>
        </>
      }
    >
      <p>Nothing was changed. Try again, or check the server logs.</p>
      {e?.digest ? <p className="mt-2 font-mono text-xs">Error code: {e.digest}</p> : null}
    </ErrorView>
  );
}
