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
      <div className="relative mx-auto max-w-2xl border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
        <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
        <span className="flex size-14 items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700">
          <CircleCheck size={26} aria-hidden="true" />
        </span>
        <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
          Admin session / Active
        </p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950">
          You are signed in to the admin demo
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The local management session is active on this browser. Continue to the dashboard to manage
          products, stock and order statuses.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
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
    <div className="grid overflow-hidden border border-slate-300 bg-white shadow-[8px_8px_0_0_#d5d0c2] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
          Admin access / Local demo
        </p>
        <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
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
              className="flex items-start gap-2.5 border border-red-200 border-l-[3px] border-l-red-600 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-900"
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

          <Button type="submit" size="lg" className="w-full rounded-[3px]" disabled={isSubmitting}>
            Sign in to admin
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
          <Link
            href="/sign-in"
            className="rounded-sm font-bold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
          >
            Customer sign-in
          </Link>{" "}
          <span className="mx-1 text-slate-400">/</span>{" "}
          <Link
            href="/"
            className="rounded-sm font-bold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
          >
            Back to store
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden border-t-[3px] border-amber-500 bg-navy-950 p-6 text-white sm:p-8 lg:border-l-[3px] lg:border-t-0 lg:p-10">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-300">
            <ShieldCheck size={13} aria-hidden="true" />
            Published demo access
          </span>
          <h3 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white">
            Admin demo credentials
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            This admin account is seeded for the portfolio demo. Use the credentials below or press
            &ldquo;Fill admin credentials&rdquo;.
          </p>

          <dl className="mt-6 space-y-3 border border-white/15 bg-white/[0.05] p-4 text-sm">
            <div>
              <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                Email
              </dt>
              <dd className="mt-1 select-all break-all font-mono text-[13px] text-white">
                {ADMIN_EMAIL}
              </dd>
            </div>
            <div className="border-t border-white/10 pt-3">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                Password
              </dt>
              <dd className="mt-1 select-all font-mono text-[13px] text-white">{ADMIN_PASSWORD}</dd>
            </div>
          </dl>

          <Button
            type="button"
            size="lg"
            className="mt-4 w-full rounded-[3px]"
            onClick={fillDemoCredentials}
          >
            Fill admin credentials
          </Button>

          <p className="mt-4 border-t border-white/15 pt-4 text-xs leading-relaxed text-slate-400">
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
      className="h-[620px] animate-pulse border border-slate-300 bg-slate-100 lg:h-[570px]"
      aria-hidden="true"
    />
  );
}
