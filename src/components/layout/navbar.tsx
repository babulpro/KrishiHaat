"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Loader2, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { AiAssistantLink } from "@/components/layout/ai-assistant-link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME, ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

function initials(name?: string) {
  if (!name) return "KH";
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [dropdownOpenPath, setDropdownOpenPath] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const mobileOpen = mobileOpenPath === pathname;
  const dropdownOpen = dropdownOpenPath === pathname;

  const setMobileOpen = (open: boolean) =>
    setMobileOpenPath(open ? pathname : null);
  const setDropdownOpen = (open: boolean) =>
    setDropdownOpenPath(open ? pathname : null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out successfully.");
      setDropdownOpen(false);
      setMobileOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Main navigation"
        >
          {publicLinks.map((link) =>
            link.href === "/ai" ? (
              <AiAssistantLink
                key={link.href}
                active={isActive(link.href)}
                className={cn(
                  "text-sm font-semibold transition-colors hover:text-forest",
                  isActive(link.href) ? "text-forest" : "text-muted",
                )}
              />
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "text-sm font-semibold transition-colors hover:text-forest",
                  isActive(link.href) ? "text-forest" : "text-muted",
                )}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwitcher className="hidden md:block" />
          {isAuthenticated && user ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-2.5 shadow-sm transition hover:bg-background"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-xs font-bold text-forest"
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
                  {user.image ? "" : initials(user.name)}
                </span>
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {dropdownOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-border bg-surface p-2 shadow-xl"
                >
                  <div className="border-b border-border px-3 py-3">
                    <p className="truncate text-sm font-bold text-foreground">
                      {user.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted">
                      {user.email}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>

                  <Link
                    href={DASHBOARD_HOME[user.role]}
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="mt-2 block rounded-xl px-3 py-2 text-sm font-semibold text-foreground hover:bg-background"
                  >
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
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
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:bg-background"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-forest px-4 text-sm font-semibold text-white hover:bg-forest/90"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="shrink-0 rounded-xl border border-border bg-surface p-2.5 text-foreground transition hover:bg-background md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {isAuthenticated && user ? (
              <div className="mb-3 flex items-center gap-3 rounded-2xl border border-border bg-background p-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-forest"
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
                  {user.image ? "" : initials(user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
            ) : null}

            {publicLinks.map((link) =>
              link.href === "/ai" ? (
                <AiAssistantLink
                  key={link.href}
                  active={isActive(link.href)}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-3 text-sm font-semibold",
                    isActive(link.href)
                      ? "bg-emerald-50 text-forest"
                      : "text-muted hover:bg-background",
                  )}
                />
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-3 text-sm font-semibold",
                    isActive(link.href)
                      ? "bg-emerald-50 text-forest"
                      : "text-muted hover:bg-background",
                  )}
                >
                  {link.label}
                </Link>
              ),
            )}

            <div className="my-2 border-t border-border pt-3">
              <ThemeSwitcher variant="inline" />
            </div>

            {isAuthenticated && user ? (
              <>
                <Link
                  href={DASHBOARD_HOME[user.role]}
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center rounded-xl bg-forest px-3 py-3 text-sm font-semibold text-white"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loggingOut ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-3 text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-forest px-3 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
