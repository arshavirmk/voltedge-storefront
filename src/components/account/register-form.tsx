"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, CircleAlert, CircleCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCurrentUser } from "@/components/account/use-current-user";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-controls";
import { getSafeRedirect } from "@/lib/redirect";
import { registerSchema, type RegisterValues } from "@/lib/validation";
import { useDemoStore } from "@/store/use-demo-store";

function RegisterSkeleton() {
  return (
    <div
      className="h-[640px] animate-pulse rounded-3xl border border-slate-200 bg-white lg:h-[620px]"
      aria-hidden="true"
    />
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { hydrated, user } = useCurrentUser();
  const registerAccount = useDemoStore((state) => state.register);
  const signOut = useDemoStore((state) => state.signOut);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const redirect = getSafeRedirect(searchParams.get("redirect"));
  const signInHref =
    redirect !== "/account" ? `/sign-in?redirect=${encodeURIComponent(redirect)}` : "/sign-in";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  if (!hydrated) return <RegisterSkeleton />;

  if (user) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <CircleCheck size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
          You’re already signed in
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Signed in as <span className="font-semibold text-navy-900">{user.name}</span> ({user.email}
          ). You can continue with this session, or sign out to create another local account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href={redirect} variant="secondary">
            {redirect === "/checkout" ? "Continue to checkout" : "Go to your account"}
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              signOut();
              toast({ title: "Signed out", description: "You can create another local account now.", variant: "info" });
            }}
          >
            Sign out to register another account
          </Button>
        </div>
      </div>
    );
  }

  const onSubmit = (values: RegisterValues) => {
    setSubmitError(null);
    const result = registerAccount({
      name: values.name,
      email: values.email,
      phone: values.phone,
      password: values.password,
      confirmPassword: values.confirmPassword,
    });

    if (result.ok) {
      toast({
        title: "Local account created",
        description: "You’re signed in on this browser.",
        variant: "success",
      });
      router.push(redirect);
      return;
    }

    const fieldErrors = result.fieldErrors ?? {};
    for (const key of ["name", "email", "phone", "password"] as const) {
      const message = fieldErrors[key];
      if (message) setError(key, { type: "server", message });
    }
    setSubmitError(result.message);
    toast({ title: "Could not create account", description: result.message, variant: "error" });
  };

  return (
    <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="eyebrow text-amber-600">Create an account</p>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
          Set up a local demo account
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Keep your demo orders and delivery addresses together in this browser. No email
          verification and nothing is sent anywhere.
        </p>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-800"
            >
              <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <FormField label="Full name" htmlFor="register-name" error={errors.name?.message}>
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="Alex Morgan"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              {...register("name")}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Email address" htmlFor="register-email" error={errors.email?.message}>
              <Input
                id="register-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "register-email-error" : undefined}
                {...register("email")}
              />
            </FormField>
            <FormField
              label="Phone number"
              htmlFor="register-phone"
              optional
              error={errors.phone?.message}
            >
              <Input
                id="register-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(206) 555-0142"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "register-phone-error" : undefined}
                {...register("phone")}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Password"
              htmlFor="register-password"
              error={errors.password?.message}
              hint="At least 8 characters with a letter and a number."
            >
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "register-password-error" : "register-password-hint"
                }
                {...register("password")}
              />
            </FormField>
            <FormField
              label="Confirm password"
              htmlFor="register-confirm-password"
              error={errors.confirmPassword?.message}
            >
              <Input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? "register-confirm-password-error" : undefined
                }
                {...register("confirmPassword")}
              />
            </FormField>
          </div>

          <Button type="submit" size="lg" className="w-full">
            Create local account
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-5 text-sm text-slate-600">
          Already have a local account?{" "}
          <Link
            href={signInHref}
            className="rounded-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
          >
            Sign in instead
          </Link>
        </p>
      </div>

      <div className="relative overflow-hidden bg-navy-950 p-6 text-white sm:p-8 lg:p-10">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-amber-300">
            <ShieldCheck size={13} aria-hidden="true" />
            Local demo account
          </span>
          <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em]">
            Keep your demo work in one place
          </h3>
          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-300">
            {[
              "Save delivery addresses for quicker demo checkout.",
              "Track demo orders and their statuses from one place.",
              "Update contact details whenever you like.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
              How demo accounts work
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Accounts live only in this browser&apos;s local demo data. Passwords are obfuscated
              locally — not encrypted, not sent anywhere and not real security. Never use a real
              password here.
            </p>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Prefer to look around first?{" "}
            <Link
              href={signInHref}
              className="rounded-sm font-bold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:decoration-amber-300"
            >
              Use the published demo credentials
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
