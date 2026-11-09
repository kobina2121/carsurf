import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminCarList } from "@/components/admin/car-list";
import { CompanyForm } from "@/components/admin/company-form";
import { DeleteButton } from "@/components/admin/form-kit";
import { AdminPageHeader, CompanyStatusBadge, DangerZone, Notice } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { deleteCompany } from "@/lib/actions/companies";
import { getCompany, listCars, listCompanyReviews } from "@/lib/data/admin";
import { setReviewHidden } from "@/lib/actions/reviews";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";
import { Eye, EyeOff, Star } from "lucide-react";

export const metadata: Metadata = { title: "Edit company" };

export default function EditCompanyPage({
  params,
  searchParams,
}: PageProps<"/admin/companies/[id]">) {
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <EditCompany params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditCompany({ params, searchParams }: PageProps<"/admin/companies/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const company = await getCompany(id);
  if (!company) notFound();
  const [cars, reviews] = await Promise.all([listCars({ companyId: id }), listCompanyReviews(id)]);

  return (
    <>
      <AdminPageHeader
        title={company.name}
        description={
          <span className="flex items-center gap-2">
            <CompanyStatusBadge status={company.status} />
            {company.city} · {company.bookingCount} booking{company.bookingCount === 1 ? "" : "s"}
          </span>
        }
        back={{ href: "/admin/companies", label: "Companies" }}
      />
      {query.saved ? <Notice>Company saved.</Notice> : null}
      {query.approved ? (
        <Notice>
          Application approved. The company is inactive: add a logo and cars, then set it to active.
        </Notice>
      ) : null}
      {query.carDeleted ? <Notice>Car deleted.</Notice> : null}

      <CompanyForm key={JSON.stringify(company)} company={company} />

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Cars ({cars.length})</h2>
          <ButtonLink href={`/admin/cars/new?companyId=${company.id}`} size="sm">
            <Plus className="size-4" aria-hidden />
            Add car
          </ButtonLink>
        </div>
        <AdminCarList cars={cars} showCompany={false} empty="This company has no cars yet." />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Reviews ({reviews.length})</h2>
        {reviews.length ? (
          <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
            {reviews.map((r) => (
              <li key={r.id} className="flex items-start gap-3 p-4">
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex" aria-label={`${r.rating} out of 5 stars`} role="img">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={
                            i < r.rating ? "fill-accent text-accent size-4" : "text-border size-4"
                          }
                          aria-hidden
                        />
                      ))}
                    </span>
                    <span className="text-muted-foreground">{r.author}</span>
                    {r.hidden ? <Badge tone="warning">Hidden</Badge> : null}
                  </div>
                  {r.comment ? <p className="mt-1">{r.comment}</p> : null}
                </div>
                <form action={setReviewHidden.bind(null, r.id, !r.hidden)}>
                  <Button type="submit" variant="ghost" size="sm">
                    {r.hidden ? (
                      <Eye className="size-4" aria-hidden />
                    ) : (
                      <EyeOff className="size-4" aria-hidden />
                    )}
                    {r.hidden ? "Show" : "Hide"}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">No reviews yet.</p>
        )}
        <p className="text-muted-foreground text-xs">
          Hidden reviews don&apos;t appear on the company page and don&apos;t count toward its
          rating.
        </p>
      </section>

      <DangerZone>
        <p className="text-muted-foreground text-sm">
          Deleting removes the company and all its cars permanently. Companies with bookings
          can&apos;t be deleted; set them to inactive instead.
        </p>
        <DeleteButton
          action={deleteCompany.bind(null, company.id)}
          label="Delete company"
          confirmText={`Delete ${company.name} and its ${cars.length} car(s)? This can't be undone.`}
        />
      </DangerZone>
    </>
  );
}
