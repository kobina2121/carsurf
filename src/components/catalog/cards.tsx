import Image from "next/image";
import Link from "next/link";
import { Car as CarIcon, Cog, MapPin, Star, Users } from "lucide-react";
import { Card } from "@/components/ui/misc";
import type { CarCard as CarCardData, CompanyCard as CompanyCardData } from "@/lib/data/catalog";
import { cn, formatMoney, initials } from "@/lib/utils";
import { carTypeLabel } from "./labels";

export { carTypeLabel } from "./labels";

export function CompanyLogo({
  name,
  logoUrl,
  className,
}: {
  name: string;
  logoUrl?: string;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <span
        className={cn(
          "border-border relative block size-12 shrink-0 overflow-hidden rounded-xl border",
          className,
        )}
      >
        <Image src={logoUrl} alt="" fill sizes="96px" className="object-cover" />
      </span>
    );
  }
  return (
    <div
      aria-hidden
      className={cn(
        "bg-primary-soft text-primary grid size-12 shrink-0 place-items-center rounded-xl font-semibold",
        className,
      )}
    >
      {initials(name)}
    </div>
  );
}

/** Car photo (optimized, lazy-loaded) or a branded placeholder when there's none. */
export function CarPhoto({
  url,
  alt,
  className,
  sizes = "(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw",
  preload = false,
}: {
  url?: string;
  alt: string;
  className?: string;
  sizes?: string;
  preload?: boolean;
}) {
  if (url) {
    return (
      <div className={cn("relative aspect-[4/3] w-full overflow-hidden", className)}>
        <Image src={url} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "from-primary-soft to-surface-muted text-primary/60 grid aspect-[4/3] w-full place-items-center bg-gradient-to-br",
        className,
      )}
    >
      <CarIcon className="size-14" strokeWidth={1.4} aria-hidden />
    </div>
  );
}

export function Rating({ avg, count }: { avg: number; count: number }) {
  if (!count) return <span className="text-muted-foreground text-xs">New on CarSurf</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="fill-accent text-accent size-4" aria-hidden />
      <span className="font-medium">{avg.toFixed(1)}</span>
      <span className="text-muted-foreground">({count})</span>
    </span>
  );
}

export function CompanyCard({
  company,
  carCount,
}: {
  company: CompanyCardData;
  carCount?: number;
}) {
  return (
    <Link href={`/companies/${company.slug}`} className="group">
      <Card className="flex h-full flex-col gap-3 p-4 transition-shadow group-hover:shadow-md">
        <div className="flex items-center gap-3">
          <CompanyLogo name={company.name} logoUrl={company.logoUrl} />
          <div className="min-w-0">
            <h3 className="group-hover:text-primary truncate font-semibold">{company.name}</h3>
            <p className="text-muted-foreground flex items-center gap-1 text-sm">
              <MapPin className="size-3.5" aria-hidden />
              {company.city}
            </p>
          </div>
        </div>
        <p className="text-muted-foreground line-clamp-2 text-sm">{company.description}</p>
        <div className="mt-auto">
          <div className="flex items-center justify-between gap-2">
            <Rating avg={company.ratingAvg} count={company.ratingCount} />
            {carCount !== undefined ? (
              <span className="text-muted-foreground text-xs">
                {carCount} car{carCount === 1 ? "" : "s"}
              </span>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  );
}

/** `query` (e.g. "?pickup=…&return=…") carries the searched dates to the car page. */
export function CarCard({ car, query = "" }: { car: CarCardData; query?: string }) {
  const title = `${car.make} ${car.model}`;
  return (
    <Link href={`/cars/${car.id}${query}`} className="group">
      <Card className="flex h-full flex-col overflow-hidden transition-shadow group-hover:shadow-md">
        <CarPhoto url={car.photoUrl} alt={title} />
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="group-hover:text-primary truncate font-semibold">{title}</h3>
              <p className="text-muted-foreground truncate text-sm">
                {car.year} · {car.company.name}
              </p>
            </div>
            <p className="shrink-0 text-right">
              <span className="font-semibold">{formatMoney(car.pricePerDayCents)}</span>
              <span className="text-muted-foreground block text-xs">per day</span>
            </p>
          </div>
          <ul className="text-muted-foreground mt-auto flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <li className="flex items-center gap-1">
              <CarIcon className="size-3.5" aria-hidden />
              {carTypeLabel(car.type)}
            </li>
            <li className="flex items-center gap-1">
              <Cog className="size-3.5" aria-hidden />
              {car.transmission === "automatic" ? "Automatic" : "Manual"}
            </li>
            <li className="flex items-center gap-1">
              <Users className="size-3.5" aria-hidden />
              {car.seats} seats
            </li>
          </ul>
        </div>
      </Card>
    </Link>
  );
}
