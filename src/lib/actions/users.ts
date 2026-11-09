"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "./types";

/**
 * Disable (ban) or re-enable a renter through Better Auth's admin plugin.
 * Banning also signs them out everywhere. Admin accounts can't be disabled here.
 */
export async function setUserDisabled(
  userId: string,
  disabled: boolean,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();
  if (!isValidObjectId(userId)) return { error: "User not found." };
  if (userId === admin.id) return { error: "You can't disable your own account." };

  try {
    const h = await headers();
    if (disabled) {
      const reason = String(form.get("reason") ?? "")
        .trim()
        .slice(0, 200);
      await auth.api.banUser({
        body: { userId, banReason: reason || "Disabled by CarSurf admin" },
        headers: h,
      });
    } else {
      await auth.api.unbanUser({ body: { userId }, headers: h });
    }
  } catch (error) {
    console.error("Ban/unban failed", error);
    return { error: "Couldn't update this account. Please try again." };
  }
  revalidatePath(`/admin/users/${userId}`);
  revalidatePath("/admin/users");
  return {};
}
