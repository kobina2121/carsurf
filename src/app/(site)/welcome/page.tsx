import type { Metadata } from "next";
import { Container } from "@/components/ui/misc";
import { WelcomeSlides } from "./welcome-slides";

export const metadata: Metadata = {
  title: "How CarSurf works",
  description:
    "Find trusted local rental companies, compare cars, book in a few taps and pay at pickup.",
};

/** The intro slides as a normal page, for anyone who skipped them or is on a computer. */
export default function WelcomePage() {
  return (
    <Container className="max-w-xl py-4">
      <h1 className="sr-only">How CarSurf works</h1>
      <WelcomeSlides />
    </Container>
  );
}
