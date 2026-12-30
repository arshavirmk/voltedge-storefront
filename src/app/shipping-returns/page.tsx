import { ArrowRight, Info, Mail, Package, RotateCcw, Truck } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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

function Card({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-navy-950 sm:text-2xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}

export default function ShippingReturnsPage() {
  const taxRate = `${(TAX_RATE_BPS / 100).toFixed(2)}%`;
  const threshold = formatCurrency(FREE_STANDARD_SHIPPING_THRESHOLD_CENTS);
  const standard = formatCurrency(STANDARD_SHIPPING_CENTS);
  const express = formatCurrency(EXPRESS_SHIPPING_CENTS);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shipping & returns", path: "/shipping-returns" },
        ])}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70"
          aria-hidden="true"
        />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Shipping & returns" }]}
          />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] font-bold text-slate-500">Policies</span>
              Illustrative demo terms
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-navy-950 sm:text-[2.6rem]">
              Shipping &amp; returns
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              VoltEdge is a fictional store, so this page is an illustrative policy rather than a
              commercial offer. It does, however, describe exactly how the demo checkout calculates
              shipping, discounts and tax.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Truck size={18} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-extrabold text-navy-950">
                Free standard shipping from {threshold}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Based on discounted merchandise after any promo code, before tax.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Package size={18} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-extrabold text-navy-950">
                {standard} standard · {express} express
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Flat demo rates. No live carrier quotes or real parcels.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <RotateCcw size={18} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-extrabold text-navy-950">
                30-day returns (illustrative)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Unused and unopened items in original packaging — if this were a real store.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start xl:gap-8">
          <div className="space-y-5">
            <Card id="shipping" title="Shipping options">
              <p>
                Two flat-rate demo methods are available at checkout. Prices and delivery windows are
                hard-coded estimates for the portfolio demo and do not reflect live carrier rates.
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <caption className="sr-only">Available demo shipping methods</caption>
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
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
                  <tbody className="divide-y divide-slate-100">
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
                <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-slate-500">
                    Free standard shipping
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    Unlocks automatically when the merchandise subtotal{" "}
                    <span className="font-semibold text-navy-950">after discounts</span> reaches{" "}
                    {threshold}. The cart shows how much more is needed.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-slate-500">
                    Business days only
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    Estimates count Monday to Friday and exclude public holidays. Nothing is actually
                    picked, packed or dispatched.
                  </p>
                </div>
              </div>
            </Card>

            <Card id="discounts" title="Promo codes & discounts">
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
                    <li key={code} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-navy-950 px-2 py-1 font-mono text-xs font-bold tracking-wide text-amber-400">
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
            </Card>

            <Card id="tax" title="Taxes & duties">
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
            </Card>

            <Card id="processing" title="Countries, processing & delivery">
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
            </Card>

            <Card id="returns" title="Returns & warranty (illustrative)">
              <p>
                If VoltEdge were a real store, this would be the returns summary. As written, it is
                fictional policy copy: there is no return address, no refunds team and no warranty
                registration.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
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
                <div className="rounded-xl border border-slate-200 p-4">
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
              <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  <span className="font-semibold text-navy-950">How to start a return:</span> email{" "}
                  <span className="font-semibold">support@voltedge.example</span> with your order
                  number and reason for return. In this demo, emails to that address are not monitored
                  and no return can be processed.
                </p>
              </div>
            </Card>

            <Card id="cancellations" title="Order changes & cancellations">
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
            </Card>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-[122px]">
            <section
              aria-label="Shipping and returns at a glance"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <h2 className="font-display text-base font-extrabold tracking-[-0.02em] text-navy-950">
                At a glance
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Standard Ground</dt>
                  <dd className="text-right">
                    <span className="block font-bold tabular-nums text-navy-950">{standard}</span>
                    <span className="block text-[11px] text-slate-500">Free from {threshold}</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Express</dt>
                  <dd className="text-right">
                    <span className="block font-bold tabular-nums text-navy-950">{express}</span>
                    <span className="block text-[11px] text-slate-500">1–2 business days</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Sales tax</dt>
                  <dd className="text-right">
                    <span className="block font-bold tabular-nums text-navy-950">{taxRate}</span>
                    <span className="block text-[11px] text-slate-500">
                      Discounted merchandise
                    </span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Returns window</dt>
                  <dd className="text-right">
                    <span className="block font-bold text-navy-950">30 days</span>
                    <span className="block text-[11px] text-slate-500">Unused &amp; unopened</span>
                  </dd>
                </div>
              </dl>
              <ButtonLink href="/faq#shipping-delivery" variant="outline" size="sm" className="mt-4 w-full">
                Shipping FAQ
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </section>

            <section className="rounded-2xl bg-navy-950 p-5 text-white shadow-card">
              <span className="flex size-9 items-center justify-center rounded-xl bg-amber-400 text-navy-950">
                <Info size={18} aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-display text-base font-extrabold tracking-[-0.02em]">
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
            </section>

            <section
              aria-label="Contact support"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold tracking-[-0.02em] text-navy-950">
                <Mail size={16} className="text-amber-600" aria-hidden="true" />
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
