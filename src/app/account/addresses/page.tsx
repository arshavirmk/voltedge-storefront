import type { Metadata } from "next";
import { AddressBook } from "@/components/account/address-book";
import { PageHero } from "@/components/ui/page-hero";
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
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Addresses" },
        ]}
        label="Account desk / Addresses"
        title="Address book"
        description="Add, edit or remove delivery addresses for your local demo account. One address is always marked as the default."
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AddressBook />
        </div>
      </section>
    </>
  );
}
