import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { AdminCarList } from "@/components/admin/car-list";
import { AdminPageHeader, FilterBar } from "@/components/admin/ui";
import { carTypeLabel } from "@/components/catalog/labels";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/misc";
import { CAR_TYPES } from "@/lib/constants";
import { companyOptions, listCars } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Cars" };

export default function AdminCarsPage({ searchParams }: PageProps<"/admin/cars">) {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        title="Cars"
        description="Every car across all companies."
        actions={
          <ButtonLink href="/admin/cars/new">
            <Plus className="size-4" aria-hidden />
            Add car
          </ButtonLink>
        }
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Cars searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Cars({ searchParams }: Pick<PageProps<"/admin/cars">, "searchParams">) {
  const params = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const filters = { q: str(params.q), companyId: str(params.companyId), type: str(params.type) };
  const [cars, companies] = await Promise.all([listCars(filters), companyOptions()]);

  return (
    <>
      <FilterBar>
        <Input
          name="q"
          defaultValue={filters.q}
          placeholder="Search make or model"
          aria-label="Search"
        />
        <Select
          name="companyId"
          defaultValue={filters.companyId}
          aria-label="Company"
          className="sm:w-56"
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select name="type" defaultValue={filters.type} aria-label="Type" className="sm:w-40">
          <option value="">All types</option>
          {CAR_TYPES.map((t) => (
            <option key={t} value={t}>
              {carTypeLabel(t)}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          <Search className="size-4" aria-hidden />
          Filter
        </Button>
      </FilterBar>
      <p className="text-muted-foreground text-sm">
        {cars.length} car{cars.length === 1 ? "" : "s"}
      </p>
      <AdminCarList
        cars={cars}
        empty={
          filters.q || filters.companyId || filters.type
            ? "Try a different search."
            : "Add the first car."
        }
      />
    </>
  );
}
