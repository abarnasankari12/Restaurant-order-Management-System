"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Menu,
  LogOut,
  LayoutDashboard,
  UtensilsCrossed,
  Tag,
  ClipboardList,
  Armchair,
  Settings,
  HandPlatter,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Menu Items", href: "/admin/menu", icon: UtensilsCrossed },
  { label: "Categories", href: "/admin/categories", icon: Tag },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Tables", href: "/admin/tables", icon: Armchair },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
    } catch {
      toast.error("Failed to logout");
    }
  }

  const pageTitle = navItems.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
  )?.label || "Dashboard";

  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:px-6">
      {/* Mobile menu */}
      <div className="flex items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0 bg-sidebar text-sidebar-foreground">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
                <UtensilsCrossed className="h-5 w-5 text-sidebar-primary-foreground" />
              </div>
              <h2 className="text-base font-serif font-bold">SmartDine</h2>
            </div>
            <nav className="flex flex-col gap-1 px-3 py-4">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50"
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/waiter"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium mt-2 bg-sidebar-primary/10 text-sidebar-primary-foreground"
              >
                <HandPlatter className="h-4 w-4 shrink-0" />
                Open Waiter Panel
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>
      </div>

      <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
        <LogOut className="mr-2 h-4 w-4" />
        Logout
      </Button>
    </header>
  );
}
