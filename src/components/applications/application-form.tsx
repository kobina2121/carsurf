"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormError, Input, Textarea } from "@/components/ui/form";
import { AdminField as Field } from "@/components/admin/form-kit";
import { submitApplication } from "@/lib/actions/applications";

export function ApplicationForm() {
  const [state, action, pending] = useActionState(submitApplication, {});
  const e = state.fieldErrors ?? {};
  const err = (name: string) =>
    e[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  if (state.sent) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="bg-success-soft text-success grid size-14 place-items-center rounded-2xl">
          <CheckCircle2 className="size-7" aria-hidden />
        </div>
        <h2 className="font-brand text-xl font-bold">Thanks, we&apos;ve got your application</h2>
        <p className="text-muted-foreground max-w-sm">
          Our team will review it and get back to you by email, usually within two working days.
        </p>
        <ButtonLink href="/" variant="outline" className="mt-2">
          Back to CarSurf
        </ButtonLink>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <FormError message={state.error} />
      </div>
      <Field label="Company name" htmlFor="companyName" error={e.companyName}>
        <Input id="companyName" name="companyName" required {...err("companyName")} />
      </Field>
      <Field label="Your name" htmlFor="contactName" error={e.contactName}>
        <Input id="contactName" name="contactName" autoComplete="name" {...err("contactName")} />
      </Field>
      <Field label="Email" htmlFor="email" error={e.email}>
        <Input id="email" name="email" type="email" autoComplete="email" {...err("email")} />
      </Field>
      <Field label="Phone" htmlFor="phone" error={e.phone}>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" {...err("phone")} />
      </Field>
      <Field label="City" htmlFor="city" error={e.city}>
        <Input id="city" name="city" autoComplete="address-level2" {...err("city")} />
      </Field>
      <Field label="Number of cars" htmlFor="fleetSize" error={e.fleetSize}>
        <Input
          id="fleetSize"
          name="fleetSize"
          type="number"
          inputMode="numeric"
          min={1}
          {...err("fleetSize")}
        />
      </Field>
      <Field label="Street address" htmlFor="address" error={e.address} className="sm:col-span-2">
        <Input id="address" name="address" autoComplete="street-address" {...err("address")} />
      </Field>
      <Field
        label="Website (optional)"
        htmlFor="website"
        error={e.website}
        className="sm:col-span-2"
      >
        <Input id="website" name="website" type="url" placeholder="https://" {...err("website")} />
      </Field>
      <Field
        label="About your company (optional)"
        htmlFor="description"
        error={e.description}
        className="sm:col-span-2"
        hint="What kinds of cars you rent, opening hours, anything renters should know."
      >
        <Textarea id="description" name="description" maxLength={2000} />
      </Field>
      {/* Honeypot, hidden from people and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Fax <input name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {pending ? "Sending…" : "Send application"}
        </Button>
        <p className="text-muted-foreground mt-2 text-xs">
          Free to join. We&apos;ll contact you before anything goes live.
        </p>
      </div>
    </form>
  );
}
