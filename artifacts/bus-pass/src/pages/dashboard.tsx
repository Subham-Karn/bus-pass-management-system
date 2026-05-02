import { useAuth } from "@/components/auth-context";
import { useListPasses, getListPassesQueryKey, useListRoutes } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  FileText, ArrowRight, Clock, CheckCircle2, XCircle,
  Route, MapPin, Ticket, ShieldCheck, ChevronRight, Sparkles
} from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: passesData, isLoading: passesLoading } = useListPasses(
    { limit: 50 },
    {
      query: {
        enabled: !!user?.id,
        queryKey: getListPassesQueryKey({ limit: 50 }),
      },
    }
  );

  const { data: routes, isLoading: routesLoading } = useListRoutes();

  const passes = passesData?.passes || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Approved</Badge>;
      case "rejected": return <Badge variant="destructive">Rejected</Badge>;
      case "pending": return <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">Pending Review</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDuration = (duration: string) => {
    const map: Record<string, string> = {
      "1_month": "1 Month",
      "3_months": "3 Months",
      "6_months": "6 Months",
      "1_year": "1 Year",
    };
    return map[duration] || duration;
  };

  const activePass = passes.find((p) => p.status === "approved");
  const pendingCount = passes.filter((p) => p.status === "pending").length;

  const isFirstTime = !passesLoading && passes.length === 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isFirstTime ? `Welcome, ${user?.name?.split(" ")[0] || "there"}!` : "My Bus Passes"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isFirstTime
              ? "Your City Transit account is ready. Let's get you set up."
              : "Manage your active and pending transit passes."}
          </p>
        </div>
        <Link href="/apply">
          <Button className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Apply for New Pass
          </Button>
        </Link>
      </div>

      {/* Loading skeletons */}
      {passesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-4">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 p-4">
                <Skeleton className="h-9 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : isFirstTime ? (
        /* ── FIRST-TIME EXPERIENCE ── */
        <div className="space-y-8">

          {/* Hero CTA banner */}
          <div className="relative overflow-hidden rounded-xl bg-primary text-primary-foreground p-8">
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2 text-primary-foreground/80 text-sm font-medium">
                  <Sparkles className="h-4 w-4" />
                  Get started in 2 minutes
                </div>
                <h2 className="text-2xl font-bold mb-2">Apply for your first bus pass</h2>
                <p className="text-primary-foreground/80 max-w-md">
                  Choose a route, pick a duration, and submit your application. Our team reviews it within 24 hours.
                </p>
              </div>
              <Link href="/apply">
                <Button size="lg" variant="secondary" className="flex items-center gap-2 whitespace-nowrap font-semibold">
                  Apply Now
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            {/* decorative circles */}
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/5" />
            <div className="absolute -right-4 -bottom-10 h-56 w-56 rounded-full bg-white/5" />
          </div>

          {/* How it works */}
          <div>
            <h2 className="text-lg font-semibold mb-4">How it works</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  step: "1",
                  icon: FileText,
                  title: "Submit Application",
                  desc: "Fill in your journey details, duration, and identity proof.",
                },
                {
                  step: "2",
                  icon: ShieldCheck,
                  title: "Admin Reviews",
                  desc: "Our team verifies your details and approves within 24 hrs.",
                },
                {
                  step: "3",
                  icon: Ticket,
                  title: "Use Your Pass",
                  desc: "Your approved digital pass is available instantly in the app.",
                },
              ].map(({ step, icon: Icon, title, desc }) => (
                <div key={step} className="flex gap-4 p-4 rounded-xl border bg-card">
                  <div className="flex-shrink-0 h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {step}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-sm">{title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Available routes preview */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Available Routes</h2>
              <span className="text-xs text-muted-foreground">Select one when applying</span>
            </div>
            {routesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(routes || []).slice(0, 6).map((route) => (
                  <div key={route.id} className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/40 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{route.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{route.source} → {route.destination}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary ml-3 flex-shrink-0">₹{route.fare}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      ) : (
        /* ── RETURNING USER WITH PASSES ── */
        <div className="space-y-8">

          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Total Passes</p>
                <p className="text-2xl font-bold">{passes.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Active</p>
                <p className="text-2xl font-bold text-green-600">{passes.filter(p => p.status === "approved").length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Rejected</p>
                <p className="text-2xl font-bold text-red-500">{passes.filter(p => p.status === "rejected").length}</p>
              </CardContent>
            </Card>
          </div>

          {/* Active pass highlight */}
          {activePass && (
            <div className="rounded-xl border-2 border-green-200 bg-green-50/50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-0.5">Active Pass</div>
                  <p className="font-semibold text-green-900">{activePass.source} → {activePass.destination}</p>
                  <p className="text-xs text-green-700 mt-0.5">
                    {activePass.validUntil
                      ? `Valid until ${format(new Date(activePass.validUntil), "MMM dd, yyyy")}`
                      : formatDuration(activePass.duration)}
                  </p>
                </div>
              </div>
              <Link href={`/passes/${activePass.id}`}>
                <Button variant="outline" size="sm" className="border-green-300 text-green-800 hover:bg-green-100 gap-1">
                  View Pass <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

          {/* All passes grid */}
          <div>
            <h2 className="text-base font-semibold mb-4">All Applications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {passes.map((pass) => (
                <Card
                  key={pass.id}
                  className={`overflow-hidden transition-all hover:shadow-md border-t-4 ${
                    pass.status === "approved"
                      ? "border-t-green-500"
                      : pass.status === "rejected"
                      ? "border-t-red-500"
                      : "border-t-amber-500"
                  }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm text-muted-foreground">
                        #{pass.passNumber || `APP-${pass.id}`}
                      </div>
                      {getStatusBadge(pass.status)}
                    </div>
                    <CardTitle className="text-lg">{pass.source} to {pass.destination}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1 text-sm font-medium">
                      {pass.routeName ? (
                        <><Route className="h-3 w-3" /> {pass.routeName}</>
                      ) : (
                        "Custom Route"
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm space-y-3 pb-4">
                    <div className="grid grid-cols-2 gap-y-2">
                      <div className="text-muted-foreground">Duration</div>
                      <div className="font-medium text-right">{formatDuration(pass.duration)}</div>
                      <div className="text-muted-foreground">Applied On</div>
                      <div className="font-medium text-right">
                        {format(new Date(pass.createdAt), "MMM dd, yyyy")}
                      </div>
                      {pass.validUntil && (
                        <>
                          <div className="text-muted-foreground">Valid Until</div>
                          <div className="font-medium text-right">
                            {format(new Date(pass.validUntil), "MMM dd, yyyy")}
                          </div>
                        </>
                      )}
                    </div>
                    {pass.adminNote && (
                      <div className="mt-4 p-3 bg-muted rounded-md text-sm">
                        <span className="font-semibold block mb-1">Note from Admin:</span>
                        {pass.adminNote}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="bg-muted/30 p-4 border-t">
                    <Link href={`/passes/${pass.id}`} className="w-full">
                      <Button variant="secondary" className="w-full flex items-center justify-center gap-2 group">
                        View Details
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
