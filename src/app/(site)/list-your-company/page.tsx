import type { Metadata } from "next";
import { CalendarCheck, Smartphone, TrendingUp } from "lucide-react";
import { ApplicationForm } from "@/components/applications/application-form";
import { Card, Container } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "List your company",
  description: "Rental companies: reach more renters by listing your cars on CarSurf.",
};

export default function ListYourCompanyPage() {
  const perks = [
    { icon: TrendingUp, title: "More renters", text: "Get found by people searching your city." },
    {
      icon: CalendarCheck,
      title: "Bookings handled",
      text: "Availability and double-booking checks built in.",
    },
    {
      icon: Smartphone,
      title: "We set you up",
      text: "Our team adds your cars and photos for you.",
    },
  ];
  return (
    <>
      <section className="bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] text-white">
        <Container className="py-10 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
            For rental companies
          </p>
          <h1 className="font-brand mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            List your cars on CarSurf
          </h1>
          <p className="mt-3 max-w-xl text-white/80">
            Tell us about your company. We review every application and help you get your fleet
            online.
          </p>
        </Container>
      </section>
      <Container className="-mt-6 grid gap-6 pb-10 lg:grid-cols-[1fr_20rem] lg:items-start">
        <Card className="p-5 sm:p-7">
          <ApplicationForm />
        </Card>
        <ul className="flex flex-col gap-3">
          {perks.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="flex gap-3 p-4">
                <span className="bg-primary-soft text-primary grid size-10 shrink-0 place-items-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-muted-foreground text-sm">{text}</span>
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
