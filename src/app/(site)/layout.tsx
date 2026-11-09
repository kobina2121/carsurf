import { Suspense } from "react";
import { AppIntro } from "@/components/intro/app-intro";
import { MobileTabBar, MobileTabBarLinks } from "@/components/layout/mobile-tab-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { OfflineBanner } from "@/components/pwa/offline-banner";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="pb-tabbar flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <AppIntro />
      <SiteHeader />
      <OfflineBanner />
      <main id="main" tabIndex={-1} className="flex-1 outline-none lg:pb-16">
        {children}
      </main>
      <Suspense fallback={null}>
        <InstallPrompt />
      </Suspense>
      <Suspense fallback={<MobileTabBarLinks pathname="" />}>
        <MobileTabBar />
      </Suspense>
    </div>
  );
}
