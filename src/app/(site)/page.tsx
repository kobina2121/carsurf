import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarCheck, CarFront, HandCoins, Search } from "lucide-react";
import { CarCard, CompanyCard } from "@/components/catalog/cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Container, Skeleton } from "@/components/ui/misc";
import { getCities, getFeaturedCars, getFeaturedCompanies } from "@/lib/data/catalog";
import { DateRangeFields } from "@/components/catalog/date-range-fields";
import { TAGLINE } from "@/components/layout/logo";

export default function HomePage() {
  return (
    <>
      <Hero cities={getCities()} />
      <Container className="flex flex-col gap-14 pt-12">
        <Section title="Featured companies" href="/companies" linkLabel="All companies">
          <Suspense fallback={<GridSkeleton count={3} className="h-40" />}>
            <FeaturedCompanies />
          </Suspense>
        </Section>
        <Section title="Popular cars" href="/cars" linkLabel="All cars">
          <Suspense fallback={<GridSkeleton count={4} className="h-72" />}>
            <FeaturedCars />
          </Suspense>
        </Section>
        <HowItWorks />
      </Container>
    </>
  );
}

function Hero({ cities }: { cities: Promise<string[]> }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] text-white">
      {/* Road lines echoing the logo */}
      <svg
        aria-hidden
        className="absolute -right-24 -bottom-10 -z-10 h-[130%] opacity-15"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path d="M60 400 C140 300 220 230 400 180" stroke="white" strokeWidth="26" />
        <path
          d="M150 400 C210 320 270 270 400 240"
          stroke="white"
          strokeWidth="6"
          strokeDasharray="22 22"
        />
      </svg>
      <Container className="flex flex-col gap-7 pt-10 pb-12 sm:pt-20 sm:pb-20">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
            {TAGLINE}
          </p>
          <h1 className="font-brand text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            Rent a car from trusted local companies
          </h1>
          <p className="mt-4 text-lg text-white/80">
            Compare rental companies and their cars in one place. Book in a few taps and pay at
            pickup.
          </p>
        </div>
        {/* Plain GET form: works before JavaScript loads. */}
        <form
          action="/cars"
          className="bg-surface text-foreground grid gap-3 rounded-2xl p-3 shadow-2xl shadow-black/20 sm:grid-cols-[1.3fr_2fr_auto] sm:items-end sm:p-4"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Pickup location
            <Input name="location" placeholder="City" list="home-cities" autoComplete="off" />
            <Suspense fallback={null}>
              <CityOptions id="home-cities" cities={cities} />
            </Suspense>
          </label>
          <DateRangeFields />
          <Button type="submit" size="lg" className="h-11">
            <Search className="size-4" aria-hidden />
            Search cars
          </Button>
        </form>
      </Container>
    </section>
  );
}

async function CityOptions({ id, cities }: { id: string; cities: Promise<string[]> }) {
  return (
    <datalist id={id}>
      {(await cities).map((c) => (
        <option key={c} value={c} />
      ))}
    </datalist>
  );
}

function Section({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-brand text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        <Link
          href={href}
          className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
        >
          {linkLabel}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {children}
    </section>
  );
}

async function FeaturedCompanies() {
  const companies = await getFeaturedCompanies(6);
  if (!companies.length) return <Empty>Rental companies will appear here soon.</Empty>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {companies.map((company) => (
        <CompanyCard key={company.id} company={company} />
      ))}
    </div>
  );
}

async function FeaturedCars() {
  const cars = await getFeaturedCars(8);
  if (!cars.length) return <Empty>Cars will appear here soon.</Empty>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Search, title: "Search", text: "Enter where and when you need a car." },
    { icon: CarFront, title: "Choose", text: "Compare companies, cars and prices." },
    { icon: CalendarCheck, title: "Book", text: "Confirm your dates in a few taps." },
    { icon: HandCoins, title: "Pay at pickup", text: "No card needed to book." },
  ];
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-brand text-xl font-bold tracking-tight sm:text-2xl">How it works</h2>
        <Link
          href="/welcome"
          className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
        >
          Take the tour
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="border-border bg-surface flex gap-3 rounded-2xl border p-4">
            <div className="bg-primary-soft text-primary grid size-10 shrink-0 place-items-center rounded-xl">
              <Icon className="size-5" aria-hidden />
            </div>
            <div>
              <p className="font-semibold">
                {index + 1}. {title}
              </p>
              <p className="text-muted-foreground text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GridSkeleton({ count, className }: { count: number; className: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-border text-muted-foreground rounded-2xl border border-dashed p-8 text-center">
      {children}
    </p>
  );
}
