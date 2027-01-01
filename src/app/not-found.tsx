import { ArrowRight, ArrowUpRight, Zap } from "lucide-react";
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
    <section className="relative overflow-hidden bg-canvas">
      <div
        className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-75"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-8 size-[30rem] rounded-full bg-volt/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative py-12 sm:py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-3 text-volt-deep">
              <span className="h-px w-7 shrink-0 bg-volt" aria-hidden="true" />
              Error 404 · Circuit open
            </p>
            <h1 className="type-condensed mt-4 text-[clamp(3.3rem,6.9vw,6.2rem)] leading-[0.94] text-ink">
              This page tripped a breaker.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
              We couldn&apos;t find the page you were looking for. The link may be outdated, or the
              product might have been removed from your local demo catalog. Let&apos;s get you back to
              something that works.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/" variant="primary">
                Back to homepage
              </ButtonLink>
              <ButtonLink href="/shop" variant="outline">
                Browse the shop
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
            </div>

            <div className="mt-10 max-w-lg rounded-[24px] border border-line bg-white p-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Popular destinations
              </p>
              <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-5">
                {POPULAR_LINKS.map((link) => (
                  <li key={link.href} className="border-b border-line last:border-b-0 sm:border-b-0">
                    <Link
                      href={link.href}
                      className="group flex items-center justify-between gap-3 rounded-lg py-2.5 text-sm font-medium text-ink transition-colors hover:text-volt-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-slate-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-volt"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white shadow-[0_40px_100px_-40px_rgba(23,43,70,0.7)] sm:p-7">
              <div
                className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                    <span className="size-2 rounded-full bg-aqua" aria-hidden="true" />
                    Circuit status
                  </span>
                  <span className="rounded-full border border-aqua/50 bg-aqua/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-aqua">
                    Open
                  </span>
                </div>

                <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden py-8 sm:min-h-[330px]">
                  <span
                    className="pointer-events-none select-none font-display text-[clamp(8rem,20vw,13rem)] font-semibold leading-none tracking-[-0.06em] text-white/[0.07]"
                    aria-hidden="true"
                  >
                    404
                  </span>
                  <span
                    className="absolute left-3 top-1/2 h-px w-[22%] bg-gradient-to-r from-transparent to-aqua/70"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute right-3 top-1/2 h-px w-[22%] bg-gradient-to-l from-transparent to-aqua/70"
                    aria-hidden="true"
                  />
                  <span className="relative flex size-20 items-center justify-center rounded-[24px] bg-volt text-white shadow-[0_0_50px_-4px_rgba(36,107,253,0.75)] sm:size-24">
                    <Zap size={38} aria-hidden="true" />
                  </span>
                </div>

                <dl className="grid grid-cols-2 border-t border-white/10 text-sm">
                  <div className="border-r border-white/10 py-4 pr-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                      Request
                    </dt>
                    <dd className="mt-1.5 font-display text-base font-medium text-white">
                      Unresolved
                    </dd>
                  </div>
                  <div className="py-4 pl-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                      Next step
                    </dt>
                    <dd className="mt-1.5 font-display text-base font-medium text-white">
                      Reclose the circuit
                    </dd>
                  </div>
                </dl>

                <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-300">
                  Check the address, or return to a known circuit using the links opposite.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
