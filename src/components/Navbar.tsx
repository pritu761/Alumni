"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  Menu,
  X,
  Users,
  Calendar,
  Briefcase,
  BookOpen,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sun,
  Moon,
  LayoutDashboard,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/format";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigation = [
    { name: "Directory", href: "/alumni", icon: Users },
    { name: "Events", href: "/events", icon: Calendar },
    { name: "Jobs", href: "/jobs", icon: Briefcase },
    { name: "Mentorship", href: "/mentorship", icon: BookOpen },
    { name: "Giving", href: "/donations", icon: HeartHandshake },
    ...(isAuthenticated && user?.role === "ADMIN"
      ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }]
      : []),
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "border-b border-border bg-background/90 backdrop-blur-md shadow-[0_1px_0_0_rgba(0,0,0,0.03)]"
          : "border-b border-border/60 bg-background/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform duration-200 group-hover:scale-[1.03]">
              <GraduationCap className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[17px] font-semibold tracking-tight text-foreground">
                Alumni Network
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Est. Community
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5">
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-gold"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <Button variant="ghost" size="icon" asChild className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground">
              <Link href="/search" aria-label="Search network">
                <Search className="h-4 w-4" />
              </Link>
            </Button>

            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground"
              >
                {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            )}

            <div className="mx-1 h-5 w-px bg-border" />

            {!isLoading && (
              <>
                {isAuthenticated && user ? (
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild className="h-9 gap-2 rounded-md px-2.5">
                      <Link href="/dashboard">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                          {getInitials(user.name)}
                        </span>
                        <span className="hidden xl:inline max-w-[120px] truncate text-sm font-medium">
                          {user.name.split(/\s+/).find((p) => !/^(dr|prof|mr|mrs|ms)\.?$/i.test(p)) || user.name}
                        </span>
                        <LayoutDashboard className="h-3.5 w-3.5 text-muted-foreground xl:hidden" />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={logout}
                      className="h-9 gap-1.5 rounded-md px-3 text-muted-foreground hover:text-foreground"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span className="hidden lg:inline">Sign out</span>
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild className="h-9 rounded-md px-3">
                      <Link href="/auth/login">Sign in</Link>
                    </Button>
                    <Button size="sm" asChild className="h-9 rounded-md px-4 bg-primary text-primary-foreground hover:bg-primary/90">
                      <Link href="/auth/register">Join network</Link>
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex items-center gap-1 md:hidden">
            <Button variant="ghost" size="icon" asChild className="h-9 w-9 text-muted-foreground">
              <Link href="/search" aria-label="Search network">
                <Search className="h-4 w-4" />
              </Link>
            </Button>
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="h-9 w-9 text-muted-foreground"
              >
                {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="h-9 w-9"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-4">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                {!isLoading &&
                  (isAuthenticated && user ? (
                    <>
                      <Button asChild variant="outline" className="w-full justify-start gap-2">
                        <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                          <LayoutDashboard className="h-4 w-4" /> Dashboard ({user.name})
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setIsOpen(false);
                          logout();
                        }}
                        className="w-full justify-start gap-2 text-muted-foreground"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                          Sign in
                        </Link>
                      </Button>
                      <Button asChild className="w-full bg-primary text-primary-foreground">
                        <Link href="/auth/register" onClick={() => setIsOpen(false)}>
                          Join network
                        </Link>
                      </Button>
                    </>
                  ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
