import { Suspense } from "react";
import { AppIntro } from "@/components/intro/app-intro";
import { MobileTabBar, MobileTabBarLinks } from "@/components/layout/mobile-tab-bar";
import { SiteHeader } from "@/components/layout/site-header";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="pb-tabbar flex min-h-dvh flex-col">
      <AppIntro />
      <SiteHeader />
      <main className="flex-1 lg:pb-16">{children}</main>
      <Suspense fallback={<MobileTabBarLinks pathname="" />}>
        <MobileTabBar />
      </Suspense>
    </div>
  );
}
