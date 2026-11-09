import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, Plus, Search } from "lucide-react";
import { AdminPageHeader, CompanyStatusBadge, FilterBar, Notice } from "@/components/admin/ui";
import { CompanyLogo, Rating } from "@/components/catalog/cards";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge, EmptyState, Skeleton } from "@/components/ui/misc";
import { listCompanies } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Companies" };

export default function AdminCompaniesPage({ searchParams }: PageProps<"/admin/companies">) {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        title="Companies"
        description="Rental companies listed on CarSurf."
        actions={
          <ButtonLink href="/admin/companies/new">
            <Plus className="size-4" aria-hidden />
            Add company
          </ButtonLink>
        }
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Companies searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Companies({ searchParams }: Pick<PageProps<"/admin/companies">, "searchParams">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const companies = await listCompanies({ q, status });

  return (
    <>
      {params.deleted ? <Notice>Company deleted.</Notice> : null}
      <FilterBar>
        <Input name="q" defaultValue={q} placeholder="Search name or city" aria-label="Search" />
        <Select name="status" defaultValue={status} aria-label="Status" className="sm:w-44">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Button type="submit" variant="outline">
          <Search className="size-4" aria-hidden />
          Filter
        </Button>
      </FilterBar>

      {companies.length ? (
        <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
          {companies.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/companies/${c.id}`}
                className="hover:bg-surface-muted flex items-center gap-3 p-3 transition-colors sm:gap-4"
              >
                <CompanyLogo name={c.name} logoUrl={c.logoUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="text-muted-foreground truncate text-sm">
                    {c.city} · {c.carCount} car{c.carCount === 1 ? "" : "s"}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <CompanyStatusBadge status={c.status} />
                    {c.featured ? <Badge tone="primary">Featured</Badge> : null}
                  </div>
                </div>
                <div className="hidden shrink-0 sm:block">
                  <Rating avg={c.ratingAvg} count={c.ratingCount} />
                </div>
                <ChevronRight className="text-muted-foreground size-4 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No companies found">
          {q || status ? "Try a different search." : "Add the first rental company."}
        </EmptyState>
      )}
    </>
  );
}
