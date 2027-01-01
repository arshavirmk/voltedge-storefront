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
      className="h-[660px] animate-pulse rounded-[28px] border border-line bg-slate-100 lg:h-[640px]"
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
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
          <CircleCheck size={26} aria-hidden="true" />
        </span>
        <p className="eyebrow relative mt-6 text-volt-deep">Session / Active</p>
        <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink">
          You&rsquo;re already signed in
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
          Signed in as <span className="font-semibold text-ink">{user.name}</span> ({user.email}
          ). You can continue with this session, or sign out to create another local account.
        </p>
        <div className="relative mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink href={redirect}>
            {redirect === "/checkout" ? "Continue to checkout" : "Go to your account"}
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              signOut();
              toast({
                title: "Signed out",
                description: "You can create another local account now.",
                variant: "info",
              });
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
    <div className="grid overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_75px_-48px_rgba(14,34,56,0.5)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="eyebrow text-volt-deep">Create an account</p>
        <h2 className="type-condensed mt-2.5 text-3xl leading-[1.02] tracking-[-0.04em] text-ink sm:text-4xl">
          Set up a local demo account
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Keep your demo orders and delivery addresses together in this browser. No email verification
          and nothing is sent anywhere.
        </p>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-900"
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

        <p className="mt-5 border-t border-line pt-5 text-sm text-slate-600">
          Already have a local account?{" "}
          <Link
            href={signInHref}
            className="rounded-full font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Sign in instead
          </Link>
        </p>
      </div>

      <div className="relative overflow-hidden border-t border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_52%)] p-6 text-white sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
            <ShieldCheck size={13} aria-hidden="true" />
            Local demo account
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-white">
            Keep your demo work in one place
          </h3>
          <ul className="mt-5 border-t border-white/10">
            {[
              "Save delivery addresses for quicker demo checkout.",
              "Track demo orders and their statuses from one place.",
              "Update contact details whenever you like.",
            ].map((item, index) => (
              <li
                key={item}
                className="flex items-start gap-3 border-b border-white/10 py-3.5 text-sm leading-relaxed text-slate-300"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-aqua text-ink">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span>
                  <span className="mr-2 font-mono text-[10px] font-semibold text-aqua">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.055] p-4">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
              How demo accounts work
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Accounts live only in this browser&apos;s local demo data. Passwords are obfuscated
              locally — not encrypted, not sent anywhere and not real security. Never use a real
              password here.
            </p>
          </div>

          <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
            Prefer to look around first?{" "}
            <Link
              href={signInHref}
              className="rounded-full font-semibold text-aqua underline decoration-aqua/40 underline-offset-4 hover:decoration-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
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
