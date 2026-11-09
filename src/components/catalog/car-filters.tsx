"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { CAR_TYPES } from "@/lib/constants";
import { CAR_SORTS, SEAT_OPTIONS, type CarFilters } from "@/lib/search-params";
import { cn } from "@/lib/utils";
import { DateRangeFields } from "./date-range-fields";
import { carTypeLabel } from "./labels";

/**
 * Car search filters as a plain GET form, so results live in the URL (shareable, back
 * button works). On phones the panel opens as a sheet from a "Filters" button.
 */
export function CarFiltersPanel({
  filters,
  action,
  cities,
  showLocation = true,
}: {
  filters: CarFilters;
  action: string;
  cities: string[];
  showLocation?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const active = [
    showLocation && filters.location,
    filters.pickup,
    filters.minPrice !== null || filters.maxPrice !== null,
    filters.type,
    filters.transmission,
    filters.seats,
  ].filter(Boolean).length;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="w-full lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        Filters{active ? ` (${active})` : ""}
      </Button>

      {open ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      ) : null}

      <form
        id="car-filters"
        action={action}
        className={cn(
          "bg-surface flex flex-col gap-4",
          // Phone: bottom sheet. Desktop: sticky sidebar card.
          "fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl",
          open ? "flex" : "hidden",
          "lg:border-border lg:static lg:z-auto lg:flex lg:max-h-none lg:rounded-2xl lg:border lg:p-4 lg:shadow-none",
        )}
      >
        <div className="flex items-center justify-between lg:hidden">
          <h2 className="text-lg font-semibold">Filters</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close filters"
            className="hover:bg-surface-muted grid size-9 place-items-center rounded-full"
          >
            <X className="size-5" />
          </button>
        </div>

        {showLocation ? (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Location
            <Input
              name="location"
              defaultValue={filters.location}
              placeholder="Any city"
              list="carsurf-cities"
              autoComplete="off"
            />
            <datalist id="carsurf-cities">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
        ) : null}

        <DateRangeFields defaultPickup={filters.pickup} defaultReturn={filters.return} />

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">Price per day (USD)</legend>
          <div className="grid grid-cols-2 gap-3">
            <Input
              name="minPrice"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min"
              aria-label="Minimum price per day"
              defaultValue={filters.minPrice ?? ""}
            />
            <Input
              name="maxPrice"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max"
              aria-label="Maximum price per day"
              defaultValue={filters.maxPrice ?? ""}
            />
          </div>
        </fieldset>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Car type
          <Select name="type" defaultValue={filters.type}>
            <option value="">Any type</option>
            {CAR_TYPES.map((t) => (
              <option key={t} value={t}>
                {carTypeLabel(t)}
              </option>
            ))}
          </Select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Transmission
            <Select name="transmission" defaultValue={filters.transmission}>
              <option value="">Any</option>
              <option value="automatic">Automatic</option>
              <option value="manual">Manual</option>
            </Select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Seats
            <Select name="seats" defaultValue={filters.seats ?? ""}>
              <option value="">Any</option>
              {SEAT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}+
                </option>
              ))}
            </Select>
          </label>
        </div>

        <div className="flex gap-2 pt-1">
          <ButtonLink href={action} variant="ghost" className="flex-1">
            Clear
          </ButtonLink>
          <Button type="submit" className="flex-[2]">
            Show cars
          </Button>
        </div>
      </form>
    </>
  );
}

/** Sort dropdown for the results header. Render it on the same page as CarFiltersPanel. */
export function SortSelect({
  defaultValue,
  className,
}: {
  defaultValue: string;
  className?: string;
}) {
  return (
    <Select
      name="sort"
      form="car-filters"
      defaultValue={defaultValue}
      aria-label="Sort cars"
      className={cn("h-10 w-auto text-sm", className)}
      // Lives outside the form (form="car-filters"), so it's submitted with the filters too.
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {Object.entries(CAR_SORTS).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </Select>
  );
}
