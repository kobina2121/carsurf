"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/client";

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
    // Phase 7: also clear cached private data (My Bookings) from the service worker cache.
    window.location.replace("/");
  }

  return (
    <Button variant={variant} size="sm" onClick={onClick} disabled={pending} className={className}>
      <LogOut className="size-4" aria-hidden />
      {pending ? "Logging out…" : "Log out"}
    </Button>
  );
}
