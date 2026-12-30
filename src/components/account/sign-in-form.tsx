"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, CircleCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCurrentUser } from "@/components/account/use-current-user";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-controls";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/data/users";
import { getSafeRedirect } from "@/lib/redirect";
import { signInSchema, type SignInValues } from "@/lib/validation";
import { useDemoStore } from "@/store/use-demo-store";

export function AuthPanelSkeleton() {
  return (
    <div
      className="h-[560px] animate-pulse rounded-3xl border border-slate-200 bg-white lg:h-[540px]"
      aria-hidden="true"
    />
  );
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { hydrated, user } = useCurrentUser();
  const signIn = useDemoStore((state) => state.signIn);
  const signOut = useDemoStore((state) => state.signOut);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const redirect = getSafeRedirect(searchParams.get("redirect"));
  const registerHref =
    redirect !== "/account" ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  if (!hydrated) return <AuthPanelSkeleton />;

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
          Signed in as <span className="font-semibold text-navy-900">{user.name}</span> (
          {user.email}). Continue with this local demo session, or sign out to use a different
          account.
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
              toast({ title: "Signed out", description: "You can sign in with another account.", variant: "info" });
            }}
          >
            Sign out to switch account
          </Button>
        </div>
      </div>
    );
  }

  const onSubmit = (values: SignInValues) => {
    setSubmitError(null);
    const result = signIn({ email: values.email, password: values.password });
    if (result.ok) {
      toast({ title: "Signed in", description: result.message, variant: "success" });
      router.push(redirect);
      return;
    }
    setSubmitError(result.message);
    toast({ title: "Sign in failed", description: result.message, variant: "error" });
  };

  const fillDemoCredentials = () => {
    setValue("email", DEMO_EMAIL, { shouldValidate: true, shouldDirty: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true, shouldDirty: true });
    setSubmitError(null);
  };

  return (
    <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="eyebrow text-amber-600">Welcome back</p>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
          Sign in to your demo account
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Access your local demo orders, saved delivery addresses and profile settings.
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

          <FormField label="Email address" htmlFor="signin-email" error={errors.email?.message}>
            <Input
              id="signin-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "signin-email-error" : undefined}
              {...register("email")}
            />
          </FormField>

          <FormField label="Password" htmlFor="signin-password" error={errors.password?.message}>
            <Input
              id="signin-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "signin-password-error" : undefined}
              {...register("password")}
            />
          </FormField>

          <Button type="submit" size="lg" className="w-full">
            Sign in
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-5 text-sm text-slate-600">
          New to the demo?{" "}
          <Link
            href={registerHref}
            className="rounded-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
          >
            Create a local account
          </Link>
        </p>
      </div>

      <div className="relative overflow-hidden bg-navy-950 p-6 text-white sm:p-8 lg:p-10">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-amber-300">
            <ShieldCheck size={13} aria-hidden="true" />
            Demo credentials
          </span>
          <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em]">
            Explore with the seeded account
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            These published credentials unlock a pre-filled profile, two saved addresses and seeded
            demo order history.
          </p>

          <dl className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Email
              </dt>
              <dd className="mt-0.5 select-all break-all font-mono text-[13px] text-white">
                {DEMO_EMAIL}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Password
              </dt>
              <dd className="mt-0.5 select-all font-mono text-[13px] text-white">{DEMO_PASSWORD}</dd>
            </div>
          </dl>

          <Button type="button" onClick={fillDemoCredentials} className="mt-4 w-full">
            Fill demo credentials
          </Button>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Demo accounts live only in this browser and passwords use local obfuscation, not real
            authentication. Never reuse a real password here.
          </p>
          <p className="mt-3 text-xs">
            <Link
              href="/admin/sign-in"
              className="rounded-sm font-bold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:decoration-amber-300"
            >
              Store owner? Open the admin demo →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
