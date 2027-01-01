"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, CircleCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-controls";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "@/data/users";
import { getSafeRedirect } from "@/lib/redirect";
import { signInSchema, type SignInValues } from "@/lib/validation";
import { useDemoStore } from "@/store/use-demo-store";
import { useAdminSession } from "@/components/admin/use-admin-session";

export function AdminSignInForm() {
  const { hydrated, adminSession } = useAdminSession();
  const searchParams = useSearchParams();
  const redirect = getSafeRedirect(searchParams.get("redirect"), "/admin");
  const router = useRouter();
  const { toast } = useToast();
  const adminSignIn = useDemoStore((state) => state.adminSignIn);
  const adminSignOut = useDemoStore((state) => state.adminSignOut);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  if (!hydrated) return <AdminAuthSkeleton />;

  if (adminSession) {
    const handleSignOut = () => {
      adminSignOut();
      setSubmitError(null);
      toast({
        title: "Signed out of admin demo",
        description: "The local admin session ended on this browser.",
        variant: "info",
      });
    };

    return (
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
          <CircleCheck size={26} aria-hidden="true" />
        </span>
        <p className="eyebrow relative mt-6 text-volt-deep">Admin session / Active</p>
        <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink">
          You are signed in to the admin demo
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
          The local management session is active on this browser. Continue to the dashboard to manage
          products, stock and order statuses.
        </p>
        <div className="relative mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink href={redirect}>
            Open admin dashboard
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <Button type="button" variant="outline" onClick={handleSignOut}>
            Sign out of admin
          </Button>
        </div>
      </div>
    );
  }

  const onSubmit = (values: SignInValues) => {
    setSubmitError(null);
    const result = adminSignIn({ email: values.email, password: values.password });
    if (!result.ok) {
      setSubmitError(result.message);
      toast({
        title: "Admin sign-in failed",
        description: result.message,
        variant: "error",
      });
      return;
    }
    toast({
      title: "Admin demo unlocked",
      description: "Signed in with the published local demo credentials.",
      variant: "success",
    });
    router.push(redirect);
  };

  const fillDemoCredentials = () => {
    setValue("email", ADMIN_EMAIL, { shouldDirty: true, shouldValidate: true });
    setValue("password", ADMIN_PASSWORD, { shouldDirty: true, shouldValidate: true });
    clearErrors();
    setSubmitError(null);
  };

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_75px_-48px_rgba(14,34,56,0.5)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="eyebrow text-volt-deep">Admin access / Local demo</p>
        <h2 className="type-condensed mt-2.5 text-3xl leading-[1.02] tracking-[-0.04em] text-ink sm:text-4xl">
          Admin demo sign-in
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Manage the local demo catalog, stock and order statuses. Admin access is a separate local
          session from customer accounts.
        </p>

        <form noValidate className="mt-7 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-900"
            >
              <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <FormField label="Admin email" htmlFor="admin-email" error={errors.email?.message}>
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              placeholder="admin@voltedge.example"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "admin-email-error" : undefined}
              {...register("email")}
            />
          </FormField>

          <FormField label="Password" htmlFor="admin-password" error={errors.password?.message}>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter the admin demo password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "admin-password-error" : undefined}
              {...register("password")}
            />
          </FormField>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            Sign in to admin
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-5 border-t border-line pt-4 text-sm text-slate-600">
          <Link
            href="/sign-in"
            className="rounded-full font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Customer sign-in
          </Link>{" "}
          <span className="mx-1 text-slate-500">/</span>{" "}
          <Link
            href="/"
            className="rounded-full font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Back to store
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden border-t border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_52%)] p-6 text-white sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
            <ShieldCheck size={13} aria-hidden="true" />
            Published demo access
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-white">
            Admin demo credentials
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            This admin account is seeded for the portfolio demo. Use the credentials below or press
            &ldquo;Fill admin credentials&rdquo;.
          </p>

          <dl className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm">
            <div>
              <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Email
              </dt>
              <dd className="mt-1 select-all break-all font-mono text-[13px] text-white">
                {ADMIN_EMAIL}
              </dd>
            </div>
            <div className="border-t border-white/10 pt-3">
              <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Password
              </dt>
              <dd className="mt-1 select-all font-mono text-[13px] text-white">{ADMIN_PASSWORD}</dd>
            </div>
          </dl>

          <Button type="button" size="lg" className="mt-4 w-full" onClick={fillDemoCredentials}>
            Fill admin credentials
          </Button>

          <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
            Demo only: this is a browser-side credential check, not production authentication. Nothing
            is sent to a server, and changes apply only to this browser&rsquo;s local demo data.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AdminAuthSkeleton() {
  return (
    <div
      className="h-[620px] animate-pulse rounded-[28px] border border-line bg-slate-100 lg:h-[570px]"
      aria-hidden="true"
    />
  );
}
