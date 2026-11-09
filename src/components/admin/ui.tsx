import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/misc";
import type { CompanyStatus } from "@/lib/constants";

export function AdminPageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {back ? (
        <Link
          href={back.href}
          className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-brand text-2xl font-bold tracking-tight">{title}</h1>
          {description ? <div className="text-muted-foreground">{description}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="bg-success-soft text-success flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm"
    >
      <CheckCircle2 className="size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

export function CompanyStatusBadge({ status }: { status: CompanyStatus }) {
  return status === "active" ? (
    <Badge tone="success">Active</Badge>
  ) : (
    <Badge tone="neutral">Inactive</Badge>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <form
      className="border-border bg-surface flex flex-col gap-2 rounded-2xl border p-3 sm:flex-row sm:items-center"
      role="search"
    >
      {children}
    </form>
  );
}

export function DangerZone({ children }: { children: ReactNode }) {
  return (
    <section className="border-danger/30 flex flex-col gap-2 rounded-2xl border p-4 sm:p-6">
      <h2 className="text-danger font-semibold">Danger zone</h2>
      {children}
    </section>
  );
}

export function ApplicationStatusBadge({ status }: { status: string }) {
  if (status === "approved") return <Badge tone="success">Approved</Badge>;
  if (status === "rejected") return <Badge tone="danger">Rejected</Badge>;
  return <Badge tone="warning">Pending review</Badge>;
}
