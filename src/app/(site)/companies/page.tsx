import type { Metadata } from "next";
import { Suspense } from "react";
import { Building2, Search } from "lucide-react";
import { CompanyCard } from "@/components/catalog/cards";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Container, EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { getCities, searchCompanies, type CompanySort } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Rental companies",
  description: "Compare car rental companies on CarSurf by location and rating.",
};

export default function CompaniesPage({ searchParams }: PageProps<"/companies">) {
  return (
    <Container>
      <PageHeader title="Rental companies">
        Choose a company to see its cars, or compare cars from everyone.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Companies searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Companies({ searchParams }: Pick<PageProps<"/companies">, "searchParams">) {
  const params = await searchParams;
  const location = typeof params.location === "string" ? params.location.trim().slice(0, 80) : "";
  const sort: CompanySort = params.sort === "name" ? "name" : "rating";
  const [companies, cities] = await Promise.all([searchCompanies({ location, sort }), getCities()]);

  return (
    <div className="flex flex-col gap-5">
      <form
        role="search"
        className="border-border bg-surface flex flex-col gap-2 rounded-2xl border p-3 sm:flex-row"
      >
        <Input
          name="location"
          defaultValue={location}
          placeholder="City or company name"
          aria-label="City or company name"
          list="company-cities"
          autoComplete="off"
        />
        <datalist id="company-cities">
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Select name="sort" defaultValue={sort} aria-label="Sort companies" className="sm:w-48">
          <option value="rating">Top rated</option>
          <option value="name">Name (A–Z)</option>
        </Select>
        <Button type="submit">
          <Search className="size-4" aria-hidden />
          Search
        </Button>
      </form>

      <p className="text-muted-foreground text-sm">
        {companies.length} compan{companies.length === 1 ? "y" : "ies"}
        {location ? ` matching “${location}”` : ""}
      </p>

      {companies.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <CompanyCard key={company.id} company={company} carCount={company.carCount} />
          ))}
        </div>
      ) : (
        <EmptyState icon={<Building2 className="size-8" aria-hidden />} title="No companies found">
          <p>Try another city{cities.length ? `, like ${cities.slice(0, 3).join(", ")}` : ""}.</p>
          <ButtonLink href="/companies" variant="outline" className="mt-4">
            Show all companies
          </ButtonLink>
        </EmptyState>
      )}
    </div>
  );
}
