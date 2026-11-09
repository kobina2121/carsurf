"use client";

import { useEffect, useState } from "react";
import { IntroSlides } from "./intro-slides";

export const ONBOARDED_KEY = "carsurf:onboarded";
export const SPLASH_SEEN_KEY = "carsurf:splash";
const SPLASH_MS = 1600;

/**
 * Inline script for <head>. Runs before first paint and sets html[data-intro]:
 * - "onboarding": first open on a phone or the installed app, landing on the home page
 *   → splash, then the intro slides.
 * - "splash": later launches of the installed app (once per session) → splash only.
 * The overlay below is already in the HTML and CSS shows it, so nothing flashes.
 */
export const introLaunchScript = `(function(){try{
if(location.pathname!=="/")return;
var d=document.documentElement,mm=function(q){return window.matchMedia(q).matches};
var standalone=mm("(display-mode: standalone)")||navigator.standalone===true;
var phone=mm("(max-width: 767px)");
if(!localStorage.getItem("${ONBOARDED_KEY}")&&(standalone||phone)){d.dataset.intro="onboarding"}
else if(standalone&&!sessionStorage.getItem("${SPLASH_SEEN_KEY}")){d.dataset.intro="splash"}
}catch(e){}})();`;

type Phase = "splash" | "leaving" | "slides" | "done";

export function AppIntro() {
  const [phase, setPhase] = useState<Phase>("splash");

  useEffect(() => {
    const mode = document.documentElement.dataset.intro;
    if (!mode) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        try {
          sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
        } catch {}
        if (mode === "onboarding") setPhase("slides");
        else finish();
      },
      reduce ? 600 : SPLASH_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  function finish() {
    try {
      localStorage.setItem(ONBOARDED_KEY, "1");
    } catch {}
    setPhase("leaving");
    window.setTimeout(() => {
      delete document.documentElement.dataset.intro;
      setPhase("done");
    }, 300);
  }

  if (phase === "done") return null;

  return (
    <div
      className="app-intro bg-surface fixed inset-0 z-[100] flex-col data-[leaving=true]:animate-[intro-out_300ms_ease-in_forwards]"
      data-leaving={phase === "leaving"}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to CarSurf"
      onKeyDown={(e) => {
        if (e.key === "Escape" && phase === "slides") finish();
      }}
    >
      {phase === "slides" ? (
        <div className="h-full animate-[intro-in_400ms_ease-out]">
          <IntroSlides onDone={finish} fullScreen />
        </div>
      ) : (
        <Splash />
      )}
    </div>
  );
}

/** Brand splash: the mark drives in, the wordmark and tagline fade up, a road dash runs. */
export function Splash() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icon.svg"
        alt=""
        width={112}
        height={112}
        className="size-28 animate-[splash-mark_700ms_cubic-bezier(0.2,0.8,0.2,1)_both]"
      />
      <div className="flex animate-[splash-fade_600ms_250ms_ease-out_both] flex-col items-center gap-2">
        <p className="font-logo text-4xl font-bold tracking-tight">
          <span className="text-foreground">Car</span>
          <span className="text-primary">Surf</span>
        </p>
        <p className="text-muted-foreground text-xs tracking-[0.25em] uppercase">
          Rent Cars. Explore More.
        </p>
      </div>
      <div className="bg-primary-soft relative mt-6 h-1 w-24 overflow-hidden rounded-full">
        <div className="bg-primary absolute inset-y-0 w-1/3 animate-[splash-road_1.1s_ease-in-out_infinite] rounded-full" />
      </div>
    </div>
  );
}
