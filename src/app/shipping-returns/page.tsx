import { ArrowRight, Info, Mail, Package, RotateCcw, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { COUNTRIES } from "@/data/users";
import { formatCurrency } from "@/lib/format";
import { breadcrumbJsonLd } from "@/lib/json-ld";
import {
  DISCOUNTS,
  DISCOUNT_CODES,
  EXPRESS_SHIPPING_CENTS,
  FREE_STANDARD_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_METHOD_IDS,
  SHIPPING_OPTIONS,
  STANDARD_SHIPPING_CENTS,
  TAX_RATE_BPS,
} from "@/lib/pricing";
import { buildPageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Illustrative demo shipping and returns policy for VoltEdge: flat-rate shipping options, free-shipping threshold, promo codes, tax estimate, supported countries and a 30-day returns summary.";

export const metadata: Metadata = buildPageMetadata({
  title: "Shipping & Returns",
  description: DESCRIPTION,
  path: "/shipping-returns",
});

function PolicySection({
  id,
  index,
  title,
  children,
}: {
  id?: string;
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="scroll-mt-28 border-b border-line p-5 last:border-b-0 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-mist font-mono text-[10px] font-semibold tracking-[0.04em] text-volt-deep"
          aria-hidden="true"
        >
          {index}
        </span>
        <h2 className="type-condensed text-[1.6rem] font-semibold leading-tight text-ink sm:text-[1.9rem]">
          {title}
        </h2>
      </div>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}

export default function ShippingReturnsPage() {
  const taxRate = `${(TAX_RATE_BPS / 100).toFixed(2)}%`;
  const threshold = formatCurrency(FREE_STANDARD_SHIPPING_THRESHOLD_CENTS);
  const standard = formatCurrency(STANDARD_SHIPPING_CENTS);
  const express = formatCurrency(EXPRESS_SHIPPING_CENTS);

  const summary: Array<{ icon: LucideIcon; title: string; description: string }> = [
    {
      icon: Truck,
      title: `Free standard shipping from ${threshold}`,
      description: "Based on discounted merchandise after any promo code, before tax.",
    },
    {
      icon: Package,
      title: `${standard} standard · ${express} express`,
      description: "Flat demo rates. No live carrier quotes or real parcels.",
    },
    {
      icon: RotateCcw,
      title: "30-day returns (illustrative)",
      description: "Unused and unopened items in original packaging — if this were a real store.",
    },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shipping & returns", path: "/shipping-returns" },
        ])}
      />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shipping & returns" }]}
        label="Policies / Illustrative demo terms"
        title="Shipping & returns"
        description="VoltEdge is a fictional store, so this page is an illustrative policy rather than a commercial offer. It does, however, describe exactly how the demo checkout calculates shipping, discounts and tax."
        size="lg"
        titleTransform="normal"
      />

      <section aria-label="Shipping and returns summary" className="bg-white">
        <ul className="container-page grid sm:grid-cols-3">
          {summary.map((item) => (
            <li
              key={item.title}
              className="flex gap-3.5 border-b border-line py-5 last:border-b-0 sm:border-b-0 sm:border-l sm:border-line sm:px-6 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-mist text-volt-deep">
                <item.icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold leading-snug text-ink">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                  {item.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start xl:gap-8">
          <div className="min-w-0 overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_80px_-52px_rgba(23,43,70,0.35)]">
            <PolicySection id="shipping" index="01" title="Shipping options">
              <p>
                Two flat-rate demo methods are available at checkout. Prices and delivery windows are
                hard-coded estimates for the portfolio demo and do not reflect live carrier rates.
              </p>
              <div
                role="region"
                aria-label="Available demo shipping methods"
                tabIndex={0}
                className="overflow-x-auto rounded-2xl border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
              >
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <caption className="sr-only">Available demo shipping methods</caption>
                  <thead>
                    <tr className="border-b border-line bg-mist text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Method
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Estimated delivery
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Price
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SHIPPING_METHOD_IDS.map((methodId) => {
                      const option = SHIPPING_OPTIONS[methodId];
                      return (
                        <tr key={methodId} className="align-top">
                          <th scope="row" className="px-4 py-3.5 font-semibold text-ink">
                            {option.label}
                          </th>
                          <td className="px-4 py-3.5 text-slate-600">{option.estimate}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-ink">
                            {formatCurrency(option.priceCents)}
                          </td>
                          <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                            {methodId === "standard"
                              ? `Free when discounted merchandise totals ${threshold} or more, or when FREESHIP is applied.`
                              : "Flat demo rate; the FREESHIP code does not discount express shipping."}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-mist px-4 py-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
                    Free standard shipping
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    Unlocks automatically when the merchandise subtotal{" "}
                    <span className="font-semibold text-ink">after discounts</span> reaches{" "}
                    {threshold}. The cart shows how much more is needed.
                  </p>
                </div>
                <div className="rounded-2xl bg-mist px-4 py-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
                    Business days only
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    Estimates count Monday to Friday and exclude public holidays. Nothing is actually
                    picked, packed or dispatched.
                  </p>
                </div>
              </div>
            </PolicySection>

            <PolicySection id="discounts" index="02" title="Promo codes & discounts">
              <p>
                Three demo codes exist and{" "}
                <span className="font-semibold text-ink">only one can be applied per order</span>.
                Discounts reduce merchandise before tax, and the {threshold} free-shipping threshold is
                checked after the discount is applied.
              </p>
              <ul className="grid gap-3 sm:grid-cols-3">
                {DISCOUNT_CODES.map((code) => {
                  const discount = DISCOUNTS[code];
                  return (
                    <li key={code} className="rounded-2xl border border-line bg-mist/60 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-aqua">
                          {code}
                        </span>
                        <Badge tone="accent">{discount.shortLabel}</Badge>
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                        {discount.description}
                      </p>
                      <p className="mt-2.5 text-[11px] font-medium text-slate-500">
                        {discount.minMerchandiseCents > 0
                          ? `Requires ${formatCurrency(discount.minMerchandiseCents)}+ merchandise`
                          : "No minimum spend"}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <p className="text-xs text-slate-500">
                Try a code in the cart summary — it is validated against the current merchandise total
                and explains itself if the minimum is not met. Codes are case-insensitive.
              </p>
            </PolicySection>

            <PolicySection id="tax" index="03" title="Taxes & duties">
              <p>
                The demo applies a flat{" "}
                <span className="font-semibold text-ink">{taxRate} tax estimate</span> to discounted
                merchandise only. Shipping charges are not taxed. This mirrors a simplified sales-tax
                calculation and is not a real tax engine.
              </p>
              <p>
                Duties, import VAT and customs brokerage are not calculated for cross-border addresses.
                In a real store, those charges would depend on the destination and product
                classifications.
              </p>
            </PolicySection>

            <PolicySection id="processing" index="04" title="Countries, processing & delivery">
              <p>
                The checkout form accepts addresses in {COUNTRIES.length} countries. Shipping charges
                and delivery windows stay flat demo values regardless of destination.
              </p>
              <ul className="flex flex-wrap gap-2">
                {COUNTRIES.map((country) => (
                  <li key={country}>
                    <Badge tone="neutral">{country}</Badge>
                  </li>
                ))}
              </ul>
              <p>
                Placing a demo order saves it to this browser immediately, decrements demo stock and
                moves the order into <span className="font-semibold text-ink">Processing</span>. From
                there, its status is advanced manually in the admin demo. No confirmation email is
                sent — the on-screen confirmation and your account order history are the only records.
              </p>
            </PolicySection>

            <PolicySection id="returns" index="05" title="Returns & warranty (illustrative)">
              <p>
                If VoltEdge were a real store, this would be the returns summary. As written, it is
                fictional policy copy: there is no return address, no refunds team and no warranty
                registration.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-mist/60 p-4">
                  <h3 className="text-sm font-semibold text-ink">What would be eligible</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-600 marker:text-volt">
                    <li>Unused, unopened items in their original packaging</li>
                    <li>Requests made within 30 days of the delivery date</li>
                    <li>With the order number and proof of purchase</li>
                    <li>Custom or special-order items would be non-returnable</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-line bg-mist/60 p-4">
                  <h3 className="text-sm font-semibold text-ink">Refunds &amp; warranty</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-600 marker:text-volt">
                    <li>Refunds would go to the original payment method in 5–10 business days</li>
                    <li>Original shipping would be refunded only for our error or a defective item</li>
                    <li>Return shipping would be the customer&rsquo;s responsibility unless agreed</li>
                    <li>Defective products would be covered for 12 months from purchase</li>
                  </ul>
                </div>
              </div>
              <div className="rounded-2xl border border-volt/20 bg-volt/[0.06] px-4 py-3.5">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  <span className="font-semibold text-ink">How to start a return:</span> email{" "}
                  <span className="font-semibold">support@voltedge.example</span> with your order
                  number and reason for return. In this demo, emails to that address are not monitored
                  and no return can be processed.
                </p>
              </div>
            </PolicySection>

            <PolicySection id="cancellations" index="06" title="Order changes & cancellations">
              <p>
                In the demo, an order can be cancelled from the admin dashboard while its status is{" "}
                <span className="font-semibold text-ink">Processing</span> or{" "}
                <span className="font-semibold text-ink">Packed</span>. Once an order is Shipped or
                Delivered, the status buttons for earlier stages are disabled. For this fictional
                store, changes or cancellations after dispatch would be handled through the returns
                process above.
              </p>
              <p className="text-xs text-slate-500">
                Admin status changes never alter product stock or totals, and cancelling an order does
                not restock its items.
              </p>
            </PolicySection>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
            <section
              aria-label="Shipping and returns at a glance"
              className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_60px_-48px_rgba(23,43,70,0.4)]"
            >
              <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-ink">
                At a glance
              </h2>
              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="flex items-baseline justify-between gap-3 pb-3">
                  <dt className="text-slate-600">Standard Ground</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-semibold leading-none tabular-nums text-ink">
                      {standard}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      Free from {threshold}
                    </span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-slate-600">Express</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-semibold leading-none tabular-nums text-ink">
                      {express}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      1–2 business days
                    </span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-slate-600">Sales tax</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-semibold leading-none tabular-nums text-ink">
                      {taxRate}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      Discounted merchandise
                    </span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 pt-3">
                  <dt className="text-slate-600">Returns window</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-semibold leading-none text-ink">
                      30 days
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      Unused &amp; unopened
                    </span>
                  </dd>
                </div>
              </dl>
              <ButtonLink
                href="/faq#shipping-delivery"
                variant="outline"
                size="sm"
                className="mt-4 w-full"
              >
                Shipping FAQ
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </section>

            <section className="relative overflow-hidden rounded-[24px] bg-ink p-5 text-white">
              <div
                className="blueprint-grid pointer-events-none absolute inset-0 opacity-50"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-aqua text-ink">
                  <Info size={19} aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-base font-semibold tracking-[-0.02em] text-white">
                  This is a demo policy
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  VoltEdge is fictional. No orders are packed or shipped, no payments are taken and no
                  refunds can be issued. Estimates are illustrative and do not reflect real carrier
                  rates or tax rules.
                </p>
                <ButtonLink
                  href="/about#demo"
                  variant="outline-light"
                  size="sm"
                  className="mt-4 w-full"
                >
                  How the demo works
                </ButtonLink>
              </div>
            </section>

            <section aria-label="Contact support" className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-ink">
                <Mail size={16} className="text-volt-deep" aria-hidden="true" />
                Questions?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                support@voltedge.example
                <br />
                +1 (206) 555-0142 (demo number)
                <br />
                Mon–Fri, 7:00am–6:00pm PT
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Fictional contact details created for this portfolio demo. Not monitored.
              </p>
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}
