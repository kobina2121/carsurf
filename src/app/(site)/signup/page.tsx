import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { googleEnabled } from "@/lib/auth";
import { Skeleton } from "@/components/ui/misc";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <AuthCard title="Create your account" subtitle="Book a car in minutes. Pay at pickup.">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <SignupForm google={googleEnabled} />
      </Suspense>
    </AuthCard>
  );
}
