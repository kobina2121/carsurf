import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, ClipboardList } from "lucide-react";
import { AdminPageHeader, ApplicationStatusBadge, Notice } from "@/components/admin/ui";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { listApplications } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Applications" };

const TABS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export default function AdminApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        title="Applications"
        description="Rental companies that applied through “List your company”."
      />
      <Suspense fallback={<Skeleton className="h-80" />}>
        <Applications searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

async function Applications({
  searchParams,
}: Pick<PageProps<"/admin/applications">, "searchParams">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "pending";
  const { applications, counts } = await listApplications(status);

  return (
    <>
      {sp.rejected ? <Notice>Application rejected.</Notice> : null}
      <nav aria-label="Status" className="flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin/applications?status=${t.id}`}
            aria-current={status === t.id ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              status === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label} ({counts[t.id] ?? 0})
          </Link>
        ))}
      </nav>
      {applications.length ? (
        <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
          {applications.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/applications/${a.id}`}
                className="hover:bg-surface-muted flex items-center gap-3 p-4 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{a.companyName}</p>
                    <ApplicationStatusBadge status={a.status} />
                  </div>
                  <p className="text-muted-foreground truncate text-sm">
                    {a.city} · {a.fleetSize} car{a.fleetSize === 1 ? "" : "s"} · {a.contactName}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Applied {day.format(new Date(a.createdAt))}
                  </p>
                </div>
                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<ClipboardList className="size-8" aria-hidden />} title="Nothing here">
          {status === "pending" ? "No applications waiting for review." : "No applications yet."}
        </EmptyState>
      )}
    </>
  );
}
