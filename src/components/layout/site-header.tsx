"use client";

import {
  ArrowRight,
  ChevronDown,
  Clock,
  Mail,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  Sparkles,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SearchDialog } from "@/components/layout/search-dialog";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Modal } from "@/components/ui/modal";
import { CATEGORIES } from "@/data/categories";
import { getCategoryIcon } from "@/lib/category-icons";
import { getCategoryCounts } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

function DesktopNavLink({
  href,
  active,
  children,
  onClick,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
        active ? "bg-navy-50 text-navy-950" : "text-slate-600 hover:bg-navy-50 hover:text-navy-950",
      )}
    >
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const hydrated = useStoreHydrated();
  const cartItems = useDemoStore((state) => state.cart.items);
  const products = useDemoStore((state) => state.products);
  const sessionUserId = useDemoStore((state) => state.sessionUserId);
  const users = useDemoStore((state) => state.users);

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  const megaRef = useRef<HTMLDivElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);

  const cartCount = hydrated ? cartItems.reduce((total, line) => total + line.quantity, 0) : 0;
  const categoryCounts = useMemo(() => getCategoryCounts(products), [products]);
  const currentUser = hydrated && sessionUserId ? users.find((user) => user.id === sessionUserId) : undefined;

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!megaOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        megaButtonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [megaOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMegaOpen(false);
        setMobileOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const openSearch = () => {
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchOpen(true);
  };

  const closeMobile = () => setMobileOpen(false);
  const closeMega = () => setMegaOpen(false);

  const categoriesActive = pathname.startsWith("/categories");
  const shopActive = pathname === "/shop";

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-navy-950 text-slate-300">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11.5px] font-medium">
          <p className="flex min-w-0 items-center gap-2">
            <Truck size={13} className="shrink-0 text-amber-400" aria-hidden="true" />
            <span className="truncate">
              Free standard shipping on orders over <span className="font-bold text-white">$250</span>
            </span>
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <span className="text-slate-400">Demo store — no real orders or payments</span>
            <Link
              href="/admin/sign-in"
              className="rounded-sm font-semibold text-slate-200 underline-offset-4 transition hover:text-white hover:underline"
            >
              Admin demo
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="container-page flex h-[70px] items-center justify-between gap-3 sm:gap-5">
          <div className="flex min-w-0 items-center gap-2 lg:gap-7">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-navy-900 transition hover:bg-navy-50 lg:hidden"
            >
              <Menu size={21} aria-hidden="true" />
            </button>
            <Logo />
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            <DesktopNavLink href="/shop" active={shopActive}>
              Shop all
            </DesktopNavLink>

            <div ref={megaRef} className="relative">
              <button
                ref={megaButtonRef}
                type="button"
                aria-expanded={megaOpen}
                aria-controls="categories-mega-menu"
                onClick={() => setMegaOpen((previous) => !previous)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                  categoriesActive || megaOpen
                    ? "bg-navy-50 text-navy-950"
                    : "text-slate-600 hover:bg-navy-50 hover:text-navy-950",
                )}
              >
                Categories
                <ChevronDown
                  size={15}
                  className={cn("transition-transform duration-200", megaOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>

              {megaOpen ? (
                <div
                  id="categories-mega-menu"
                  className="modal-enter absolute left-0 top-full z-50 mt-3 w-[min(76vw,740px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-float)]"
                >
                  <div className="grid grid-cols-[1.35fr_0.75fr]">
                    <div className="p-3.5">
                      <p className="px-3 pb-2 pt-1 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                        Shop by category
                      </p>
                      <ul className="grid grid-cols-2 gap-0.5">
                        {CATEGORIES.map((category) => {
                          const Icon = getCategoryIcon(category.slug);
                          const count = categoryCounts[category.slug];
                          return (
                            <li key={category.slug}>
                              <Link
                                href={`/categories/${category.slug}`}
                                onClick={closeMega}
                                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-navy-50"
                              >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-amber-400 transition-colors group-hover:bg-amber-400 group-hover:text-navy-950">
                                  <Icon size={17} aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[13px] font-bold text-navy-950">
                                    {category.shortName}
                                  </span>
                                  <span className="block text-[11px] text-slate-500">
                                    {count} {count === 1 ? "product" : "products"}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mt-2 border-t border-slate-100 px-3 pt-3">
                        <Link
                          href="/shop"
                          onClick={closeMega}
                          className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-bold text-navy-900 transition hover:text-amber-700"
                        >
                          Browse the full catalog
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    <div className="relative flex flex-col justify-between overflow-hidden bg-navy-950 p-6 text-white">
                      <div className="blueprint-grid absolute inset-0 opacity-80" aria-hidden="true" />
                      <div className="relative">
                        <p className="eyebrow text-amber-400">
                          <Sparkles size={13} aria-hidden="true" />
                          Start here
                        </p>
                        <p className="mt-3 font-display text-xl font-bold leading-tight tracking-[-0.03em]">
                          The essentials, ready to spec.
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
                          Top-rated components and the newest arrivals, hand-picked for busy crews.
                        </p>
                      </div>
                      <div className="relative mt-6 space-y-2">
                        <Link
                          href="/shop?sort=rating"
                          onClick={closeMega}
                          className="flex items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-[13px] font-bold text-white transition hover:border-amber-400/60 hover:bg-white/10"
                        >
                          Shop top-rated
                          <ArrowRight size={14} className="text-amber-400" aria-hidden="true" />
                        </Link>
                        <Link
                          href="/shop?sort=newest"
                          onClick={closeMega}
                          className="flex items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-[13px] font-bold text-white transition hover:border-amber-400/60 hover:bg-white/10"
                        >
                          See new arrivals
                          <ArrowRight size={14} className="text-amber-400" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <DesktopNavLink href="/brands" active={pathname === "/brands"}>
              Brands
            </DesktopNavLink>
            <DesktopNavLink href="/shop?availability=on_sale">
              Offers
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase leading-none tracking-[0.08em] text-amber-800">
                Sale
              </span>
            </DesktopNavLink>
            <DesktopNavLink href="/about" active={pathname === "/about"}>
              About
            </DesktopNavLink>
          </nav>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              className="hidden h-10 w-44 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-[13px] text-slate-500 transition hover:border-slate-300 hover:bg-white md:flex xl:w-56"
            >
              <Search size={16} aria-hidden="true" />
              <span className="flex-1 truncate">Search products…</span>
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[10px] font-bold leading-none text-slate-500">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-navy-900 transition hover:bg-navy-50 md:hidden"
            >
              <Search size={20} aria-hidden="true" />
            </button>

            <Link
              href="/account"
              aria-label="Account"
              title="Account"
              className="inline-flex size-10 items-center justify-center rounded-lg text-navy-900 transition hover:bg-navy-50"
            >
              <UserRound size={20} aria-hidden="true" />
            </Link>

            <Link
              href="/cart"
              aria-label={
                cartCount > 0
                  ? `${cartCount} Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                  : "Cart"
              }
              className="relative inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-navy-900 transition hover:bg-navy-50"
            >
              <span className="relative">
                <ShoppingCart size={20} aria-hidden="true" />
                {cartCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-1.5 min-w-[18px] rounded-full bg-amber-400 px-1 text-center text-[10px] font-extrabold leading-[18px] text-navy-950 ring-2 ring-white"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                ) : null}
              </span>{" "}
              <span className="hidden text-sm font-bold xl:inline">Cart</span>
            </Link>
          </div>
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      <Modal
        open={mobileOpen}
        onClose={closeMobile}
        title="Site navigation"
        variant="drawer"
        hideHeader
        bodyClassName="flex min-h-0 flex-col overflow-hidden"
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
            <Logo onClick={closeMobile} />
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close navigation menu"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-navy-950"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <button
              type="button"
              onClick={openSearch}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm text-slate-500 transition hover:border-slate-300"
            >
              <Search size={16} aria-hidden="true" />
              Search products…
            </button>

            <nav aria-label="Mobile" className="mt-4">
              <ul className="space-y-0.5">
                {[
                  { label: "Shop all", href: "/shop" },
                  { label: "Offers & sale", href: "/shop?availability=on_sale" },
                  { label: "Brands", href: "/brands" },
                  { label: "About VoltEdge", href: "/about" },
                  { label: "FAQ", href: "/faq" },
                  { label: "Shipping & returns", href: "/shipping-returns" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeMobile}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-bold text-navy-950 transition hover:bg-navy-50"
                    >
                      {item.label}
                      <ArrowRight size={15} className="text-slate-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-6">
              <p className="px-3 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                Categories
              </p>
              <ul className="mt-2 space-y-0.5">
                {CATEGORIES.map((category) => {
                  const Icon = getCategoryIcon(category.slug);
                  const count = categoryCounts[category.slug];
                  return (
                    <li key={category.slug}>
                      <Link
                        href={`/categories/${category.slug}`}
                        onClick={closeMobile}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-navy-50"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-amber-400">
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-semibold text-navy-950">
                          {category.name}
                        </span>
                        <span className="text-xs text-slate-500">{count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative mt-6 overflow-hidden rounded-2xl bg-navy-950 p-5 text-white">
              <div className="blueprint-grid absolute inset-0 opacity-70" aria-hidden="true" />
              <div className="relative">
                {hydrated && currentUser ? (
                  <>
                    <p className="text-sm font-bold">Signed in as {currentUser.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Track orders, manage addresses and check out faster.
                    </p>
                    <ButtonLink href="/account" size="sm" onClick={closeMobile} className="mt-3 w-full">
                      Go to my account
                      <ArrowRight size={15} aria-hidden="true" />
                    </ButtonLink>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold">Try the demo account</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Sign in as Alex Morgan to see order history and saved addresses. All data stays in this
                      browser.
                    </p>
                    <ButtonLink href="/sign-in" size="sm" onClick={closeMobile} className="mt-3 w-full">
                      Sign in to demo account
                      <ArrowRight size={15} aria-hidden="true" />
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 space-y-1.5 border-t border-slate-200 px-5 py-4 text-xs text-slate-500">
            <p className="font-bold text-navy-900">Questions? Talk to a human.</p>
            <p className="flex items-center gap-2">
              <Mail size={13} aria-hidden="true" /> support@voltedge.example
            </p>
            <p className="flex items-center gap-2">
              <Phone size={13} aria-hidden="true" /> +1 (206) 555-0142 (demo)
            </p>
            <p className="flex items-center gap-2">
              <Clock size={13} aria-hidden="true" /> Mon–Fri, 7:00am–6:00pm PT
            </p>
            <div className="pt-1.5">
              <Link
                href="/admin/sign-in"
                onClick={closeMobile}
                className="rounded-sm font-semibold text-navy-800 underline decoration-slate-300 underline-offset-4 transition hover:text-navy-950"
              >
                Store admin demo
              </Link>
            </div>
          </div>
        </div>
      </Modal>
    </header>
  );
}
