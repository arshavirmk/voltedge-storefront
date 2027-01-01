"use client";

import { ArrowRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { BRAND_MAP } from "@/data/brands";
import { searchProducts } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";

const SUGGESTIONS = ["circuit breaker", "LED bulb", "multimeter", "extension cord", "conduit", "smart switch"];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const products = useDemoStore((state) => state.products);
  const [query, setQuery] = useState("");
  const [showMinLength, setShowMinLength] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();
  const isSearchable = trimmed.length >= 2;

  const matches = useMemo(() => {
    if (!isSearchable) return [];
    return searchProducts(products, trimmed);
  }, [isSearchable, products, trimmed]);

  const visibleResults = matches.slice(0, 6);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isSearchable) {
      setShowMinLength(true);
      inputRef.current?.focus();
      return;
    }
    onClose();
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const applySuggestion = (suggestion: string) => {
    setQuery(suggestion);
    setShowMinLength(false);
    inputRef.current?.focus();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Search VoltEdge"
      description="Find a product by name, SKU, brand, category or feature."
      className="max-w-2xl"
      bodyClassName="p-0"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6" noValidate>
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <Input
            ref={inputRef}
            type="search"
            name="site-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (showMinLength) setShowMinLength(false);
            }}
            placeholder="Search products, brands or SKUs…"
            aria-label="Search products"
            aria-invalid={showMinLength}
            aria-describedby={showMinLength ? "site-search-min" : undefined}
            className="h-13 rounded-2xl border-line bg-mist/60 pl-11 pr-4 text-[15px]"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        {showMinLength ? (
          <p id="site-search-min" className="mt-2 text-xs font-semibold text-red-700">
            Enter at least 2 characters to search.
          </p>
        ) : null}

        {!isSearchable ? (
          <div className="mt-5">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Popular searches
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => applySuggestion(suggestion)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-volt hover:bg-volt hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : visibleResults.length > 0 ? (
          <ul className="mt-4 border-t border-line" aria-label="Search results">
            {visibleResults.map((product) => {
              const image = product.images[0];
              const onSale = product.compareAtPriceCents !== null && product.compareAtPriceCents > product.priceCents;
              return (
                <li key={product.id}>
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-3.5 rounded-2xl border-b border-line px-2 py-3 transition-colors last:border-b-0 hover:bg-mist focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-volt"
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-line bg-mist">
                      <Image
                        src={image?.src ?? "/images/editorial/hero.jpg"}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
                        {BRAND_MAP[product.brand]?.name ?? product.brand}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-ink">
                        {product.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {product.sku}
                        {product.stock <= 0
                          ? " · Out of stock"
                          : product.stock <= 5
                            ? ` · Only ${product.stock} left`
                            : ""}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-display text-sm font-semibold text-ink">
                        {formatCurrency(product.priceCents)}
                      </span>
                      {onSale ? <Badge tone="sale">Sale</Badge> : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div
            className="mt-5 rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-6 text-center"
            role="status"
          >
            <p className="text-sm font-semibold text-ink">No matches for “{trimmed}”</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Try a shorter keyword, a brand name or a product SKU. You can also browse the full catalog with
              filters.
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-slate-500" aria-live="polite">
            {isSearchable
              ? matches.length > 6
                ? `Showing top 6 of ${matches.length} matches`
                : `${matches.length} ${matches.length === 1 ? "match" : "matches"} in the catalog`
              : "Tip: search “BreakerPoint” or a SKU like “BP-MCB”."}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="cursor-pointer">
              Close
            </Button>
            <Button type="submit" size="sm">
              Search all products
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
