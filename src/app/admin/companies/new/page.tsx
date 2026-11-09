import type { Metadata } from "next";
import { CompanyForm } from "@/components/admin/company-form";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Add company" };

export default function NewCompanyPage() {
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <AdminPageHeader
        title="Add company"
        back={{ href: "/admin/companies", label: "Companies" }}
      />
      <CompanyForm />
    </div>
  );
}
