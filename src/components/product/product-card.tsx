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
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-card",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
        <Link href={`/product/${product.slug}`} className="block size-full" aria-label={product.name}>
          <Image
            src={primaryImage?.src ?? "/images/editorial/hero.jpg"}
            alt={primaryImage?.alt ?? product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className={cn(
              "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]",
              soldOut && "opacity-65",
            )}
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1.5">
          {badges.map((badge) => (
            <Badge key={badge.label} tone={badge.tone}>
              {badge.label}
            </Badge>
          ))}
        </div>

        {soldOut ? (
          <span className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[10.5px] font-extrabold uppercase leading-none tracking-[0.09em] text-slate-600 shadow-sm">
            Sold out
          </span>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
            className="absolute bottom-3 right-3 inline-flex size-10 cursor-pointer items-center justify-center rounded-xl bg-white text-navy-950 shadow-[0_8px_20px_-8px_rgba(7,21,37,0.55)] ring-1 ring-slate-900/5 transition hover:bg-amber-400 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            <Plus size={19} strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10.5px] font-extrabold uppercase leading-none tracking-[0.16em] text-slate-500">
          {brandName}
        </p>
        <h3 className="mt-2 font-display text-[15px] font-bold leading-snug tracking-[-0.015em] text-navy-950">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 rounded-sm transition-colors hover:text-navy-700"
          >
            {product.name}
          </Link>
        </h3>
        <div className="mt-2">
          <Rating value={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-navy-950">
              {formatCurrency(product.priceCents)}
            </span>
            {onSale && product.compareAtPriceCents !== null ? (
              <span className="text-xs font-medium text-slate-500 line-through">
                <span className="sr-only">Original price </span>
                {formatCurrency(product.compareAtPriceCents)}
              </span>
            ) : null}
          </div>
          {lowStock ? <span className="text-[11px] font-bold text-amber-700">Only {product.stock} left</span> : null}
          {soldOut ? <span className="text-[11px] font-bold text-slate-500">Out of stock</span> : null}
        </div>
      </div>
    </article>
  );
}
