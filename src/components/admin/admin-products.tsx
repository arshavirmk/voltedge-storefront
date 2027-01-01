"use client";

import { CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { useToast } from "@/components/providers/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { BRAND_MAP } from "@/data/brands";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { formatCurrency } from "@/lib/format";
import type { CategorySlug, Product } from "@/types";
import { useDemoStore } from "@/store/use-demo-store";

export function AdminProducts() {
  return (
    <AdminShell active="products">
      <AdminProductsContent />
    </AdminShell>
  );
}

function stockBadge(product: Product) {
  if (product.stock <= 0) return <Badge tone="danger">Out of stock</Badge>;
  if (product.stock <= 5) return <Badge tone="warning">{product.stock} left</Badge>;
  return <Badge tone="success">{product.stock} in stock</Badge>;
}

function AdminProductsContent() {
  const products = useDemoStore((state) => state.products);
  const deleteProduct = useDemoStore((state) => state.deleteProduct);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | CategorySlug>("all");
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const query = search.trim().toLowerCase();
  const filtered = [...products]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (!query) return true;
      const haystack = [
        product.name,
        product.sku,
        product.slug,
        BRAND_MAP[product.brand].name,
        CATEGORY_MAP[product.category].name,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  const hasFilters = query !== "" || category !== "all";

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    const result = deleteProduct(target.id);
    if (result.ok) {
      toast({
        title: "Product deleted",
        description: result.message,
        variant: "success",
      });
      return;
    }
    toast({
      title: "Could not delete product",
      description: result.message,
      variant: "error",
    });
  };

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2 text-volt-deep">
            <span className="h-px w-5 bg-volt" aria-hidden="true" />
            Catalog / Register
          </p>
          <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
            Products
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Showing {filtered.length} of {products.length} demo{" "}
            {products.length === 1 ? "product" : "products"}. Edits apply to this browser only.
          </p>
        </div>
        <ButtonLink href="/admin/products/new" variant="secondary" size="sm">
          <Plus size={15} aria-hidden="true" />
          Add product
        </ButtonLink>
      </div>

      <div className="mt-5 overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-mist/60 px-4 py-3">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Filter / Catalog index
          </p>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            {products.length} SKUs
          </p>
        </div>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="admin-product-search" className="field-label">
              Search products
            </label>
            <Input
              id="admin-product-search"
              type="search"
              placeholder="Search by name, SKU or brand…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="w-full sm:w-60">
            <label htmlFor="admin-product-category" className="field-label">
              Category
            </label>
            <Select
              id="admin-product-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as "all" | CategorySlug)}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>
          {hasFilters ? (
            <Button type="button" variant="ghost" className="shrink-0" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mist/60 px-4 py-3">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Catalog rows / {filtered.length} shown
          </p>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
            Local browser data
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Local demo catalog products with price, stock and actions
            </caption>
            <thead>
              <tr className="border-b border-line bg-white text-[10px] uppercase tracking-[0.1em] text-slate-500">
                <th scope="col" className="px-4 py-3 font-mono font-semibold">
                  Product
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-semibold">
                  Category / Brand
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-semibold">
                  Price
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-semibold">
                  Stock
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-semibold">
                  Flags
                </th>
                <th scope="col" className="px-4 py-3 text-right font-mono font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-14 text-center">
                    <p className="text-sm font-semibold text-ink">No products match those filters</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try a different search term or category.
                    </p>
                    {hasFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="align-middle transition-colors hover:bg-mist/50">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-line bg-mist">
                          {product.images[0] ? (
                            <Image
                              src={product.images[0].src}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[230px] truncate text-[13px] font-semibold text-ink">
                            {product.name}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-slate-500">
                            {product.sku}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="block text-[13px] font-semibold text-ink">
                        {CATEGORY_MAP[product.category].name}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {BRAND_MAP[product.brand].name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="block font-mono text-[13px] font-semibold tabular-nums text-ink">
                        {formatCurrency(product.priceCents)}
                      </span>
                      {product.compareAtPriceCents ? (
                        <span className="mt-0.5 block font-mono text-xs tabular-nums text-slate-500 line-through">
                          {formatCurrency(product.compareAtPriceCents)}
                        </span>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">{stockBadge(product)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {product.isNew ? <Badge tone="new">New</Badge> : null}
                        {product.isBestSeller ? <Badge tone="best">Best seller</Badge> : null}
                        {product.isFeatured ? <Badge tone="accent">Featured</Badge> : null}
                        {!product.isNew && !product.isBestSeller && !product.isFeatured ? (
                          <span className="text-xs text-slate-500">—</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <ButtonLink
                          href={`/admin/products/${product.id}/edit`}
                          variant="outline"
                          size="sm"
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Edit
                        </ButtonLink>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setPendingDelete(product)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 border-l-2 border-line pl-3 text-xs leading-relaxed text-slate-500">
        Deleting a product removes it from this browser&rsquo;s storefront catalog and cleans it out of
        local carts. Existing orders keep their saved item snapshots. Use Reset demo to restore the
        seeded catalog.
      </p>

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Delete product?"
        description="This removes the product from the local demo catalog in this browser."
      >
        {pendingDelete ? (
          <div className="p-5 sm:p-6">
            <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5">
              <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-red-900">
                You are about to delete <strong>{pendingDelete.name}</strong> (SKU{" "}
                <span className="font-mono text-[12.5px]">{pendingDelete.sku}</span>). It will
                disappear from the storefront, search and category pages in this browser.
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              This cannot be undone except by resetting the demo data. Existing orders are not
              affected.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>
                Keep product
              </Button>
              <Button type="button" variant="danger" onClick={confirmDelete}>
                <Trash2 size={15} aria-hidden="true" />
                Delete product
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
