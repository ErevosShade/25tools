import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="workspace-footer">
      <div className="workspace-container">
        <Link prefetch={false} href="/" className="footer-brand">GriffinKit</Link>
        <nav aria-label="Footer navigation">
          <Link prefetch={false} href="/tools">All tools</Link>
          <Link prefetch={false} href="/about">About</Link>
          <Link prefetch={false} href="/privacy">Privacy</Link>
          <Link prefetch={false} href="/terms">Terms</Link>
          <a href="https://github.com/ErevosShade/25tools">GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
        </nav>
      </div>
    </footer>
  );
}
