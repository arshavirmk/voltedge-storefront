"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, CircleAlert, Package, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AdminShell } from "@/components/admin/admin-shell";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  checkboxClasses,
  FieldError,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { getLibraryImage, IMAGE_LIBRARY, type LibraryImage } from "@/data/image-library";
import { cn } from "@/lib/utils";
import {
  centsToPriceInput,
  parseLines,
  parsePriceToCents,
  parseSpecsText,
  parseTagList,
  productFormSchema,
  specsToText,
  type ProductFormValues,
} from "@/lib/validation";
import type { BrandSlug, CategorySlug, Product, ProductInput } from "@/types";
import { useDemoStore } from "@/store/use-demo-store";

const DEFAULT_PRODUCT_IMAGE = "/images/library/circuit-protection.jpg";

const FIELD_KEYS = [
  "name",
  "category",
  "brand",
  "sku",
  "price",
  "compareAtPrice",
  "stock",
  "shortDescription",
  "description",
  "featuresText",
  "specsText",
  "image",
] as const;

type FieldKey = (typeof FIELD_KEYS)[number];

function buildProductFormValues(product: Product | null): ProductFormValues {
  if (!product) {
    return {
      name: "",
      category: "circuit-protection",
      brand: "voltedge-pro",
      sku: "",
      price: "",
      compareAtPrice: "",
      stock: "12",
      shortDescription: "",
      description: "",
      featuresText: "",
      specsText: "",
      tagsText: "",
      image: DEFAULT_PRODUCT_IMAGE,
      isNew: true,
      isBestSeller: false,
      isFeatured: false,
    };
  }
  return {
    name: product.name,
    category: product.category,
    brand: product.brand,
    sku: product.sku,
    price: centsToPriceInput(product.priceCents),
    compareAtPrice: centsToPriceInput(product.compareAtPriceCents),
    stock: String(product.stock),
    shortDescription: product.shortDescription,
    description: product.description,
    featuresText: product.features.join("\n"),
    specsText: specsToText(product.specs),
    tagsText: product.tags.join(", "),
    image: product.images[0]?.src ?? DEFAULT_PRODUCT_IMAGE,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    isFeatured: product.isFeatured,
  };
}

export function AdminProductForm({ productId }: { productId?: string }) {
  return (
    <AdminShell active="products">
      <AdminProductFormContent productId={productId} />
    </AdminShell>
  );
}

function AdminProductFormContent({ productId }: { productId?: string }) {
  const products = useDemoStore((state) => state.products);
  const addProduct = useDemoStore((state) => state.addProduct);
  const updateProduct = useDemoStore((state) => state.updateProduct);
  const router = useRouter();
  const { toast } = useToast();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const existing = productId ? (products.find((product) => product.id === productId) ?? null) : null;
  const isEdit = Boolean(productId);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: buildProductFormValues(existing),
  });

  const imageValue = useWatch({ control, name: "image" });
  const selectedImage = getLibraryImage(imageValue);

  if (isEdit && !existing) {
    return (
      <div className="relative mx-auto max-w-xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
          <Package size={25} aria-hidden="true" />
        </span>
        <p className="eyebrow relative mt-6 text-volt-deep">
          Catalog register / Missing
        </p>
        <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink">
          Product not found
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          This product is not in the local demo catalog. It may have been deleted, or the demo data
          may have been reset in this browser.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink href="/admin/products" variant="secondary">
            Back to products
          </ButtonLink>
          <ResetDemoButton />
        </div>
      </div>
    );
  }

  const onSubmit = (values: ProductFormValues) => {
    setSubmitError(null);
    const priceCents = parsePriceToCents(values.price);
    const compareRaw = values.compareAtPrice.trim();
    const compareAtPriceCents = compareRaw === "" ? null : parsePriceToCents(compareRaw);
    if (priceCents === null || (compareRaw !== "" && compareAtPriceCents === null)) {
      setSubmitError("Enter valid prices using up to two decimal places.");
      return;
    }

    const input: ProductInput = {
      name: values.name,
      category: values.category as CategorySlug,
      brand: values.brand as BrandSlug,
      sku: values.sku.toUpperCase(),
      priceCents,
      compareAtPriceCents,
      stock: Number(values.stock),
      shortDescription: values.shortDescription,
      description: values.description,
      features: parseLines(values.featuresText),
      specs: parseSpecsText(values.specsText),
      image: values.image,
      isNew: values.isNew,
      isBestSeller: values.isBestSeller,
      isFeatured: values.isFeatured,
      tags: parseTagList(values.tagsText),
    };

    const result = existing ? updateProduct(existing.id, input) : addProduct(input);

    if (result.ok) {
      toast({
        title: existing ? "Product updated" : "Product created",
        description:
          result.message ??
          (existing
            ? "Changes saved to the local demo catalog."
            : "Added to the local demo catalog."),
        variant: "success",
      });
      router.push("/admin/products");
      return;
    }

    let hasMappedError = false;
    let generalError: string | null = null;
    for (const [key, message] of Object.entries(result.fieldErrors ?? {})) {
      if ((FIELD_KEYS as readonly string[]).includes(key)) {
        setError(key as FieldKey, { type: "server", message });
        hasMappedError = true;
      } else {
        generalError = generalError ? `${generalError} ${message}` : message;
      }
    }
    if (!hasMappedError || generalError) {
      setSubmitError(generalError ?? result.message);
    }
    toast({
      title: "Could not save product",
      description: result.message,
      variant: "error",
    });
  };

  return (
    <>
      <div className="mb-5 flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 self-start rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to products
        </Link>
        {existing ? (
          <p className="text-xs text-slate-500">
            Editing <span className="font-bold text-navy-950">{existing.name}</span>
            <span className="mx-1.5 text-slate-300">/</span>
            <span className="font-mono text-[11.5px]">{existing.sku}</span>
          </p>
        ) : (
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-500">
            New catalog entry / Not saved yet
          </p>
        )}
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start"
      >
        <div className="space-y-5">
          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium leading-relaxed text-red-900"
            >
              <CircleAlert size={17} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <section className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <div className="border-b border-line bg-mist/60 px-5 py-4 sm:px-6">
              <p className="eyebrow text-volt-deep">
                01 / Listing
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                Product basics
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Names, copy and classification shown across the storefront and product page.
              </p>
            </div>
            <div className="p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Product name"
                htmlFor="product-name"
                error={errors.name?.message}
                hint="3–90 characters. Also used to build the product URL."
                className="sm:col-span-2"
              >
                <Input
                  id="product-name"
                  autoComplete="off"
                  placeholder="e.g. VX-32 DIN Rail Miniature Circuit Breaker"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "product-name-error" : "product-name-hint"}
                  {...register("name")}
                />
              </FormField>

              <FormField label="Category" htmlFor="product-category" error={errors.category?.message}>
                <Select
                  id="product-category"
                  aria-invalid={errors.category ? true : undefined}
                  {...register("category")}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Brand" htmlFor="product-brand" error={errors.brand?.message}>
                <Select
                  id="product-brand"
                  aria-invalid={errors.brand ? true : undefined}
                  {...register("brand")}
                >
                  {BRANDS.map((brand) => (
                    <option key={brand.slug} value={brand.slug}>
                      {brand.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label="SKU"
                htmlFor="product-sku"
                error={errors.sku?.message}
                hint="3–24 uppercase letters, numbers or hyphens. Must be unique."
              >
                <Input
                  id="product-sku"
                  autoComplete="off"
                  placeholder="e.g. VX-MCB-32"
                  className="font-mono uppercase"
                  aria-invalid={errors.sku ? true : undefined}
                  aria-describedby={errors.sku ? "product-sku-error" : "product-sku-hint"}
                  {...register("sku")}
                />
              </FormField>

              <FormField
                label="Short description"
                htmlFor="product-short-description"
                error={errors.shortDescription?.message}
                hint="20–220 characters. Shown on product cards and in search results."
                className="sm:col-span-2"
              >
                <Textarea
                  id="product-short-description"
                  rows={2}
                  className="min-h-20"
                  placeholder="One or two sentences describing what the product does and who it is for."
                  aria-invalid={errors.shortDescription ? true : undefined}
                  aria-describedby={
                    errors.shortDescription
                      ? "product-short-description-error"
                      : "product-short-description-hint"
                  }
                  {...register("shortDescription")}
                />
              </FormField>

              <FormField
                label="Full description"
                htmlFor="product-description"
                error={errors.description?.message}
                hint="40–3,000 characters. The overview paragraph on the product page."
                className="sm:col-span-2"
              >
                <Textarea
                  id="product-description"
                  rows={5}
                  placeholder="Describe the build quality, typical applications and what makes this product a reliable choice."
                  aria-invalid={errors.description ? true : undefined}
                  aria-describedby={
                    errors.description ? "product-description-error" : "product-description-hint"
                  }
                  {...register("description")}
                />
              </FormField>
            </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <div className="border-b border-line bg-mist/60 px-5 py-4 sm:px-6">
              <p className="eyebrow text-volt-deep">
                02 / Technical
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                Features &amp; specifications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Structured details are rendered as a checklist and a spec table on the product page.
              </p>
            </div>
            <div className="p-5 sm:p-6">
            <div className="space-y-4">
              <FormField
                label="Key features"
                htmlFor="product-features"
                error={errors.featuresText?.message}
                hint="One feature per line. At least one is required."
              >
                <Textarea
                  id="product-features"
                  rows={4}
                  placeholder={"32 A rated current at 230/400 V AC\n6 kA short-circuit breaking capacity\nDIN rail mounting, 1 module wide"}
                  aria-invalid={errors.featuresText ? true : undefined}
                  aria-describedby={
                    errors.featuresText ? "product-features-error" : "product-features-hint"
                  }
                  {...register("featuresText")}
                />
              </FormField>

              <FormField
                label="Specifications"
                htmlFor="product-specs"
                error={errors.specsText?.message}
                hint={'One per line as "Label: Value" — for example "Rated current: 32 A". At least one is required.'}
              >
                <Textarea
                  id="product-specs"
                  rows={5}
                  className="font-mono text-[13px]"
                  placeholder={"Rated current: 32 A\nBreaking capacity: 6 kA\nPoles: 1P"}
                  aria-invalid={errors.specsText ? true : undefined}
                  aria-describedby={
                    errors.specsText ? "product-specs-error" : "product-specs-hint"
                  }
                  {...register("specsText")}
                />
              </FormField>

              <FormField
                label="Search tags"
                htmlFor="product-tags"
                error={errors.tagsText?.message}
                hint="Optional comma-separated keywords, e.g. breaker, din rail, 32a. Up to 20 tags."
              >
                <Input
                  id="product-tags"
                  autoComplete="off"
                  placeholder="breaker, din rail, 32a"
                  aria-invalid={errors.tagsText ? true : undefined}
                  {...register("tagsText")}
                />
              </FormField>
            </div>
            </div>
          </section>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-[122px]">
          <section className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <p className="eyebrow text-volt-deep">
              Visual / Library
            </p>
            <h2 className="mt-1 font-display text-base font-semibold tracking-[-0.02em] text-ink">
              Product image
            </h2>
            <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-mist">
              {imageValue ? (
                <Image
                  src={imageValue}
                  alt={selectedImage ? `Preview of ${selectedImage.label}` : "Selected product image"}
                  fill
                  sizes="(min-width: 1280px) 300px, 100vw"
                  loading="eager"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-xs text-slate-500">
                  No image selected
                </span>
              )}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
              {imageValue
                ? selectedImage
                  ? `${selectedImage.label} · ${selectedImage.kind === "category" ? "category library photo" : "product photo"}`
                  : "Selected image"
                : "Choose a representative photo from the local library."}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full"
              onClick={() => setPickerOpen(true)}
            >
              Choose from image library
            </Button>
            <input type="hidden" {...register("image")} />
            <div aria-live="polite">
              <FieldError id="product-image-error" message={errors.image?.message} />
            </div>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <p className="eyebrow text-volt-deep">
              03 / Commercial
            </p>
            <h2 className="mt-1 font-display text-base font-semibold tracking-[-0.02em] text-ink">
              Pricing &amp; stock
            </h2>
            <div className="mt-4 space-y-4">
              <FormField
                label="Price (USD)"
                htmlFor="product-price"
                error={errors.price?.message}
                hint="Greater than $0.00, up to two decimal places."
              >
                <Input
                  id="product-price"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  aria-invalid={errors.price ? true : undefined}
                  aria-describedby={errors.price ? "product-price-error" : "product-price-hint"}
                  {...register("price")}
                />
              </FormField>

              <FormField
                label="Compare-at price (USD)"
                htmlFor="product-compare-at-price"
                error={errors.compareAtPrice?.message}
                hint="Optional. Leave blank unless the product is on sale; must be higher than the price."
                optional
              >
                <Input
                  id="product-compare-at-price"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  aria-invalid={errors.compareAtPrice ? true : undefined}
                  aria-describedby={
                    errors.compareAtPrice
                      ? "product-compare-at-price-error"
                      : "product-compare-at-price-hint"
                  }
                  {...register("compareAtPrice")}
                />
              </FormField>

              <FormField
                label="Stock quantity"
                htmlFor="product-stock"
                error={errors.stock?.message}
                hint="Whole number, 0–99,999. 0 shows as out of stock."
              >
                <Input
                  id="product-stock"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  aria-invalid={errors.stock ? true : undefined}
                  aria-describedby={errors.stock ? "product-stock-error" : "product-stock-hint"}
                  {...register("stock")}
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <p className="eyebrow text-volt-deep">
              04 / Merchandising
            </p>
            <h2 className="mt-1 font-display text-base font-semibold tracking-[-0.02em] text-ink">
              Merchandising
            </h2>
            <div className="mt-4 space-y-2.5">
              <label
                htmlFor="product-is-new"
                className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-line bg-mist/60 px-3.5 py-3 transition-colors hover:border-volt/40"
              >
                <input
                  id="product-is-new"
                  type="checkbox"
                  className={cn(checkboxClasses, "mt-0.5")}
                  {...register("isNew")}
                />
                <span>
                  <span className="block text-sm font-bold text-navy-950">New arrival</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                    Adds a “New” badge and includes it in new-arrival sorting.
                  </span>
                </span>
              </label>
              <label
                htmlFor="product-is-best-seller"
                className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-line bg-mist/60 px-3.5 py-3 transition-colors hover:border-volt/40"
              >
                <input
                  id="product-is-best-seller"
                  type="checkbox"
                  className={cn(checkboxClasses, "mt-0.5")}
                  {...register("isBestSeller")}
                />
                <span>
                  <span className="block text-sm font-bold text-navy-950">Best seller</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                    Adds a “Best seller” badge and boosts featured placement.
                  </span>
                </span>
              </label>
              <label
                htmlFor="product-is-featured"
                className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-line bg-mist/60 px-3.5 py-3 transition-colors hover:border-volt/40"
              >
                <input
                  id="product-is-featured"
                  type="checkbox"
                  className={cn(checkboxClasses, "mt-0.5")}
                  {...register("isFeatured")}
                />
                <span>
                  <span className="block text-sm font-bold text-navy-950">Featured on homepage</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                    Eligible for the featured product carousel on the homepage.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <div className="rounded-[24px] border border-line border-t-4 border-t-volt bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]">
            <p className="eyebrow mb-3 text-volt-deep">
              Save / Local browser only
            </p>
            <Button type="submit" variant="secondary" size="lg" className="w-full">
              {existing ? (
                <>
                  <Check size={17} aria-hidden="true" />
                  Save product changes
                </>
              ) : (
                <>
                  <Plus size={17} aria-hidden="true" />
                  Create product
                </>
              )}
            </Button>
            <ButtonLink href="/admin/products" variant="ghost" className="mt-1.5 w-full">
              Cancel
            </ButtonLink>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
              Saved to the local demo catalog in this browser only. No server or real store is
              changed.
            </p>
          </div>
        </aside>
      </form>

      {pickerOpen ? (
        <ImageLibraryModal
          selectedSrc={imageValue}
          onClose={() => setPickerOpen(false)}
          onSelect={(src) => {
            setValue("image", src, { shouldDirty: true, shouldValidate: true });
            setPickerOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

function ImageLibraryModal({
  selectedSrc,
  onSelect,
  onClose,
}: {
  selectedSrc: string;
  onSelect: (src: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const images = IMAGE_LIBRARY.filter((image) => {
    if (!needle) return true;
    return `${image.label} ${image.kind} ${image.kind === "category" ? "category library photo" : "product photo"} ${image.src}`
      .toLowerCase()
      .includes(needle);
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="Choose a product image"
      description="Pick a representative photo from the local VoltEdge image library."
      className="max-w-3xl"
    >
      <div className="p-5 sm:p-6">
        <label htmlFor="library-search" className="sr-only">
          Search the image library
        </label>
        <Input
          id="library-search"
          type="search"
          placeholder="Search by subject, e.g. breaker, cable, tools…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="mt-2 text-xs text-slate-500">
          Showing {images.length} of {IMAGE_LIBRARY.length} library images. Photos are representative
          demo stock images.
        </p>

        {images.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-8 text-center text-sm text-slate-600">
            No library images match &ldquo;{query.trim()}&rdquo;. Try a different search term.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image: LibraryImage) => {
              const selected = image.src === selectedSrc;
              return (
                <li key={image.src}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(image.src)}
                    className={cn(
                      "group block w-full cursor-pointer overflow-hidden rounded-2xl border bg-white text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                      selected
                        ? "border-volt ring-2 ring-volt ring-offset-2"
                        : "border-line hover:border-volt/50",
                    )}
                  >
                    <span className="relative block aspect-[4/3] w-full overflow-hidden bg-mist">
                      <Image
                        src={image.src}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 200px, 45vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      {selected ? (
                        <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-ink text-aqua shadow-sm">
                          <Check size={13} aria-hidden="true" />
                        </span>
                      ) : null}
                    </span>
                    <span className="block px-2.5 py-2">
                      <span className="block truncate text-xs font-bold text-navy-950">
                        {image.label}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        {image.kind === "category" ? "Category photo" : "Product photo"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}
