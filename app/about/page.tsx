import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS} from "@/lib/tools";
import { BASE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title:       "About",
  description: "GriffinKit is a free collection of 100+ developer and productivity tools. No sign-up, no paywalls, no ads — just fast, client-side tools that work.",
  alternates: { canonical: `${BASE_URL}/about` },
};

const FEATURES = [
  { title: "100+ free tools",      desc: "Developer and productivity tools all in one place." },
  { title: "No sign-up ever",      desc: "Just open a tool and use it immediately."           },
  { title: "Runs in your browser", desc: "Most tools process your data client-side only."     },
  { title: "No file size limits",  desc: "Image and PDF tools run locally with no restrictions." },
  { title: "Always free",          desc: "No freemium, no paywalls, no tricks. Ever."         },
  { title: "More tools coming",    desc: "New tools added regularly based on what people need."},
] as const;

export default function AboutPage() {
  return (
    <div className="workspace-container tool-workspace flex flex-col gap-10">

      {/* ══ Header ════════════════════════════════════════════ */}
      <section className="flex flex-col gap-5">
        <p className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.08em] leading-none m-0">
          About GriffinKit
        </p>
        <h1 className="workspace-page-title">
          Free tools, no strings attached.
        </h1>
        <p className="text-[18px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-none">
          Built for developers, designers and anyone who just needs to get things done.
        </p>
      </section>

      {/* ══ Mission ═══════════════════════════════════════════ */}
      <section className="flex flex-col gap-5 pb-16 border-b border-[#E5E5E5]">
        <h2 className="text-[22px] font-[700] text-[#0A0A0A] leading-snug tracking-[-0.02em] m-0">
          Why GriffinKit exists
        </h2>
        <div className="flex flex-col gap-4">
          <p className="text-[15px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-none">
            Most tool sites lock basic utilities behind sign-up walls, subscription paywalls, or bury
            them under so many ads they become unusable. A JSON formatter shouldn&apos;t require an account.
            An image compressor shouldn&apos;t ask for your email address. These are simple utilities —
            they should just work.
          </p>
          <p className="text-[15px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-none">
            GriffinKit is different. Every tool is completely free, loads instantly, and requires no account
            of any kind. Most tools — including the image compressor, PDF merger, and all text tools —
            run entirely in your browser. Your files and data{" "}
            <span className="text-[#0A0A0A] font-[500]">never leave your device.</span>
          </p>
          <p className="text-[15px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-none">
            This started as a personal project — a collection of tools I kept reaching for and
            couldn&apos;t find in one clean, fast, no-nonsense place. You can find it at{" "}
            <a
              href={BASE_URL}
              className="text-[#0A0A0A] underline underline-offset-3 hover:no-underline transition-all duration-100"
            >
              griffinkit.tech
            </a>
            .
          </p>
        </div>
      </section>

      {/* ══ Features ══════════════════════════════════════════ */}
      <section className="flex flex-col gap-6">
        <h2 className="text-[22px] font-[700] text-[#0A0A0A] leading-snug tracking-[-0.02em] m-0">
          What&apos;s inside
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FEATURES.map(({ title, desc }) => (
            <div key={title} className="flex flex-col gap-1.5 p-4 category-card">
              <p className="text-[14px] font-[500] text-[#0A0A0A] leading-none m-0 tracking-[-0.01em]">{title}</p>
              <p className="text-[13px] font-[400] text-[#6B6B6B] leading-snug m-0 max-w-none">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ Tools grid ════════════════════════════════════════ */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[22px] font-[700] text-[#0A0A0A] leading-snug tracking-[-0.02em] m-0">
            All {TOOLS.length} tools, free forever
          </h2>
          <p className="text-[14px] font-[400] text-[#6B6B6B] leading-none m-0">
            Click any tool to use it instantly.
          </p>
        </div>
        <Link prefetch={false} href="/tools" className="workspace-link">Browse the tool library →</Link>
      </section>

      {/* ══ CTA ═══════════════════════════════════════════════ */}
      <section className="flex flex-col items-center gap-4 text-center pt-4 pb-2">
        <div className="w-px h-12 bg-[#E5E5E5]" />
        <h2 className="text-[22px] font-[700] text-[#0A0A0A] leading-snug tracking-[-0.02em] m-0">
          Have a tool suggestion?
        </h2>
        <p className="text-[15px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-sm">
          I&apos;m always looking to add tools people actually need. Reach out anytime.
        </p>
        <a
          href="mailto:hello@griffinkit.tech"
          className="workspace-link"
        >
          Suggest a Tool
        </a>
      </section>

    </div>
  );
}
