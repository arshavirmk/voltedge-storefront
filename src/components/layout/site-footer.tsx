import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { CATEGORIES } from "@/data/categories";

function FooterColumn({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <div>
      <p className="flex items-baseline gap-2 border-b border-white/12 pb-2.5 font-display text-[15px] font-semibold text-white">
        <span className="font-mono text-[9.5px] font-medium tracking-[0.08em] text-aqua">{index}</span>
        {title}
      </p>
      <ul className="mt-3.5 space-y-2.5 text-[13px]">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="group inline-flex rounded-sm text-slate-300 transition-colors hover:text-aqua"
      >
        <span className="border-b border-transparent pb-px transition-colors group-hover:border-aqua/70">
          {children}
        </span>
      </Link>
    </li>
  );
}

const CONTACT = [
  { icon: Mail, text: "support@voltedge.example", suffix: "(fictional · not monitored)" },
  { icon: Phone, text: "+1 (206) 555-0142", suffix: "(demo number)" },
  { icon: Clock, text: "Mon–Fri, 7:00am–6:00pm PT" },
  { icon: MapPin, text: "Seattle, WA · US & Canada shipping (demo)" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-slate-300">
      <div className="h-1 bg-gradient-to-r from-volt via-aqua to-lime" aria-hidden="true" />
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 top-10 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(82,217,232,0.14),transparent_68%)]"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="border-b border-white/10">
          <div className="container-page grid gap-8 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:py-16">
            <div>
              <p className="eyebrow text-aqua">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                VoltEdge line card · Built for the trades
              </p>
              <p className="type-condensed mt-4 max-w-[13ch] text-[clamp(2.9rem,6vw,5.4rem)] text-white">
                Power the next install.
              </p>
            </div>
            <div className="lg:pb-1">
              <p className="max-w-md text-sm leading-relaxed text-slate-300">
                Clear specs, real package quantities and a checkout built for fast procurement. Start with the
                full catalog or ask us to help match a part to the job.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/shop">
                  Browse the catalog
                  <span aria-hidden="true">→</span>
                </ButtonLink>
                <ButtonLink href="/faq" variant="outline-light">
                  Read the FAQ
                  <span aria-hidden="true">→</span>
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>

        <div className="container-page py-12 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_1.95fr]">
            <div>
              <Logo variant="light" />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">
                Spec-first electrical supplies for the people who keep buildings, workshops and job sites
                running. VoltEdge is a fictional brand — this is an interactive portfolio demo, not a real
                store.
              </p>
              <ul className="mt-6 space-y-2.5 text-[13px]">
                {CONTACT.map(({ icon: Icon, text, suffix }) => (
                  <li key={text} className="flex items-start gap-2.5">
                    <Icon size={15} className="mt-0.5 shrink-0 text-aqua" aria-hidden="true" />
                    <span>
                      {text} {suffix ? <span className="text-xs text-slate-400">{suffix}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              <FooterColumn index="01" title="Shop">
                <FooterLink href="/shop">All products</FooterLink>
                <FooterLink href="/shop?availability=on_sale">Offers & sale</FooterLink>
                <FooterLink href="/shop?sort=newest">New arrivals</FooterLink>
                <FooterLink href="/shop?sort=rating">Top rated</FooterLink>
                <FooterLink href="/brands">Our brands</FooterLink>
              </FooterColumn>

              <FooterColumn index="02" title="Categories">
                {CATEGORIES.map((category) => (
                  <FooterLink key={category.slug} href={`/categories/${category.slug}`}>
                    {category.shortName}
                  </FooterLink>
                ))}
              </FooterColumn>

              <FooterColumn index="03" title="Support">
                <FooterLink href="/about">About VoltEdge</FooterLink>
                <FooterLink href="/faq">Help & FAQ</FooterLink>
                <FooterLink href="/shipping-returns">Shipping & returns</FooterLink>
                <FooterLink href="/image-credits">Image credits</FooterLink>
              </FooterColumn>

              <FooterColumn index="04" title="Demo">
                <FooterLink href="/sign-in">Sign in</FooterLink>
                <FooterLink href="/register">Create account</FooterLink>
                <FooterLink href="/account">My account</FooterLink>
                <FooterLink href="/admin/sign-in">Admin demo</FooterLink>
                <FooterLink href="/about#demo">How this demo works</FooterLink>
              </FooterColumn>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="container-page flex flex-col gap-4 py-6 text-xs leading-relaxed text-slate-400 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-2xl">
              © {year} VoltEdge. Fictional brand for portfolio demonstration. No real orders, payments,
              shipments or warranties. Product data, prices and reviews are illustrative.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <Link href="/shipping-returns" className="rounded-sm transition-colors hover:text-slate-200">
                Shipping & returns
              </Link>
              <Link href="/faq" className="rounded-sm transition-colors hover:text-slate-200">
                FAQ
              </Link>
              <Link href="/image-credits" className="rounded-sm transition-colors hover:text-slate-200">
                Image credits
              </Link>
              <ResetDemoButton tone="on-dark" />
            </div>
          </div>
        </div>

        <div className="pointer-events-none relative overflow-hidden" aria-hidden="true">
          <p className="type-condensed -mb-[0.17em] select-none whitespace-nowrap pt-4 text-center text-[clamp(5.5rem,19.5vw,18rem)] font-semibold leading-[0.78] tracking-[-0.06em] text-white/[0.05]">
            VOLTEDGE
          </p>
        </div>
      </div>
    </footer>
  );
}
