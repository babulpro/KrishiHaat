"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { useAuth } from "@/components/providers/auth-provider";
import { ROLE_LABELS } from "@/lib/constants";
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
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const open = openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);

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
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl gap-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <BrandLogo className="mb-6" />
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.2em] text-muted">{title}</p>
            {renderNavLinks()}
            <div className="mt-4 border-t border-border pt-4">
              <ThemeSwitcher variant="inline" />
            </div>
            <div className="mt-6 border-t border-border pt-4">
              <p className="px-3 text-sm font-semibold text-foreground">{user?.name}</p>
              <p className="px-3 text-xs text-muted">{user ? ROLE_LABELS[user.role] : ""}</p>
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
          <div className="sticky top-2 z-30 mb-4 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface/95 p-3 shadow-sm backdrop-blur sm:p-4 lg:hidden">
            <BrandLogo />
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted transition hover:bg-background"
              aria-label={open ? "Close dashboard menu" : "Open dashboard menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open ? (
            <div className="mb-4 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4 lg:hidden">
              {user ? (
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-background p-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-xs font-bold text-forest"
                    style={
                      user.image
                        ? {
                            backgroundImage: `url(${user.image})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : undefined
                    }
                  >
                    {user.image ? "" : user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                </div>
              ) : null}
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-muted">{title}</p>
              {renderNavLinks(() => setOpen(false))}
              <div className="mt-3">
                <ThemeSwitcher variant="inline" />
              </div>
              <button
                onClick={() => void onLogout()}
                disabled={loggingOut}
                className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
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
