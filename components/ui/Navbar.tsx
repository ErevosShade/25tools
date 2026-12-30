"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitFork, Grid2X2, House, Info, Menu } from "lucide-react";
import { useRef } from "react";
import { CategoryIcon } from "@/components/tools/ToolDirectory";
import { useLibraryCategory } from "@/components/tools/useLibraryCategory";
import { CommandSearch } from "@/components/ui/CommandSearch";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

function Brand() {
  return (
    <Link prefetch={false} href="/" className="workspace-brand">
      <Image src="/logo.png" alt="" width={29} height={29} />
      <span>GriffinKit</span>
    </Link>
  );
}

function WorkspaceNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const category = useLibraryCategory();
  const inLibrary = pathname === "/tools";

  return (
    <nav className="workspace-nav" aria-label="Main navigation">
      <Link prefetch={false} href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={onNavigate}>
        <House size={17} aria-hidden="true" /> Home
      </Link>
      <a href="/tools" aria-current={inLibrary && category === "All" ? "page" : undefined} onClick={onNavigate}>
        <Grid2X2 size={17} aria-hidden="true" /> All tools <span className="nav-count">{TOOLS.length}</span>
      </a>
      <p className="nav-label">Categories</p>
      {TOOL_CATEGORIES.map((item) => (
        <a
          key={item}
          href={`/tools#${CATEGORY_IDS[item]}`}
          aria-current={inLibrary && item === category ? "page" : undefined}
          onClick={onNavigate}
        >
          <CategoryIcon category={item} />
          <span>{item}</span>
          <span className="nav-count">{CATEGORY_COUNTS[item]}</span>
        </a>
      ))}
      <div className="nav-secondary">
        <Link prefetch={false} href="/about" aria-current={pathname === "/about" ? "page" : undefined} onClick={onNavigate}>
          <Info size={17} aria-hidden="true" /> About
        </Link>
        <a href="https://github.com/ErevosShade/25tools" onClick={onNavigate}>
          <GitFork size={17} aria-hidden="true" /> GitHub
        </a>
      </div>
    </nav>
  );
}

export function WorkspaceSidebar() {
  return (
    <aside className="workspace-sidebar">
      <div className="workspace-sidebar-content">
        <Brand />
        <WorkspaceNavigation />
      </div>
    </aside>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const menuButtonRef = useRef<HTMLElement>(null);
  const section = pathname === "/" ? "Home" : pathname.startsWith("/tools") ? "Tool library"
    : ({ "/about": "About", "/privacy": "Privacy", "/terms": "Terms" }[pathname] ?? "GriffinKit");

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  return (
    <header className="workspace-topbar">
      <div className="workspace-topbar-inner workspace-container">
        <span className="workspace-location">{section}</span>
        <div className="workspace-mobile-brand"><Brand /></div>
        <div className="workspace-actions">
          <CommandSearch />
          <ThemeToggle />
          <details
            className="workspace-menu"
            ref={menuRef}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !menuRef.current?.open || event.defaultPrevented) return;
              closeMenu();
              menuButtonRef.current?.focus();
            }}
          >
            <summary className="workspace-icon-button" aria-label="Navigation menu" ref={menuButtonRef}>
              <Menu size={18} aria-hidden="true" />
            </summary>
            <div className="workspace-menu-panel">
              <WorkspaceNavigation onNavigate={closeMenu} />
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
