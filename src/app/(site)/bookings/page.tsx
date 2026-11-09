import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarCheck, CalendarX2, History } from "lucide-react";
import { BookingCard, NextTripCard } from "@/components/bookings/booking-card";
import { SaveForOffline } from "@/components/pwa/save-for-offline";
import { ButtonLink } from "@/components/ui/button";
import { Container, EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { requireUser } from "@/lib/auth/session";
import { getMyBookings, type BookingTab } from "@/lib/data/bookings";
import { toISODate } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My bookings" };

const TABS: { id: BookingTab; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
];

export default function BookingsPage({ searchParams }: PageProps<"/bookings">) {
  return (
    <Container className="max-w-3xl">
      <PageHeader title="My bookings">Your trips, all in one place.</PageHeader>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-11" />
            <Skeleton className="h-56 rounded-3xl" />
            <Skeleton className="h-32" />
          </div>
        }
      >
        <Bookings searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Bookings({ searchParams }: Pick<PageProps<"/bookings">, "searchParams">) {
  const user = await requireUser("/bookings");
  const { tab: rawTab } = await searchParams;
  const tab: BookingTab = rawTab === "past" || rawTab === "cancelled" ? rawTab : "upcoming";
  const groups = await getMyBookings(user.id);
  const list = groups[tab];
  const today = toISODate(new Date());

  return (
    <div className="flex flex-col gap-5">
      {/* Segmented control */}
      <nav
        aria-label="Booking filters"
        className="bg-surface-muted grid grid-cols-3 gap-1 rounded-2xl p-1"
      >
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "upcoming" ? "/bookings" : `/bookings?tab=${t.id}`}
            scroll={false}
            aria-current={t.id === tab ? "page" : undefined}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium transition-colors",
              t.id === tab
                ? "bg-surface text-foreground shadow-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {groups[t.id].length ? (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px]",
                  t.id === tab ? "bg-primary-soft text-primary" : "bg-border/70",
                )}
              >
                {groups[t.id].length}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <Empty tab={tab} />
      ) : (
        <div className="flex flex-col gap-3">
          {tab === "upcoming" ? <NextTripCard booking={list[0]!} today={today} /> : null}
          {(tab === "upcoming" ? list.slice(1) : list).map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
          {tab === "upcoming" ? (
            <SaveForOffline urls={list.slice(0, 10).map((b) => `/bookings/${b.id}`)} />
          ) : null}
        </div>
      )}
    </div>
  );
}

function Empty({ tab }: { tab: BookingTab }) {
  const copy = {
    upcoming: {
      icon: CalendarCheck,
      title: "No upcoming trips",
      text: "Find a car for your next trip. You only pay at pickup.",
    },
    past: {
      icon: History,
      title: "No past trips yet",
      text: "Finished rentals will show up here.",
    },
    cancelled: {
      icon: CalendarX2,
      title: "Nothing cancelled",
      text: "Bookings you cancel will show up here.",
    },
  }[tab];
  const Icon = copy.icon;
  return (
    <EmptyState icon={<Icon className="size-8" aria-hidden />} title={copy.title}>
      <p>{copy.text}</p>
      {tab === "upcoming" ? (
        <ButtonLink href="/cars" className="mt-4">
          Find a car
        </ButtonLink>
      ) : null}
    </EmptyState>
  );
}
