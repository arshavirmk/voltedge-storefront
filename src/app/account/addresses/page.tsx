import type { Metadata } from "next";
import { AddressBook } from "@/components/account/address-book";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Saved addresses",
  description:
    "Manage delivery addresses saved to your local VoltEdge demo account for faster demo checkout.",
  path: "/account/addresses",
  noindex: true,
});

export default function AccountAddressesPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Account", href: "/account" },
              { label: "Addresses" },
            ]}
          />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Address book
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Add, edit or remove delivery addresses for your local demo account. One address is always
            marked as the default.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AddressBook />
        </div>
      </section>
    </>
  );
}
