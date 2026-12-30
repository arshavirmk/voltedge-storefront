"use client";

import { ArrowRight, Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function AccountRequired({
  redirect,
  title = "Sign in to view your account",
  description = "Sign in with the demo account or create a local account to see your demo orders, saved addresses and profile settings.",
}: {
  redirect: string;
  title?: string;
  description?: string;
}) {
  const signInHref = `/sign-in?redirect=${encodeURIComponent(redirect)}`;
  const registerHref = `/register?redirect=${encodeURIComponent(redirect)}`;

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
        <Lock size={25} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href={signInHref} variant="secondary">
          Sign in
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href={registerHref} variant="outline">
          Create a local account
        </ButtonLink>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Demo credentials: <span className="font-mono text-slate-700">demo@voltedge.example</span> /{" "}
        <span className="font-mono text-slate-700">VoltDemo2026!</span>
      </p>
    </div>
  );
}

export function AccountLoadingSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8" aria-hidden="true">
      <div className="h-56 animate-pulse rounded-2xl bg-slate-200 lg:h-72" />
      <div className="space-y-5">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}
