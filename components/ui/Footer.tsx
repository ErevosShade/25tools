import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Lightbulb } from "lucide-react";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export function Footer() {
  return (
    <footer className="workspace-footer">
      <div className="workspace-container workspace-footer-inner">
        <div className="workspace-footer-top">
          <div className="footer-identity">
            <Link prefetch={false} href="/" className="workspace-brand">
              <Image src="/logo.png" alt="" width={24} height={24} className="brand-mark" />
              GriffinKit
            </Link>
            <p className="footer-tagline">
              <span aria-hidden="true" />
              Nothing leaves your browser.
            </p>
          </div>
          <a
            className="workspace-button primary-button footer-cta"
            href="mailto:hello@griffinkit.tech?subject=Tool%20suggestion"
          >
            <Lightbulb size={15} aria-hidden="true" />
            Suggest a tool
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>

        <nav className="workspace-footer-categories" aria-label="Tool categories">
          <a href="/tools">All {TOOLS.length} tools</a>
          {TOOL_CATEGORIES.map((category) => (
            <a key={category} href={`/tools#${CATEGORY_IDS[category]}`}>
              {category}
            </a>
          ))}
        </nav>

        <div className="workspace-footer-bottom">
          <p className="footer-copy">&copy; 2026 GriffinKit &middot; MIT License</p>
          <nav aria-label="Footer navigation">
            <Link prefetch={false} href="/about">About</Link>
            <Link prefetch={false} href="/privacy">Privacy</Link>
            <Link prefetch={false} href="/terms">Terms</Link>
            <a href="mailto:hello@griffinkit.tech">hello@griffinkit.tech</a>
            <a href="https://github.com/ErevosShade/25tools">
              GitHub <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
