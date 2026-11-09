import {
  CalendarCheck,
  Car,
  Check,
  HandCoins,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  WifiOff,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Small mock-UI illustrations for the intro slides, drawn with the app's own styles.

function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-[18rem] place-items-center">
      {/* Soft circle with a road running through it, clipped to the circle. */}
      <div className="from-primary/15 to-primary/5 absolute inset-[6%] overflow-hidden rounded-full bg-gradient-to-br">
        <svg aria-hidden viewBox="0 0 200 200" className="text-primary/15 size-full" fill="none">
          <path d="M-10 190 C50 130 110 100 210 88" stroke="currentColor" strokeWidth="14" />
          <path
            d="M14 214 C70 156 124 128 214 116"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="9 9"
          />
        </svg>
      </div>
      <div className="relative w-[78%]">{children}</div>
    </div>
  );
}

function Chip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "bg-surface shadow-card border-border absolute flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold",
        className,
      )}
    >
      {children}
    </div>
  );
}

const card = "bg-surface border-border rounded-2xl border shadow-xl shadow-[#0b1c3d]/10";

export function FindArt() {
  const rows = [
    { initials: "HD", name: "Harbor Drive", rating: "4.8" },
    { initials: "GG", name: "Golden Gate", rating: "4.6" },
    { initials: "SS", name: "Sunset Strip", rating: "4.5" },
  ];
  return (
    <Stage>
      <div className={cn(card, "flex flex-col gap-2.5 p-3.5")}>
        <div className="bg-surface-muted flex items-center gap-2 rounded-xl px-3 py-2 text-xs">
          <MapPin className="text-primary size-3.5" aria-hidden />
          <span className="font-medium">San Diego</span>
          <Search className="text-muted-foreground ml-auto size-3.5" aria-hidden />
        </div>
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-2.5">
            <div className="bg-primary-soft text-primary grid size-8 place-items-center rounded-lg text-[10px] font-bold">
              {r.initials}
            </div>
            <div className="flex-1">
              <div className="text-xs font-semibold">{r.name}</div>
              <div className="bg-surface-muted mt-1 h-1.5 w-16 rounded-full" />
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold">
              <Star className="fill-accent text-accent size-3" aria-hidden />
              {r.rating}
            </span>
          </div>
        ))}
      </div>
      <Chip className="-top-4 -right-3">
        <ShieldCheck className="text-primary size-3.5" aria-hidden />
        Trusted locals
      </Chip>
    </Stage>
  );
}

export function CompareArt() {
  return (
    <Stage>
      <div className="flex flex-col gap-3">
        {[
          { name: "Toyota RAV4", price: "$68", tone: "from-[#1f6ff0] to-[#0848b8]" },
          { name: "Mazda MX-5", price: "$79", tone: "from-[#0b2a6b] to-[#0b1c3d]" },
        ].map((c, i) => (
          <div key={c.name} className={cn(card, "flex items-center gap-3 p-2.5", i && "ml-3")}>
            <div
              className={cn(
                "grid h-11 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white",
                c.tone,
              )}
            >
              <Car className="size-6" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">{c.name}</div>
              <div className="text-muted-foreground truncate text-[10px]">Auto · 5 seats</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold">{c.price}</div>
              <div className="text-muted-foreground text-[9px]">per day</div>
            </div>
          </div>
        ))}
      </div>
      <Chip className="-bottom-5 left-2">
        <span className="bg-success size-2 rounded-full" />
        Available your dates
      </Chip>
    </Stage>
  );
}

export function BookArt() {
  const days = Array.from({ length: 21 }, (_, i) => i + 8);
  return (
    <Stage>
      <div className={cn(card, "p-3.5")}>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span>November</span>
          <CalendarCheck className="text-primary size-4" aria-hidden />
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
          {days.map((d) => {
            const inRange = d >= 15 && d <= 18;
            const edge = d === 15 || d === 18;
            const booked = d === 11 || d === 12;
            return (
              <div
                key={d}
                className={cn(
                  "grid aspect-square place-items-center rounded-md",
                  inRange && "bg-primary-soft text-primary font-semibold",
                  edge && "bg-primary text-white",
                  booked && "text-muted-foreground line-through",
                )}
              >
                {d}
              </div>
            );
          })}
        </div>
        <div className="border-border mt-3 flex items-center justify-between border-t pt-2.5 text-xs">
          <span className="text-muted-foreground">$42 × 3 days</span>
          <span className="font-bold">$126</span>
        </div>
      </div>
      <Chip className="-top-4 -right-2">
        <Check className="text-success size-3.5" aria-hidden />3 taps
      </Chip>
    </Stage>
  );
}

export function PayArt() {
  return (
    <Stage>
      <div className={cn(card, "overflow-hidden")}>
        <div className="bg-[linear-gradient(135deg,#0b1c3d,#0a5bd9)] p-3.5 text-white">
          <div className="text-[10px] tracking-widest text-white/70 uppercase">Booking</div>
          <div className="font-brand text-lg font-bold">CS-7KQ2</div>
        </div>
        <div className="flex flex-col gap-2 p-3.5 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pickup</span>
            <span className="font-semibold">Sun, Nov 15</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold">$126</span>
          </div>
          <div className="bg-success-soft text-success mt-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-semibold">
            <HandCoins className="size-3.5" aria-hidden />
            Pay at pickup
          </div>
        </div>
      </div>
      <Chip className="right-0 -bottom-5">
        <WifiOff className="text-primary size-3.5" aria-hidden />
        Works offline
      </Chip>
    </Stage>
  );
}
