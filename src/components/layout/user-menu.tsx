import Link from "next/link";
import { LayoutDashboard, UserRound } from "lucide-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";
import { initials } from "@/lib/utils";
import { SignOutButton } from "./sign-out-button";

/** Header account area. Reads the session, so render it inside <Suspense>. */
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink href="/login" variant="ghost" size="sm">
          Log in
        </ButtonLink>
        <ButtonLink href="/signup" size="sm" className="hidden min-[360px]:inline-flex">
          Sign up
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {user.role === "admin" ? (
        <Link
          href="/admin"
          className={buttonClass({ variant: "ghost", size: "sm" }, "hidden sm:inline-flex")}
        >
          <LayoutDashboard className="size-4" aria-hidden />
          Admin
        </Link>
      ) : null}
      <Link
        href="/account"
        className={buttonClass({ variant: "ghost", size: "sm" }, "hidden max-w-40 lg:inline-flex")}
        title={user.email}
      >
        <UserRound className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{user.name.split(" ")[0]}</span>
      </Link>
      <SignOutButton className="hidden whitespace-nowrap lg:inline-flex" />
      {/* Phones and tablets: initials avatar linking to Account. */}
      <Link
        href="/account"
        aria-label={`Account: ${user.name}`}
        title={user.email}
        className="bg-primary text-primary-foreground ring-primary-soft hover:bg-primary-hover grid size-9 place-items-center rounded-full text-sm font-semibold ring-4 transition-colors lg:hidden"
      >
        {initials(user.name) || <UserRound className="size-4" aria-hidden />}
      </Link>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="bg-surface-muted h-9 w-36 animate-pulse rounded-xl" />;
}
