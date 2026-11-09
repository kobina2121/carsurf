import type { Metadata } from "next";
import { Suspense } from "react";
import { CarFiltersPanel } from "@/components/catalog/car-filters";
import { CarResults, CarResultsSkeleton } from "@/components/catalog/car-results";
import { Container, PageHeader, Skeleton } from "@/components/ui/misc";
import { getCities } from "@/lib/data/catalog";
import { parseCarFilters } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Find a car",
  description: "Search rental cars by location, dates, price, type, transmission and seats.",
};

export default function CarsPage({ searchParams }: PageProps<"/cars">) {
  return (
    <Container>
      <PageHeader title="Find a car">
        Cars from every rental company on CarSurf. Add your dates to see what&apos;s free.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-[32rem]" />}>
        <CarSearch searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function CarSearch({ searchParams }: Pick<PageProps<"/cars">, "searchParams">) {
  const filters = parseCarFilters(await searchParams);
  const cities = await getCities();
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
      <CarFiltersPanel filters={filters} action="/cars" cities={cities} />
      <Suspense fallback={<CarResultsSkeleton />}>
        <CarResults filters={filters} basePath="/cars" />
      </Suspense>
    </div>
  );
}
