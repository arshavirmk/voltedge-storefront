import { z } from "zod";
import type { ProductSpec } from "@/types";
import { BRAND_SLUGS } from "@/data/brands";
import { CATEGORY_SLUGS } from "@/data/categories";
import { COUNTRIES } from "@/data/users";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^[+()\-.\s\d]+$/;
const SKU_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,23}$/;

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(254, "Email is too long.")
  .regex(emailPattern, "Enter a valid email address.");

const nameField = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters.")
  .max(80, "Keep this under 80 characters.");

const phoneField = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number.")
  .max(25, "Phone number is too long.")
  .regex(phonePattern, "Use digits, spaces, and + ( ) - . only.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Phone number must contain 7 to 15 digits.");

const postalCodeField = z
  .string()
  .trim()
  .min(3, "Enter a postal code.")
  .max(12, "Postal code is too long.")
  .regex(/^[A-Za-z0-9][A-Za-z0-9 -]*$/, "Use letters, numbers, spaces, or hyphens.");

export function parsePriceToCents(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export function centsToPriceInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2);
}

export function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseSpecsText(text: string): ProductSpec[] {
  const specs: ProductSpec[] = [];
  for (const line of parseLines(text)) {
    const separator = line.search(/[:=]/);
    if (separator <= 0) continue;
    const label = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (label && value) specs.push({ label: label.slice(0, 60), value: value.slice(0, 160) });
  }
  return specs;
}

export function specsToText(specs: ProductSpec[]): string {
  return specs.map((spec) => `${spec.label}: ${spec.value}`).join("\n");
}

export function parseTagList(text: string): string[] {
  return Array.from(
    new Set(
      text
        .split(/[,\n]/)
        .map((tag) => tag.trim().toLowerCase().slice(0, 30))
        .filter(Boolean),
    ),
  ).slice(0, 20);
}

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password.").max(128, "Password is too long."),
});

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    phone: z
      .string()
      .trim()
      .max(25, "Phone number is too long.")
      .refine(
        (value) => value === "" || (phonePattern.test(value) && /^\D*(\d\D*){7,15}$/.test(value)),
        "Use digits, spaces, and + ( ) - . only (7 to 15 digits).",
      ),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "Password is too long.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/\d/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: nameField,
  email: emailField,
  phone: z
    .string()
    .trim()
    .max(25, "Phone number is too long.")
    .refine(
      (value) => value === "" || (phonePattern.test(value) && /^\D*(\d\D*){7,15}$/.test(value)),
      "Use digits, spaces, and + ( ) - . only (7 to 15 digits).",
    ),
});

export const addressSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Add a short label such as Home or Warehouse.")
    .max(24, "Label must be 24 characters or fewer."),
  fullName: nameField,
  phone: phoneField,
  street: z
    .string()
    .trim()
    .min(4, "Enter a street address.")
    .max(120, "Street address is too long."),
  city: z
    .string()
    .trim()
    .min(2, "Enter a city.")
    .max(60, "City name is too long."),
  state: z
    .string()
    .trim()
    .min(2, "Enter a state or region.")
    .max(60, "State or region is too long."),
  postalCode: postalCodeField,
  country: z.enum([...COUNTRIES] as [string, ...string[]], {
    message: "Choose a country.",
  }),
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: nameField,
    email: emailField,
    phone: phoneField,
  }),
  shipping: z.object({
    fullName: nameField,
    phone: phoneField,
    street: z
      .string()
      .trim()
      .min(4, "Enter a street address.")
      .max(120, "Street address is too long."),
    city: z
      .string()
      .trim()
      .min(2, "Enter a city.")
      .max(60, "City name is too long."),
    state: z
      .string()
      .trim()
      .min(2, "Enter a state or region.")
      .max(60, "State or region is too long."),
    postalCode: postalCodeField,
    country: z.enum([...COUNTRIES] as [string, ...string[]], {
      message: "Choose a country.",
    }),
  }),
  shippingMethod: z.enum(["standard", "express"]),
  customerNote: z.string().trim().max(500, "Keep notes under 500 characters.").optional(),
});

export const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Product name must be at least 3 characters.")
      .max(90, "Product name must be 90 characters or fewer."),
    category: z.enum(CATEGORY_SLUGS as [string, ...string[]], {
      message: "Choose a category.",
    }),
    brand: z.enum(BRAND_SLUGS as [string, ...string[]], { message: "Choose a brand." }),
    sku: z
      .string()
      .trim()
      .toUpperCase()
      .regex(SKU_PATTERN, "Use 3–24 uppercase letters, numbers, or hyphens."),
    price: z.string().trim().min(1, "Enter a price."),
    compareAtPrice: z.string().trim(),
    stock: z
      .string()
      .trim()
      .regex(/^\d+$/, "Stock must be a whole number of 0 or more.")
      .refine((value) => Number(value) <= 99999, "Stock must be 99,999 or less."),
    shortDescription: z
      .string()
      .trim()
      .min(20, "Short description must be at least 20 characters.")
      .max(220, "Short description must be 220 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(40, "Description must be at least 40 characters.")
      .max(3000, "Description must be 3,000 characters or fewer."),
    featuresText: z.string().refine((value) => parseLines(value).length >= 1, {
      message: "Add at least one feature, one per line.",
    }),
    specsText: z.string().refine((value) => parseSpecsText(value).length >= 1, {
      message: 'Add at least one spec as "Label: Value" on its own line.',
    }),
    tagsText: z.string(),
    image: z.string().min(1, "Choose a product image."),
    isNew: z.boolean(),
    isBestSeller: z.boolean(),
    isFeatured: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const priceCents = parsePriceToCents(data.price);
    if (priceCents === null || priceCents <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Enter a price greater than $0.00 (up to 2 decimals).",
      });
      return;
    }
    if (priceCents > 5_000_000) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Price must be $50,000.00 or less.",
      });
    }
    if (data.compareAtPrice.trim() !== "") {
      const compareCents = parsePriceToCents(data.compareAtPrice);
      if (compareCents === null) {
        ctx.addIssue({
          code: "custom",
          path: ["compareAtPrice"],
          message: "Enter a valid compare-at price (up to 2 decimals) or leave it blank.",
        });
      } else if (compareCents <= priceCents) {
        ctx.addIssue({
          code: "custom",
          path: ["compareAtPrice"],
          message: "Compare-at price must be higher than the selling price.",
        });
      }
    }
  });

export const checkoutDefaultValues = {
  customer: {
    name: "",
    email: "",
    phone: "",
  },
  shipping: {
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  },
  shippingMethod: "standard" as const,
  customerNote: "",
};

export type SignInValues = z.infer<typeof signInSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type AddressValues = z.infer<typeof addressSchema>;
export type CheckoutFormInput = z.input<typeof checkoutSchema>;
export type CheckoutFormValues = z.output<typeof checkoutSchema>;
export type ProductFormValues = z.infer<typeof productFormSchema>;
