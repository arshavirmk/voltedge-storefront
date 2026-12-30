"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card sm:p-10">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <ShieldCheck size={22} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
          You are signed in to the admin demo
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          The local management session is active on this browser. Continue to the dashboard to manage
          products, stock and order statuses.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink href={redirect} variant="secondary">
            Open admin dashboard
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <Button type="button" variant="ghost" onClick={handleSignOut}>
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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-navy-950">
          Admin demo sign-in
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Manage the local demo catalog, stock and order statuses. Admin access is a separate local
          session from customer accounts.
        </p>

        <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          {submitError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {submitError}
            </div>
          ) : null}

          <FormField label="Admin email" htmlFor="admin-email" error={errors.email?.message}>
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              placeholder="admin@voltedge.example"
              aria-invalid={errors.email ? true : undefined}
              {...register("email")}
            />
          </FormField>

          <FormField label="Password" htmlFor="admin-password" error={errors.password?.message}>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter the admin demo password"
              aria-invalid={errors.password ? true : undefined}
              {...register("password")}
            />
          </FormField>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" variant="secondary" size="lg" disabled={isSubmitting}>
              Sign in to admin
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" onClick={fillDemoCredentials}>
              Fill admin credentials
            </Button>
          </div>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500">
          Looking for your customer account?{" "}
          <Link
            href="/sign-in"
            className="font-bold text-navy-800 underline decoration-navy-300 underline-offset-2 hover:text-navy-950"
          >
            Customer sign-in
          </Link>{" "}
          ·{" "}
          <Link
            href="/"
            className="font-bold text-navy-800 underline decoration-navy-300 underline-offset-2 hover:text-navy-950"
          >
            Back to store
          </Link>
        </div>
      </div>

      <aside className="rounded-3xl border border-navy-900 bg-navy-950 p-6 text-white shadow-card sm:p-7">
        <p className="eyebrow text-amber-400">Published demo access</p>
        <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.02em]">
          Admin demo credentials
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-navy-100">
          This admin account is seeded for the portfolio demo. Use the credentials below or press
          &ldquo;Fill admin credentials&rdquo;.
        </p>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-navy-200">
              Email
            </dt>
            <dd className="mt-0.5 select-all break-all font-mono text-[13px]">{ADMIN_EMAIL}</dd>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-navy-200">
              Password
            </dt>
            <dd className="mt-0.5 select-all font-mono text-[13px]">{ADMIN_PASSWORD}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-navy-200">
          Demo only: this is a browser-side credential check, not production authentication. Nothing
          is sent to a server, and changes apply only to this browser&rsquo;s local demo data.
        </p>
      </aside>
    </div>
  );
}

export function AdminAuthSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]" aria-hidden="true">
      <div className="h-[420px] animate-pulse rounded-3xl bg-slate-200" />
      <div className="h-[320px] animate-pulse rounded-3xl bg-slate-200" />
    </div>
  );
}
