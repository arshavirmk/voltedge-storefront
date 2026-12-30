import type {
  AvailabilityFilter,
  BrandSlug,
  CatalogQuery,
  CatalogSort,
  CategorySlug,
} from "@/types";
import { isBrandSlug } from "@/data/brands";
import { isCategorySlug } from "@/data/categories";
import {
  AVAILABILITY_FILTERS,
  CATALOG_SORTS,
  DEFAULT_PER_PAGE,
} from "@/lib/catalog";

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | null | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

function parsePositiveNumber(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return undefined;
  return value;
}

export function parseCatalogQuery(
  params: URLSearchParams | SearchParamsRecord,
  fixedCategory?: CategorySlug,
): CatalogQuery {
  const get = (key: string): string | undefined => {
    if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
    return firstParam(params[key]);
  };

  const qRaw = get("q")?.trim();
  const q = qRaw ? qRaw.slice(0, 80) : undefined;

  const categoryRaw = get("category");
  const category = !fixedCategory && isCategorySlug(categoryRaw) ? categoryRaw : undefined;

  const brandRaw = get("brand");
  const brand: BrandSlug | undefined = isBrandSlug(brandRaw) ? brandRaw : undefined;

  const availabilityRaw = get("availability") as AvailabilityFilter | undefined;
  const availability =
    availabilityRaw && AVAILABILITY_FILTERS.includes(availabilityRaw) && availabilityRaw !== "all"
      ? availabilityRaw
      : undefined;

  const sortRaw = get("sort") as CatalogSort | undefined;
  const sort = sortRaw && CATALOG_SORTS.includes(sortRaw) && sortRaw !== "featured" ? sortRaw : undefined;

  let minPrice = parsePositiveNumber(get("min"));
  let maxPrice = parsePositiveNumber(get("max"));
  if (typeof minPrice === "number") minPrice = Math.round(minPrice * 100) / 100;
  if (typeof maxPrice === "number") maxPrice = Math.round(maxPrice * 100) / 100;
  if (typeof minPrice === "number" && typeof maxPrice === "number" && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const pageRaw = Number(get("page"));
  const page = Number.isInteger(pageRaw) && pageRaw > 1 ? pageRaw : 1;

  return {
    q,
    category,
    brand,
    availability,
    minPrice,
    maxPrice,
    sort,
    page,
    perPage: DEFAULT_PER_PAGE,
  };
}

export interface CatalogHrefOptions {
  q?: string;
  category?: CategorySlug | "all";
  brand?: BrandSlug | "all";
  availability?: AvailabilityFilter;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: CatalogSort;
  page?: number;
}

export function buildCatalogHref(
  basePath: string,
  options: CatalogHrefOptions,
  fixedCategory?: CategorySlug,
): string {
  const params = new URLSearchParams();
  const q = options.q?.trim();
  if (q) params.set("q", q);

  if (!fixedCategory && options.category && options.category !== "all") {
    params.set("category", options.category);
  }
  if (options.brand && options.brand !== "all") params.set("brand", options.brand);
  if (options.availability && options.availability !== "all") {
    params.set("availability", options.availability);
  }
  if (typeof options.minPrice === "number" && Number.isFinite(options.minPrice)) {
    params.set("min", String(Math.max(0, options.minPrice)));
  }
  if (typeof options.maxPrice === "number" && Number.isFinite(options.maxPrice)) {
    params.set("max", String(Math.max(0, options.maxPrice)));
  }
  if (options.sort && options.sort !== "featured") params.set("sort", options.sort);
  if (typeof options.page === "number" && options.page > 1) params.set("page", String(options.page));

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export function hasNoindexCatalogParams(params: SearchParamsRecord): boolean {
  for (const key of ["q", "category", "brand", "availability", "min", "max", "sort", "page"]) {
    const raw = firstParam(params[key]);
    if (!raw) continue;
    if (key === "page" && raw === "1") continue;
    if (key === "sort" && raw === "featured") continue;
    if (key === "availability" && raw === "all") continue;
    if (key === "category" && raw === "all") continue;
    if (key === "brand" && raw === "all") continue;
    return true;
  }
  return false;
}

export function catalogQueryToOptions(query: CatalogQuery): CatalogHrefOptions {
  return {
    q: query.q,
    category: query.category,
    brand: query.brand,
    availability: query.availability,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    sort: query.sort,
    page: query.page,
  };
}
