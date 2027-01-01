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
    <section className="relative overflow-hidden border-b border-line bg-mist">
      <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-28 -top-32 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(82,217,232,0.2),transparent_66%)]"
        aria-hidden="true"
      />
      <div className="container-page relative py-5 sm:py-7">
        <Breadcrumbs items={breadcrumbs} />
        <div className="mt-7 grid gap-6 pb-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,410px)] lg:items-end lg:gap-14 lg:pb-8">
          <div className="min-w-0">
            <p className="flex items-center gap-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-amber-700">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
                <span className="h-px w-7 bg-volt" aria-hidden="true" />
              </span>
              {label}
            </p>
            <h1
              className={cn(
                "type-condensed mt-3.5 break-words text-ink",
                titleTransform === "uppercase" ? "uppercase leading-[0.88]" : "leading-[0.96]",
                size === "lg"
                  ? "text-[clamp(2.9rem,6.2vw,5.6rem)]"
                  : "text-[clamp(2.5rem,4.8vw,4.4rem)]",
              )}
            >
              {title}
            </h1>
          </div>
          <div className="relative max-w-md rounded-r-xl border-l-2 border-volt bg-white/65 py-3 pl-5 pr-4 text-sm leading-relaxed text-slate-600 shadow-[0_1px_0_rgba(23,43,70,0.03)] backdrop-blur-sm lg:mb-1">
            {description}
          </div>
        </div>
      </div>
      <div className="tech-ruler h-2 opacity-70" aria-hidden="true" />
    </section>
  );
}
