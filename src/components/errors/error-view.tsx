import type { ReactNode } from "react";

/** Shared layout for 404 and error screens. */
export function ErrorView({
  code,
  title,
  children,
  actions,
}: {
  code: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={72} height={72} className="size-18 opacity-90" />
      </div>
      <p className="text-primary text-sm font-semibold tracking-[0.2em] uppercase">{code}</p>
      <h1 className="font-brand text-2xl font-bold tracking-tight">{title}</h1>
      <div className="text-muted-foreground">{children}</div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div>
    </div>
  );
}
