import type { ReactNode } from "react";
import { CalendarCheck, HandCoins, ShieldCheck } from "lucide-react";
import { TAGLINE } from "@/components/layout/logo";

/**
 * Login / sign-up layout. Phones: brand header that the form sheet overlaps, like a
 * native app. Desktop: navy brand panel on the left, form on the right.
 */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="lg:grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
      <BrandPanel title={title} subtitle={subtitle} />
      <div className="relative -mt-8 flex justify-center px-4 pb-10 lg:mt-0 lg:items-center lg:px-10 lg:py-16">
        <div className="bg-surface border-border w-full max-w-md rounded-3xl border p-5 shadow-[0_12px_40px_rgb(11_28_61/0.10)] sm:p-7 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <div className="mb-6 hidden lg:block">
            <h1 className="font-brand text-3xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function BrandPanel({ title, subtitle }: { title: string; subtitle: string }) {
  const perks = [
    { icon: ShieldCheck, text: "Trusted local rental companies" },
    { icon: CalendarCheck, text: "Book in a few taps" },
    { icon: HandCoins, text: "Pay at pickup, no card needed" },
  ];
  return (
    <div className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] px-6 pt-10 pb-16 text-white lg:flex lg:flex-col lg:justify-center lg:px-14 lg:py-16">
      <svg
        aria-hidden
        className="absolute -right-20 -bottom-16 -z-10 h-[140%] opacity-15"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path d="M60 400 C140 300 220 230 400 180" stroke="white" strokeWidth="26" />
        <path
          d="M150 400 C210 320 270 270 400 240"
          stroke="white"
          strokeWidth="6"
          strokeDasharray="22 22"
        />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icon.svg"
        alt=""
        className="mb-5 size-14 rounded-2xl bg-white p-1.5 shadow-lg lg:size-16"
      />
      <h1 className="font-brand text-3xl leading-tight font-bold tracking-tight lg:hidden">
        {title}
      </h1>
      <p className="mt-2 text-white/80 lg:hidden">{subtitle}</p>

      <div className="hidden lg:block">
        <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">{TAGLINE}</p>
        <p className="font-brand mt-3 max-w-md text-4xl leading-tight font-bold tracking-tight">
          Your next car is a few taps away.
        </p>
        <ul className="mt-8 flex flex-col gap-3">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-white/90">
              <span className="grid size-9 place-items-center rounded-xl bg-white/10">
                <Icon className="size-5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
