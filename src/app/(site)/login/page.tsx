import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { googleEnabled } from "@/lib/auth";
import { Skeleton } from "@/components/ui/misc";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard title="Welcome back" subtitle="Log in to book cars and manage your bookings.">
      <Suspense fallback={<Skeleton className="h-64" />}>
        <LoginForm google={googleEnabled} />
      </Suspense>
    </AuthCard>
  );
}
