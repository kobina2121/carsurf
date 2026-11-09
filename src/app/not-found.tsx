import type { Metadata } from "next";
import { ErrorView } from "@/components/errors/error-view";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** Unknown URLs anywhere in the app. */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center">
      <ErrorView
        code="404"
        title="This road doesn't go anywhere"
        actions={
          <>
            <ButtonLink href="/">Back to CarSurf</ButtonLink>
            <ButtonLink href="/cars" variant="outline">
              Find a car
            </ButtonLink>
          </>
        }
      >
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </ErrorView>
    </main>
  );
}
