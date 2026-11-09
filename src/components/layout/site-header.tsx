import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/ui/misc";
import { Logo } from "./logo";
import { UserMenu, UserMenuSkeleton } from "./user-menu";

const nav = [
  { href: "/companies", label: "Companies" },
  { href: "/cars", label: "Cars" },
  { href: "/bookings", label: "My bookings" },
  { href: "/list-your-company", label: "List your company" },
];

export function SiteHeader() {
  return (
    <header className="border-border bg-surface/90 sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)] backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:bg-surface-muted hover:text-foreground rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <Suspense fallback={<UserMenuSkeleton />}>
          <UserMenu />
        </Suspense>
      </Container>
    </header>
  );
}
