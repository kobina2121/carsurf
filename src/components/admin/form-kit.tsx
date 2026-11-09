"use client";

import { useActionState, useTransition, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError, Label } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/types";
import { cn } from "@/lib/utils";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

/**
 * Runs a Server Action without React's automatic form reset, so the admin's input
 * (and uploaded images) stay put when validation fails.
 */
export function useAdminForm(action: Action) {
  const [state, formAction, pending] = useActionState(action, {});
  const [, startTransition] = useTransition();
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  };
  return { state, pending, onSubmit };
}

export function AdminField({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-danger text-xs">
          {error}
        </p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
      ) : null}
    </div>
  );
}

export function Checkbox({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="border-border bg-surface flex cursor-pointer items-start gap-3 rounded-xl border p-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="accent-primary mt-0.5 size-4"
      />
      <span className="flex flex-col">
        <span className="text-sm font-medium">{label}</span>
        {description ? <span className="text-muted-foreground text-xs">{description}</span> : null}
      </span>
    </label>
  );
}

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border bg-surface shadow-card grid gap-5 rounded-2xl border p-4 sm:p-6 lg:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function FormFooter({
  state,
  pending,
  submitLabel,
  children,
}: {
  state: FormState;
  pending: boolean;
  submitLabel: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-background/95 sticky bottom-0 -mx-4 flex flex-col gap-3 border-t border-transparent px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
      <FormError message={state.error} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        {children}
        <Button type="submit" disabled={pending} className="min-w-32">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </div>
  );
}

/** A delete button that asks for confirmation and shows why a delete was refused. */
export function DeleteButton({
  action,
  confirmText,
  label,
}: {
  action: (prev: FormState) => Promise<FormState>;
  confirmText: string;
  label: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
      className="flex flex-col gap-2"
    >
      <FormError message={state.error} />
      <Button type="submit" variant="danger" size="sm" disabled={pending} className="w-fit">
        {pending ? "Deleting…" : label}
      </Button>
    </form>
  );
}
