import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarCheck,
  ChevronRight,
  History,
  LayoutDashboard,
  Search,
  Sparkles,
} from "lucide-react";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { InstallMenuItem } from "@/components/pwa/install-prompt";
import { Container, Skeleton } from "@/components/ui/misc";
import { requireUser } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/constants";
import { getMyBookings } from "@/lib/data/bookings";
import { initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <Container className="max-w-xl pt-6 sm:pt-10">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-64" />
          </div>
        }
      >
        <Account />
      </Suspense>
    </Container>
  );
}

async function Account() {
  const user = await requireUser("/account");
  const bookings = await getMyBookings(user.id);
  const stats = [
    { label: "Upcoming", value: bookings.upcoming.length },
    { label: "Past trips", value: bookings.past.length },
    { label: "Cancelled", value: bookings.cancelled.length },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Profile */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] p-5 text-white sm:p-6">
        <svg
          aria-hidden
          className="absolute -right-16 -bottom-10 -z-10 h-[150%] opacity-15"
          viewBox="0 0 400 400"
          fill="none"
        >
          <path d="M60 400 C140 300 220 230 400 180" stroke="white" strokeWidth="26" />
        </svg>
        <div className="flex items-center gap-4">
          <div className="font-brand grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-xl font-bold text-[#0a5bd9]">
            {initials(user.name) || "?"}
          </div>
          <div className="min-w-0">
            <h1 className="font-brand truncate text-xl font-bold tracking-tight">{user.name}</h1>
            <p className="truncate text-sm text-white/75">{user.email}</p>
            <span className="mt-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/10 px-3 py-2.5 text-center">
              <dd className="font-brand text-2xl font-bold">{s.value}</dd>
              <dt className="text-xs text-white/70">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {user.role === "admin" ? (
        <MenuGroup title="Admin">
          <MenuItem
            href="/admin"
            icon={LayoutDashboard}
            label="Admin panel"
            hint="Companies, cars, bookings"
          />
        </MenuGroup>
      ) : null}

      <MenuGroup title="Trips">
        <MenuItem href="/bookings" icon={CalendarCheck} label="Upcoming bookings" />
        <MenuItem href="/bookings?tab=past" icon={History} label="Past trips" />
        <MenuItem href="/cars" icon={Search} label="Find a car" />
      </MenuGroup>

      <MenuGroup title="CarSurf">
        <InstallMenuItem />
        <MenuItem href="/welcome" icon={Sparkles} label="How CarSurf works" />
        <MenuItem
          href="/list-your-company"
          icon={Building2}
          label="List your company"
          hint="For rental companies"
        />
      </MenuGroup>

      <SignOutButton variant="outline" className="text-danger h-12 w-full rounded-2xl text-base" />
    </div>
  );
}

function MenuGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-muted-foreground px-1 text-xs font-semibold tracking-wider uppercase">
        {title}
      </h2>
      <ul className="border-border bg-surface shadow-card divide-border divide-y overflow-hidden rounded-2xl border">
        {children}
      </ul>
    </section>
  );
}

function MenuItem({
  href,
  icon: Icon,
  label,
  hint,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  hint?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="hover:bg-surface-muted flex items-center gap-3 px-4 py-3.5 transition-colors"
      >
        <span className="bg-primary-soft text-primary grid size-9 place-items-center rounded-xl">
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-medium">{label}</span>
          {hint ? <span className="text-muted-foreground block text-xs">{hint}</span> : null}
        </span>
        <ChevronRight className="text-muted-foreground size-5" aria-hidden />
      </Link>
    </li>
  );
}
