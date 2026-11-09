"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookArt, CompareArt, FindArt, PayArt } from "./slide-art";

const SLIDES = [
  {
    art: FindArt,
    title: "Trusted local rentals, one app",
    text: "Browse car rental companies near you, with ratings from real renters.",
  },
  {
    art: CompareArt,
    title: "Compare cars and prices",
    text: "Filter by dates, price, type and seats. See only the cars that are free when you need them.",
  },
  {
    art: BookArt,
    title: "Book in a few taps",
    text: "Pick your dates, see the total straight away and confirm. No paperwork.",
  },
  {
    art: PayArt,
    title: "Pay at pickup",
    text: "No card needed to book. Your booking is on your phone, even without signal.",
  },
];

/**
 * Swipeable intro slides (native scroll-snap). Used by the first-launch overlay and the
 * /welcome page. `onDone` runs for Skip and Get started; links close it too.
 */
export function IntroSlides({
  onDone,
  fullScreen = false,
}: {
  onDone?: () => void;
  fullScreen?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  function goTo(i: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        fullScreen
          ? "h-full pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)]"
          : "min-h-[38rem]",
      )}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(Math.min(index + 1, SLIDES.length - 1));
        if (e.key === "ArrowLeft") goTo(Math.max(index - 1, 0));
      }}
    >
      <div className="flex h-11 items-center justify-end px-5">
        {!last ? (
          <button
            type="button"
            onClick={onDone ?? (() => goTo(SLIDES.length - 1))}
            className="text-muted-foreground hover:text-foreground rounded-full px-3 py-1.5 text-sm font-medium"
          >
            Skip
          </button>
        ) : null}
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        // Focusable so keyboard users can move between slides with the arrow keys.
        tabIndex={0}
        className="focus-visible:outline-primary flex flex-1 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
        aria-roledescription="carousel"
        aria-label="How CarSurf works"
      >
        {SLIDES.map(({ art: Art, title, text }, i) => (
          <section
            key={title}
            className="flex w-full shrink-0 snap-center flex-col items-center justify-center gap-8 overflow-y-auto px-8 [@media(max-height:560px)]:flex-row [@media(max-height:560px)]:gap-6"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}`}
            aria-hidden={i !== index}
          >
            <div className="w-full max-w-xs [@media(max-height:560px)]:max-w-[11rem]">
              <Art />
            </div>
            <div className="flex max-w-sm flex-col gap-3 text-center [@media(max-height:560px)]:text-left">
              <h2 className="font-brand text-2xl leading-tight font-bold tracking-tight text-balance">
                {title}
              </h2>
              <p className="text-muted-foreground text-balance">{text}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col gap-5 px-6 pt-6">
        <div className="flex justify-center gap-2" role="tablist" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              onClick={() => goTo(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "bg-primary w-6" : "bg-border w-2",
              )}
            />
          ))}
        </div>

        {last ? (
          <div className="flex flex-col gap-2">
            <Button size="lg" onClick={onDone} className="w-full">
              Get started
              <ArrowRight className="size-4" aria-hidden />
            </Button>
            <p className="text-muted-foreground text-center text-sm">
              <Link href="/signup" onClick={onDone} className="text-primary font-medium">
                Create an account
              </Link>{" "}
              or{" "}
              <Link href="/login" onClick={onDone} className="text-primary font-medium">
                log in
              </Link>
            </p>
          </div>
        ) : (
          <Button size="lg" onClick={() => goTo(index + 1)} className="w-full">
            Next
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}
