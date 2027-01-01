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
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
        aria-hidden="true"
      />
      <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
        <Lock size={25} aria-hidden="true" />
      </span>
      <p className="eyebrow relative mt-6 text-volt-deep">Account access / Locked</p>
      <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
        {title}
      </h2>
      <p className="relative mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="relative mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href={signInHref}>
          Sign in
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href={registerHref} variant="outline">
          Create a local account
        </ButtonLink>
      </div>
      <p className="relative mt-6 border-t border-line pt-4 text-xs leading-relaxed text-slate-500">
        Demo credentials: <span className="font-mono text-slate-700">demo@voltedge.example</span> /{" "}
        <span className="font-mono text-slate-700">VoltDemo2026!</span>
      </p>
    </div>
  );
}

export function AccountLoadingSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-8" aria-hidden="true">
      <div className="h-64 animate-pulse rounded-[26px] border border-line bg-slate-100 lg:h-72" />
      <div className="space-y-5">
        <div className="h-36 animate-pulse rounded-[28px] bg-ink/90" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-[22px] border border-line bg-slate-100"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-[26px] border border-line bg-slate-100" />
      </div>
    </div>
  );
}
