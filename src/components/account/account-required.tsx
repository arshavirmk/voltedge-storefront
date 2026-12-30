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
    <div className="relative mx-auto max-w-2xl border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
      <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
      <span className="flex size-14 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
        <Lock size={25} aria-hidden="true" />
      </span>
      <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
        Account access / Locked
      </p>
      <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href={signInHref}>
          Sign in
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href={registerHref} variant="outline">
          Create a local account
        </ButtonLink>
      </div>
      <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
        Demo credentials: <span className="font-mono text-slate-700">demo@voltedge.example</span> /{" "}
        <span className="font-mono text-slate-700">VoltDemo2026!</span>
      </p>
    </div>
  );
}

export function AccountLoadingSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8" aria-hidden="true">
      <div className="h-64 animate-pulse border border-slate-300 bg-slate-100 lg:h-72" />
      <div className="space-y-5">
        <div className="h-32 animate-pulse border border-slate-300 bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse border border-slate-200 bg-slate-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse border border-slate-300 bg-slate-200" />
      </div>
    </div>
  );
}
