import type { Metadata } from "next";
import { ProfileForm } from "@/components/account/profile-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Account", href: "/account" },
              { label: "Profile & security" },
            ]}
          />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Profile & security
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Edit your local demo account details and review how demo credentials are handled in this
            project.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <ProfileForm />
        </div>
      </section>
    </>
  );
}
