/**
 * Fills the database with sample companies, cars, renters and bookings.
 *
 *   npm run seed            (adds sample data if the catalog is empty)
 *   npm run seed -- --reset (deletes companies, cars, bookings and reviews first)
 *
 * Never run --reset against production.
 */
import mongoose from "mongoose";
import { MongoClient } from "mongodb";
import { addDays, startOfDay } from "date-fns";
import { auth } from "../src/lib/auth";
import { Booking, Car, Company, CompanyApplication, Review, connectDB } from "../src/lib/db";
import type { CarType, Transmission } from "../src/lib/constants";
import { slugify } from "../src/lib/utils";
import { ensureAdmin } from "./create-admin";

const reset = process.argv.includes("--reset");

type SeedCar = [
  make: string,
  model: string,
  year: number,
  type: CarType,
  transmission: Transmission,
  seats: number,
  priceDollars: number,
];

const companies: {
  name: string;
  city: string;
  address: string;
  description: string;
  featured?: boolean;
  status?: "active" | "inactive";
  cars: SeedCar[];
}[] = [
  {
    name: "Harbor Drive Rentals",
    city: "San Diego",
    address: "1200 Harbor Dr, San Diego, CA",
    description:
      "Family-run rentals by the waterfront. Clean cars, quick handover, free child seats.",
    featured: true,
    cars: [
      ["Toyota", "Corolla", 2024, "sedan", "automatic", 5, 42],
      ["Toyota", "RAV4 Hybrid", 2024, "suv", "automatic", 5, 68],
      ["Honda", "Odyssey", 2023, "van", "automatic", 8, 89],
      ["Mazda", "MX-5", 2023, "convertible", "manual", 2, 79],
      ["Hyundai", "Elantra", 2024, "sedan", "automatic", 5, 39],
    ],
  },
  {
    name: "Golden Gate Car Hire",
    city: "San Francisco",
    address: "450 Bay St, San Francisco, CA",
    description: "Compact and electric cars that are easy to park in the city.",
    featured: true,
    cars: [
      ["Tesla", "Model 3", 2024, "sedan", "automatic", 5, 85],
      ["Chevrolet", "Bolt EUV", 2023, "hatchback", "automatic", 5, 55],
      ["Mini", "Cooper", 2023, "hatchback", "manual", 4, 58],
      ["Subaru", "Outback", 2024, "wagon", "automatic", 5, 72],
      ["Ford", "Bronco Sport", 2024, "suv", "automatic", 5, 81],
    ],
  },
  {
    name: "Sunset Strip Motors",
    city: "Los Angeles",
    address: "8800 Sunset Blvd, Los Angeles, CA",
    description: "From economy to convertibles for the coast road. Airport drop-off available.",
    featured: true,
    cars: [
      ["Ford", "Mustang Convertible", 2024, "convertible", "automatic", 4, 99],
      ["Nissan", "Altima", 2023, "sedan", "automatic", 5, 45],
      ["Jeep", "Wrangler", 2023, "suv", "automatic", 5, 92],
      ["Kia", "Carnival", 2024, "van", "automatic", 8, 95],
      ["BMW", "4 Series Coupe", 2023, "coupe", "automatic", 4, 120],
      ["Toyota", "Prius", 2024, "hatchback", "automatic", 5, 49],
    ],
  },
  {
    name: "Lone Star Auto Rent",
    city: "Austin",
    address: "300 Congress Ave, Austin, TX",
    description: "Trucks and SUVs for Texas road trips, plus everyday sedans.",
    cars: [
      ["Ford", "F-150", 2024, "truck", "automatic", 5, 98],
      ["Chevrolet", "Tahoe", 2023, "suv", "automatic", 7, 115],
      ["Honda", "Civic", 2024, "sedan", "manual", 5, 41],
      ["Ram", "1500", 2023, "truck", "automatic", 5, 94],
      ["Volkswagen", "Jetta", 2023, "sedan", "automatic", 5, 40],
    ],
  },
  {
    name: "Mile High Rentals",
    city: "Denver",
    address: "1600 Wynkoop St, Denver, CO",
    description: "All-wheel-drive cars with ski racks for mountain trips.",
    cars: [
      ["Subaru", "Forester", 2024, "suv", "automatic", 5, 66],
      ["Toyota", "4Runner", 2023, "suv", "automatic", 7, 99],
      ["Audi", "A4 Allroad", 2023, "wagon", "automatic", 5, 89],
      ["Volkswagen", "Golf", 2023, "hatchback", "manual", 5, 46],
    ],
  },
  {
    name: "Bayside Budget Cars",
    city: "Miami",
    address: "701 Biscayne Blvd, Miami, FL",
    description: "Low prices, no surprises. Free cancellation until pickup.",
    cars: [
      ["Kia", "Rio", 2023, "sedan", "automatic", 5, 32],
      ["Nissan", "Versa", 2024, "sedan", "automatic", 5, 34],
      ["Hyundai", "Tucson", 2024, "suv", "automatic", 5, 59],
      ["Chrysler", "Pacifica", 2023, "van", "automatic", 7, 82],
      ["Chevrolet", "Camaro Convertible", 2023, "convertible", "automatic", 4, 88],
    ],
  },
  {
    name: "Emerald City Wheels",
    city: "Seattle",
    address: "1000 2nd Ave, Seattle, WA",
    description: "Hybrids and EVs, with charging cables included.",
    cars: [
      ["Hyundai", "Ioniq 5", 2024, "suv", "automatic", 5, 74],
      ["Toyota", "Camry Hybrid", 2024, "sedan", "automatic", 5, 54],
      ["Volvo", "V60", 2023, "wagon", "automatic", 5, 78],
      ["Ford", "Transit Connect", 2023, "van", "manual", 5, 61],
    ],
  },
  {
    name: "Windy City Car Co.",
    city: "Chicago",
    address: "233 S Wacker Dr, Chicago, IL",
    description: "Joining CarSurf soon.",
    status: "inactive",
    cars: [["Toyota", "Camry", 2023, "sedan", "automatic", 5, 47]],
  },
];

const renters = [
  { name: "Demo Renter", email: "demo@carsurf.app" },
  { name: "Maya Chen", email: "maya@example.com" },
  { name: "Jordan Ellis", email: "jordan@example.com" },
  { name: "Sam Rivera", email: "sam@example.com" },
];
const RENTER_PASSWORD = "carsurf-demo-1";

async function ensureRenter(name: string, email: string) {
  const users = mongoose.connection.db!.collection("user");
  const existing = await users.findOne({ email });
  if (existing) return existing._id;
  await auth.api.signUpEmail({ body: { name, email, password: RENTER_PASSWORD } });
  return (await users.findOne({ email }))!._id;
}

let refCounter = 0;
function reference() {
  refCounter += 1;
  return `CS-${Date.now().toString(36).toUpperCase().slice(-5)}${refCounter.toString().padStart(2, "0")}`;
}

function utcDate(date: Date) {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

/**
 * Gives the demo renter (demo@carsurf.app) a confirmed upcoming trip and a completed one,
 * so My Bookings has something to show. Skips if the demo renter already has bookings.
 */
async function ensureDemoBookings(userId: mongoose.Types.ObjectId) {
  if (await Booking.exists({ userId })) return;
  const today = startOfDay(new Date());
  const plans = [
    { start: 6, days: 3, status: "confirmed" as const },
    { start: -14, days: 2, status: "completed" as const },
  ];
  for (const plan of plans) {
    const pickup = utcDate(addDays(today, plan.start));
    const ret = utcDate(addDays(pickup, plan.days));
    // A car of an active company that's free for these dates.
    const companies = await Company.find({ status: "active" })
      .select("_id name slug address")
      .lean();
    for (const company of companies) {
      const car = await Car.findOne({ companyId: company._id, isAvailable: true })
        .sort({ featured: -1 })
        .lean();
      if (!car) continue;
      const clash = await Booking.exists({
        carId: car._id,
        status: { $in: ["pending", "confirmed"] },
        pickupDate: { $lt: ret },
        returnDate: { $gt: pickup },
      });
      if (clash) continue;
      await Booking.create({
        reference: reference(),
        carId: car._id,
        userId,
        companyId: company._id,
        pickupDate: pickup,
        returnDate: ret,
        pickupLocation: company.address,
        returnLocation: company.address,
        days: plan.days,
        pricePerDayCents: car.pricePerDayCents,
        totalCents: car.pricePerDayCents * plan.days,
        carSnapshot: { make: car.make, model: car.model, year: car.year, photoUrl: "" },
        companySnapshot: { name: company.name, slug: company.slug },
        status: plan.status,
      });
      break;
    }
  }
  console.log("Demo renter: added an upcoming and a past booking.");
}

async function main() {
  await connectDB();

  if (reset) {
    await Promise.all([
      Booking.deleteMany({}),
      Review.deleteMany({}),
      Car.deleteMany({}),
      Company.deleteMany({}),
      CompanyApplication.deleteMany({}),
    ]);
    console.log("Cleared companies, cars, bookings, reviews and applications.");
  }

  // Make sure indexes exist (unique slug/reference etc.).
  await Promise.all([
    Company.syncIndexes(),
    Car.syncIndexes(),
    Booking.syncIndexes(),
    Review.syncIndexes(),
    CompanyApplication.syncIndexes(),
  ]);

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    await ensureAdmin(adminEmail, adminPassword);
    console.log(`Admin: ${adminEmail} (password in .env.local)`);
  }

  const renterIds = [];
  for (const r of renters) renterIds.push(await ensureRenter(r.name, r.email));
  console.log(`Renters: ${renters.map((r) => r.email).join(", ")} (password: ${RENTER_PASSWORD})`);

  if ((await Company.estimatedDocumentCount()) > 0) {
    await ensureDemoBookings(renterIds[0]!);
    console.log("Catalog already has data. Run `npm run seed -- --reset` to start over.");
    process.exit(0);
  }

  const today = startOfDay(new Date());
  let carCount = 0;
  let bookingCount = 0;

  for (const [ci, c] of companies.entries()) {
    const company = await Company.create({
      slug: slugify(c.name),
      name: c.name,
      city: c.city,
      address: c.address,
      description: c.description,
      phone: `+1 555 01${String(ci).padStart(2, "0")}`,
      email: `hello@${slugify(c.name)}.example`,
      status: c.status ?? "active",
      featured: c.featured ?? false,
    });

    for (const [i, [make, model, year, type, transmission, seats, price]] of c.cars.entries()) {
      const car = await Car.create({
        companyId: company._id,
        make,
        model,
        year,
        type,
        transmission,
        seats,
        pricePerDayCents: price * 100,
        description: `${year} ${make} ${model} with ${transmission} transmission and ${seats} seats.`,
        featured: i === 0,
      });
      carCount += 1;

      // A few bookings on the first two cars of each active company.
      if (company.status !== "active" || i > 1) continue;
      const plans = [
        { start: -20, days: 3, status: "completed" as const },
        { start: 5 + ci, days: 4, status: "confirmed" as const },
        { start: 14 + ci, days: 2, status: "pending" as const },
        { start: 9, days: 3, status: "cancelled" as const },
      ];
      for (const [pi, plan] of plans.entries()) {
        const pickup = utcDate(addDays(today, plan.start + i * 2));
        const days = plan.days;
        await Booking.create({
          reference: reference(),
          carId: car._id,
          userId: renterIds[(ci + i + pi) % renterIds.length],
          companyId: company._id,
          pickupDate: pickup,
          returnDate: utcDate(addDays(pickup, days)),
          pickupLocation: company.address,
          returnLocation: company.address,
          days,
          pricePerDayCents: car.pricePerDayCents,
          totalCents: car.pricePerDayCents * days,
          carSnapshot: { make, model, year, photoUrl: "" },
          companySnapshot: { name: company.name, slug: company.slug },
          status: plan.status,
          cancelledAt: plan.status === "cancelled" ? new Date() : undefined,
          cancelReason: plan.status === "cancelled" ? "Plans changed" : "",
        });
        bookingCount += 1;
      }
    }
  }

  // Reviews on completed bookings, and the company rating summary they feed.
  const completed = await Booking.find({ status: "completed" }).lean();
  for (const [i, booking] of completed.entries()) {
    await Review.create({
      bookingId: booking._id,
      userId: booking.userId,
      companyId: booking.companyId,
      rating: [5, 4, 5, 3, 5, 4][i % 6],
      comment: [
        "Smooth pickup, great car.",
        "Friendly staff.",
        "Exactly as described.",
        "Car was fine, pickup took a while.",
        "Would book again!",
        "Good value.",
      ][i % 6],
    });
  }
  const ratings = await Review.aggregate<{
    _id: mongoose.Types.ObjectId;
    avg: number;
    count: number;
  }>([
    { $match: { hidden: false } },
    { $group: { _id: "$companyId", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  for (const r of ratings) {
    await Company.updateOne(
      { _id: r._id },
      { ratingAvg: Math.round(r.avg * 10) / 10, ratingCount: r.count },
    );
  }

  await CompanyApplication.create({
    companyName: "Desert Sun Rentals",
    contactName: "Alex Morgan",
    email: "alex@desertsun.example",
    phone: "+1 555 0199",
    city: "Phoenix",
    address: "2 N Central Ave, Phoenix, AZ",
    fleetSize: 18,
    description: "Small fleet of SUVs and pickups, looking to reach more renters.",
  });

  console.log(
    `Seeded ${companies.length} companies, ${carCount} cars, ${bookingCount} bookings, ${completed.length} reviews, 1 application.`,
  );
  process.exit(0);
}

main().catch(async (error) => {
  console.error(error);
  await new MongoClient(process.env.MONGODB_URI!).close().catch(() => {});
  process.exit(1);
});
