"use client";

import { Input, Select, Textarea } from "@/components/ui/form";
import { saveCompany } from "@/lib/actions/companies";
import type { AdminCompany } from "@/lib/data/admin";
import { AdminField, Checkbox, FormFooter, FormSection, useAdminForm } from "./form-kit";
import { ImageUploader } from "./image-uploader";

export function CompanyForm({ company }: { company?: AdminCompany }) {
  const { state, pending, onSubmit } = useAdminForm(saveCompany);
  const e = state.fieldErrors ?? {};
  const err = (name: string) =>
    e[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {company ? <input type="hidden" name="id" value={company.id} /> : null}

      <FormSection title="Company" description="Shown to renters on the company page.">
        <AdminField label="Name" htmlFor="name" error={e.name}>
          <Input id="name" name="name" defaultValue={company?.name} required {...err("name")} />
        </AdminField>
        <AdminField
          label="Page address"
          htmlFor="slug"
          error={e.slug}
          hint={
            company
              ? `Public page: /companies/${company.slug}`
              : "Leave empty to create from the name."
          }
        >
          <Input
            id="slug"
            name="slug"
            defaultValue={company?.slug}
            placeholder="harbor-drive-rentals"
            {...err("slug")}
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
            defaultValue={company?.description}
            maxLength={2000}
            {...err("description")}
          />
        </AdminField>
        <div className="sm:col-span-2">
          <ImageUploader
            name="logoUrl"
            folder="companies"
            label="Logo"
            initial={company?.logoUrl ? [company.logoUrl] : []}
            hint="Square image works best. JPG, PNG, WebP or AVIF, up to 4 MB."
            error={e.logoUrl}
          />
        </div>
      </FormSection>

      <FormSection title="Location & contact" description="Pickup and return happen here.">
        <AdminField
          label="Street address"
          htmlFor="address"
          error={e.address}
          className="sm:col-span-2"
        >
          <Input id="address" name="address" defaultValue={company?.address} {...err("address")} />
        </AdminField>
        <AdminField label="City" htmlFor="city" error={e.city}>
          <Input id="city" name="city" defaultValue={company?.city} {...err("city")} />
        </AdminField>
        <AdminField label="Phone" htmlFor="phone" error={e.phone}>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={company?.phone}
            {...err("phone")}
          />
        </AdminField>
        <AdminField label="Email" htmlFor="email" error={e.email}>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={company?.email}
            {...err("email")}
          />
        </AdminField>
        <AdminField label="Website" htmlFor="website" error={e.website}>
          <Input
            id="website"
            name="website"
            type="url"
            placeholder="https://"
            defaultValue={company?.website}
            {...err("website")}
          />
        </AdminField>
      </FormSection>

      <FormSection title="Visibility">
        <AdminField label="Status" htmlFor="status" error={e.status}>
          <Select id="status" name="status" defaultValue={company?.status ?? "active"}>
            <option value="active">Active: visible to renters</option>
            <option value="inactive">Inactive: hidden from renters</option>
          </Select>
        </AdminField>
        <div className="sm:pt-6">
          <Checkbox
            name="featured"
            label="Featured"
            description="Shown first on the home page."
            defaultChecked={company?.featured}
          />
        </div>
      </FormSection>

      <FormFooter
        state={state}
        pending={pending}
        submitLabel={company ? "Save changes" : "Add company"}
      />
    </form>
  );
}
