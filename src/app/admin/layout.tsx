import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · CarSurf Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="border-border bg-surface border-b pt-[env(safe-area-inset-top)] md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex flex-col gap-3 p-3 md:gap-6 md:p-4">
          <div className="flex items-center justify-between">
            <Logo href="/admin" />
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Site
            </Link>
          </div>
          <Suspense fallback={<AdminNavLinks pathname="" />}>
            <AdminNav />
          </Suspense>
        </div>
      </aside>
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 flex-1 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] outline-none sm:p-6 lg:p-8"
      >
        <Suspense fallback={<Skeleton className="h-64" />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </div>
  );
}

/** Every admin page renders through this check (each admin Server Action checks too). */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
