import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { CATEGORIES } from "@/data/categories";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-400">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="rounded-sm text-slate-300 transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-slate-300">
      <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative">
        <div className="container-page py-14 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[1.15fr_1.85fr]">
            <div>
              <Logo variant="light" />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
                Spec-first electrical supplies for the people who keep buildings, workshops and job sites
                running. VoltEdge is a fictional brand — this is an interactive portfolio demo, not a real
                store.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm">
                <li className="flex items-center gap-2.5">
                  <Mail size={15} className="shrink-0 text-amber-400" aria-hidden="true" />
                  <span>support@voltedge.example</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone size={15} className="shrink-0 text-amber-400" aria-hidden="true" />
                  <span>
                    +1 (206) 555-0142 <span className="text-xs text-slate-400">(demo number)</span>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock size={15} className="shrink-0 text-amber-400" aria-hidden="true" />
                  <span>Mon–Fri, 7:00am–6:00pm PT</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin size={15} className="shrink-0 text-amber-400" aria-hidden="true" />
                  <span>Seattle, WA · Shipping across the US & Canada (demo)</span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              <FooterColumn title="Shop">
                <FooterLink href="/shop">All products</FooterLink>
                <FooterLink href="/shop?availability=on_sale">Offers & sale</FooterLink>
                <FooterLink href="/shop?sort=newest">New arrivals</FooterLink>
                <FooterLink href="/shop?sort=rating">Top rated</FooterLink>
                <FooterLink href="/brands">Our brands</FooterLink>
              </FooterColumn>

              <FooterColumn title="Categories">
                {CATEGORIES.map((category) => (
                  <FooterLink key={category.slug} href={`/categories/${category.slug}`}>
                    {category.shortName}
                  </FooterLink>
                ))}
              </FooterColumn>

              <FooterColumn title="Support">
                <FooterLink href="/about">About VoltEdge</FooterLink>
                <FooterLink href="/faq">Help & FAQ</FooterLink>
                <FooterLink href="/shipping-returns">Shipping & returns</FooterLink>
                <FooterLink href="/image-credits">Image credits</FooterLink>
              </FooterColumn>

              <FooterColumn title="Demo">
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
              <Link href="/shipping-returns" className="rounded-sm transition-colors hover:text-slate-300">
                Shipping & returns
              </Link>
              <Link href="/faq" className="rounded-sm transition-colors hover:text-slate-300">
                FAQ
              </Link>
              <Link href="/image-credits" className="rounded-sm transition-colors hover:text-slate-300">
                Image credits
              </Link>
              <ResetDemoButton tone="on-dark" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
