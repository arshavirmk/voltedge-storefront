"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "@/components/providers/toast-provider";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { BRAND_MAP } from "@/data/brands";
import { isOnSale } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import type { Product } from "@/types";

const badgeLabels: Record<"sale" | "new" | "best", { label: string; tone: BadgeTone }> = {
  sale: { label: "Sale", tone: "sale" },
  new: { label: "New", tone: "new" },
  best: { label: "Best seller", tone: "best" },
};

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const addToCart = useDemoStore((state) => state.addToCart);
  const { toast } = useToast();

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const brandName = BRAND_MAP[product.brand]?.name ?? product.brand;
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const onSale = isOnSale(product);
  const badges: Array<{ label: string; tone: BadgeTone }> = [];
  if (onSale) badges.push(badgeLabels.sale);
  if (product.isNew) badges.push(badgeLabels.new);
  if (product.isBestSeller) badges.push(badgeLabels.best);

  const handleAdd = () => {
    const result = addToCart(product.id, 1);
    if (result.ok) {
      toast({
        title: "Added to cart",
        description: `${product.name} — quantity 1`,
        variant: "success",
      });
    } else {
      toast({ title: "Could not add item", description: result.message, variant: "error" });
    }
  };

  return (
    <article className={cn("group relative flex h-full flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden border border-slate-200 bg-slate-100 transition-colors duration-300 group-hover:border-navy-950">
        <Link
          href={`/product/${product.slug}`}
          className="relative block size-full focus-visible:outline-offset-[-2px]"
          aria-label={product.name}
        >
          <Image
            src={primaryImage?.src ?? "/images/editorial/hero.jpg"}
            alt={primaryImage?.alt ?? product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className={cn(
              "object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035]",
              secondaryImage && "group-hover:opacity-0",
              soldOut && "opacity-60 grayscale-[25%]",
            )}
          />
          {secondaryImage ? (
            <Image
              src={secondaryImage.src}
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035] group-hover:opacity-100"
            />
          ) : null}
        </Link>

        {badges.length > 0 ? (
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex max-w-[calc(100%-1.25rem)] flex-wrap gap-1.5">
            {badges.map((badge) => (
              <Badge key={badge.label} tone={badge.tone}>
                {badge.label}
              </Badge>
            ))}
          </div>
        ) : null}

        {soldOut ? (
          <span className="pointer-events-none absolute right-2.5 top-2.5 border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase leading-none tracking-[0.09em] text-slate-600">
            Sold out
          </span>
        ) : (
          <div className="absolute inset-x-0 bottom-0 translate-y-0 opacity-100 transition-[transform,opacity] duration-300 ease-out sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${product.name} to cart`}
              className="flex h-11 w-full cursor-pointer items-center gap-2 border-t border-white/15 bg-navy-950 px-3.5 text-left text-[13px] font-bold text-white transition-colors hover:bg-amber-500 hover:text-black active:bg-amber-600 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
            >
              <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
              Quick add
              <span className="ml-auto font-mono text-[10px] font-semibold tracking-[0.06em] opacity-70">
                {product.sku}
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate text-[10.5px] font-extrabold uppercase leading-none tracking-[0.14em] text-slate-500">
            {brandName}
          </p>
          <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.02em] text-slate-500">
            {product.sku}
          </span>
        </div>

        <h3 className="mt-2 font-display text-[16px] font-bold leading-snug tracking-[-0.015em] text-navy-950">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 rounded-sm transition-colors hover:text-amber-700"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-2.5">
          <Rating value={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[19px] font-extrabold tracking-[-0.02em] text-navy-950">
              {formatCurrency(product.priceCents)}
            </span>
            {onSale && product.compareAtPriceCents !== null ? (
              <span className="text-xs font-medium text-slate-500 line-through">
                <span className="sr-only">Original price </span>
                {formatCurrency(product.compareAtPriceCents)}
              </span>
            ) : null}
          </div>
          {lowStock ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
              <span className="size-1.5 bg-amber-600" aria-hidden="true" />
              Only {product.stock} left
            </span>
          ) : null}
          {soldOut ? <span className="text-[11px] font-bold text-slate-500">Out of stock</span> : null}
        </div>
      </div>
    </article>
  );
}
