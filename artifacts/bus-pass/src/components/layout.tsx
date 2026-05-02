import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "./auth-context";
import { Button } from "@/components/ui/button";
import { LogOut, User, Menu, CreditCard, LayoutDashboard, Users, Route as RouteIcon, FileText } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const isUser = user?.role === "user";
  const isAdmin = user?.role === "admin";

  const userLinks = [
    { href: "/dashboard", label: "My Passes", icon: CreditCard },
    { href: "/apply", label: "Apply for Pass", icon: FileText },
  ];

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/passes", label: "Manage Passes", icon: CreditCard },
    { href: "/admin/routes", label: "Bus Routes", icon: RouteIcon },
    { href: "/admin/users", label: "Users", icon: Users },
  ];

  const links = isAdmin ? adminLinks : isUser ? userLinks : [];

  const NavLinks = () => (
    <>
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = location === link.href || (location.startsWith(link.href) && link.href !== "/admin" && link.href !== "/dashboard");
        return (
          <Link key={link.href} href={link.href}>
            <span className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`}>
              <Icon className="h-5 w-5" />
              {link.label}
            </span>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-50 flex items-center justify-between px-4 h-16 border-b bg-card">
        <div className="flex items-center gap-2 font-bold text-primary">
          <RouteIcon className="h-6 w-6" />
          <span>City Transit</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 flex flex-col">
            <div className="flex items-center gap-2 font-bold text-primary mb-8 mt-4">
              <RouteIcon className="h-6 w-6" />
              <span>City Transit</span>
            </div>
            <nav className="flex-1 flex flex-col gap-2">
              <NavLinks />
            </nav>
            {user && (
              <div className="border-t pt-4 mt-auto">
                <div className="mb-4 px-3">
                  <p className="font-medium text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <Link href="/profile">
                  <span className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground mb-2">
                    <User className="h-5 w-5" />
                    Profile
                  </span>
                </Link>
                <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={() => logout()}>
                  <LogOut className="h-5 w-5 mr-3" />
                  Log out
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card h-screen sticky top-0">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <RouteIcon className="h-7 w-7" />
            <span>City Transit</span>
          </div>
        </div>
        <nav className="flex-1 flex flex-col gap-2 px-4">
          <NavLinks />
        </nav>
        {user && (
          <div className="p-4 border-t">
            <div className="mb-4 px-3">
              <p className="font-medium text-sm truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Link href="/profile">
              <span className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground mb-2 cursor-pointer">
                <User className="h-5 w-5" />
                Profile
              </span>
            </Link>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground px-3" onClick={() => logout()}>
              <LogOut className="h-5 w-5 mr-3" />
              Log out
            </Button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
