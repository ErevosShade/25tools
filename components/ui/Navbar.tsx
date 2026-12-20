"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { CommandSearch } from "@/components/ui/CommandSearch";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { label: "All Tools", href: "/tools" },
  { label: "Developer", href: "/tools/developer" },
  { label: "PDF", href: "/tools/pdf" },
  { label: "Image", href: "/tools/image" },
  { label: "Text", href: "/tools/text" },
  { label: "About", href: "/about" },
] as const;

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-6xl px-5 h-14 flex items-center justify-between gap-6">

          {/* ── Logo ── */}
          <Link
            href="/"
            className="flex items-center gap-1.5 shrink-0 group"
            aria-label="GriffinKit — home"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A] group-hover:scale-125 transition-transform duration-150" />
            <span className="text-[16px] font-[500] text-[#0A0A0A] leading-none tracking-[-0.02em]">
              <img src="/logo.png" alt="" className="w-6 h-6 object-contain shrink-0" aria-hidden="true" />
            <span>GriffinKit</span>
            </span>
          </Link>

          {/* ── Center nav (desktop) ── */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => {
              const isActive = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-[14px] leading-none transition-colors duration-150",
                    isActive
                      ? "text-[#0A0A0A] font-[500] bg-[#F5F5F5]"
                      : "text-[#6B6B6B] font-[400] hover:text-[#0A0A0A] hover:bg-[#F5F5F5]/70"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* ── Right slot ── */}
          <div className="flex items-center gap-2.5 shrink-0">
            <CommandSearch />
            <ThemeToggle />
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] font-[500] text-[#6B6B6B] leading-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              100% Client-Side
            </span>
            {/* Hamburger (mobile) */}
            <button
              type="button"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              onClick={() => setDrawerOpen((v) => !v)}
              className={cn(
                "md:hidden flex flex-col justify-center items-center",
                "w-8 h-8 gap-[5px] rounded-md text-[#0A0A0A]",
                "transition-colors duration-100 hover:bg-[#F5F5F5]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1"
              )}
            >
              <span className={cn("block w-[18px] h-[1.5px] bg-current rounded-full transition-transform duration-200 origin-center", drawerOpen && "translate-y-[6.5px] rotate-45")} />
              <span className={cn("block w-[18px] h-[1.5px] bg-current rounded-full transition-opacity duration-200",              drawerOpen && "opacity-0")} />
              <span className={cn("block w-[18px] h-[1.5px] bg-current rounded-full transition-transform duration-200 origin-center", drawerOpen && "-translate-y-[6.5px] -rotate-45")} />
            </button>
          </div>

        </div>
      </header>

      {/* ── Overlay ── */}
      <div
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/20 transition-opacity duration-200",
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />

      {/* ── Mobile drawer ── */}
      <div
        id="mobile-drawer"
        role="dialog"
        aria-label="Mobile navigation"
        aria-modal="true"
        className={cn(
          "fixed top-14 left-0 right-0 z-40 bg-white border-b border-[#E5E5E5]",
          "transition-all duration-200 ease-in-out md:hidden",
          drawerOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none"
        )}
      >
        <nav className="flex flex-col px-5 py-3" aria-label="Mobile navigation">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "py-3 border-b border-[#E5E5E5] last:border-none text-[14px] font-[400] leading-none transition-colors duration-100",
                pathname === href ? "text-[#0A0A0A]" : "text-[#6B6B6B] hover:text-[#0A0A0A]"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}