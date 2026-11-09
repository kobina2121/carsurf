/** Service worker cache names, shared by the worker (src/app/sw.ts) and the page. */
export const CACHE_NAMES = {
  /** The signed-in renter's bookings. Cleared on log in and log out. */
  private: "carsurf-private",
  images: "carsurf-images",
  pages: "carsurf-pages",
} as const;

/** Key (localStorage) for when the install prompt was last dismissed. */
export const INSTALL_DISMISSED_KEY = "carsurf:install-dismissed";

/**
 * Inline <head> script: Chrome/Edge/Android fire `beforeinstallprompt` once, often before
 * React has loaded. Keep the event so the Install button can use it later.
 */
export const installCaptureScript = `(function(){window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__carsurfInstall=e;window.dispatchEvent(new Event("carsurf:installable"))});window.addEventListener("appinstalled",function(){window.__carsurfInstall=null;window.dispatchEvent(new Event("carsurf:installed"))})})();`;
