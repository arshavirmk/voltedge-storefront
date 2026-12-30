import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: Crumb[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  const linkClass = cn(
    "rounded-sm transition-colors underline-offset-4 hover:underline",
    dark ? "text-slate-300 hover:text-white" : "text-slate-500 hover:text-navy-900",
  );
  const currentClass = cn("font-semibold", dark ? "text-white" : "text-navy-900");

  return (
    <nav aria-label="Breadcrumb" className={cn("text-[12.5px] leading-snug", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {isLast || !item.href ? (
                <span aria-current={isLast ? "page" : undefined} className={currentClass}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              )}
              {!isLast ? (
                <ChevronRight
                  size={12}
                  className={dark ? "text-slate-400" : "text-slate-500"}
                  aria-hidden="true"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
