"use client";

import { useState } from "react";
import { Input } from "@/components/ui/form";
import { addDaysISO } from "@/lib/dates";
import { useClientToday } from "@/lib/use-client-today";
import { cn } from "@/lib/utils";

/**
 * Pickup + return date inputs. Return is kept after pickup, and past dates are blocked
 * using the viewer's own "today" (set after hydration, since the server can't know it).
 */
export function DateRangeFields({
  defaultPickup = "",
  defaultReturn = "",
  onChange,
  className,
  labelClassName,
}: {
  defaultPickup?: string;
  defaultReturn?: string;
  onChange?: (pickup: string, ret: string) => void;
  className?: string;
  labelClassName?: string;
}) {
  const [pickup, setPickup] = useState(defaultPickup);
  const [ret, setRet] = useState(defaultReturn);
  const today = useClientToday();

  function changePickup(value: string) {
    setPickup(value);
    let nextReturn = ret;
    if (value && (!ret || ret <= value)) nextReturn = addDaysISO(value, 1);
    setRet(nextReturn);
    onChange?.(value, nextReturn);
  }

  function changeReturn(value: string) {
    setRet(value);
    onChange?.(pickup, value);
  }

  return (
    <div className={cn("grid grid-cols-1 gap-3 min-[360px]:grid-cols-2", className)}>
      <label className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-medium", labelClassName)}>
        Pickup date
        <Input
          type="date"
          name="pickup"
          value={pickup}
          min={today}
          onChange={(e) => changePickup(e.target.value)}
        />
      </label>
      <label className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-medium", labelClassName)}>
        Return date
        <Input
          type="date"
          name="return"
          value={ret}
          min={pickup ? addDaysISO(pickup, 1) : today}
          onChange={(e) => changeReturn(e.target.value)}
        />
      </label>
    </div>
  );
}
