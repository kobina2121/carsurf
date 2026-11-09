import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CarPhoto } from "@/components/catalog/cards";
import { carTypeLabel, transmissionLabel } from "@/components/catalog/labels";
import { Badge, EmptyState } from "@/components/ui/misc";
import type { AdminCarRow } from "@/lib/data/admin";
import { formatMoney } from "@/lib/utils";

export function AdminCarList({
  cars,
  showCompany = true,
  empty,
}: {
  cars: AdminCarRow[];
  showCompany?: boolean;
  empty: React.ReactNode;
}) {
  if (!cars.length) return <EmptyState title="No cars found">{empty}</EmptyState>;
  return (
    <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
      {cars.map((car) => (
        <li key={car.id}>
          <Link
            href={`/admin/cars/${car.id}`}
            className="hover:bg-surface-muted flex items-center gap-3 p-3 transition-colors sm:gap-4"
          >
            <div className="w-20 shrink-0 overflow-hidden rounded-lg sm:w-24">
              <CarPhoto url={car.photoUrl} alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {car.make} {car.model} <span className="text-muted-foreground">{car.year}</span>
              </p>
              <p className="text-muted-foreground truncate text-sm">
                {showCompany && car.company ? `${car.company.name} · ` : ""}
                {carTypeLabel(car.type)} · {transmissionLabel(car.transmission)} · {car.seats} seats
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {car.isAvailable ? (
                  <Badge tone="success">Available</Badge>
                ) : (
                  <Badge tone="warning">Unavailable</Badge>
                )}
                {car.featured ? <Badge tone="primary">Featured</Badge> : null}
                {car.upcomingBookings ? (
                  <Badge>
                    {car.upcomingBookings} upcoming booking{car.upcomingBookings === 1 ? "" : "s"}
                  </Badge>
                ) : null}
                {showCompany && car.company?.status === "inactive" ? (
                  <Badge>Company inactive</Badge>
                ) : null}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-semibold">{formatMoney(car.pricePerDayCents)}</p>
              <p className="text-muted-foreground text-xs">per day</p>
            </div>
            <ChevronRight className="text-muted-foreground hidden size-4 shrink-0 sm:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
