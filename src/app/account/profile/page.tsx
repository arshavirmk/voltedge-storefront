import type { Metadata } from "next";
import { ProfileForm } from "@/components/account/profile-form";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Profile & security",
  description:
    "Update the contact details on your local VoltEdge demo account or reset the local demo data.",
  path: "/account/profile",
  noindex: true,
});

export default function AccountProfilePage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Profile & security" },
        ]}
        label="Account desk / Profile"
        title="Profile & security"
        description="Edit your local demo account details and review how demo credentials are handled in this project."
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <ProfileForm />
        </div>
      </section>
    </>
  );
}
