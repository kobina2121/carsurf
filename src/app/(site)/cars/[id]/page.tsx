import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarFront, ChevronRight, Cog, MapPin, Users } from "lucide-react";
import { AvailabilityCalendar } from "@/components/catalog/availability-calendar";
import { BookingPanel } from "@/components/catalog/booking-panel";
import { CompanyLogo, Rating } from "@/components/catalog/cards";
import { carTypeLabel, transmissionLabel } from "@/components/catalog/labels";
import { PhotoGallery } from "@/components/catalog/photo-gallery";
import { Card, Container, Skeleton } from "@/components/ui/misc";
import { getCurrentUser } from "@/lib/auth/session";
import { getCarDetails } from "@/lib/data/catalog";
import { parseDateRange } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/cars/[id]">): Promise<Metadata> {
  const { id } = await params;
  const car = await getCarDetails(id);
  if (!car) return { title: "Car not found" };
  const name = `${car.make} ${car.model} ${car.year}`;
  return {
    title: `${name} · ${car.company.name}`,
    description: `Rent a ${name} from ${car.company.name} in ${car.company.city} for ${formatMoney(car.pricePerDayCents)} a day.`,
    openGraph: car.photos[0] ? { images: [car.photos[0]] } : undefined,
  };
}

export default function CarPage({ params, searchParams }: PageProps<"/cars/[id]">) {
  return (
    <Container className="pt-4 sm:pt-8">
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <CarDetails params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function CarDetails({ params, searchParams }: PageProps<"/cars/[id]">) {
  const { id } = await params;
  const car = await getCarDetails(id);
  if (!car) notFound();
  const query = await searchParams;
  const range = parseDateRange(query.pickup, query.return);
  const user = await getCurrentUser();
  const title = `${car.make} ${car.model}`;

  return (
    <div className="flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-1 text-sm"
      >
        <Link href="/cars" className="hover:text-foreground">
          Cars
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link href={`/companies/${car.company.slug}`} className="hover:text-foreground truncate">
          {car.company.name}
        </Link>
      </nav>

      <PhotoGallery photos={car.photos} alt={`${title} ${car.year}`} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {title} <span className="text-muted-foreground font-normal">{car.year}</span>
            </h1>
            <p className="text-muted-foreground flex items-center gap-1">
              <MapPin className="size-4" aria-hidden />
              {car.company.city} · {car.company.name}
            </p>
          </div>

          <ul className="grid grid-cols-3 gap-3">
            {[
              { icon: CarFront, label: "Type", value: carTypeLabel(car.type) },
              { icon: Cog, label: "Transmission", value: transmissionLabel(car.transmission) },
              { icon: Users, label: "Seats", value: String(car.seats) },
            ].map(({ icon: Icon, label, value }) => (
              <li
                key={label}
                className="border-border bg-surface flex flex-col gap-1 rounded-2xl border p-3"
              >
                <Icon className="text-primary size-5" aria-hidden />
                <span className="text-muted-foreground text-xs">{label}</span>
                <span className="font-medium">{value}</span>
              </li>
            ))}
          </ul>

          {car.description ? (
            <section className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">About this car</h2>
              <p className="text-muted-foreground whitespace-pre-line">{car.description}</p>
            </section>
          ) : null}

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Availability</h2>
            <Card className="p-4 sm:max-w-md">
              <AvailabilityCalendar bookedRanges={car.bookedRanges} />
            </Card>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Rental company</h2>
            <Link href={`/companies/${car.company.slug}`} className="group">
              <Card className="flex items-center gap-3 p-4 transition-shadow group-hover:shadow-md">
                <CompanyLogo name={car.company.name} logoUrl={car.company.logoUrl} />
                <div className="min-w-0 flex-1">
                  <p className="group-hover:text-primary font-semibold">{car.company.name}</p>
                  <p className="text-muted-foreground truncate text-sm">{car.company.address}</p>
                  <Rating avg={car.company.ratingAvg} count={car.company.ratingCount} />
                </div>
                <ChevronRight className="text-muted-foreground size-5" aria-hidden />
              </Card>
            </Link>
          </section>
        </div>

        <aside id="book" className="scroll-mt-24 lg:sticky lg:top-24">
          <Card className="p-5">
            <BookingPanel
              carId={car.id}
              loggedIn={!!user}
              pricePerDayCents={car.pricePerDayCents}
              bookedRanges={car.bookedRanges}
              defaultPickup={range ? String(query.pickup) : undefined}
              defaultReturn={range ? String(query.return) : undefined}
              available={car.isAvailable}
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}
