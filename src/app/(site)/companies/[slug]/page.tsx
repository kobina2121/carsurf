import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Globe, Mail, MapPin, Phone, Star } from "lucide-react";
import { CompanyLogo, Rating } from "@/components/catalog/cards";
import { CarFiltersPanel } from "@/components/catalog/car-filters";
import { CarResults, CarResultsSkeleton } from "@/components/catalog/car-results";
import { Card, Container, Skeleton } from "@/components/ui/misc";
import { getCities, getCompanyBySlug } from "@/lib/data/catalog";
import { formatDate } from "@/lib/dates";
import { parseCarFilters } from "@/lib/search-params";

export async function generateMetadata({
  params,
}: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) return { title: "Company not found" };
  return {
    title: `${company.name} · Car rental in ${company.city}`,
    description:
      company.description || `Rent a car from ${company.name} in ${company.city} on CarSurf.`,
  };
}

export default function CompanyPage({ params, searchParams }: PageProps<"/companies/[slug]">) {
  return (
    <Container className="pt-6 sm:pt-10">
      <Suspense fallback={<Skeleton className="h-[36rem]" />}>
        <Company params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Company({ params, searchParams }: PageProps<"/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();
  const filters = parseCarFilters(await searchParams);
  const cities = await getCities();
  const basePath = `/companies/${company.slug}`;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <CompanyLogo name={company.name} logoUrl={company.logoUrl} className="size-20 text-2xl" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{company.name}</h1>
          <p className="text-muted-foreground flex items-center gap-1">
            <MapPin className="size-4" aria-hidden />
            {company.city}
          </p>
          <Rating avg={company.ratingAvg} count={company.ratingCount} />
          {company.description ? (
            <p className="text-muted-foreground mt-1 max-w-2xl">{company.description}</p>
          ) : null}
        </div>
        <Card className="flex flex-col gap-2 p-4 text-sm sm:w-72">
          <p className="flex items-start gap-2">
            <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              {company.address}
              <span className="text-muted-foreground block text-xs">Pickup and return here</span>
            </span>
          </p>
          {company.phone ? (
            <a href={`tel:${company.phone}`} className="flex items-center gap-2 hover:underline">
              <Phone className="text-muted-foreground size-4" aria-hidden />
              {company.phone}
            </a>
          ) : null}
          {company.email ? (
            <a href={`mailto:${company.email}`} className="flex items-center gap-2 hover:underline">
              <Mail className="text-muted-foreground size-4" aria-hidden />
              {company.email}
            </a>
          ) : null}
          {company.website ? (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-2 hover:underline"
            >
              <Globe className="text-muted-foreground size-4" aria-hidden />
              Website
            </a>
          ) : null}
        </Card>
      </header>

      <section className="flex flex-col gap-4" aria-labelledby="cars-heading">
        <h2 id="cars-heading" className="text-xl font-semibold tracking-tight">
          Cars from {company.name}
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
          <CarFiltersPanel
            filters={filters}
            action={basePath}
            cities={cities}
            showLocation={false}
          />
          <Suspense fallback={<CarResultsSkeleton />}>
            <CarResults filters={filters} basePath={basePath} companyId={company.id} />
          </Suspense>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="text-xl font-semibold tracking-tight">
          Reviews {company.ratingCount ? `(${company.ratingCount})` : ""}
        </h2>
        {company.reviews.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {company.reviews.map((review) => (
              <li key={review.id}>
                <Card className="flex h-full flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex"
                      role="img"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={
                            i < review.rating
                              ? "fill-accent text-accent size-4"
                              : "text-border size-4"
                          }
                          aria-hidden
                        />
                      ))}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {review.author} · {formatDate(review.date.slice(0, 10))}
                    </span>
                  </div>
                  {review.comment ? <p className="text-sm">{review.comment}</p> : null}
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            No reviews yet. Renters can review {company.name} after a completed rental.
          </p>
        )}
      </section>
    </div>
  );
}
