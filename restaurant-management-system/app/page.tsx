import Link from "next/link";
import Image from "next/image";
import {
  UtensilsCrossed,
  ClipboardList,
  Users,
  ChefHat,
  ArrowRight,
  Smartphone,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ClipboardList,
    title: "Menu Management",
    description:
      "Create, edit, and organize your full menu with categories, pricing, and availability control.",
  },
  {
    icon: Users,
    title: "Waiter-Assisted Ordering",
    description:
      "Simplified ordering panel so waiters can place orders for non-digital customers with ease.",
  },
  {
    icon: ChefHat,
    title: "Order Tracking",
    description:
      "Track orders from placement to serving with real-time status updates across your kitchen.",
  },
  {
    icon: Smartphone,
    title: "Non-Digital Friendly",
    description:
      "Designed for customers who prefer traditional ordering through staff assistance.",
  },
  {
    icon: Shield,
    title: "Admin Dashboard",
    description:
      "Manage tables, view analytics, track revenue, and oversee all operations from one place.",
  },
  {
    icon: UtensilsCrossed,
    title: "Public Menu",
    description:
      "Share a beautiful digital menu with customers - accessible from any device or screen.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <UtensilsCrossed className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground font-serif">
              SmartDine
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link href="/menu">
              <Button variant="ghost" size="sm">
                View Menu
              </Button>
            </Link>
            <Link href="/waiter">
              <Button variant="outline" size="sm">
                Waiter Panel
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm">Admin Login</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-restaurant.jpg"
            alt="A warm and inviting restaurant interior"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/70 to-foreground/50" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            <h1 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl font-serif">
              Smart Restaurant Management Made Simple
            </h1>
            <p className="mt-6 text-pretty text-lg text-white/80 sm:text-xl leading-relaxed">
              A complete management system designed for small restaurants.
              Supports both digital and non-digital customers with
              waiter-assisted ordering.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu">
                <Button size="lg" className="text-base">
                  Browse Our Menu
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/waiter">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 text-base"
                >
                  Open Waiter Panel
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl font-serif text-balance">
            Everything You Need to Run Your Restaurant
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground text-pretty leading-relaxed">
            From menu management to waiter-assisted ordering for non-digital
            users, SmartDine handles it all with a clean, easy-to-use
            interface.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t border-border bg-muted/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl font-serif text-balance">
              How Non-Digital Support Works
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground leading-relaxed">
              Not every customer uses smartphones. Here is how we bridge
              the gap.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Customer Arrives",
                desc: "A customer who does not use digital devices sits down at their assigned table.",
              },
              {
                step: "2",
                title: "Waiter Takes Order",
                desc: "The waiter uses the simple, picture-based panel to select items and build the order.",
              },
              {
                step: "3",
                title: "Order Goes to Kitchen",
                desc: "The order is sent instantly. Kitchen staff and admin can track it in real-time.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground font-serif">
                SmartDine
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Smart Small Restaurant Management System - Academic Project
            </p>
            <div className="flex gap-4">
              <Link
                href="/menu"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Menu
              </Link>
              <Link
                href="/waiter"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Waiter
              </Link>
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
