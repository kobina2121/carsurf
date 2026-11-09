import Link from "next/link";
import { cn } from "@/lib/utils";

export const TAGLINE = "Rent Cars. Explore More.";

/** CarSurf logo: blue "C" road mark + "Car" (navy) "Surf" (blue) wordmark. */
export function Logo({
  href = "/",
  className,
  tagline = false,
  inverted = false,
}: {
  href?: string;
  className?: string;
  tagline?: boolean;
  /** For dark backgrounds: "Car" turns white. */
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2", className)}
      aria-label="CarSurf home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={36} height={36} className="size-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-logo text-xl font-bold tracking-tight">
          <span className={inverted ? "text-white" : "text-foreground"}>Car</span>
          <span className="text-primary">Surf</span>
        </span>
        {tagline ? (
          <span
            className={cn(
              "mt-1 text-[0.65rem] tracking-[0.18em] uppercase",
              inverted ? "text-white/70" : "text-muted-foreground",
            )}
          >
            {TAGLINE}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
