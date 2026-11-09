"use client";

import { Input, Select, Textarea } from "@/components/ui/form";
import { carTypeLabel } from "@/components/catalog/labels";
import { saveCar } from "@/lib/actions/cars";
import { CAR_TYPES, type CompanyStatus } from "@/lib/constants";
import type { AdminCar } from "@/lib/data/admin";
import { AdminField, Checkbox, FormFooter, FormSection, useAdminForm } from "./form-kit";
import { ImageUploader } from "./image-uploader";

export function CarForm({
  car,
  companies,
  defaultCompanyId,
}: {
  car?: AdminCar;
  companies: { id: string; name: string; status: CompanyStatus }[];
  defaultCompanyId?: string;
}) {
  const { state, pending, onSubmit } = useAdminForm(saveCar);
  const e = state.fieldErrors ?? {};
  const err = (name: string) =>
    e[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {car ? <input type="hidden" name="id" value={car.id} /> : null}

      <FormSection title="Car">
        <AdminField
          label="Company"
          htmlFor="companyId"
          error={e.companyId}
          className="sm:col-span-2"
        >
          <Select
            id="companyId"
            name="companyId"
            defaultValue={car?.companyId ?? defaultCompanyId ?? ""}
            {...err("companyId")}
          >
            <option value="" disabled>
              Choose a company
            </option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.status === "inactive" ? " (inactive)" : ""}
              </option>
            ))}
          </Select>
        </AdminField>
        <AdminField label="Make" htmlFor="make" error={e.make}>
          <Input
            id="make"
            name="make"
            placeholder="Toyota"
            defaultValue={car?.make}
            {...err("make")}
          />
        </AdminField>
        <AdminField label="Model" htmlFor="model" error={e.model}>
          <Input
            id="model"
            name="model"
            placeholder="Corolla"
            defaultValue={car?.model}
            {...err("model")}
          />
        </AdminField>
        <AdminField label="Year" htmlFor="year" error={e.year}>
          <Input
            id="year"
            name="year"
            type="number"
            inputMode="numeric"
            min={1990}
            defaultValue={car?.year ?? new Date().getFullYear()}
            {...err("year")}
          />
        </AdminField>
        <AdminField label="Type" htmlFor="type" error={e.type}>
          <Select id="type" name="type" defaultValue={car?.type ?? ""} {...err("type")}>
            <option value="" disabled>
              Choose a type
            </option>
            {CAR_TYPES.map((t) => (
              <option key={t} value={t}>
                {carTypeLabel(t)}
              </option>
            ))}
          </Select>
        </AdminField>
        <AdminField label="Transmission" htmlFor="transmission" error={e.transmission}>
          <Select
            id="transmission"
            name="transmission"
            defaultValue={car?.transmission ?? "automatic"}
            {...err("transmission")}
          >
            <option value="automatic">Automatic</option>
            <option value="manual">Manual</option>
          </Select>
        </AdminField>
        <AdminField label="Seats" htmlFor="seats" error={e.seats}>
          <Input
            id="seats"
            name="seats"
            type="number"
            inputMode="numeric"
            min={1}
            max={20}
            defaultValue={car?.seats ?? 5}
            {...err("seats")}
          />
        </AdminField>
        <AdminField label="Price per day (USD)" htmlFor="pricePerDay" error={e.pricePerDay}>
          <Input
            id="pricePerDay"
            name="pricePerDay"
            type="number"
            inputMode="decimal"
            min={1}
            step="0.01"
            placeholder="45"
            defaultValue={car ? car.pricePerDayCents / 100 : undefined}
            {...err("pricePerDay")}
          />
        </AdminField>
        <AdminField
          label="Description"
          htmlFor="description"
          error={e.description}
          className="sm:col-span-2"
        >
          <Textarea
            id="description"
            name="description"
            defaultValue={car?.description}
            maxLength={2000}
            placeholder="Features, fuel policy, anything renters should know."
          />
        </AdminField>
      </FormSection>

      <FormSection title="Photos" description="The first photo is the cover.">
        <div className="sm:col-span-2">
          <ImageUploader
            name="photos"
            folder="cars"
            label="Car photos"
            initial={car?.photos ?? []}
            max={12}
            hint="Up to 12 photos. JPG, PNG, WebP or AVIF, up to 4 MB each."
            error={e.photos}
          />
        </div>
      </FormSection>

      <FormSection title="Availability">
        <Checkbox
          name="isAvailable"
          label="Available for booking"
          description="Turn off to stop new bookings (existing bookings stay)."
          defaultChecked={car?.isAvailable ?? true}
        />
        <Checkbox
          name="featured"
          label="Featured"
          description="Shown in Popular cars on the home page."
          defaultChecked={car?.featured}
        />
      </FormSection>

      <FormFooter state={state} pending={pending} submitLabel={car ? "Save changes" : "Add car"} />
    </form>
  );
}
