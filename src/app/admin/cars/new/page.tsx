import type { Metadata } from "next";
import { Suspense } from "react";
import { CarForm } from "@/components/admin/car-form";
import { AdminPageHeader } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/misc";
import { companyOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Add car" };

export default function NewCarPage({ searchParams }: PageProps<"/admin/cars/new">) {
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <AdminPageHeader title="Add car" back={{ href: "/admin/cars", label: "Cars" }} />
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <NewCar searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function NewCar({ searchParams }: Pick<PageProps<"/admin/cars/new">, "searchParams">) {
  const { companyId } = await searchParams;
  const companies = await companyOptions();
  return (
    <CarForm
      companies={companies}
      defaultCompanyId={typeof companyId === "string" ? companyId : undefined}
    />
  );
}
