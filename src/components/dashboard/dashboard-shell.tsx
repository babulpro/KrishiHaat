"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

export type DashNavItem = { href: string; label: string; icon: LucideIcon };

export function DashboardShell({
  title,
  nav,
  children,
}: {
  title: string;
  nav: DashNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => (href === pathname ? true : pathname.startsWith(href + "/"));

  const onLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out.");
      setOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not log out.");
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onClick?: () => void) => (
    <nav className="space-y-1">
      {nav.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
              active ? "bg-emerald-50 text-forest" : "text-muted hover:bg-background hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-6 rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <BrandLogo className="mb-6" />
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.2em] text-muted">{title}</p>
            {renderNavLinks()}
            <div className="mt-6 border-t border-border pt-4">
              <p className="px-3 text-sm font-semibold text-foreground">{user?.name}</p>
              <p className="px-3 text-xs capitalize text-muted">{user?.role}</p>
              <button
                onClick={() => void onLogout()}
                disabled={loggingOut}
                className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-border bg-surface p-4 shadow-sm lg:hidden">
            <BrandLogo />
            <button onClick={() => setOpen((v) => !v)} className="rounded-lg p-2 text-muted hover:bg-background" aria-label="Toggle menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open ? (
            <div className="mb-4 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:hidden">
              <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.2em] text-muted">{title}</p>
              {renderNavLinks(() => setOpen(false))}
              <button
                onClick={() => void onLogout()}
                disabled={loggingOut}
                className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          ) : null}

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
