import { Link } from "wouter";
import { useListRoutes } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Route as RouteIcon,
  MapPin,
  ShieldCheck,
  Ticket,
  Clock,
  ArrowRight,
  CheckCircle2,
  Users,
} from "lucide-react";

export default function Home() {
  const { data: routes, isLoading: routesLoading } = useListRoutes();

  return (
    <div className="min-h-screen flex flex-col bg-background">

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <RouteIcon className="h-6 w-6" />
            <span>City Transit</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 relative z-10">
          <div className="max-w-2xl">
            <Badge className="mb-4 bg-white/20 text-white border-white/30 hover:bg-white/20">
              City Transit Pass System
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
              Your daily commute,<br />
              <span className="text-primary-foreground/80">made simpler.</span>
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-lg">
              Apply for a digital bus pass in minutes. Choose your route, pick a duration, and ride without the hassle of buying tickets every day.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/signup">
                <Button size="lg" variant="secondary" className="font-semibold gap-2">
                  Apply for a Pass
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:text-white font-semibold">
                  I already have an account
                </Button>
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative blobs */}
        <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/5" />
        <div className="absolute right-24 bottom-0 h-96 w-96 rounded-full bg-white/5" />
      </section>

      {/* Stats bar */}
      <section className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { label: "Active Routes", value: `${routes?.length ?? "—"}+` },
            { label: "Commuters Served", value: "10,000+" },
            { label: "Pass Durations", value: "4 options" },
            { label: "Approval Time", value: "< 24 hrs" },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-2xl font-bold text-primary">{value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">How it works</h2>
          <p className="text-muted-foreground">Get your pass in three easy steps.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              step: "1",
              icon: Ticket,
              title: "Create an Account",
              desc: "Sign up for free with your name and email. Takes under a minute.",
            },
            {
              step: "2",
              icon: MapPin,
              title: "Apply for a Pass",
              desc: "Choose a route or enter custom stops, select your validity duration, and upload ID proof.",
            },
            {
              step: "3",
              icon: ShieldCheck,
              title: "Get Approved & Ride",
              desc: "Our admin team reviews your application within 24 hours. Once approved, your digital pass is ready.",
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="relative flex flex-col items-center text-center p-6 rounded-xl border bg-card">
              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg mb-4">
                {step}
              </div>
              <Icon className="h-5 w-5 text-primary mb-3" />
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Available routes */}
      <section className="bg-muted/40 border-y">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-1">Available Routes</h2>
              <p className="text-muted-foreground text-sm">Select any route when applying for your pass.</p>
            </div>
            <Link href="/signup">
              <Button variant="outline" size="sm" className="gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {routesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(routes || []).map((route) => (
                <div
                  key={route.id}
                  className="flex items-center justify-between p-4 rounded-xl border bg-card hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{route.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {route.source} → {route.destination}
                      </p>
                      {route.frequency && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" /> {route.frequency}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary ml-3 flex-shrink-0">₹{route.fare}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">Why City Transit Pass?</h2>
          <p className="text-muted-foreground">Everything you need for a smooth commute.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Ticket,
              title: "Digital Pass",
              desc: "No paper tickets. Your pass lives in the app and is always ready.",
            },
            {
              icon: Clock,
              title: "Flexible Durations",
              desc: "Choose from 1 month, 3 months, 6 months, or 1 year.",
            },
            {
              icon: ShieldCheck,
              title: "Verified & Secure",
              desc: "Every pass is reviewed and approved by our transit team.",
            },
            {
              icon: MapPin,
              title: "Multiple Routes",
              desc: "Covers all major city routes — or enter a custom stop pair.",
            },
            {
              icon: CheckCircle2,
              title: "Real-time Status",
              desc: "Track your application status — pending, approved, or rejected.",
            },
            {
              icon: Users,
              title: "For Everyone",
              desc: "Supports students, daily commuters, and senior citizens.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4 p-5 rounded-xl border bg-card">
              <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA bottom banner */}
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-4 py-14 text-center">
          <h2 className="text-2xl font-bold mb-3">Ready to get started?</h2>
          <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
            Create a free account and apply for your bus pass in under 2 minutes.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="font-semibold gap-2">
                Create Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:text-white font-semibold">
                Log in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <RouteIcon className="h-4 w-4 text-primary" />
            City Transit
          </div>
          <p>© {new Date().getFullYear()} City Transit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
