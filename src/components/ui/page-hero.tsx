import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { cn } from "@/lib/utils";

export function PageHero({
  breadcrumbs,
  label,
  title,
  description,
  size = "md",
  titleTransform = "uppercase",
}: {
  breadcrumbs: Crumb[];
  label: string;
  title: ReactNode;
  description: ReactNode;
  size?: "md" | "lg";
  titleTransform?: "uppercase" | "normal";
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
      <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-page relative py-5 sm:py-7">
        <Breadcrumbs items={breadcrumbs} />
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-end lg:gap-10">
          <div className="min-w-0">
            <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
              <span className="h-px w-7 shrink-0 bg-amber-600" aria-hidden="true" />
              {label}
            </p>
            <h1
              className={cn(
                "type-condensed mt-2.5 break-words text-navy-950",
                titleTransform === "uppercase" ? "uppercase leading-[0.85]" : "leading-[0.94]",
                size === "lg"
                  ? "text-[clamp(3.4rem,7vw,6rem)]"
                  : "text-[clamp(2.7rem,5.3vw,4.7rem)]",
              )}
            >
              {title}
            </h1>
          </div>
          <div className="max-w-md border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-slate-700 lg:mb-1.5">
            {description}
          </div>
        </div>
      </div>
    </section>
  );
}
