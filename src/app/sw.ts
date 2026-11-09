/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import {
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";
import { CACHE_NAMES } from "@/lib/pwa/cache-names";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/*
 * Caching strategy (ROADMAP.md, Phase 7):
 *
 * | What                             | Strategy                  | Cache           |
 * |----------------------------------|---------------------------|-----------------|
 * | Auth, admin, account             | network only, never saved | -               |
 * | My bookings + booking pages      | network first, 5s timeout | carsurf-private |
 * |   (cleared on log in / log out)  |                           |                 |
 * | Car photos and logos             | stale-while-revalidate    | carsurf-images  |
 * | Public pages (home, cars, …)     | network first, 4s timeout | carsurf-pages   |
 * | JS, CSS, fonts                   | precache + Serwist rules  | (defaultCache)  |
 *
 * POSTs (log in, booking, Server Actions) are never cached.
 */

const neverCache: RuntimeCaching = {
  matcher: ({ url, sameOrigin }) =>
    sameOrigin && /^\/(api\/auth|admin|account)(\/|$)/.test(url.pathname),
  handler: new NetworkOnly(),
};

const myBookings: RuntimeCaching = {
  matcher: ({ url, sameOrigin }) => sameOrigin && /^\/bookings(\/|$)/.test(url.pathname),
  method: "GET",
  handler: new NetworkFirst({
    cacheName: CACHE_NAMES.private,
    networkTimeoutSeconds: 5,
    plugins: [
      // Only save real booking pages, not "please log in" redirects.
      {
        cacheWillUpdate: async ({ response }) =>
          response.status === 200 && !response.redirected ? response : null,
      },
      new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  }),
};

const images: RuntimeCaching = {
  matcher: ({ url }) =>
    url.pathname.startsWith("/uploads/") || url.hostname.endsWith(".blob.vercel-storage.com"),
  handler: new StaleWhileRevalidate({
    cacheName: CACHE_NAMES.images,
    plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 })],
  }),
};

const publicPages: RuntimeCaching = {
  matcher: ({ request, sameOrigin }) => sameOrigin && request.mode === "navigate",
  handler: new NetworkFirst({
    cacheName: CACHE_NAMES.pages,
    networkTimeoutSeconds: 4,
    plugins: [new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 7 })],
  }),
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // New versions wait until the user taps "Reload" (see UpdatePrompt), so a page
  // never runs half old, half new code.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [neverCache, myBookings, images, publicPages, ...defaultCache],
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();
