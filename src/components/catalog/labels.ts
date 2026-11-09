import type { CompanyStatus } from "@/lib/constants";

const CAR_TYPE_LABELS: Record<string, string> = {
  sedan: "Sedan",
  suv: "SUV",
  hatchback: "Hatchback",
  van: "Van",
  truck: "Truck",
  convertible: "Convertible",
  coupe: "Coupe",
  wagon: "Wagon",
};

export function carTypeLabel(type: string) {
  return CAR_TYPE_LABELS[type] ?? type;
}

export function transmissionLabel(t: string) {
  return t === "manual" ? "Manual" : "Automatic";
}

export const companyStatusLabel: Record<CompanyStatus, string> = {
  active: "Active",
  inactive: "Inactive",
};
