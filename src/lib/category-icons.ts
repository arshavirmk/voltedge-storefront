import {
  Cable,
  CircuitBoard,
  Factory,
  LayoutGrid,
  Lightbulb,
  ToggleRight,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/types";

export const CATEGORY_ICONS: Record<CategorySlug, LucideIcon> = {
  "circuit-protection": CircuitBoard,
  "cables-wires": Cable,
  "lighting-led": Lightbulb,
  "switches-sockets": ToggleRight,
  "electrical-tools": Wrench,
  "power-distribution": LayoutGrid,
  "industrial-electrical-equipment": Factory,
};

export function getCategoryIcon(slug: CategorySlug): LucideIcon {
  return CATEGORY_ICONS[slug] ?? LayoutGrid;
}
