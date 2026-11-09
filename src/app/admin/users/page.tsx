import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, Search, Users } from "lucide-react";
import { AdminPageHeader, FilterBar } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Badge, EmptyState, Skeleton } from "@/components/ui/misc";
import { listUsers } from "@/lib/data/admin";
import { cn, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Renters" };

const TABS = [
  { id: "", label: "Renters" },
  { id: "disabled", label: "Disabled" },
  { id: "admins", label: "Admins" },
];

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Renters" description="People with a CarSurf account." />
      <Suspense fallback={<Skeleton className="h-80" />}>
        <UsersList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

async function UsersList({ searchParams }: Pick<PageProps<"/admin/users">, "searchParams">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const show = typeof sp.show === "string" ? sp.show : "";
  const users = await listUsers({ q, show });

  return (
    <>
      <nav aria-label="Filter" className="flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <Link
            key={t.id || "all"}
            href={t.id ? `/admin/users?show=${t.id}` : "/admin/users"}
            aria-current={show === t.id ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              show === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <FilterBar>
        <Input name="q" defaultValue={q} placeholder="Search name or email" aria-label="Search" />
        {show ? <input type="hidden" name="show" value={show} /> : null}
        <Button type="submit" variant="outline">
          <Search className="size-4" aria-hidden />
          Search
        </Button>
      </FilterBar>
      <p className="text-muted-foreground text-sm">
        {users.length} account{users.length === 1 ? "" : "s"}
      </p>
      {users.length ? (
        <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
          {users.map((u) => (
            <li key={u.id}>
              <Link
                href={`/admin/users/${u.id}`}
                className="hover:bg-surface-muted flex items-center gap-3 p-4 transition-colors"
              >
                <span className="bg-primary-soft text-primary grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold">
                  {initials(u.name) || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{u.name}</p>
                    {u.role === "admin" ? <Badge tone="primary">Admin</Badge> : null}
                    {u.banned ? <Badge tone="danger">Disabled</Badge> : null}
                  </div>
                  <p className="text-muted-foreground truncate text-sm">{u.email}</p>
                  <p className="text-muted-foreground text-xs">
                    {u.bookings} booking{u.bookings === 1 ? "" : "s"}
                    {u.upcoming ? ` · ${u.upcoming} upcoming` : ""} · joined{" "}
                    {day.format(new Date(u.createdAt))}
                  </p>
                </div>
                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Users className="size-8" aria-hidden />} title="No accounts found">
          Try a different search.
        </EmptyState>
      )}
    </>
  );
}
