"use client";

import { useRouter } from "next/navigation";
import { IntroSlides } from "@/components/intro/intro-slides";
import { ONBOARDED_KEY } from "@/components/intro/app-intro";

export function WelcomeSlides() {
  const router = useRouter();
  return (
    <IntroSlides
      onDone={() => {
        try {
          localStorage.setItem(ONBOARDED_KEY, "1");
        } catch {}
        router.push("/");
      }}
    />
  );
}
