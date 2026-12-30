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
      className="scroll-mt-28 border-b border-slate-300 p-5 last:border-b-0 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span className="index-tag mt-0.5 shrink-0" aria-hidden="true">
          {index}
        </span>
        <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-navy-950 sm:text-2xl">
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

      <section aria-label="Shipping and returns summary" className="border-b border-slate-300 bg-white">
        <ul className="container-page grid sm:grid-cols-3">
          {summary.map((item) => (
            <li
              key={item.title}
              className="flex gap-3.5 border-b border-slate-200 py-5 last:border-b-0 sm:border-b-0 sm:border-l sm:border-slate-200 sm:px-6 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0"
            >
              <span className="flex size-9 shrink-0 items-center justify-center border border-slate-300 bg-canvas text-navy-950">
                <item.icon size={17} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13px] font-extrabold leading-snug text-navy-950">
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
          <div className="min-w-0 border border-slate-300 border-t-[3px] border-t-navy-950 bg-white">
            <PolicySection id="shipping" index="01" title="Shipping options">
              <p>
                Two flat-rate demo methods are available at checkout. Prices and delivery windows are
                hard-coded estimates for the portfolio demo and do not reflect live carrier rates.
              </p>
              <div className="overflow-x-auto border border-slate-300">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <caption className="sr-only">Available demo shipping methods</caption>
                  <thead>
                    <tr className="border-b border-slate-300 bg-canvas text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                      <th scope="col" className="px-4 py-3 font-extrabold">
                        Method
                      </th>
                      <th scope="col" className="px-4 py-3 font-extrabold">
                        Estimated delivery
                      </th>
                      <th scope="col" className="px-4 py-3 font-extrabold">
                        Price
                      </th>
                      <th scope="col" className="px-4 py-3 font-extrabold">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {SHIPPING_METHOD_IDS.map((methodId) => {
                      const option = SHIPPING_OPTIONS[methodId];
                      return (
                        <tr key={methodId} className="align-top">
                          <th scope="row" className="px-4 py-3.5 font-bold text-navy-950">
                            {option.label}
                          </th>
                          <td className="px-4 py-3.5 text-slate-600">{option.estimate}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-bold tabular-nums text-navy-950">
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
                <div className="border-l-2 border-amber-500 bg-canvas px-4 py-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-slate-500">
                    Free standard shipping
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    Unlocks automatically when the merchandise subtotal{" "}
                    <span className="font-semibold text-navy-950">after discounts</span> reaches{" "}
                    {threshold}. The cart shows how much more is needed.
                  </p>
                </div>
                <div className="border-l-2 border-amber-500 bg-canvas px-4 py-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-slate-500">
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
                <span className="font-semibold text-navy-950">only one can be applied per order</span>.
                Discounts reduce merchandise before tax, and the {threshold} free-shipping threshold is
                checked after the discount is applied.
              </p>
              <ul className="grid gap-3 sm:grid-cols-3">
                {DISCOUNT_CODES.map((code) => {
                  const discount = DISCOUNTS[code];
                  return (
                    <li key={code} className="border border-slate-300 bg-canvas p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex bg-navy-950 px-2 py-1 font-mono text-xs font-bold tracking-wide text-amber-400">
                          {code}
                        </span>
                        <Badge tone="accent">{discount.shortLabel}</Badge>
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                        {discount.description}
                      </p>
                      <p className="mt-2.5 text-[11px] font-semibold text-slate-500">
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
                <span className="font-semibold text-navy-950">{taxRate} tax estimate</span> to
                discounted merchandise only. Shipping charges are not taxed. This mirrors a simplified
                sales-tax calculation and is not a real tax engine.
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
                moves the order into <span className="font-semibold text-navy-950">Processing</span>.
                From there, its status is advanced manually in the admin demo. No confirmation email
                is sent — the on-screen confirmation and your account order history are the only
                records.
              </p>
            </PolicySection>

            <PolicySection id="returns" index="05" title="Returns & warranty (illustrative)">
              <p>
                If VoltEdge were a real store, this would be the returns summary. As written, it is
                fictional policy copy: there is no return address, no refunds team and no warranty
                registration.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-slate-300 border-t-2 border-t-navy-950 bg-canvas p-4">
                  <h3 className="text-sm font-extrabold text-navy-950">
                    What would be eligible
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-600">
                    <li>Unused, unopened items in their original packaging</li>
                    <li>Requests made within 30 days of the delivery date</li>
                    <li>With the order number and proof of purchase</li>
                    <li>Custom or special-order items would be non-returnable</li>
                  </ul>
                </div>
                <div className="border border-slate-300 border-t-2 border-t-navy-950 bg-canvas p-4">
                  <h3 className="text-sm font-extrabold text-navy-950">
                    Refunds &amp; warranty
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-600">
                    <li>Refunds would go to the original payment method in 5–10 business days</li>
                    <li>Original shipping would be refunded only for our error or a defective item</li>
                    <li>Return shipping would be the customer&rsquo;s responsibility unless agreed</li>
                    <li>Defective products would be covered for 12 months from purchase</li>
                  </ul>
                </div>
              </div>
              <div className="border-l-2 border-amber-500 bg-canvas px-4 py-3.5">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  <span className="font-semibold text-navy-950">How to start a return:</span> email{" "}
                  <span className="font-semibold">support@voltedge.example</span> with your order
                  number and reason for return. In this demo, emails to that address are not monitored
                  and no return can be processed.
                </p>
              </div>
            </PolicySection>

            <PolicySection id="cancellations" index="06" title="Order changes & cancellations">
              <p>
                In the demo, an order can be cancelled from the admin dashboard while its status is{" "}
                <span className="font-semibold text-navy-950">Processing</span> or{" "}
                <span className="font-semibold text-navy-950">Packed</span>. Once an order is Shipped or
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
              className="border border-slate-300 border-t-[3px] border-t-navy-950 bg-white p-5"
            >
              <h2 className="font-display text-base font-extrabold tracking-[-0.02em] text-navy-950">
                At a glance
              </h2>
              <dl className="mt-4 divide-y divide-slate-200 text-sm">
                <div className="flex items-baseline justify-between gap-3 pb-3">
                  <dt className="text-slate-600">Standard Ground</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-extrabold leading-none tabular-nums text-navy-950">
                      {standard}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">Free from {threshold}</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-slate-600">Express</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-extrabold leading-none tabular-nums text-navy-950">
                      {express}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">1–2 business days</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-slate-600">Sales tax</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-extrabold leading-none tabular-nums text-navy-950">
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
                    <span className="block font-display text-lg font-extrabold leading-none text-navy-950">
                      30 days
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500">Unused &amp; unopened</span>
                  </dd>
                </div>
              </dl>
              <ButtonLink href="/faq#shipping-delivery" variant="outline" size="sm" className="mt-4 w-full">
                Shipping FAQ
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </section>

            <section className="relative overflow-hidden border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white">
              <div
                className="blueprint-grid pointer-events-none absolute inset-0 opacity-50"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="flex size-9 items-center justify-center bg-amber-500 text-navy-950">
                  <Info size={18} aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-base font-extrabold tracking-[-0.02em] text-white">
                  This is a demo policy
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  VoltEdge is fictional. No orders are packed or shipped, no payments are taken and no
                  refunds can be issued. Estimates are illustrative and do not reflect real carrier
                  rates or tax rules.
                </p>
                <ButtonLink href="/about#demo" variant="outline-light" size="sm" className="mt-4 w-full">
                  How the demo works
                </ButtonLink>
              </div>
            </section>

            <section aria-label="Contact support" className="border border-slate-300 bg-white p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold tracking-[-0.02em] text-navy-950">
                <Mail size={16} className="text-amber-700" aria-hidden="true" />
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
