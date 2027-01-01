"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AccountLayout } from "@/components/account/account-layout";
import {
  AccountLoadingSkeleton,
  AccountRequired,
} from "@/components/account/account-required";
import { useCurrentUser } from "@/components/account/use-current-user";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-controls";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { formatDate } from "@/lib/format";
import { profileSchema, type ProfileValues } from "@/lib/validation";
import { useDemoStore } from "@/store/use-demo-store";
import type { DemoUser } from "@/types";

export function ProfileForm() {
  const { hydrated, user } = useCurrentUser();

  if (!hydrated) return <AccountLoadingSkeleton />;
  if (!user) return <AccountRequired redirect="/account/profile" />;

  return (
    <AccountLayout active="profile">
      <ProfileContent key={user.id} user={user} />
    </AccountLayout>
  );
}

function ProfileContent({ user }: { user: DemoUser }) {
  const { toast } = useToast();
  const updateProfile = useDemoStore((state) => state.updateProfile);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
  });

  const onSubmit = (values: ProfileValues) => {
    setSubmitError(null);
    const result = updateProfile({
      name: values.name,
      email: values.email,
      phone: values.phone,
    });

    if (result.ok) {
      toast({
        title: "Profile updated",
        description: "Your demo account details were saved in this browser.",
        variant: "success",
      });
      return;
    }

    const fieldErrors = result.fieldErrors ?? {};
    for (const key of ["name", "email", "phone"] as const) {
      const message = fieldErrors[key];
      if (message) setError(key, { type: "server", message });
    }
    setSubmitError(result.message);
    toast({ title: "Could not update profile", description: result.message, variant: "error" });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="type-condensed text-3xl leading-tight tracking-[-0.035em] text-ink">
          Profile &amp; security
        </h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">
          Update the contact details attached to your local demo account. They prefill the demo
          checkout when you are signed in.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <section
          aria-labelledby="profile-details-heading"
          className="rounded-[24px] border border-line bg-white p-4 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.38)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="profile-details-heading"
              className="font-display text-[16px] font-semibold tracking-[-0.015em] text-ink"
            >
              Profile details
            </h3>
            <span className="rounded-full bg-mist px-2.5 py-1 font-mono text-[10px] text-slate-500">
              Member since {formatDate(user.createdAt)}
            </span>
          </div>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-900"
              >
                <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <FormField label="Full name" htmlFor="profile-name" error={errors.name?.message}>
              <Input
                id="profile-name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "profile-name-error" : undefined}
                {...register("name")}
              />
            </FormField>

            <FormField
              label="Email address"
              htmlFor="profile-email"
              error={errors.email?.message}
              hint="Used to sign in and to match guest demo orders placed with this email."
            >
              <Input
                id="profile-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "profile-email-error" : "profile-email-hint"}
                {...register("email")}
              />
            </FormField>

            <FormField
              label="Phone number"
              htmlFor="profile-phone"
              optional
              error={errors.phone?.message}
              hint="Used as the default contact phone for new saved addresses."
            >
              <Input
                id="profile-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "profile-phone-error" : "profile-phone-hint"}
                {...register("phone")}
              />
            </FormField>

            <div className="pt-1">
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </section>

        <div className="space-y-5">
          <section className="rounded-[24px] border border-line bg-white p-4 sm:p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-ink text-aqua">
              <Lock size={18} aria-hidden="true" />
            </span>
            <h3 className="mt-3.5 font-display text-[16px] font-semibold tracking-[-0.015em] text-ink">
              Demo account &amp; security
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              This account exists only in this browser. Its password is kept as a local obfuscation
              digest &mdash; not encryption or production-grade hashing &mdash; and is never sent to a
              server.
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                <span>No email verification, password reset or server-side auth in this demo.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                <span>Never reuse a real password &mdash; the published demo credentials are safe to share.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                <span>Clearing this browser&apos;s site data removes the local account entirely.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-4 sm:p-5">
            <h3 className="font-display text-[16px] font-semibold tracking-[-0.015em] text-ink">
              Need a clean slate?
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Resetting restores the original catalog, sample orders and demo accounts, and clears
              local changes including your session and cart.
            </p>
            <div className="mt-4">
              <ResetDemoButton />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
