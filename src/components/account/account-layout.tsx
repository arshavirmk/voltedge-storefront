"use client";

import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";

const NAV_ITEMS = [
  { href: "/account", label: "Overview", icon: LayoutDashboard, key: "overview" },
  { href: "/account/orders", label: "Orders", icon: Package, key: "orders" },
  { href: "/account/addresses", label: "Addresses", icon: MapPin, key: "addresses" },
  { href: "/account/profile", label: "Profile & security", icon: UserRound, key: "profile" },
] as const;

export type AccountSection = (typeof NAV_ITEMS)[number]["key"];

export function AccountLayout({
  active,
  children,
}: {
  active: AccountSection;
  children: ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const signOut = useDemoStore((state) => state.signOut);

  const handleSignOut = () => {
    signOut();
    toast({
      title: "Signed out",
      description: "Your local demo session ended on this browser.",
      variant: "info",
    });
    router.push("/");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-8">
      <aside className="min-w-0 lg:sticky lg:top-[122px]">
        <nav
          aria-label="Account navigation"
          className="border border-slate-300 bg-white"
        >
          <p className="border-b-2 border-navy-950 px-3.5 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
            Account / Menu
          </p>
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
          <div className="border-t border-slate-200 p-2">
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
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
