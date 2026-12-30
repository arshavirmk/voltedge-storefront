import type { Metadata } from "next";
import { AccountOverview } from "@/components/account/account-overview";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Your account",
  description:
    "View your VoltEdge demo account overview: recent orders, default delivery address and profile settings stored locally in this browser.",
  path: "/account",
  noindex: true,
});

export default function AccountPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Account" }]}
        label="Account desk / Overview"
        title="Your account"
        description="Demo orders, saved addresses and profile details for this browser. Nothing here is synced or shared."
        size="lg"
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOverview />
        </div>
      </section>
    </>
  );
}
