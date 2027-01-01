"use client";

import {
  ArrowRight,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  ReceiptText,
  ShieldCheck,
  Store,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "@/data/users";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import { useAdminSession } from "@/components/admin/use-admin-session";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, key: "overview" },
  { href: "/admin/products", label: "Products", icon: Package, key: "products" },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText, key: "orders" },
] as const;

export type AdminSection = (typeof NAV_ITEMS)[number]["key"];

export function AdminShell({ active, children }: { active: AdminSection; children: ReactNode }) {
  const { hydrated, adminSession } = useAdminSession();

  if (!hydrated) return <AdminLoadingSkeleton />;
  if (!adminSession) return <AdminSignInRequired />;

  return (
    <div className="grid gap-6 lg:grid-cols-[236px_minmax(0,1fr)] lg:items-start lg:gap-8">
      <aside className="lg:sticky lg:top-[122px]">
        <AdminNav active={active} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function AdminNav({ active }: { active: AdminSection }) {
  const router = useRouter();
  const { toast } = useToast();
  const adminSignOut = useDemoStore((state) => state.adminSignOut);

  const handleSignOut = () => {
    adminSignOut();
    toast({
      title: "Signed out of admin demo",
      description: "The local admin session ended on this browser.",
      variant: "info",
    });
    router.push("/admin/sign-in");
  };

  return (
    <nav
      aria-label="Admin navigation"
      className="overflow-hidden rounded-[26px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.4)]"
    >
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink text-aqua">
          <ShieldCheck size={16} aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
            Admin demo
          </p>
          <p className="text-xs font-semibold text-ink">Store manager</p>
        </div>
      </div>

      <ul className="flex gap-1.5 overflow-x-auto p-2.5 lg:flex-col lg:gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === active;
          const Icon = item.icon;
          return (
            <li key={item.key} className="shrink-0 lg:shrink">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 whitespace-nowrap rounded-full px-3.5 py-2.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                  isActive
                    ? "bg-ink text-white"
                    : "text-slate-600 hover:bg-mist hover:text-ink",
                )}
              >
                <Icon
                  size={16}
                  className={isActive ? "text-aqua" : "text-slate-400"}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-0.5 border-t border-line p-2.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-mist hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          <Store size={16} className="text-slate-400" aria-hidden="true" />
          View storefront
        </Link>
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start whitespace-nowrap px-3.5 text-slate-600"
          onClick={handleSignOut}
        >
          <LogOut size={16} aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </nav>
  );
}

function AdminSignInRequired() {
  const pathname = usePathname() || "/admin";
  const signInHref = `/admin/sign-in?redirect=${encodeURIComponent(pathname)}`;

  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
        aria-hidden="true"
      />
      <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
        <Lock size={25} aria-hidden="true" />
      </span>
      <p className="eyebrow relative mt-6 text-volt-deep">Admin demo / Locked</p>
      <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
        Admin sign-in required
      </h2>
      <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
        The admin demo manages the local catalog, stock levels and order statuses. Sign in with the
        published admin credentials to continue.
      </p>
      <div className="relative mt-5 rounded-2xl border border-line bg-mist/70 px-4 py-3.5 text-left text-xs">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
          Email
        </p>
        <p className="mt-1 select-all break-all font-mono text-[12.5px] text-ink">{ADMIN_EMAIL}</p>
        <p className="mt-3 border-t border-line pt-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
          Password
        </p>
        <p className="mt-1 select-all font-mono text-[12.5px] text-ink">{ADMIN_PASSWORD}</p>
      </div>
      <div className="relative mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href={signInHref}>
          Go to admin sign-in
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href="/" variant="outline">
          Back to store
        </ButtonLink>
      </div>
    </div>
  );
}

export function AdminLoadingSkeleton() {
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
        <div className="h-72 animate-pulse rounded-[26px] border border-line bg-slate-100" />
      </div>
    </div>
  );
}
