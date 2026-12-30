"use client";

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState, useTransition, type FormEvent } from "react";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { BRAND_MAP, BRANDS } from "@/data/brands";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import {
  AVAILABILITY_FILTERS,
  AVAILABILITY_LABELS,
  CATALOG_SORTS,
  SORT_LABELS,
  getBrandCounts,
  getCategoryCounts,
  queryCatalog,
} from "@/lib/catalog";
import {
  buildCatalogHref,
  parseCatalogQuery,
  type CatalogHrefOptions,
} from "@/lib/catalog-query";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import type {
  AvailabilityFilter,
  BrandSlug,
  CatalogQuery,
  CatalogSort,
  CategorySlug,
} from "@/types";

interface CatalogBrowserProps {
  basePath: string;
  fixedCategory?: CategorySlug;
}

const filterLabelClass =
  "font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-600";

function filterRowClass(selected: boolean): string {
  return cn(
    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] border-l-2 px-2.5 py-2 text-left text-[13px] transition-colors",
    selected
      ? "border-amber-500 bg-navy-950 font-bold text-white"
      : "border-transparent text-slate-700 hover:border-slate-300 hover:bg-canvas hover:text-navy-950",
  );
}

function parseSearchParams(searchParams: URLSearchParams): Record<string, string> {
  const record: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    if (!(key in record)) record[key] = value;
  });
  return record;
}

function PriceFilterForm({
  query,
  bounds,
  onApply,
}: {
  query: CatalogQuery;
  bounds: { minCents: number; maxCents: number } | null;
  onApply: (minPrice?: number, maxPrice?: number) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const hasPrice = typeof query.minPrice === "number" || typeof query.maxPrice === "number";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const rawMin = String(data.get("min") ?? "").trim();
    const rawMax = String(data.get("max") ?? "").trim();

    const parsePrice = (raw: string): number | undefined | null => {
      if (!raw) return undefined;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) return null;
      return Math.round(value * 100) / 100;
    };

    const min = parsePrice(rawMin);
    const max = parsePrice(rawMax);

    if (min === null || max === null) {
      setError("Enter valid positive prices.");
      return;
    }
    if (typeof min === "number" && typeof max === "number" && min > max) {
      setError("Minimum price can’t exceed maximum price.");
      return;
    }

    setError(null);
    onApply(min, max);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="filter-min-price" className="mb-1 block text-xs font-semibold text-slate-700">
            Min ($)
          </label>
          <Input
            id="filter-min-price"
            name="min"
            type="number"
            min={0}
            step="1"
            inputMode="decimal"
            defaultValue={query.minPrice ?? ""}
            placeholder={bounds ? String(Math.floor(bounds.minCents / 100)) : "0"}
            className="h-10"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "price-filter-error" : undefined}
          />
        </div>
        <div>
          <label htmlFor="filter-max-price" className="mb-1 block text-xs font-semibold text-slate-700">
            Max ($)
          </label>
          <Input
            id="filter-max-price"
            name="max"
            type="number"
            min={0}
            step="1"
            inputMode="decimal"
            defaultValue={query.maxPrice ?? ""}
            placeholder={bounds ? String(Math.ceil(bounds.maxCents / 100)) : "Any"}
            className="h-10"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "price-filter-error" : undefined}
          />
        </div>
      </div>
      {error ? (
        <p id="price-filter-error" className="field-error">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex items-center gap-2">
        <Button type="submit" variant="secondary" size="sm" className="flex-1">
          Apply price
        </Button>
        {hasPrice ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onApply(undefined, undefined)}>
            Clear
          </Button>
        ) : null}
      </div>
      {bounds ? (
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          Catalog range: {formatCurrency(bounds.minCents)} – {formatCurrency(bounds.maxCents)}
        </p>
      ) : null}
    </form>
  );
}

export function CatalogBrowser({ basePath, fixedCategory }: CatalogBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const products = useDemoStore((state) => state.products);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const resultsTopRef = useRef<HTMLDivElement>(null);

  const paramsRecord = useMemo(() => parseSearchParams(new URLSearchParams(searchParams.toString())), [searchParams]);
  const query = useMemo(() => parseCatalogQuery(paramsRecord, fixedCategory), [paramsRecord, fixedCategory]);
  const results = useMemo(
    () => queryCatalog(products, query, fixedCategory),
    [products, query, fixedCategory],
  );

  const scope = useMemo(
    () => (fixedCategory ? products.filter((product) => product.category === fixedCategory) : products),
    [products, fixedCategory],
  );
  const categoryCounts = useMemo(() => getCategoryCounts(products), [products]);
  const brandCounts = useMemo(() => getBrandCounts(scope), [scope]);

  const baseOptions = useMemo<CatalogHrefOptions>(
    () => ({
      category: query.category,
      brand: query.brand,
      availability: query.availability,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      sort: query.sort,
    }),
    [query],
  );
  const urlQ = query.q ?? "";

  const navigate = useCallback(
    (next: CatalogHrefOptions) => {
      const href = buildCatalogHref(basePath, next, fixedCategory);
      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [basePath, fixedCategory, router],
  );

  const applyPatch = useCallback(
    (patch: Partial<CatalogHrefOptions>) => {
      navigate({ ...baseOptions, q: query.q, ...patch });
    },
    [navigate, baseOptions, query.q],
  );

  const clearAll = useCallback(() => {
    navigate({ page: 1 });
  }, [navigate]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const raw = String(data.get("q") ?? "").trim();
    applyPatch({ q: raw || undefined, page: 1 });
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > results.totalPages || page === results.page) return;
    navigate({ ...baseOptions, q: query.q, page });
    resultsTopRef.current?.scrollIntoView({ block: "start" });
  };

  const hasPriceFilter = typeof query.minPrice === "number" || typeof query.maxPrice === "number";
  const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (query.q) {
    chips.push({
      key: "q",
      label: `Search: “${query.q}”`,
      onRemove: () => applyPatch({ q: undefined, page: 1 }),
    });
  }
  if (query.category && query.category !== "all" && !fixedCategory) {
    chips.push({
      key: "category",
      label: `Category: ${CATEGORY_MAP[query.category]?.shortName ?? query.category}`,
      onRemove: () => applyPatch({ category: undefined, page: 1 }),
    });
  }
  if (query.brand && query.brand !== "all") {
    chips.push({
      key: "brand",
      label: `Brand: ${BRAND_MAP[query.brand]?.name ?? query.brand}`,
      onRemove: () => applyPatch({ brand: undefined, page: 1 }),
    });
  }
  if (query.availability) {
    chips.push({
      key: "availability",
      label: query.availability === "on_sale" ? "On sale" : "In stock only",
      onRemove: () => applyPatch({ availability: undefined, page: 1 }),
    });
  }
  if (hasPriceFilter) {
    const min = query.minPrice;
    const max = query.maxPrice;
    const label =
      typeof min === "number" && typeof max === "number"
        ? `Price: ${formatCurrency(min * 100)} – ${formatCurrency(max * 100)}`
        : typeof min === "number"
          ? `Price: from ${formatCurrency(min * 100)}`
          : `Price: up to ${formatCurrency((max ?? 0) * 100)}`;
    chips.push({
      key: "price",
      label,
      onRemove: () => applyPatch({ minPrice: undefined, maxPrice: undefined, page: 1 }),
    });
  }
  if (query.sort) {
    chips.push({
      key: "sort",
      label: `Sort: ${SORT_LABELS[query.sort]}`,
      onRemove: () => applyPatch({ sort: undefined, page: 1 }),
    });
  }

  const activeFacetCount =
    (query.q ? 1 : 0) +
    (query.category && !fixedCategory ? 1 : 0) +
    (query.brand ? 1 : 0) +
    (query.availability ? 1 : 0) +
    (hasPriceFilter ? 1 : 0);

  const startIndex = (results.page - 1) * results.perPage + 1;
  const endIndex = Math.min(results.page * results.perPage, results.total);
  const hasActiveFilters = chips.length > 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-9">
      <aside aria-label="Catalog filters" className="lg:sticky lg:top-[122px] lg:self-start">
        <button
          type="button"
          onClick={() => setFiltersOpen((previous) => !previous)}
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-navy-950 transition hover:border-navy-950 lg:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filters &amp; refinements
            {activeFacetCount > 0 ? (
              <span className="rounded-[2px] bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold leading-4 text-black">
                {activeFacetCount}
              </span>
            ) : null}
          </span>
          <ChevronDown
            size={17}
            className={cn("text-slate-500 transition-transform", filtersOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>

        <div
          id="catalog-filters"
          className={cn(
            "mt-3 space-y-6 rounded-md border border-slate-300 bg-white p-5 lg:mt-0 lg:block lg:max-h-[calc(100vh-146px)] lg:overflow-y-auto lg:overscroll-contain lg:rounded-none lg:border-0 lg:border-t-2 lg:border-navy-950 lg:bg-transparent lg:p-0 lg:pb-2 lg:pt-5 lg:pr-4",
            filtersOpen ? "block" : "hidden",
          )}
        >
          {!fixedCategory ? (
            <div>
              <p id="filter-category-label" className={filterLabelClass}>
                Category
              </p>
              <div role="group" aria-labelledby="filter-category-label" className="mt-2 space-y-0.5">
                <button
                  type="button"
                  onClick={() => applyPatch({ category: undefined, page: 1 })}
                  aria-pressed={!query.category}
                  className={filterRowClass(!query.category)}
                >
                  <span className="truncate">All categories</span>
                  <span
                    className={cn(
                      "text-[11px] font-semibold tabular-nums",
                      !query.category ? "text-slate-300" : "text-slate-500",
                    )}
                  >
                    {products.length}
                  </span>
                </button>
                {CATEGORIES.map((category) => {
                  const selected = query.category === category.slug;
                  return (
                    <button
                      key={category.slug}
                      type="button"
                      onClick={() => applyPatch({ category: category.slug, page: 1 })}
                      aria-pressed={selected}
                      className={filterRowClass(selected)}
                    >
                      <span className="truncate">{category.shortName}</span>
                      <span
                        className={cn(
                          "text-[11px] font-semibold tabular-nums",
                          selected ? "text-slate-300" : "text-slate-500",
                        )}
                      >
                        {categoryCounts[category.slug] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <label htmlFor="filter-brand" className={filterLabelClass}>
              Brand
            </label>
            <Select
              key={query.brand ?? "all"}
              id="filter-brand"
              defaultValue={query.brand ?? "all"}
              onChange={(event) => {
                const value = event.target.value;
                applyPatch({
                  brand: value === "all" ? undefined : (value as BrandSlug),
                  page: 1,
                });
              }}
              className="mt-2 h-10 py-2 text-[13px]"
            >
              <option value="all">All brands</option>
              {BRANDS.map((brand) => (
                <option key={brand.slug} value={brand.slug}>
                  {brand.name} ({brandCounts[brand.slug] ?? 0})
                </option>
              ))}
            </Select>
          </div>

          <div>
            <p id="filter-availability-label" className={filterLabelClass}>
              Availability
            </p>
            <div role="group" aria-labelledby="filter-availability-label" className="mt-2 space-y-0.5">
              {AVAILABILITY_FILTERS.map((value: AvailabilityFilter) => {
                const selected = (query.availability ?? "all") === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      applyPatch({
                        availability: value === "all" ? undefined : value,
                        page: 1,
                      })
                    }
                    aria-pressed={selected}
                    className={filterRowClass(selected)}
                  >
                    <span className="truncate">{AVAILABILITY_LABELS[value]}</span>
                    {selected ? <Check size={13} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className={filterLabelClass}>Price</p>
            <div className="mt-2">
              <PriceFilterForm
                key={`${query.minPrice ?? ""}:${query.maxPrice ?? ""}`}
                query={query}
                bounds={results.priceBounds}
                onApply={(minPrice, maxPrice) =>
                  applyPatch({ minPrice, maxPrice, page: 1 })
                }
              />
            </div>
          </div>

          {hasActiveFilters ? (
            <div className="border-t border-slate-300 pt-4">
              <Button type="button" variant="outline" size="sm" onClick={clearAll} className="w-full">
                Clear all filters
              </Button>
            </div>
          ) : null}
        </div>
      </aside>

      <div ref={resultsTopRef} className="min-w-0 scroll-mt-32">
        <form key={urlQ} role="search" onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="catalog-search"
              name="q"
              type="search"
              defaultValue={urlQ}
              aria-label="Search the catalog"
              placeholder="Search products, brands or SKUs…"
              autoComplete="off"
              spellCheck={false}
              className="h-11 pl-9 pr-9"
            />
            {urlQ ? (
              <button
                type="button"
                onClick={() => applyPatch({ q: undefined, page: 1 })}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[2px] text-slate-500 transition hover:bg-navy-950 hover:text-white"
              >
                <X size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <Button type="submit" variant="secondary" className="h-11 shrink-0 px-5">
            Search
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y border-slate-300 py-3 sm:mt-5">
          <p role="status" aria-live="polite" className="text-sm text-slate-600">
            {results.total === 0 ? (
              "No products found"
            ) : (
              <>
                Showing <span className="font-bold text-navy-950">{startIndex}</span>–
                <span className="font-bold text-navy-950">{endIndex}</span> of{" "}
                <span className="font-bold text-navy-950">{results.total}</span>{" "}
                {results.total === 1 ? "product" : "products"}
              </>
            )}
            {isPending ? <span className="ml-2 text-xs text-slate-500">Updating…</span> : null}
          </p>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs font-semibold text-slate-500">
              Sort by
            </label>
            <Select
              key={query.sort ?? "featured"}
              id="catalog-sort"
              defaultValue={query.sort ?? "featured"}
              onChange={(event) => {
                const value = event.target.value;
                applyPatch({
                  sort: value === "featured" ? undefined : (value as CatalogSort),
                  page: 1,
                });
              }}
              className="h-10 w-auto min-w-[172px] py-2 text-[13px] font-semibold"
            >
              {CATALOG_SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {SORT_LABELS[sort]}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Active filters">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-slate-300 bg-white py-1.5 pl-2.5 pr-2 text-xs font-semibold text-navy-900 transition hover:border-navy-900 hover:bg-canvas"
              >
                {chip.label}
                <X size={12} className="text-slate-500" aria-hidden="true" />
                <span className="sr-only">Remove filter</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="cursor-pointer rounded-[3px] px-2 py-1.5 text-xs font-bold text-navy-800 underline decoration-amber-500 decoration-2 underline-offset-4 transition hover:text-amber-700"
            >
              Clear all
            </button>
          </div>
        ) : null}

        {results.items.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-canvas px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center border border-slate-300 bg-white text-navy-700">
              <PackageSearch size={26} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-navy-950">
              {query.q ? `No matches for “${query.q}”` : "No products match these filters."}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Try removing a filter, widening the price range or searching for a different product,
              brand or SKU.
            </p>
            <Button type="button" onClick={clearAll} className="mt-5">
              Clear all filters
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "mt-6 grid grid-cols-1 gap-x-5 gap-y-10 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3",
              isPending && "opacity-60",
            )}
          >
            {results.items.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        )}

        {results.totalPages > 1 ? (
          <nav aria-label="Catalog pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => goToPage(results.page - 1)}
              disabled={results.page <= 1}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] border border-slate-300 bg-white px-3.5 text-sm font-semibold text-navy-900 transition hover:border-navy-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-300"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              Previous
            </button>
            {Array.from({ length: results.totalPages }, (_, index) => index + 1).map((pageNumber) => {
              const current = pageNumber === results.page;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  aria-current={current ? "page" : undefined}
                  aria-label={`Page ${pageNumber}`}
                  className={cn(
                    "size-10 cursor-pointer rounded-[3px] border text-sm font-bold transition",
                    current
                      ? "border-navy-950 bg-navy-950 text-white"
                      : "border-slate-300 bg-white text-navy-900 hover:border-navy-900",
                  )}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => goToPage(results.page + 1)}
              disabled={results.page >= results.totalPages}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] border border-slate-300 bg-white px-3.5 text-sm font-semibold text-navy-900 transition hover:border-navy-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-300"
            >
              Next
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
