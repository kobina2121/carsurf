"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/client";
import { clearPrivateCaches } from "@/lib/pwa/client";

export function SignOutButton({
  className,
  variant = "ghost",
}: {
  className?: string;
  variant?: "ghost" | "outline";
}) {
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await signOut();
    // Don't leave the previous user's bookings readable offline on this device.
    await clearPrivateCaches();
    window.location.replace("/");
  }

  return (
    <Button variant={variant} size="sm" onClick={onClick} disabled={pending} className={className}>
      <LogOut className="size-4" aria-hidden />
      {pending ? "Logging out…" : "Log out"}
    </Button>
  );
}
