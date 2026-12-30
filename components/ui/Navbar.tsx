"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight, ChevronRight, Grid2X2, House, Info, Lightbulb, Menu,
  PanelLeft, Search, Star, X,
} from "lucide-react";
import { useRef, useState } from "react";
import { CategoryIcon } from "@/components/tools/ToolDirectory";
import { useLibraryCategory } from "@/components/tools/useLibraryCategory";
import { CommandSearch, SearchTrigger } from "@/components/ui/CommandSearch";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

function Brand() {
  return (
    <Link prefetch={false} href="/" className="workspace-brand">
      <Image src="/logo.png" alt="" width={31} height={31} className="brand-mark" />
      GriffinKit
    </Link>
  );
}

function WorkspaceNavigation() {
  const pathname = usePathname();
  const category = useLibraryCategory();
  const inLibrary = pathname === "/tools";
  const tool = TOOLS.find((item) => pathname === `/tools/${item.slug}`);

  return (
    <nav className="workspace-nav" aria-label="Main navigation">
      <Link prefetch={false} href="/" aria-current={pathname === "/" ? "page" : undefined}>
        <House size={17} aria-hidden="true" /> Home
      </Link>
      <a href="/tools" aria-current={inLibrary && category === "All" ? "page" : undefined}>
        <Grid2X2 size={17} aria-hidden="true" /> All tools <span className="nav-count">{TOOLS.length}</span>
      </a>
      <a href="/tools#favorites" aria-current={inLibrary && category === "Favorites" ? "page" : undefined}>
        <Star size={17} aria-hidden="true" /> Favorites
      </a>
      <Link prefetch={false} href="/about" aria-current={pathname === "/about" ? "page" : undefined}>
        <Info size={17} aria-hidden="true" /> About
      </Link>
      <p className="nav-label">Categories</p>
      {TOOL_CATEGORIES.map((item) => {
        const href = `/tools#${CATEGORY_IDS[item]}`;
        const label = (
          <>
            <CategoryIcon category={item} />
            <span>{item}</span>
            <span className="nav-count">{CATEGORY_COUNTS[item]}</span>
            <ChevronRight size={13} aria-hidden="true" />
          </>
        );
        if (!tool) return (
          <a key={item} href={href} aria-current={inLibrary && item === category ? "page" : undefined}>
            {label}
          </a>
        );

        const current = tool.category === item;
        const others = TOOLS.filter(entry => entry.category === item && entry !== tool);
        const entries = current ? [tool, ...others.slice(0, 3)] : others.slice(0, 4);
        return (
          <details key={`${item}-${tool.slug}`} className="nav-group" data-category={CATEGORY_IDS[item]} open={current}>
            <summary>{label}</summary>
            <div>
              {entries.map(entry => (
                <Link key={entry.slug} href={`/tools/${entry.slug}`} prefetch={false}
                  aria-current={entry === tool ? "page" : undefined}>{entry.name}</Link>
              ))}
              <a href={href}>All {CATEGORY_COUNTS[item]} <ChevronRight size={13} aria-hidden="true" /></a>
            </div>
          </details>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="sidebar-footer">
      <a className="workspace-button primary-button" href="mailto:hello@griffinkit.tech?subject=Tool%20suggestion">
        <Lightbulb size={16} aria-hidden="true" /> Suggest a tool <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <div>
        <Link prefetch={false} href="/privacy">Privacy</Link>
        <Link prefetch={false} href="/terms">Terms</Link>
        <a href="https://github.com/ErevosShade/25tools">GitHub</a>
      </div>
    </div>
  );
}

function SearchButton() {
  return (
    <SearchTrigger className="command-trigger workspace-icon-button">
      <Search size={17} aria-hidden="true" />
      <span>Search tools</span>
      <kbd aria-hidden="true">Ctrl K</kbd>
    </SearchTrigger>
  );
}

export function WorkspaceSidebar() {
  return (
    <aside className="workspace-sidebar" id="sidebar">
      <Brand />
      <SearchButton />
      <WorkspaceNavigation />
      <SidebarFooter />
    </aside>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(true);
  const section = pathname === "/" ? "Dashboard" : pathname.startsWith("/tools") ? "Tool library"
    : ({ "/about": "About", "/privacy": "Privacy", "/terms": "Terms" }[pathname] ?? "GriffinKit");

  return (
    <header className="workspace-topbar">
      <div className="workspace-topbar-inner workspace-container">
        <div className="workspace-location">
          <button type="button" aria-expanded={expanded} aria-controls="sidebar" aria-label="Toggle sidebar"
            onClick={() => setExpanded(!expanded)}>
            <PanelLeft size={18} aria-hidden="true" />
          </button>
          {section}
        </div>
        <div className="workspace-mobile-brand"><Brand /></div>
        <div className="workspace-actions">
          <SearchButton />
          <a className="repo-link" href="https://github.com/ErevosShade/25tools">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.61c.58.1.79-.25.79-.56v-2.17c-3.23.7-3.91-1.38-3.91-1.38-.53-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.26 3.38.97.11-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.2-3.12-.12-.3-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.08a4.48 4.48 0 0 1 1.2 3.12c0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.07.79 2.16v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
            </svg>
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <ThemeToggle />
          <button type="button" className="workspace-icon-button workspace-menu" aria-label="Navigation menu"
            aria-haspopup="dialog" onClick={() => menuRef.current?.showModal()}>
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <dialog className="workspace-menu-panel" ref={menuRef} aria-label="Navigation menu"
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest("a")) menuRef.current?.close();
        }}>
        <div className="menu-heading">
          <Brand />
          <button type="button" className="workspace-icon-button" aria-label="Close menu" onClick={() => menuRef.current?.close()}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <WorkspaceNavigation />
        <SidebarFooter />
      </dialog>
      <CommandSearch />
    </header>
  );
}
