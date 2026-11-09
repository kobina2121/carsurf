import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { ApplicationReview } from "@/components/admin/application-review";
import { AdminPageHeader, ApplicationStatusBadge } from "@/components/admin/ui";
import { Card, Skeleton } from "@/components/ui/misc";
import { getApplication } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Application" };

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function ApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}

async function Details({ params }: Pick<PageProps<"/admin/applications/[id]">, "params">) {
  const { id } = await params;
  const a = await getApplication(id);
  if (!a) notFound();

  return (
    <>
      <AdminPageHeader
        title={a.companyName}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <ApplicationStatusBadge status={a.status} />
            Applied {when.format(new Date(a.createdAt))}
          </span>
        }
        back={{ href: "/admin/applications", label: "Applications" }}
      />

      {a.status === "pending" ? (
        <Card className="p-4 sm:p-5">
          <ApplicationReview id={a.id} />
        </Card>
      ) : (
        <Card className="text-muted-foreground p-4 text-sm sm:p-5">
          {a.status === "approved" ? (
            <>
              Approved {a.reviewedAt ? when.format(new Date(a.reviewedAt)) : ""}.{" "}
              {a.companyId ? (
                <Link href={`/admin/companies/${a.companyId}`} className="text-primary font-medium">
                  Open the company →
                </Link>
              ) : null}
            </>
          ) : (
            <>
              Rejected {a.reviewedAt ? when.format(new Date(a.reviewedAt)) : ""}.
              {a.adminNote ? ` Note: ${a.adminNote}` : ""}
            </>
          )}
        </Card>
      )}

      <Card className="flex flex-col gap-4 p-4 sm:p-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-xs">Contact</dt>
            <dd className="font-medium">{a.contactName}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Fleet size</dt>
            <dd className="font-medium">
              {a.fleetSize} car{a.fleetSize === 1 ? "" : "s"}
            </dd>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <a href={`mailto:${a.email}`} className="text-primary flex items-center gap-2">
              <Mail className="size-4" aria-hidden />
              {a.email}
            </a>
            <a href={`tel:${a.phone}`} className="text-primary flex items-center gap-2">
              <Phone className="size-4" aria-hidden />
              {a.phone}
            </a>
            {a.website ? (
              <a
                href={a.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-primary flex items-center gap-2"
              >
                <Globe className="size-4" aria-hidden />
                {a.website}
              </a>
            ) : null}
            <p className="flex items-center gap-2">
              <MapPin className="text-muted-foreground size-4" aria-hidden />
              {a.address}, {a.city}
            </p>
          </div>
        </dl>
        {a.description ? (
          <div className="text-sm">
            <p className="text-muted-foreground text-xs">About</p>
            <p className="whitespace-pre-line">{a.description}</p>
          </div>
        ) : null}
      </Card>
    </>
  );
}
