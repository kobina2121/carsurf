import { CarFront } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { searchCars } from "@/lib/data/catalog";
import { formatRange } from "@/lib/dates";
import { carFiltersToQuery, hasDates, type CarFilters } from "@/lib/search-params";
import { CarCard } from "./cards";
import { SortSelect } from "./car-filters";

/** Results grid for a car search. Pair with <CarFiltersPanel> on the same page. */
export async function CarResults({
  filters,
  basePath,
  companyId,
}: {
  filters: CarFilters;
  basePath: string;
  companyId?: string;
}) {
  const { cars, total, hasMore } = await searchCars({ ...filters, companyId });
  const dated = hasDates(filters);
  const dateQuery = dated
    ? carFiltersToQuery({ pickup: filters.pickup, return: filters.return })
    : "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          <span className="text-foreground font-medium">
            {total} car{total === 1 ? "" : "s"}
          </span>
          {dated ? ` available ${formatRange(filters.pickup, filters.return)}` : ""}
          {filters.location && !companyId ? ` in “${filters.location}”` : ""}
        </p>
        <SortSelect defaultValue={filters.sort} />
      </div>

      {cars.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} query={dateQuery} />
          ))}
        </div>
      ) : (
        <EmptyState icon={<CarFront className="size-8" aria-hidden />} title="No cars match">
          <p>
            {dated
              ? "Everything matching is booked for those dates. Try other dates or fewer filters."
              : "Try a different location or fewer filters."}
          </p>
          <ButtonLink href={basePath} variant="outline" className="mt-4">
            Clear filters
          </ButtonLink>
        </EmptyState>
      )}

      {hasMore ? (
        <ButtonLink
          href={`${basePath}${carFiltersToQuery({ ...filters, page: filters.page + 1 })}`}
          variant="outline"
          className="mx-auto"
          scroll={false}
        >
          Show more cars
        </ButtonLink>
      ) : null}
    </div>
  );
}

export function CarResultsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-72" />
        ))}
      </div>
    </div>
  );
}
