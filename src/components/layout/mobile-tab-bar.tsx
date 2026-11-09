"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Car, House, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: House, match: (p: string) => p === "/" },
  { href: "/cars", label: "Cars", icon: Car, match: (p: string) => /^\/(cars|companies)/.test(p) },
  {
    href: "/bookings",
    label: "Bookings",
    icon: CalendarCheck,
    match: (p: string) => p.startsWith("/bookings"),
  },
  {
    href: "/account",
    label: "Account",
    icon: UserRound,
    match: (p: string) => /^\/(account|login|signup)/.test(p),
  },
];

/** App-style bottom navigation on phones and tablets (hidden from lg up). */
export function MobileTabBar() {
  return <MobileTabBarLinks pathname={usePathname()} />;
}

/** Static version used as the <Suspense> fallback on routes with unknown params. */
export function MobileTabBarLinks({ pathname }: { pathname: string }) {
  return (
    // Floating rounded bar, lifted above the iPhone home indicator.
    <nav
      aria-label="App"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 lg:hidden"
    >
      <ul className="border-border/70 bg-surface/90 mx-auto grid max-w-md grid-cols-4 gap-1 rounded-[1.75rem] border p-1.5 shadow-[0_8px_30px_rgb(11_28_61/0.14)] backdrop-blur-xl">
        {tabs.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-0.5 rounded-[1.35rem] text-[11px] font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden strokeWidth={active ? 2.4 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
