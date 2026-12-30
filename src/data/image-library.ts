import manifest from "../../public/images/library/manifest.json";
import { titleCase } from "@/lib/format";

export interface LibraryImage {
  id: string;
  src: string;
  label: string;
  focus: string;
  kind: "product" | "category";
}

export const IMAGE_LIBRARY: LibraryImage[] = manifest.map((entry) => {
  const isCategory = entry.label.startsWith("category-");
  const base = isCategory ? entry.label.replace(/^category-/, "") : entry.label;
  return {
    id: entry.id,
    src: entry.src,
    focus: entry.focus,
    kind: isCategory ? "category" : "product",
    label: titleCase(base),
  };
});

export function getLibraryImage(src: string): LibraryImage | undefined {
  return IMAGE_LIBRARY.find((image) => image.src === src);
}
