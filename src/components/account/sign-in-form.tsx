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
      className="h-[580px] animate-pulse rounded-[28px] border border-line bg-slate-100 lg:h-[560px]"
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
          ). Continue with this local demo session, or sign out to use a different account.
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
                description: "You can sign in with another account.",
                variant: "info",
              });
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
    <div className="grid overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_75px_-48px_rgba(14,34,56,0.5)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="eyebrow text-volt-deep">Welcome back</p>
        <h2 className="type-condensed mt-2.5 text-3xl leading-[1.02] tracking-[-0.04em] text-ink sm:text-4xl">
          Sign in to your demo account
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Access your local demo orders, saved delivery addresses and profile settings.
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

        <p className="mt-5 border-t border-line pt-5 text-sm text-slate-600">
          New to the demo?{" "}
          <Link
            href={registerHref}
            className="rounded-full font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Create a local account
          </Link>
        </p>
      </div>

      <div className="relative overflow-hidden border-t border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_52%)] p-6 text-white sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
            <ShieldCheck size={13} aria-hidden="true" />
            Demo credentials
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-white">
            Explore with the seeded account
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            These published credentials unlock a pre-filled profile, two saved addresses and seeded
            demo order history.
          </p>

          <dl className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm">
            <div>
              <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Email
              </dt>
              <dd className="mt-1 select-all break-all font-mono text-[13px] text-white">
                {DEMO_EMAIL}
              </dd>
            </div>
            <div className="border-t border-white/10 pt-3">
              <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Password
              </dt>
              <dd className="mt-1 select-all font-mono text-[13px] text-white">{DEMO_PASSWORD}</dd>
            </div>
          </dl>

          <Button
            type="button"
            onClick={fillDemoCredentials}
            size="lg"
            className="mt-4 w-full"
          >
            Fill demo credentials
          </Button>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Demo accounts live only in this browser and passwords use local obfuscation, not real
            authentication. Never reuse a real password here.
          </p>
          <p className="mt-4 border-t border-white/10 pt-4 text-xs">
            <Link
              href="/admin/sign-in"
              className="rounded-full font-semibold text-aqua underline decoration-aqua/40 underline-offset-4 hover:decoration-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              Store owner? Open the admin demo →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
