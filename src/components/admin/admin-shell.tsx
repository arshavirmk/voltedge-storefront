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
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-8">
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
    <nav aria-label="Admin navigation" className="border border-slate-300 bg-white">
      <div className="flex items-center gap-2.5 border-b-2 border-navy-950 px-3.5 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center bg-navy-950 text-amber-400">
          <ShieldCheck size={16} aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
            Admin demo
          </p>
          <p className="text-xs font-bold text-navy-950">Store manager</p>
        </div>
      </div>

      <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:gap-1 lg:overflow-visible">
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === active;
          const Icon = item.icon;
          return (
            <li key={item.key} className="shrink-0 lg:shrink">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 whitespace-nowrap rounded-[2px] border-l-[3px] px-3 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600",
                  isActive
                    ? "border-l-amber-500 bg-navy-950 text-white"
                    : "border-l-transparent text-slate-600 hover:bg-canvas hover:text-navy-950",
                )}
              >
                <Icon
                  size={16}
                  className={isActive ? "text-amber-400" : "text-slate-400"}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-0.5 border-t border-slate-200 p-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-[2px] border-l-[3px] border-l-transparent px-3 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-canvas hover:text-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          <Store size={16} className="text-slate-400" aria-hidden="true" />
          View storefront
        </Link>
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start whitespace-nowrap rounded-[2px] px-3 text-slate-600"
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
    <div className="relative mx-auto max-w-2xl border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
      <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
      <span className="flex size-14 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
        <Lock size={25} aria-hidden="true" />
      </span>
      <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
        Admin demo / Locked
      </p>
      <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
        Admin sign-in required
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        The admin demo manages the local catalog, stock levels and order statuses. Sign in with the
        published admin credentials to continue.
      </p>
      <div className="mt-5 border border-slate-300 bg-canvas px-4 py-3 text-left text-xs">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Email
        </p>
        <p className="mt-1 select-all break-all font-mono text-[12.5px] text-navy-950">
          {ADMIN_EMAIL}
        </p>
        <p className="mt-3 border-t border-slate-200 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Password
        </p>
        <p className="mt-1 select-all font-mono text-[12.5px] text-navy-950">{ADMIN_PASSWORD}</p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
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
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8" aria-hidden="true">
      <div className="h-64 animate-pulse border border-slate-300 bg-slate-100 lg:h-72" />
      <div className="space-y-5">
        <div className="h-28 animate-pulse border border-slate-300 bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse border border-slate-300 bg-slate-100" />
          ))}
        </div>
        <div className="h-72 animate-pulse border border-slate-300 bg-slate-200" />
      </div>
    </div>
  );
}
