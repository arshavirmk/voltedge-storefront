"use client";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  Menu,
  Phone,
  Search,
  ShoppingCart,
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
import { getCategoryCounts } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

const navLinkClass =
  "group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold leading-none text-slate-700 transition-colors hover:bg-slate-100 hover:text-ink aria-[current=page]:bg-amber-50 aria-[current=page]:text-volt-deep";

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
      className={navLinkClass}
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
  const [scrolled, setScrolled] = useState(false);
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
    let frame = 0;
    const handleScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 12));
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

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
    <header className="sticky top-0 z-40" data-scrolled={scrolled}>
      <div className="bg-ink text-slate-300">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px] font-medium">
          <p className="flex min-w-0 items-center gap-2.5">
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-aqua opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-aqua" />
            </span>
            <span className="truncate">
              Free standard shipping on orders over <span className="font-semibold text-white">$250</span>
              <span className="hidden sm:inline"> · 30-day demo returns</span>
            </span>
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <span className="text-slate-400">Interactive demo · no real orders</span>
            <Link
              href="/admin/sign-in"
              className="inline-flex items-center gap-1 rounded-sm font-semibold text-slate-100 underline-offset-4 transition hover:text-aqua hover:underline"
            >
              Admin demo
              <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "border-b bg-white/95 backdrop-blur-md transition-[border-color,box-shadow] duration-300",
          scrolled
            ? "border-line shadow-[0_18px_44px_-34px_rgba(14,34,56,0.55)]"
            : "border-line/80",
        )}
      >
        <div className="container-page flex h-[70px] items-center justify-between gap-3 sm:gap-5">
          <div className="flex min-w-0 items-center gap-2 lg:gap-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-slate-100 lg:hidden"
            >
              <Menu size={19} aria-hidden="true" />
            </button>
            <Logo />
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            <DesktopNavLink href="/shop" active={shopActive}>
              Shop
            </DesktopNavLink>

            <div ref={megaRef} className="relative">
              <button
                ref={megaButtonRef}
                type="button"
                aria-expanded={megaOpen}
                aria-controls="categories-mega-menu"
                onClick={() => setMegaOpen((previous) => !previous)}
                className={cn(
                  navLinkClass,
                  "cursor-pointer",
                  (categoriesActive || megaOpen) && "bg-amber-50 text-volt-deep",
                )}
              >
                Categories
                <ChevronDown
                  size={14}
                  className={cn("transition-transform duration-300", megaOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>

              {megaOpen ? (
                <div
                  id="categories-mega-menu"
                  className="modal-enter absolute left-0 top-full z-50 mt-4 w-[min(82vw,790px)] overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-float)]"
                >
                  <div className="grid grid-cols-[1.45fr_0.72fr]">
                    <div className="p-4">
                      <p className="flex items-center justify-between px-2.5 pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                        <span className="flex items-center gap-2">
                          <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
                          System directory
                        </span>
                        <span className="font-medium normal-case tracking-normal text-slate-500">
                          {CATEGORIES.length} categories
                        </span>
                      </p>
                      <ul className="grid grid-cols-2 gap-1">
                        {CATEGORIES.map((category, index) => {
                          const count = categoryCounts[category.slug];
                          return (
                            <li key={category.slug}>
                              <Link
                                href={`/categories/${category.slug}`}
                                onClick={closeMega}
                                className="group/item flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-mist focus-visible:bg-mist"
                              >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-mist font-mono text-[10px] font-semibold text-volt-deep transition-colors group-hover/item:border-volt group-hover/item:bg-volt group-hover/item:text-white">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-display text-[14px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                                    {category.shortName}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-slate-500">
                                    {count} {count === 1 ? "product" : "products"}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mt-2 border-t border-line px-2.5 pt-3.5">
                        <Link
                          href="/shop"
                          onClick={closeMega}
                          className="group/all inline-flex items-center gap-1.5 text-[13px] font-semibold text-volt-deep transition hover:text-ink"
                        >
                          Browse the full catalog
                          <ArrowRight
                            size={14}
                            className="transition-transform group-hover/all:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>

                    <div className="relative flex flex-col justify-between overflow-hidden bg-ink p-6 text-white">
                      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
                      <div className="relative">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-aqua">
                          Quick routes / 02
                        </p>
                        <p className="mt-3 font-display text-[1.85rem] font-semibold leading-[1.02] tracking-[-0.04em]">
                          The essentials, ready to spec.
                        </p>
                        <p className="mt-3 text-[12.5px] leading-relaxed text-slate-300">
                          Jump straight to frequently specified components or the newest additions to the
                          line card.
                        </p>
                      </div>
                      <div className="relative mt-8 border-t border-white/15 pt-2">
                        <Link
                          href="/shop?sort=rating"
                          onClick={closeMega}
                          className="flex items-center justify-between border-b border-white/10 py-2.5 text-[13px] font-semibold text-white transition hover:text-aqua"
                        >
                          Shop top-rated
                          <ArrowRight size={14} className="text-aqua" aria-hidden="true" />
                        </Link>
                        <Link
                          href="/shop?sort=newest"
                          onClick={closeMega}
                          className="flex items-center justify-between py-2.5 text-[13px] font-semibold text-white transition hover:text-aqua"
                        >
                          See new arrivals
                          <ArrowRight size={14} className="text-aqua" aria-hidden="true" />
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
            <DesktopNavLink href="/shop?availability=on_sale" active={pathname === "/brands" ? false : undefined}>
              Offers
              <span className="rounded-full bg-lime px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase leading-none tracking-[0.06em] text-ink">
                Sale
              </span>
            </DesktopNavLink>
            <DesktopNavLink href="/about" active={pathname === "/about"}>
              About
            </DesktopNavLink>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              className="hidden h-10 w-44 cursor-pointer items-center gap-2 rounded-full border border-line bg-mist px-3.5 text-left text-[12.5px] font-medium text-slate-600 transition hover:border-volt hover:bg-white md:flex xl:w-56"
            >
              <Search size={15} className="text-volt" aria-hidden="true" />
              <span className="flex-1 truncate">Search products…</span>
              <kbd className="rounded-md border border-line bg-white px-1.5 py-0.5 font-mono text-[9px] font-medium leading-none text-slate-500">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-slate-100 md:hidden"
            >
              <Search size={19} aria-hidden="true" />
            </button>

            <Link
              href="/account"
              aria-label="Account"
              title="Account"
              className="hidden size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-slate-100 sm:inline-flex"
            >
              <UserRound size={19} aria-hidden="true" />
            </Link>

            <Link
              href="/cart"
              aria-label={
                cartCount > 0
                  ? `Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                  : "Cart"
              }
              className="relative inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-ink transition-colors hover:border-volt hover:bg-amber-50"
            >
              <span className="order-2 hidden text-[13px] font-semibold lg:inline">Cart</span>{" "}
              <span className="relative order-1">
                <ShoppingCart size={18} aria-hidden="true" />
                {cartCount > 0 ? (
                  <span
                    key={cartCount}
                    aria-hidden="true"
                    className="badge-pop absolute -right-2.5 -top-2 min-w-[18px] rounded-full bg-volt px-1 text-center font-mono text-[9.5px] font-semibold leading-[18px] text-white ring-2 ring-white"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                ) : null}
              </span>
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
        <div className="flex h-full min-h-0 flex-col bg-white">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
            <Logo onClick={closeMobile} />
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close navigation menu"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-line text-slate-600 transition hover:border-ink hover:text-ink"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <button
              type="button"
              onClick={openSearch}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-full border border-line bg-mist px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:border-volt"
            >
              <Search size={16} className="text-volt" aria-hidden="true" />
              Search products…
            </button>

            <nav aria-label="Mobile" className="mt-5">
              <ul className="border-t border-line">
                {[
                  { label: "Shop all", href: "/shop" },
                  { label: "Offers & sale", href: "/shop?availability=on_sale" },
                  { label: "Brands", href: "/brands" },
                  { label: "About VoltEdge", href: "/about" },
                  { label: "FAQ", href: "/faq" },
                  { label: "Shipping & returns", href: "/shipping-returns" },
                ].map((item) => (
                  <li key={item.href} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={closeMobile}
                      className="flex items-center justify-between py-3 font-display text-[17px] font-semibold tracking-[-0.025em] text-ink transition hover:text-volt-deep"
                    >
                      {item.label}
                      <ArrowRight size={15} className="text-slate-500" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                System directory
              </p>
              <ul className="mt-2 border-t border-line">
                {CATEGORIES.map((category, index) => {
                  const count = categoryCounts[category.slug];
                  return (
                    <li key={category.slug} className="border-b border-line">
                      <Link
                        href={`/categories/${category.slug}`}
                        onClick={closeMobile}
                        className="flex items-center gap-3 py-2.5 transition hover:text-volt-deep"
                      >
                        <span className="flex size-6 items-center justify-center rounded-md bg-mist font-mono text-[9px] font-semibold text-volt-deep">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1 font-display text-[14.5px] font-semibold text-ink">
                          {category.name}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">{count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative mt-6 overflow-hidden rounded-2xl border border-line bg-ink p-5 text-white">
              <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
              <div className="relative">
                {hydrated && currentUser ? (
                  <>
                    <p className="font-display text-base font-semibold">Signed in as {currentUser.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Track orders, manage addresses and check out faster.
                    </p>
                    <ButtonLink href="/account" size="sm" onClick={closeMobile} className="mt-4 w-full">
                      Go to my account
                      <ArrowRight size={15} aria-hidden="true" />
                    </ButtonLink>
                  </>
                ) : (
                  <>
                    <p className="font-display text-base font-semibold">Try the demo account</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Sign in as Alex Morgan to see order history and saved addresses. All data stays in this
                      browser.
                    </p>
                    <ButtonLink href="/sign-in" size="sm" onClick={closeMobile} className="mt-4 w-full">
                      Sign in to demo account
                      <ArrowRight size={15} aria-hidden="true" />
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 space-y-1.5 border-t border-line bg-mist px-5 py-4 text-xs text-slate-600">
            <p className="font-semibold text-ink">Questions? Talk to a human.</p>
            <p className="flex items-center gap-2">
              <Mail size={13} className="text-volt" aria-hidden="true" /> support@voltedge.example
            </p>
            <p className="flex items-center gap-2">
              <Phone size={13} className="text-volt" aria-hidden="true" /> +1 (206) 555-0142 (demo)
            </p>
            <p className="flex items-center gap-2">
              <Clock size={13} className="text-volt" aria-hidden="true" /> Mon–Fri, 7:00am–6:00pm PT
            </p>
            <div className="pt-1.5">
              <Link
                href="/admin/sign-in"
                onClick={closeMobile}
                className="rounded-sm font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition hover:text-volt-deep"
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
