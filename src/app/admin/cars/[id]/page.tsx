import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarForm } from "@/components/admin/car-form";
import { DeleteButton } from "@/components/admin/form-kit";
import { AdminPageHeader, DangerZone, Notice } from "@/components/admin/ui";
import { Badge, Skeleton } from "@/components/ui/misc";
import { deleteCar } from "@/lib/actions/cars";
import { companyOptions, getCar } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Edit car" };

export default function EditCarPage({ params, searchParams }: PageProps<"/admin/cars/[id]">) {
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <EditCar params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditCar({ params, searchParams }: PageProps<"/admin/cars/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const [car, companies] = await Promise.all([getCar(id), companyOptions()]);
  if (!car) notFound();
  const company = companies.find((c) => c.id === car.companyId);
  const title = `${car.make} ${car.model} ${car.year}`;

  return (
    <>
      <AdminPageHeader
        title={title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {car.isAvailable ? (
              <Badge tone="success">Available</Badge>
            ) : (
              <Badge tone="warning">Unavailable</Badge>
            )}
            {company ? (
              <Link
                href={`/admin/companies/${company.id}`}
                className="hover:text-foreground underline-offset-2 hover:underline"
              >
                {company.name}
              </Link>
            ) : null}
          </span>
        }
        back={
          company
            ? { href: `/admin/companies/${company.id}`, label: company.name }
            : { href: "/admin/cars", label: "Cars" }
        }
      />
      {query.saved ? <Notice>Car saved.</Notice> : null}

      <CarForm key={JSON.stringify(car)} car={car} companies={companies} />

      <DangerZone>
        <p className="text-muted-foreground text-sm">
          Deleting removes the car and its photos permanently. Cars with upcoming bookings
          can&apos;t be deleted; mark them unavailable to stop new bookings. Past bookings keep
          their details.
        </p>
        <DeleteButton
          action={deleteCar.bind(null, car.id)}
          label="Delete car"
          confirmText={`Delete ${title}? This can't be undone.`}
        />
      </DangerZone>
    </>
  );
}
