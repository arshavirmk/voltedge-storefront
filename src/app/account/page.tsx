import type { Metadata } from "next";
import { AccountOverview } from "@/components/account/account-overview";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account" }]} />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Your account
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Demo orders, saved addresses and profile details for this browser. Nothing here is synced
            or shared.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOverview />
        </div>
      </section>
    </>
  );
}
