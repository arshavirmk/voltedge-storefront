import { ArrowRight, Zap } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

const POPULAR_LINKS = [
  { href: "/shop", label: "Shop all products" },
  { href: "/categories/circuit-protection", label: "Circuit protection" },
  { href: "/categories/electrical-tools", label: "Electrical tools" },
  { href: "/faq", label: "Help & FAQ" },
];

export default function NotFound() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden bg-navy-950 py-20 text-white sm:py-28">
      <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="absolute -right-24 top-10 size-80 rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-400 text-navy-950 shadow-[0_16px_40px_-16px_rgba(251,191,36,0.8)]">
            <Zap size={26} aria-hidden="true" />
          </span>
          <p className="eyebrow mt-6 justify-center text-amber-400">Error 404 · Circuit open</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
            This page tripped a breaker.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
            We couldn&apos;t find the page you were looking for. The link may be outdated, or the
            product might have been removed from your local demo catalog. Let&apos;s get you back to
            something that works.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/" variant="primary">
              Back to homepage
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline-light">
              Browse the shop
              <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-white/10 bg-white/5 p-5 text-left backdrop-blur-sm">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-amber-400">
              Popular destinations
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {POPULAR_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-slate-200 underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-amber-400"
                  >
                    {link.label}
                    <ArrowRight
                      size={13}
                      className="text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-400"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
